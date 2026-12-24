import "server-only";

import sharp, { type Sharp, type SharpOptions } from "sharp";

import { sniffImageType } from "./image-bytes";

/**
 * The one place that hands bytes to `sharp`, and only JPEG, PNG or WebP by their
 * first bytes. Throws on anything else: every caller already treats an image that
 * does not open as an image that does not open.
 */
export function openImage(bytes: Buffer, options?: SharpOptions): Sharp {
  if (!sniffImageType(bytes)) throw new Error("not a JPEG, PNG or WebP image");

  return sharp(bytes, options);
}
