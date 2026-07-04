import { PDFDocument, PDFPage, PDFArray, PDFName, PDFString, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { getInterFont } from "./fonts";
import { FramePayload, MsgToUI, Weight } from "./types";
import {
  toPdfY,
  resolveLineHeight,
  firstBaselineY,
  letterSpacingPx,
  wrapRuns,
  alignedX,
  segmentByFont,
  runWidth,
  PlacedRun,
} from "./layout";
import type { PDFFont } from "pdf-lib";

const statusEl = document.getElementById("status")!;
const runBtn = document.getElementById("run") as HTMLButtonElement;
const scaleEl = document.getElementById("scale") as HTMLSelectElement;
const counterEl = document.getElementById("counter")!;

let currentFrameCount = 0;

function status(msg: string, isError = false) {
  statusEl.textContent = msg;
  statusEl.className = isError ? "error" : "";
}

function updateSelection(count: number) {
  currentFrameCount = count;
  if (count === 0) {
    counterEl.innerHTML = "";
    runBtn.disabled = true;
    runBtn.textContent = "Choose at least 1 frame to export";
  } else {
    counterEl.innerHTML = `<span>${count} frame${count === 1 ? "" : "s"} selected</span>`;
    runBtn.disabled = false;
    runBtn.textContent = "Export as PDF";
  }
}

runBtn.onclick = () => {
  const scale = parseInt(scaleEl.value, 10);
  status("Reading frames...");
  runBtn.disabled = true;
  parent.postMessage({ pluginMessage: { type: "run", scale } }, "*");
};

window.onmessage = async (e: MessageEvent) => {
  const msg = e.data?.pluginMessage as MsgToUI | undefined;
  if (!msg) return;

  if (msg.type === "selection") {
    updateSelection(msg.count);
    return;
  }

  if (msg.type === "error") {
    status("Error: " + msg.message, true);
    updateSelection(currentFrameCount);
    return;
  }

  if (msg.type !== "export") return;

  try {
    await buildPdf(msg.frames);
    status("Done.");
  } catch (err) {
    status("Error: " + String(err), true);
  } finally {
    updateSelection(currentFrameCount);
  }
};

// Draw a run, routing each character to latin or vietnamese font.
// Returns the new X position after drawing.
function drawRoutedRun(
  page: PDFPage,
  run: PlacedRun,
  startX: number,
  y: number
): number {
  if (!run.text) return startX;

  let x = startX;
  for (const seg of segmentByFont(run.text)) {
    if (!seg.text) continue;
    const font = seg.kind === "vi" ? run.fontVi : run.font;
    // "skip" = no glyph in any bundled subset (e.g. ↗). Advance the cursor using
    // the latin fallback advance so later text stays aligned, but do NOT draw —
    // drawing would render a .notdef box over the raster. The raster already
    // shows the real glyph.
    if (seg.kind !== "skip") {
      page.drawText(seg.text, {
        x,
        y,
        size: run.size,
        font,
        color: rgb(run.color.r, run.color.g, run.color.b),
        opacity: run.opacity,
        characterSpacing: run.spacing,
      });
    }
    x += font.widthOfTextAtSize(seg.text, run.size) +
      run.spacing * Math.max(0, seg.text.length - 1);
  }
  return x;
}

async function buildPdf(frames: FramePayload[]) {
  status("Building PDF...");
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);

  // Embed latin + vietnamese woff1 per unique (weight, italic) combo.
  // woff1 uses zlib/tinyInflate — fast in Figma webview (no Brotli hang).
  // subset:true works correctly with fontsource woff1 files → small PDFs.
  const embeddedLa = new Map<string, PDFFont>();
  const embeddedVi = new Map<string, PDFFont>();

  const getFontPair = async (weight: Weight, italic: boolean): Promise<{ la: PDFFont; vi: PDFFont }> => {
    const key = `${weight}-${italic}`;
    let la = embeddedLa.get(key);
    let vi = embeddedVi.get(key);
    if (!la || !vi) {
      const bytes = getInterFont(weight, italic);
      la = await pdf.embedFont(bytes.la, { subset: true });
      vi = await pdf.embedFont(bytes.vi, { subset: true });
      embeddedLa.set(key, la);
      embeddedVi.set(key, vi);
    }
    return { la: la!, vi: vi! };
  };

  for (const frame of frames) {
    status(`Building page: ${frame.name}...`);
    const page = pdf.addPage([frame.width, frame.height]);

    // 1) Raster background — full-bleed at frame logical size.
    const pngImage = await pdf.embedPng(new Uint8Array(frame.png));
    page.drawImage(pngImage, { x: 0, y: 0, width: frame.width, height: frame.height });

    // 2) Real selectable text on top.
    for (const box of frame.texts) {
      if (box.segments.length === 0) continue;

      const runs: PlacedRun[] = [];
      for (const seg of box.segments) {
        const { la, vi } = await getFontPair(seg.weight, seg.italic);
        runs.push({
          text: seg.text,
          font: la,
          fontVi: vi,
          size: seg.fontSize,
          color: seg.color,
          opacity: seg.opacity,
          spacing: letterSpacingPx(seg),
          hyperlink: seg.hyperlink,
          textDecoration: seg.textDecoration,
        });
      }

      // noWrap = text box auto-sizes to content width — never wrap in PDF.
      const maxWidth = box.noWrap ? Infinity : box.width;
      const lines = wrapRuns(runs, maxWidth);

      // Line height from Figma's setting for the dominant (largest) font size.
      const dominantSeg = box.segments.reduce((a, b) =>
        b.fontSize > a.fontSize ? b : a
      );
      const { la: dominantFont } = await getFontPair(dominantSeg.weight, dominantSeg.italic);
      const lhPx = resolveLineHeight(box.lineHeight, dominantSeg.fontSize, dominantFont);

      let baselineY = firstBaselineY(
        box, dominantSeg.fontSize, dominantFont, lhPx, lines.length
      );

      for (const line of lines) {
        // Measure line width with correct per-character font routing.
        let lineWidth = 0;
        for (const run of line) {
          lineWidth += runWidth(run, run.text);
        }

        let runX = alignedX(box, lineWidth);
        const pdfY = toPdfY(frame.height, baselineY);

        for (const run of line) {
          const startX = runX;
          runX = drawRoutedRun(page, run, runX, pdfY);
          if (run.hyperlink) {
            addLink(page, startX, pdfY - run.size * 0.2, runX, pdfY + run.size * 0.8, run.hyperlink);
          }
          drawDecoration(page, run, startX, runX, pdfY);
        }

        baselineY += lhPx;
      }
    }
  }

  status("Saving PDF...");
  const bytes = await pdf.save();
  download(bytes, frames.length === 1 ? `${frames[0].name}.pdf` : "export.pdf");
}

