import { FramePayload, TextBox, Segment, Weight, MsgToUI } from "./types";

const PNG_SCALE = 2; // background sharpness vs size; expose in UI later

figma.showUI(__html__, { width: 320, height: 180 });

figma.ui.onmessage = async (msg: { type: string }) => {
  if (msg.type !== "run") return;
  try {
    const frames = figma.currentPage.selection.filter(
      (n) => n.type === "FRAME" || n.type === "COMPONENT" || n.type === "INSTANCE"
    ) as FrameNode[];

    if (frames.length === 0) {
      figma.ui.postMessage({ type: "error", message: "Select at least one frame." } satisfies MsgToUI);
      return;
    }

    const payloads: FramePayload[] = [];
    for (const frame of frames) {
      payloads.push(await buildFramePayload(frame));
    }

    figma.ui.postMessage({ type: "export", frames: payloads } satisfies MsgToUI);
  } catch (e) {
    figma.ui.postMessage({ type: "error", message: String(e) } satisfies MsgToUI);
  }
};

async function buildFramePayload(frame: FrameNode): Promise<FramePayload> {
  const texts: TextBox[] = [];
  const textNodes = frame.findAll((n) => n.type === "TEXT") as TextNode[];

  // 1) collect text geometry BEFORE hiding
  for (const t of textNodes) {
    texts.push(extractTextBox(frame, t));
  }

  // 2) hide text, export raster background, restore
  const prevVisible = new Map<string, boolean>();
  try {
    for (const t of textNodes) {
      prevVisible.set(t.id, t.visible);
      // nested instance children may throw on set visible
      try { t.visible = false; } catch (_) {}
    }
    const png = await frame.exportAsync({
      format: "PNG",
      constraint: { type: "SCALE", value: PNG_SCALE },
    });
    return {
      name: frame.name,
      width: frame.width,
      height: frame.height,
      pngScale: PNG_SCALE,
      png: Array.from(png),
      texts,
    };
  } finally {
    for (const t of textNodes) {
      const v = prevVisible.get(t.id);
      if (v !== undefined) { try { t.visible = v; } catch (_) {} }
    }
  }
}

function extractTextBox(frame: FrameNode, t: TextNode): TextBox {
  // position relative to frame using absolute transforms
  const fa = frame.absoluteTransform;
  const ta = t.absoluteTransform;
  const x = ta[0][2] - fa[0][2];
  const y = ta[1][2] - fa[1][2];

  const segments: Segment[] = [];
  const styled = t.getStyledTextSegments([
    "fontName", "fontSize", "fills", "letterSpacing", "opacity",
  ]);
  // Node-level opacity multiplies every fill's opacity.
  const nodeOpacity = t.opacity ?? 1;
  for (const s of styled) {
    const fontName = s.fontName as FontName;
    const weight = styleToWeight(fontName.style);
    const italic = /italic/i.test(fontName.style);
    const fill = (s.fills as Paint[]).find((f) => f.type === "SOLID") as SolidPaint | undefined;
    const color = fill ? fill.color : { r: 0, g: 0, b: 0 };
    // SolidPaint.opacity is the fill layer opacity; multiply with node opacity.
    const fillOpacity = fill ? (fill.opacity ?? 1) : 1;
    const segmentOpacity = (s as any).opacity ?? 1; // per-character opacity (rare)
    const opacity = fillOpacity * nodeOpacity * segmentOpacity;
    const ls = s.letterSpacing as LetterSpacing;
    segments.push({
      text: s.characters,
      fontSize: s.fontSize as number,
      weight,
      italic,
      color,
      opacity,
      letterSpacing: { value: ls.value, unit: ls.unit === "PERCENT" ? "PERCENT" : "PIXELS" },
      start: s.start,
      end: s.end,
    });
  }

  const lh = t.lineHeight as LineHeight;
  return {
    x, y,
    width: t.width,
    height: t.height,
    characters: t.characters,
    segments,
    lineHeight:
      lh.unit === "AUTO"
        ? { unit: "AUTO", value: 0 }
        : { unit: lh.unit, value: lh.value },
    alignH: t.textAlignHorizontal,
    alignV: t.textAlignVertical,
  };
}

// Map Figma style strings to numeric weights.
function styleToWeight(style: string): Weight {
  const s = style.toLowerCase();
  if (s.includes("thin")) return 100;
  if (s.includes("extra light") || s.includes("extralight")) return 200;
  if (s.includes("light")) return 300;
  if (s.includes("medium")) return 500;
  if (s.includes("semi bold") || s.includes("semibold")) return 600;
  if (s.includes("extra bold") || s.includes("extrabold")) return 800;
  if (s.includes("black")) return 900;
  if (s.includes("bold")) return 700;
  return 400; // Regular
}
