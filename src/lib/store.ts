/**
 * Server-only storage for the live catalogue.
 *
 * With DATABASE_URL set, every publish is a new row in Postgres and the newest
 * row is what the website shows. Without it (local development) the catalogue
 * lives in `.data/catalogue.json`. Either way an empty store starts from the
 * files in `content/`.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { Pool } from "pg";
import categoriesFile from "../../content/categories.json";
import pricingFile from "../../content/pricing.json";
import { products as seedProducts } from "@/data/products";
import type { CatalogueData } from "@/lib/catalogue-data";

export type StoredCatalogue = { version: number; data: CatalogueData };

/** Thrown when someone else published after the editor loaded its copy. */
export class ConflictError extends Error {
  constructor() {
    super("The catalogue was changed somewhere else. Press Reload, then make your changes again.");
    this.name = "ConflictError";
  }
}

const LOCAL_FILE = path.join(process.cwd(), ".data", "catalogue.json");

export function seedCatalogue(): CatalogueData {
  return {
    products: seedProducts,
    prices: pricingFile.prices,
    samplePricing: pricingFile.samplePricing,
    categoryImages: (categoriesFile as { categoryImages: CatalogueData["categoryImages"] })
      .categoryImages,
  };
}

/** On Railway a missing database must not silently fall back to the temporary disk. */
export function isStorageConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL) || !process.env.RAILWAY_ENVIRONMENT_ID;
}

const shared = globalThis as unknown as { lrkDatabase?: Promise<Pool> };

async function connect(url: string): Promise<Pool> {
  const pool = new Pool({ connectionString: url, max: 5 });
  // An idle connection dropped by the server must not crash the website.
  pool.on("error", (error) => console.error("Database connection error", error.message));
  await pool.query(
    `CREATE TABLE IF NOT EXISTS catalogue_versions (
       version integer PRIMARY KEY,
       data jsonb NOT NULL,
       created_at timestamptz NOT NULL DEFAULT now()
     )`,
  );
  await pool.query(
    `INSERT INTO catalogue_versions (version, data)
     SELECT 1, $1::jsonb WHERE NOT EXISTS (SELECT 1 FROM catalogue_versions)
     ON CONFLICT (version) DO NOTHING`,
    [JSON.stringify(seedCatalogue())],
  );
  return pool;
}

function database(url: string): Promise<Pool> {
  shared.lrkDatabase ??= connect(url).catch((error: unknown) => {
    shared.lrkDatabase = undefined;
    throw error;
  });
  return shared.lrkDatabase;
}

export async function readCatalogue(): Promise<StoredCatalogue> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const pool = await database(url);
    const result = await pool.query<StoredCatalogue>(
      "SELECT version, data FROM catalogue_versions ORDER BY version DESC LIMIT 1",
    );
    return result.rows[0];
  }
  try {
    return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8")) as StoredCatalogue;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return { version: 1, data: seedCatalogue() };
  }
}

/** Publish a new version on top of `expectedVersion`. Returns the new version number. */
export async function writeCatalogue(expectedVersion: number, data: CatalogueData): Promise<number> {
  const url = process.env.DATABASE_URL;
  const version = expectedVersion + 1;
  if (url) {
    const pool = await database(url);
    const result = await pool.query(
      `INSERT INTO catalogue_versions (version, data)
       SELECT $1::integer, $2::jsonb
       WHERE (SELECT max(version) FROM catalogue_versions) = $3::integer
       ON CONFLICT (version) DO NOTHING`,
      [version, JSON.stringify(data), expectedVersion],
    );
    if (result.rowCount !== 1) throw new ConflictError();
    return version;
  }
  if ((await readCatalogue()).version !== expectedVersion) throw new ConflictError();
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify({ version, data }), "utf8");
  return version;
}

/** The catalogue for the page being rendered, read once per request. */
export const getCatalogue = cache(async (): Promise<CatalogueData> => (await readCatalogue()).data);
