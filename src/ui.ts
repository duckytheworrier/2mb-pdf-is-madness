import { PDFDocument, rgb } from "pdf-lib";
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
  PlacedRun,
} from "./layout";
import type { PDFFont } from "pdf-lib";

const statusEl = document.getElementById("status")!;
const runBtn = document.getElementById("run") as HTMLButtonElement;
const scaleEl = document.getElementById("scale") as HTMLSelectElement;

function status(msg: string, isError = false) {
  statusEl.textContent = msg;
  statusEl.className = isError ? "error" : "";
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

  if (msg.type === "error") {
    status("Error: " + msg.message, true);
    runBtn.disabled = false;
    return;
  }

  if (msg.type !== "export") return;

  try {
    await buildPdf(msg.frames);
    status("Done.");
  } catch (err) {
    status("Error: " + String(err), true);
  } finally {
    runBtn.disabled = false;
  }
};

async function buildPdf(frames: FramePayload[]) {
  status("Building PDF...");
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);

  // Embed one PDFFont per unique (weight, italic) combo used in the document.
  // Fonts are bundled woff1 files — fontkit uses tinyInflate (zlib) to decode them,
  // which is far faster than the pure-JS Brotli decoder needed for woff2.
  const embedded = new Map<string, PDFFont>();
  const getFont = async (weight: Weight, italic: boolean): Promise<PDFFont> => {
    const key = `${weight}-${italic}`;
    let f = embedded.get(key);
    if (!f) {
      const bytes = getInterFont(weight, italic); // synchronous — bundled bytes
      f = await pdf.embedFont(bytes, { subset: true });
      embedded.set(key, f);
    }
    return f;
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

      // Build PlacedRun list for this text box.
      const runs: PlacedRun[] = [];
      for (const seg of box.segments) {
        const font = await getFont(seg.weight, seg.italic);
        runs.push({
          text: seg.text,
          font,
          size: seg.fontSize,
          color: seg.color,
          opacity: seg.opacity,
          spacing: letterSpacingPx(seg),
        });
      }

      // Wrap runs to the box width.
      const lines = wrapRuns(runs, box.width);

      // Line height based on the largest font size in this text box.
      const dominantSeg = box.segments.reduce((a, b) =>
        b.fontSize > a.fontSize ? b : a
      );
      const dominantFont = await getFont(dominantSeg.weight, dominantSeg.italic);
      const lhPx = resolveLineHeight(box.lineHeight, dominantSeg.fontSize, dominantFont);

      let baselineY = firstBaselineY(
        box, dominantSeg.fontSize, dominantFont, lhPx, lines.length
      );

      for (const line of lines) {
        // Measure line width for horizontal alignment.
        let lineWidth = 0;
        for (const run of line) {
          lineWidth +=
            run.font.widthOfTextAtSize(run.text, run.size) +
            run.spacing * Math.max(0, run.text.length - 1);
        }

        let runX = alignedX(box, lineWidth);
        const pdfY = toPdfY(frame.height, baselineY);

        for (const run of line) {
          if (!run.text) continue;
          page.drawText(run.text, {
            x: runX,
            y: pdfY,
            size: run.size,
            font: run.font,
            color: rgb(run.color.r, run.color.g, run.color.b),
            opacity: run.opacity,
            characterSpacing: run.spacing,
          });
          runX +=
            run.font.widthOfTextAtSize(run.text, run.size) +
            run.spacing * Math.max(0, run.text.length - 1);
        }

        baselineY += lhPx;
      }
    }
  }

  status("Saving PDF...");
  const bytes = await pdf.save();
  download(bytes, frames.length === 1 ? `${frames[0].name}.pdf` : "export.pdf");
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
