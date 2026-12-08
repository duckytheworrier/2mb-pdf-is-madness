// Font lookup for the UI thread. Imports every bundled .woff through
// catalog.ts, so never import this module from the sandbox (code.ts): use
// ./available and ./charset there instead.
import type { Weight } from "../types";
import type { FaceFiles } from "./types";
import { FONT_FILES } from "./catalog";
import { getRemoteFaceFiles } from "./remote";

export { AVAILABLE_FONTS } from "./available";
export type { FaceFiles, FamilyInfo, FontCategory } from "./types";

/** The fallback family: bundled in every weight and style. */
export const FALLBACK_FAMILY = "Inter";

export function faceKey(weight: Weight, italic: boolean): string {
  return `${weight}-${italic ? "italic" : "normal"}`;
}

/** Bytes for a face: bundled first, then one downloaded this session (see ./remote). */
export function getFaceFiles(family: string, weight: Weight, italic: boolean): FaceFiles | undefined {
  return FONT_FILES[family]?.[faceKey(weight, italic)] ?? getRemoteFaceFiles(family, weight, italic);
}
