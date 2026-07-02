import type { Weight } from "./types";

// esbuild binary loader turns each .woff import into a Uint8Array.
// woff1 (zlib/deflate) — fontkit's WOFFFont class handles this with tinyInflate,
// which is far faster than the pure-JS Brotli decoder used for woff2.
// All files from @fontsource/inter — Latin subset, per weight, per style.
import n100 from "../fonts/inter-latin-100-normal.woff";
import n200 from "../fonts/inter-latin-200-normal.woff";
import n300 from "../fonts/inter-latin-300-normal.woff";
import n400 from "../fonts/inter-latin-400-normal.woff";
import n500 from "../fonts/inter-latin-500-normal.woff";
import n600 from "../fonts/inter-latin-600-normal.woff";
import n700 from "../fonts/inter-latin-700-normal.woff";
import n800 from "../fonts/inter-latin-800-normal.woff";
import n900 from "../fonts/inter-latin-900-normal.woff";
import i100 from "../fonts/inter-latin-100-italic.woff";
import i200 from "../fonts/inter-latin-200-italic.woff";
import i300 from "../fonts/inter-latin-300-italic.woff";
import i400 from "../fonts/inter-latin-400-italic.woff";
import i500 from "../fonts/inter-latin-500-italic.woff";
import i600 from "../fonts/inter-latin-600-italic.woff";
import i700 from "../fonts/inter-latin-700-italic.woff";
import i800 from "../fonts/inter-latin-800-italic.woff";
import i900 from "../fonts/inter-latin-900-italic.woff";

const NORMAL: Record<Weight, Uint8Array> = {
  100: n100, 200: n200, 300: n300, 400: n400, 500: n500,
  600: n600, 700: n700, 800: n800, 900: n900,
};

const ITALIC: Record<Weight, Uint8Array> = {
  100: i100, 200: i200, 300: i300, 400: i400, 500: i500,
  600: i600, 700: i700, 800: i800, 900: i900,
};

export function getInterFont(weight: Weight, italic: boolean): Uint8Array {
  return (italic ? ITALIC : NORMAL)[weight];
}
