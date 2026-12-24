/** Rules for pictures used on the website, shared by the owner editor and its save route. */

/** Prefix marking an image picked in the editor that has not been saved to GitHub yet. */
export const UPLOAD_PREFIX = "upload:";

/** Picture types the owner may upload. */
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

/** Largest picture (decoded bytes) the website accepts for one upload. */
export const MAX_UPLOAD_BYTES = 1_500_000;

/** Folder an uploaded picture is stored in. */
export type UploadKind = "products" | "categories";

/** A picture address: a full https:// link, or a path to a picture on this website. */
export function isValidImageUrl(value: string): boolean {
  const url = value.trim();
  return (
    /^https:\/\/[^\s/"'<>]+\.[^\s"'<>]+$/.test(url) ||
    /^\/(?!\/)[^\s"'<>]+$/.test(url)
  );
}

/** Path shape of a picture uploaded through the editor: /images/<kind>/<name>.<ext>. */
export const UPLOAD_PATH_PATTERN =
  /^\/images\/(products|categories)\/[a-z0-9][a-z0-9-]*\.(jpg|png|webp|gif|avif)$/;

export function isUploadPath(value: string): boolean {
  return UPLOAD_PATH_PATTERN.test(value);
}

/** Where an uploaded picture is stored once published. The name is unique so old photos stay intact. */
export function uploadPath(kind: UploadKind, extension: string): string {
  const stamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 8).padEnd(6, "0");
  return `/images/${kind}/${stamp}-${random}.${extension}`;
}

export function isPendingUpload(value: string): boolean {
  return value.startsWith(UPLOAD_PREFIX);
}
