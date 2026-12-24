/**
 * Browser-side photo preparation for the owner editor: shrink phone/camera
 * photos to a small WebP (or JPEG) before they are uploaded.
 */
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/images";

export type PreparedImage = {
  /** Base64 picture data, without the `data:` prefix. */
  base64: string;
  mime: string;
  extension: string;
};

const MAX_INPUT_BYTES = 30_000_000;
/** Aim for around this size so several photos can be published together. */
const TARGET_BYTES = 180_000;
const ATTEMPTS = [
  { maxDimension: 1280, quality: 0.82 },
  { maxDimension: 1100, quality: 0.74 },
  { maxDimension: 960, quality: 0.68 },
  { maxDimension: 800, quality: 0.6 },
  { maxDimension: 640, quality: 0.55 },
];

function loadPicture(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const picture = new Image();
    picture.onload = () => {
      URL.revokeObjectURL(url);
      resolve(picture);
    };
    picture.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error(
          "That file could not be read as a picture. Choose a JPG, PNG or WebP photo (an iPhone HEIC photo may need to be saved as JPEG first).",
        ),
      );
    };
    picture.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), mime, quality));
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      if (comma < 0) reject(new Error("Could not read that picture. Try another one."));
      else resolve(result.slice(comma + 1));
    };
    reader.onerror = () => reject(new Error("Could not read that picture. Try another one."));
    reader.readAsDataURL(blob);
  });
}

function base64Bytes(base64: string): number {
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return (base64.length * 3) / 4 - padding;
}

/** Downscale and compress a picture chosen by the owner. */
export async function prepareImageFile(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose a picture file (JPG, PNG, WebP, GIF or AVIF).");
  }
  if (file.type === "image/svg+xml") {
    throw new Error("Choose a JPG, PNG or WebP photo, not an SVG file.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("That photo is over 30 MB. Choose a smaller photo.");
  }

  const picture = await loadPicture(file);
  const width = picture.naturalWidth || picture.width;
  const height = picture.naturalHeight || picture.height;
  if (!width || !height) throw new Error("That picture has no visible image. Choose another photo.");

  let best: { base64: string; mime: string; bytes: number } | null = null;
  for (const attempt of ATTEMPTS) {
    const scale = Math.min(1, attempt.maxDimension / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("This browser cannot prepare photos. Try Chrome, Edge or Safari.");
    }
    context.imageSmoothingQuality = "high";
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);

    let blob = await toBlob(canvas, "image/webp", attempt.quality);
    let mime = "image/webp";
    if (!blob || blob.type !== "image/webp") {
      blob = await toBlob(canvas, "image/jpeg", attempt.quality);
      mime = "image/jpeg";
    }
    if (!blob) throw new Error("This browser could not prepare that photo. Try another one.");

    const base64 = await toBase64(blob);
    const bytes = base64Bytes(base64);
    best = { base64, mime, bytes };
    if (bytes <= TARGET_BYTES) break;
  }

  if (!best || !IMAGE_TYPES[best.mime]) {
    throw new Error("Could not prepare that photo. Try another one.");
  }
  if (best.bytes > MAX_UPLOAD_BYTES) {
    throw new Error("That photo is still too large after shrinking. Choose a smaller photo.");
  }
  return { base64: best.base64, mime: best.mime, extension: IMAGE_TYPES[best.mime] };
}