// Draw underline or strikethrough for a run. pdf-lib has no built-in text
// decoration, so we manually draw a thin line at the correct y offset.
function drawDecoration(
  page: PDFPage,
  run: PlacedRun,
  x1: number,
  x2: number,
  baselineY: number
) {
  if (run.textDecoration === "NONE") return;
  const thickness = Math.max(0.5, run.size * 0.06);
  // Underline: slightly below baseline. Strikethrough: ~30% above baseline.
  const offsetY = run.textDecoration === "STRIKETHROUGH"
    ? run.size * 0.3
    : -(run.size * 0.1);
  page.drawLine({
    start: { x: x1, y: baselineY + offsetY },
    end:   { x: x2, y: baselineY + offsetY },
    thickness,
    color: rgb(run.color.r, run.color.g, run.color.b),
    opacity: run.opacity,
  });
}

// Add a PDF URI link annotation covering [x1,y1]→[x2,y2] (PDF y-up coords).
function addLink(page: PDFPage, x1: number, y1: number, x2: number, y2: number, url: string) {
  const annotRef = page.doc.context.register(
    page.doc.context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [x1, y1, x2, y2],
      Border: [0, 0, 0],
      A: {
        S: "URI",
        URI: PDFString.of(url),
      },
    })
  );
  let annots = page.node.get(PDFName.of("Annots")) as PDFArray | undefined;
  if (!annots) {
    annots = page.doc.context.obj([]) as PDFArray;
    page.node.set(PDFName.of("Annots"), annots);
  }
  annots.push(annotRef);
}

function download(bytes: Uint8Array, name: string) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
