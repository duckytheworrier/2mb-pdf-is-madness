import type { Weight } from "./types";

// Inter v4 static OTFs — CFF outlines; fontkit subsets CFF correctly (unlike TTF glyf tables).
// esbuild binary loader inlines these as Uint8Array constants.
import n100 from "../fonts/Inter-Thin.otf";
import n200 from "../fonts/Inter-ExtraLight.otf";
import n300 from "../fonts/Inter-Light.otf";
import n400 from "../fonts/Inter-Regular.otf";
import n500 from "../fonts/Inter-Medium.otf";
import n600 from "../fonts/Inter-SemiBold.otf";
import n700 from "../fonts/Inter-Bold.otf";
import n800 from "../fonts/Inter-ExtraBold.otf";
import n900 from "../fonts/Inter-Black.otf";
import i100 from "../fonts/Inter-ThinItalic.otf";
import i200 from "../fonts/Inter-ExtraLightItalic.otf";
import i300 from "../fonts/Inter-LightItalic.otf";
import i400 from "../fonts/Inter-Italic.otf";
import i500 from "../fonts/Inter-MediumItalic.otf";
import i600 from "../fonts/Inter-SemiBoldItalic.otf";
import i700 from "../fonts/Inter-BoldItalic.otf";
import i800 from "../fonts/Inter-ExtraBoldItalic.otf";
import i900 from "../fonts/Inter-BlackItalic.otf";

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
