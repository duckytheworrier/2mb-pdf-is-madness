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
  status("Fetching fonts...");

  // Collect all (weight, italic) combos needed across all frames.
  const needed = new Set<string>();
  for (const frame of frames) {
    for (const box of frame.texts) {
      for (const seg of box.segments) {
        needed.add(`${seg.weight}-${seg.italic}`);
      }
    }
  }

  // Pre-fetch all needed font variants (shares the variable-font download via cache).
  const fontBytes = new Map<string, Uint8Array>();
  for (const key of needed) {
    const [w, i] = key.split("-");
    fontBytes.set(key, await getInterFont(parseInt(w) as Weight, i === "true"));
  }

  status("Building PDF...");
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);

  // Embed once per unique font variant.
  const embedded = new Map<string, PDFFont>();
  const getFont = async (weight: Weight, italic: boolean): Promise<PDFFont> => {
    const key = `${weight}-${italic}`;
    let f = embedded.get(key);
    if (!f) {
      const bytes = fontBytes.get(key)!;
      f = await pdf.embedFont(bytes, { subset: true });
      embedded.set(key, f);
    }
    return f;
  };

  for (const frame of frames) {
    status(`Building page: ${frame.name}...`);
    const page = pdf.addPage([frame.width, frame.height]);

    // 1) Raster background — full-bleed, drawn at frame logical size.
    const pngImage = await pdf.embedPng(new Uint8Array(frame.png));
    page.drawImage(pngImage, {
      x: 0,
      y: 0,
      width: frame.width,
      height: frame.height,
    });

    // 2) Real text on top.
    for (const box of frame.texts) {
      // Build PlacedRun list for this text box.
      const runs: PlacedRun[] = [];
      for (const seg of box.segments) {
        const font = await getFont(seg.weight, seg.italic);
        runs.push({
          text: seg.text,
          font,
          size: seg.fontSize,
          color: seg.color,
          spacing: letterSpacingPx(seg),
        });
      }

      // Wrap runs to the box width.
      const lines = wrapRuns(runs, box.width);

      // Determine line height from the dominant (largest) font size.
      const dominantSize = Math.max(...box.segments.map((s) => s.fontSize));
      const dominantFont = await getFont(
        box.segments.find((s) => s.fontSize === dominantSize)?.weight ?? 400,
        box.segments.find((s) => s.fontSize === dominantSize)?.italic ?? false
      );
      const lhPx = resolveLineHeight(box.lineHeight, dominantSize, dominantFont);

      // First baseline Y in Figma coords.
      let baselineY = firstBaselineY(box, dominantSize, dominantFont, lhPx, lines.length);

      for (const line of lines) {
        // Measure line width for horizontal alignment.
        let lineWidth = 0;
        for (const run of line) {
          lineWidth += run.font.widthOfTextAtSize(run.text, run.size)
            + run.spacing * Math.max(0, run.text.length - 1);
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
            characterSpacing: run.spacing,
          });
          runX += run.font.widthOfTextAtSize(run.text, run.size)
            + run.spacing * Math.max(0, run.text.length - 1);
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
