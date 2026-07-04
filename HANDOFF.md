# TrueText PDF — Figma Plugin Handoff

A Figma plugin that exports selected frames as a single PDF with **real, selectable/searchable text** (not outlined). Each page = a raster PNG background (frame with text hidden) + a real text layer drawn on top for selectability.

## Status: working

Latest build passes. Fonts render correctly, small file size, Vietnamese works, hidden layers excluded, unsupported glyphs (e.g. ↗) no longer draw broken boxes.

---

## Architecture

Figma plugins run two threads:

- **Sandbox** (`src/code.ts`) — only has the Figma API. Reads text geometry + styles, hides text nodes, exports the frame as a PNG, restores visibility. Posts a `FramePayload[]` to the UI.
- **UI iframe** (`src/ui.ts`) — has DOM/fetch/pdf-lib. Receives payloads, assembles the PDF with pdf-lib + fontkit, triggers download.

Shared types in `src/types.ts`. Layout math in `src/layout.ts`. Font bytes in `src/fonts.ts`.

Build: `npm run build` (esbuild via `esbuild.config.js`). `npm run watch` for dev.
esbuild inlines `ui.bundle.js` into `dist/ui.html` (single self-contained file) and inlines font bytes via the **binary loader** (`.woff` → `Uint8Array`). Manifest `main: dist/code.js`, `ui: dist/ui.html`.

---

## Font pipeline — the hard-won decisions

The font journey went through many dead ends. **Current working setup: woff1 (latin + vietnamese subsets) + `subset: true`.**

### Format comparison (settled)
| Format | Subsetting | Speed in Figma webview | Verdict |
|--------|-----------|----------------------|---------|
| woff2 | correct | **hangs** — fontkit's pure-JS Brotli decoder is too slow in the webview | unusable |
| OTF (CFF) | drops non-Latin glyphs (Vietnamese broke → "C c C c") | fast | broken for VN content |
| **woff1** | **correct** | **fast** (zlib/tinyInflate) | **chosen** |

### Why these specifics
- **woff1 + `subset: true`** = only used glyphs embedded → small PDF (~5–15KB per used weight vs ~330KB full).
- fontkit's TTF/glyf subsetter garbles Inter **v4** static TTFs (glyph-ID remap bug; text content correct but visual glyphs wrong). fontkit's CFF path and woff1 path don't have this bug.
- **Variable fonts don't work** — fontkit/pdf-lib can't select a weight axis; all weights render as Regular.
- Fonts sourced from `@fontsource/inter` (npm, already a devDependency). Files at `node_modules/@fontsource/inter/files/inter-{latin,vietnamese}-{weight}-{normal,italic}.woff`.

### Two subsets per weight/style
`@fontsource/inter` splits Inter into unicode-range subsets. We import **two** per weight/style:
- `latin` — U+0000-00FF + common punctuation/symbols (see `isLatin` in layout.ts for exact ranges).
- `vietnamese` — U+1EA0-1EF9 precomposed block + U+0102/0110/01A0/01AF/20AB etc.

`fonts.ts` returns a `FontPair { la, vi }`. `ui.ts` embeds both per `(weight, italic)` key.

### Character routing
`segmentByFont(text)` (in layout.ts) splits a string into runs of `CharKind`:
- `"la"` → draw with latin font
- `"vi"` → draw with vietnamese font
- `"skip"` → **no glyph in any subset** (e.g. ↗ U+2197). Advance cursor by latin fallback width but **don't draw** (avoids `.notdef` box over the raster; the glyph is already in the PNG).

Both `runWidth()` (measurement) and `drawRoutedRun()` (drawing) use `segmentByFont`.

**If a new unsupported glyph appears mid-line and causes drift:** add its code point to `isLatin`/`isVietnamese`, or import another fontsource subset (greek, cyrillic, latin-ext) the same way.

---

## Layout math (`src/layout.ts`)

PDF coords are y-up from bottom-left; Figma is y-down from top-left. `toPdfY` converts.

- **Line height**: Figma's explicit PIXELS/PERCENT values are passed through verbatim (`resolveLineHeight`). Only AUTO uses font metrics, capped at 1.3× fontSize (falls back to 1.2× if the font reports inflated OS/2 win* metrics).
- **First baseline** (`firstBaselineY`): `box.y + topPad + halfLeading + ascent`, with `ascent` capped at 0.85×lineHeight and `emHeight` capped at lineHeight to survive inflated font metrics. `topPad` handles vertical align (TOP/CENTER/BOTTOM).
- **Wrapping** (`wrapRuns`): greedy word-wrap. Walks char-by-char (no regex — Write tool corrupts `\n` in regex, and ES2017 target rejects lookbehind). Splits on space / LF / U+2028. Leading space is stripped when a token starts a new line (fixes the visible-indent bug). Uses `runWidth` for correct per-font measurement.
- **noWrap**: text nodes with `textAutoResize === "WIDTH_AND_HEIGHT"` auto-size to content and must never wrap → `ui.ts` passes `maxWidth = Infinity` for these. Flag lives on `TextBox.noWrap`, set in code.ts.

---

## Text extraction (`src/code.ts`)

- Position: computed from `absoluteTransform` deltas (text abs − frame abs).
- Styles via `getStyledTextSegments(["fontName","fontSize","fills","letterSpacing"])`. **`opacity` is NOT a valid property name for that API** — read node-level `t.opacity` separately.
- **Opacity** per segment = `fill.opacity × node.opacity` (SolidPaint layer opacity × TextNode opacity).
- **Weight** mapped from Figma style string via `styleToWeight` (thin=100 … black=900).
- **Hidden layers excluded**: `isEffectivelyVisible(node, frame)` walks ancestors up to the frame; any hidden node/ancestor → skipped. Matches Figma's raster export which already omits hidden layers.
- Raster: hide all (visible) text nodes → `frame.exportAsync` PNG at `PNG_SCALE = 2` → restore.

---

## Files

- `src/code.ts` — sandbox: extract geometry/styles + raster PNG
- `src/ui.ts` — UI: embed fonts, assemble & download PDF
- `src/layout.ts` — coords, line height, baseline, wrapping, font routing
- `src/fonts.ts` — woff1 imports (latin+vietnamese × 9 weights × 2 styles), `getInterFont` → `FontPair`
- `src/types.ts` — shared interfaces
- `esbuild.config.js` — build + font binary loader + html inline
- `manifest.json` — `networkAccess.allowedDomains: ["none"]` (fonts bundled, no network)

**Note:** `fonts/` dir still contains leftover Inter OTF/TTF files from earlier attempts — no longer imported (fonts now come from `node_modules/@fontsource/inter`). Safe to delete. The git status shows OTF/TTF churn from those experiments.

---

## Known limitations / next ideas

- Only **Inter** supported (v1 scope). Other fonts would need their own bundled subsets + weight mapping.
- Non-Latin/non-Vietnamese scripts (CJK, Arabic, Cyrillic, Greek) are `skip` → visible in raster, not selectable. Add fontsource subsets to extend.
- `PNG_SCALE = 2` is hardcoded; UI has a scale selector but it's plumbed as a message field — verify it's actually wired to `PNG_SCALE` if you touch this.
- `skip` glyphs use latin fallback advance width — fine for end-of-line icons, could drift mid-line.

---

## Test asset

User's own resume (2-page, English + Vietnamese "Cốc Cốc" / "Hà Nội", ↗ arrow, varied weights). Export test PDFs land at `C:\Users\ducda\Desktop\Temp\1.pdf`.
