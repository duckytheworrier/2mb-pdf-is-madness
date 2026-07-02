import type { Weight } from "./types";

// Inter v4 static TTFs — Inter_18pt-*.ttf (18pt optical size, good for screen content).
// All 9 weights + italics are covered; no nearest-weight fallback needed.
// esbuild binary loader inlines these as Uint8Array constants.
import n100 from "../fonts/Inter_18pt-Thin.ttf";
import n200 from "../fonts/Inter_18pt-ExtraLight.ttf";
import n300 from "../fonts/Inter_18pt-Light.ttf";
import n400 from "../fonts/Inter_18pt-Regular.ttf";
import n500 from "../fonts/Inter_18pt-Medium.ttf";
import n600 from "../fonts/Inter_18pt-SemiBold.ttf";
import n700 from "../fonts/Inter_18pt-Bold.ttf";
import n800 from "../fonts/Inter_18pt-ExtraBold.ttf";
import n900 from "../fonts/Inter_18pt-Black.ttf";
import i100 from "../fonts/Inter_18pt-ThinItalic.ttf";
import i200 from "../fonts/Inter_18pt-ExtraLightItalic.ttf";
import i300 from "../fonts/Inter_18pt-LightItalic.ttf";
import i400 from "../fonts/Inter_18pt-Italic.ttf";
import i500 from "../fonts/Inter_18pt-MediumItalic.ttf";
import i600 from "../fonts/Inter_18pt-SemiBoldItalic.ttf";
import i700 from "../fonts/Inter_18pt-BoldItalic.ttf";
import i800 from "../fonts/Inter_18pt-ExtraBoldItalic.ttf";
import i900 from "../fonts/Inter_18pt-BlackItalic.ttf";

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
