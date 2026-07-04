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
  // AUTO: font.heightAtSize can return inflated values for OTF/CFF fonts that
  // store OS/2 winAscent+winDescent (includes external leading) instead of
  // hhea typographic ascender+descender. Cap at 1.3× fontSize; if the value
  // exceeds that, fall back to the 1.2× that Figma uses for Inter by default.
  const h = font.heightAtSize(fontSize, { descender: true });
  return h <= fontSize * 1.3 ? h : fontSize * 1.2;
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
  // OTF CFF fonts can report inflated ascent/emHeight via OS/2 win* values.
  // Cap ascent at 0.85× lineHeightPx and emHeight at lineHeightPx so that
  // halfLeading never causes the baseline to land outside the line slot.
  const rawAscent = font.heightAtSize(fontSize, { descender: false });
  const rawEmHeight = font.heightAtSize(fontSize, { descender: true });
  const ascent   = Math.min(rawAscent,   lineHeightPx * 0.85);
  const emHeight = Math.min(rawEmHeight, lineHeightPx);
  const halfLeading = (lineHeightPx - emHeight) / 2;
  let topPad = 0;
  if (box.alignV === "CENTER") topPad = (box.height - lineHeightPx * lineCount) / 2;
  else if (box.alignV === "BOTTOM") topPad = box.height - lineHeightPx * lineCount;
  // Figma (like CSS) only distributes leading *between* lines for TOP-aligned boxes —
  // no half-leading is added above the first line.  For CENTER/BOTTOM the topPad
  // already positions the block; add halfLeading inside the block for those cases.
  const firstLineLeading = box.alignV === "TOP" ? 0 : Math.max(0, halfLeading);
  return box.y + topPad + firstLineLeading + ascent;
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
  font: PDFFont;    // latin — used for metrics and non-Vietnamese drawing
  fontVi: PDFFont;  // vietnamese subset — used for chars in the Vietnamese ranges
  size: number;
  color: Segment["color"];
  opacity: number;  // 0..1
  spacing: number;  // letterSpacing in px
  hyperlink: string | null;
  textDecoration: "NONE" | "UNDERLINE" | "STRIKETHROUGH";
}

// Vietnamese code-point ranges (from @fontsource/inter CSS unicode-range).
export function isVietnamese(cp: number): boolean {
  return (cp >= 0x0102 && cp <= 0x0103) ||
    (cp >= 0x0110 && cp <= 0x0111) ||
    (cp >= 0x0128 && cp <= 0x0129) ||
    (cp >= 0x0168 && cp <= 0x0169) ||
    (cp >= 0x01A0 && cp <= 0x01A1) ||
    (cp >= 0x01AF && cp <= 0x01B0) ||
    cp === 0x0300 || cp === 0x0301 ||
    (cp >= 0x0303 && cp <= 0x0304) ||
    (cp >= 0x0308 && cp <= 0x0309) ||
    cp === 0x0323 || cp === 0x0329 ||
    (cp >= 0x1EA0 && cp <= 0x1EF9) ||
    cp === 0x20AB;
}

// Latin code-point ranges present in the bundled latin woff1 subset
// (from @fontsource/inter latin unicode-range). Anything outside both this and
// the Vietnamese set has no glyph and must not be drawn (would show .notdef).
export function isLatin(cp: number): boolean {
  return (cp >= 0x0000 && cp <= 0x00FF) ||
    cp === 0x0131 ||
    (cp >= 0x0152 && cp <= 0x0153) ||
    (cp >= 0x02BB && cp <= 0x02BC) ||
    cp === 0x02C6 || cp === 0x02DA || cp === 0x02DC ||
    cp === 0x0304 || cp === 0x0308 || cp === 0x0329 ||
    (cp >= 0x2000 && cp <= 0x206F) ||
    cp === 0x20AC || cp === 0x2122 ||
    cp === 0x2191 || cp === 0x2193 ||
    cp === 0x2212 || cp === 0x2215 ||
    cp === 0xFEFF || cp === 0xFFFD;
}

export type CharKind = "la" | "vi" | "skip";

// Which font (if any) can render this character.
export function classifyChar(cp: number): CharKind {
  if (isVietnamese(cp)) return "vi";
  if (isLatin(cp)) return "la";
  return "skip"; // no glyph in any bundled subset — advance but do not draw
}

// Split text into consecutive same-kind segments.
export function segmentByFont(text: string): { text: string; kind: CharKind }[] {
  const segs: { text: string; kind: CharKind }[] = [];
  let cur = "";
  let curKind: CharKind | null = null;
  for (const ch of text) {
    const kind = classifyChar(ch.codePointAt(0)!);
    if (curKind === null) curKind = kind;
    if (kind !== curKind) {
      segs.push({ text: cur, kind: curKind });
      cur = "";
      curKind = kind;
    }
    cur += ch;
  }
  if (cur) segs.push({ text: cur, kind: curKind! });
  return segs;
}

// Measure text width using the correct font per character. "skip" chars use the
// latin font's fallback advance so following text stays positioned consistently.
export function runWidth(run: PlacedRun, text: string): number {
  if (!text) return 0;
  let w = 0;
  for (const seg of segmentByFont(text)) {
    const font = seg.kind === "vi" ? run.fontVi : run.font;
    w += font.widthOfTextAtSize(seg.text, run.size);
  }
  w += run.spacing * Math.max(0, text.length - 1);
  return w;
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
    let tw = runWidth(run, token);

    if (currentWidth + tw > maxWidth && currentLine.length > 0) {
      flushLine();
      // Strip the leading space that was attached to this token — it would
      // render as visible indentation at the start of the new line.
      if (token.charCodeAt(0) === 32) {
        token = token.slice(1);
        if (!token) return;
        tw = runWidth(run, token);
      }
    }

    const last = currentLine[currentLine.length - 1];
    if (
      last &&
      last.font === run.font &&
      last.fontVi === run.fontVi &&
      last.size === run.size &&
      last.color === run.color &&
      last.opacity === run.opacity &&
      last.spacing === run.spacing &&
      last.hyperlink === run.hyperlink &&
      last.textDecoration === run.textDecoration
    ) {
      currentLine[currentLine.length - 1] = { ...last, text: last.text + token };
    } else {
      currentLine.push({ ...run, text: token });
    }
    currentWidth += tw;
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
        // Attach the space to the next word so it contributes to that word's
        // width measurement.  pushToken strips it when starting a new line.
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
