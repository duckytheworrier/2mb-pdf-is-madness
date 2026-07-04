import type { Weight } from "./types";

// Two woff1 subsets per weight/style — both decoded by fontkit's tinyInflate
// (no Brotli hang in Figma webview). subset:true works correctly on woff1.
//
// latin   — U+0000-00FF: A-Z, 0-9, punctuation, Western European accented chars.
// vietnamese — U+0102-0103, U+0110-0111, U+01A0-01A1, U+01AF-01B0,
//              U+1EA0-1EF9 (full precomposed Vietnamese block), U+20AB (₫).
import n100_la from "@fontsource/inter/files/inter-latin-100-normal.woff";
import n200_la from "@fontsource/inter/files/inter-latin-200-normal.woff";
import n300_la from "@fontsource/inter/files/inter-latin-300-normal.woff";
import n400_la from "@fontsource/inter/files/inter-latin-400-normal.woff";
import n500_la from "@fontsource/inter/files/inter-latin-500-normal.woff";
import n600_la from "@fontsource/inter/files/inter-latin-600-normal.woff";
import n700_la from "@fontsource/inter/files/inter-latin-700-normal.woff";
import n800_la from "@fontsource/inter/files/inter-latin-800-normal.woff";
import n900_la from "@fontsource/inter/files/inter-latin-900-normal.woff";
import i100_la from "@fontsource/inter/files/inter-latin-100-italic.woff";
import i200_la from "@fontsource/inter/files/inter-latin-200-italic.woff";
import i300_la from "@fontsource/inter/files/inter-latin-300-italic.woff";
import i400_la from "@fontsource/inter/files/inter-latin-400-italic.woff";
import i500_la from "@fontsource/inter/files/inter-latin-500-italic.woff";
import i600_la from "@fontsource/inter/files/inter-latin-600-italic.woff";
import i700_la from "@fontsource/inter/files/inter-latin-700-italic.woff";
import i800_la from "@fontsource/inter/files/inter-latin-800-italic.woff";
import i900_la from "@fontsource/inter/files/inter-latin-900-italic.woff";

import n100_vi from "@fontsource/inter/files/inter-vietnamese-100-normal.woff";
import n200_vi from "@fontsource/inter/files/inter-vietnamese-200-normal.woff";
import n300_vi from "@fontsource/inter/files/inter-vietnamese-300-normal.woff";
import n400_vi from "@fontsource/inter/files/inter-vietnamese-400-normal.woff";
import n500_vi from "@fontsource/inter/files/inter-vietnamese-500-normal.woff";
import n600_vi from "@fontsource/inter/files/inter-vietnamese-600-normal.woff";
import n700_vi from "@fontsource/inter/files/inter-vietnamese-700-normal.woff";
import n800_vi from "@fontsource/inter/files/inter-vietnamese-800-normal.woff";
import n900_vi from "@fontsource/inter/files/inter-vietnamese-900-normal.woff";
import i100_vi from "@fontsource/inter/files/inter-vietnamese-100-italic.woff";
import i200_vi from "@fontsource/inter/files/inter-vietnamese-200-italic.woff";
import i300_vi from "@fontsource/inter/files/inter-vietnamese-300-italic.woff";
import i400_vi from "@fontsource/inter/files/inter-vietnamese-400-italic.woff";
import i500_vi from "@fontsource/inter/files/inter-vietnamese-500-italic.woff";
import i600_vi from "@fontsource/inter/files/inter-vietnamese-600-italic.woff";
import i700_vi from "@fontsource/inter/files/inter-vietnamese-700-italic.woff";
import i800_vi from "@fontsource/inter/files/inter-vietnamese-800-italic.woff";
import i900_vi from "@fontsource/inter/files/inter-vietnamese-900-italic.woff";

const NORMAL_LA: Record<Weight, Uint8Array> = {
  100: n100_la, 200: n200_la, 300: n300_la, 400: n400_la, 500: n500_la,
  600: n600_la, 700: n700_la, 800: n800_la, 900: n900_la,
};
const ITALIC_LA: Record<Weight, Uint8Array> = {
  100: i100_la, 200: i200_la, 300: i300_la, 400: i400_la, 500: i500_la,
  600: i600_la, 700: i700_la, 800: i800_la, 900: i900_la,
};
const NORMAL_VI: Record<Weight, Uint8Array> = {
  100: n100_vi, 200: n200_vi, 300: n300_vi, 400: n400_vi, 500: n500_vi,
  600: n600_vi, 700: n700_vi, 800: n800_vi, 900: n900_vi,
};
const ITALIC_VI: Record<Weight, Uint8Array> = {
  100: i100_vi, 200: i200_vi, 300: i300_vi, 400: i400_vi, 500: i500_vi,
  600: i600_vi, 700: i700_vi, 800: i800_vi, 900: i900_vi,
};

export interface FontPair { la: Uint8Array; vi: Uint8Array }

export function getInterFont(weight: Weight, italic: boolean): FontPair {
  return {
    la: (italic ? ITALIC_LA : NORMAL_LA)[weight],
    vi: (italic ? ITALIC_VI : NORMAL_VI)[weight],
  };
}
