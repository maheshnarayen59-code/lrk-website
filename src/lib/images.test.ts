import { describe, expect, it } from "vitest";
import {
  IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  UPLOAD_PREFIX,
  isValidImageUrl,
  isPendingUpload,
  isUploadPath,
  uploadPath,
} from "@/lib/images";

describe("upload path rules", () => {
  it("builds a unique path inside the products or categories picture folder", () => {
    for (const extension of Object.values(IMAGE_TYPES)) {
      const path = uploadPath("products", extension);
      expect(isUploadPath(path), path).toBe(true);
      expect(path.startsWith("/images/products/")).toBe(true);
      expect(path.endsWith(`.${extension}`)).toBe(true);
    }
    expect(uploadPath("categories", "webp").startsWith("/images/categories/")).toBe(true);
    expect(uploadPath("products", "webp")).not.toBe(uploadPath("products", "webp"));
  });

  it("rejects other folders, other file types and unsafe paths", () => {
    for (const path of [
      "/images/store/photo.webp",
      "/images/products/../secret.webp",
      "/images/products/photo.svg",
      "/images/products/photo.JPG",
      "images/products/photo.webp",
      "/images/products/",
      "/images/products/a b.webp",
    ]) {
      expect(isUploadPath(path), path).toBe(false);
    }
  });

  it("marks only upload: placeholders as pending", () => {
    expect(isPendingUpload(`${UPLOAD_PREFIX}/images/products/a.webp`)).toBe(true);
    expect(isPendingUpload("https://example.com/a.webp")).toBe(false);
    expect(isPendingUpload("/images/products/a.webp")).toBe(false);
  });

  it("keeps the per-picture size limit sensible", () => {
    expect(MAX_UPLOAD_BYTES).toBeGreaterThan(500_000);
    expect(MAX_UPLOAD_BYTES).toBeLessThanOrEqual(2_000_000);
  });
});

describe("image addresses", () => {
  it("accepts https links and local paths", () => {
    expect(isValidImageUrl("https://res.cloudinary.com/demo/image/upload/a.png")).toBe(true);
    expect(isValidImageUrl("/images/products/a.webp")).toBe(true);
    expect(isValidImageUrl("http://example.com/a.png")).toBe(false);
    expect(isValidImageUrl("//example.com/a.png")).toBe(false);
    expect(isValidImageUrl("javascript:alert(1)")).toBe(false);
  });
});
