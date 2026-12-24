/**
 * Server-only storage for pictures uploaded at /priceupdate/: a Railway bucket
 * (S3 compatible) when configured, otherwise `.data/media` for local development.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { AwsClient } from "aws4fetch";

const LOCAL_DIR = path.join(process.cwd(), ".data", "media");

function bucket() {
  const {
    S3_ENDPOINT,
    S3_BUCKET,
    S3_ACCESS_KEY_ID,
    S3_SECRET_ACCESS_KEY,
    S3_REGION,
    S3_URL_STYLE,
  } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null;
  const base = new URL(S3_ENDPOINT);
  if (S3_URL_STYLE === "path") base.pathname = `/${S3_BUCKET}/`;
  else base.hostname = `${S3_BUCKET}.${base.hostname}`;
  const client = new AwsClient({
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
    region: S3_REGION || "auto",
    service: "s3",
  });
  return { client, url: (key: string) => new URL(key, base).toString() };
}

export function isMediaConfigured(): boolean {
  return bucket() !== null || !process.env.RAILWAY_ENVIRONMENT_ID;
}

/** `key` is `products/<name>.<ext>` or `categories/<name>.<ext>`. */
export async function putMedia(key: string, bytes: Uint8Array<ArrayBuffer>, mime: string) {
  const store = bucket();
  if (store) {
    // Signed first and sent with the raw bytes: client.fetch() would stream the body
    // without a Content-Length, which the bucket rejects (411).
    const signed = await store.client.sign(store.url(key), {
      method: "PUT",
      headers: { "Content-Type": mime },
      body: bytes,
    });
    const response = await fetch(signed.url, {
      method: "PUT",
      headers: signed.headers,
      body: bytes,
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Picture storage refused the upload (${response.status}).`);
    return;
  }
  const file = path.join(LOCAL_DIR, key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, bytes);
}

export async function getMedia(key: string): Promise<BodyInit | null> {
  const store = bucket();
  if (store) {
    const response = await store.client.fetch(store.url(key), { cache: "no-store" });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Picture storage error (${response.status}).`);
    return response.body;
  }
  return fs.readFile(path.join(LOCAL_DIR, key)).then(
    (file) => new Uint8Array(file),
    () => null,
  );
}
