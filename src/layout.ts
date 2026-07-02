import { PDFFont } from "pdf-lib";
import { TextBox, Segment } from "./types";

// Figma y-down, top-left origin -> PDF y-up, bottom-left origin.
export function toPdfY(pageHeight: number, figmaY: number): number {
  return pageHeight - figmaY;
}

// Resolve Figma lineHeight to pixels for a given font size.
export function resolveLineHeight(
  lh: TextBox["lineHeight"],
  fontSize: number,
  font: PDFFont
): number {
  if (lh.unit === "PIXELS") return lh.value;
  if (lh.unit === "PERCENT") return (lh.value / 100) * fontSize;
  // AUTO: use font metrics
  return font.heightAtSize(fontSize, { descender: true });
}

// First-baseline Y in Figma coords (y-down from frame top), accounting for
// vertical alignment and half-leading.
export function firstBaselineY(
  box: TextBox,
  fontSize: number,
  font: PDFFont,
  lineHeightPx: number,
  lineCount: number
): number {
  const ascent  = font.heightAtSize(fontSize, { descender: false });
  // emHeight = ascent + descent (the full vertical extent the font declares).
  // This is often larger than fontSize (Inter's em-box at 16px is ~19.4px).
  const emHeight = font.heightAtSize(fontSize, { descender: true });
  // Half-leading: the space added above (and below) each line slot to reach
  // the specified line height.  Using emHeight — not fontSize — avoids a
  // systematic baseline-too-low error equal to (emHeight - fontSize) / 2.
  const halfLeading = (lineHeightPx - emHeight) / 2;
  let topPad = 0;
  if (box.alignV === "CENTER") topPad = (box.height - lineHeightPx * lineCount) / 2;
  else if (box.alignV === "BOTTOM") topPad = box.height - lineHeightPx * lineCount;
  return box.y + topPad + Math.max(0, halfLeading) + ascent;
}

// letterSpacing in px for pdf-lib characterSpacing.
export function letterSpacingPx(seg: Segment): number {
  return seg.letterSpacing.unit === "PERCENT"
    ? (seg.letterSpacing.value / 100) * seg.fontSize
    : seg.letterSpacing.value;
}

// A run ready to place on the page.
export interface PlacedRun {
  text: string;
  font: PDFFont;
  size: number;
  color: Segment["color"];
  opacity: number;  // 0..1
  spacing: number;  // letterSpacing in px
}

// Greedy word-wrap: splits runs on whitespace and hard line-breaks, accumulates
// widths with font metrics, emits a new line when maxWidth is exceeded.
// Returns an array of lines; each line is an array of PlacedRun.
export function wrapRuns(runs: PlacedRun[], maxWidth: number): PlacedRun[][] {
  // Use char codes to avoid escape sequences that can be corrupted by file writers.
  const LF = String.fromCharCode(10);
  const LS = String.fromCharCode(0x2028); // Unicode line separator
  const SPACE = String.fromCharCode(32);

  const lines: PlacedRun[][] = [];
  let currentLine: PlacedRun[] = [];
  let currentWidth = 0;

  function flushLine() {
    lines.push(currentLine);
    currentLine = [];
    currentWidth = 0;
  }

  function pushToken(run: PlacedRun, token: string) {
    if (!token) return;
    const tokenWidth =
      run.font.widthOfTextAtSize(token, run.size) +
      run.spacing * Math.max(0, token.length - 1);

    if (currentWidth + tokenWidth > maxWidth && currentLine.length > 0) {
      flushLine();
    }

    const last = currentLine[currentLine.length - 1];
    if (
      last &&
      last.font === run.font &&
      last.size === run.size &&
      last.color === run.color &&
      last.opacity === run.opacity &&
      last.spacing === run.spacing
    ) {
      currentLine[currentLine.length - 1] = { ...last, text: last.text + token };
    } else {
      currentLine.push({ ...run, text: token });
    }
    currentWidth += tokenWidth;
  }

  for (const run of runs) {
    // Walk character-by-character to split on hard line breaks and spaces.
    let word = "";
    for (let i = 0; i < run.text.length; i++) {
      const ch = run.text[i];
      if (ch === LF || ch === LS) {
        if (word) { pushToken(run, word); word = ""; }
        flushLine();
      } else if (ch === SPACE) {
        if (word) { pushToken(run, word); word = ""; }
        // Treat the space as a zero-width separator (pdf-lib handles character spacing).
        // Attach the space to the next word so it renders at the right x.
        word = SPACE;
      } else {
        word += ch;
      }
    }
    if (word) pushToken(run, word);
  }

  if (currentLine.length > 0) flushLine();
  return lines.length > 0 ? lines : [[]];
}

// X offset for a line given horizontal alignment and measured line width.
export function alignedX(box: TextBox, lineWidth: number): number {
  if (box.alignH === "CENTER") return box.x + (box.width - lineWidth) / 2;
  if (box.alignH === "RIGHT") return box.x + box.width - lineWidth;
  return box.x; // LEFT and JUSTIFIED
}
