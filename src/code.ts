import { FramePayload, TextBox, Segment, Weight, MsgToUI } from "./types";

figma.showUI(__html__, { width: 320, height: 200 });

function selectedFrameCount(): number {
  return figma.currentPage.selection.filter(
    (n) => n.type === "FRAME" || n.type === "COMPONENT" || n.type === "INSTANCE"
  ).length;
}

function sendSelection() {
  figma.ui.postMessage({ type: "selection", count: selectedFrameCount() } satisfies MsgToUI);
}

sendSelection();
figma.on("selectionchange", sendSelection);

figma.ui.onmessage = async (msg: { type: string; scale?: number }) => {
  if (msg.type !== "run") return;
  const pngScale = msg.scale ?? 2;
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
      payloads.push(await buildFramePayload(frame, pngScale));
    }

    figma.ui.postMessage({ type: "export", frames: payloads } satisfies MsgToUI);
  } catch (e) {
    figma.ui.postMessage({ type: "error", message: String(e) } satisfies MsgToUI);
  }
};

// True only if the node and every ancestor up to (and including) the frame are
// visible. Figma's raster export already omits hidden layers, so the text layer
// must match — otherwise hidden text would become selectable in the PDF.
function isEffectivelyVisible(node: SceneNode, frame: FrameNode): boolean {
  let n: BaseNode | null = node;
  while (n && n !== frame.parent) {
    if ("visible" in n && !(n as SceneNode).visible) return false;
    n = n.parent;
  }
  return true;
}

async function buildFramePayload(frame: FrameNode, pngScale: number): Promise<FramePayload> {
  // Read dimensions BEFORE touching anything — auto-layout frames recompute
  // when children change, so we capture the true design dimensions up front.
  const frameWidth = frame.width;
  const frameHeight = frame.height;

  const texts: TextBox[] = [];
  const textNodes = (frame.findAll((n) => n.type === "TEXT") as TextNode[])
    .filter((t) => isEffectivelyVisible(t, frame));

  // 1) collect text geometry BEFORE making any changes
  for (const t of textNodes) {
    texts.push(extractTextBox(frame, t));
  }

  // 2) make text invisible for raster export, then restore
  // We use opacity=0 instead of visible=false. Setting visible=false removes a
  // node from auto-layout, causing its containing "hug" frame to shrink and its
  // siblings (e.g. a divider line below the header) to shift up — so the raster
  // would capture the divider at the wrong position. opacity=0 keeps the node
  // in the layout, preserving all frame sizes and sibling positions.
  const prevOpacity = new Map<string, number>();
  try {
    for (const t of textNodes) {
      prevOpacity.set(t.id, t.opacity ?? 1);
      // nested instance children may throw on property set
      try { t.opacity = 0; } catch (_) {}
    }
    const png = await frame.exportAsync({
      format: "PNG",
      constraint: { type: "SCALE", value: pngScale },
    });
    return {
      name: frame.name,
      width: frameWidth,
      height: frameHeight,
      pngScale: pngScale,
      png: Array.from(png),
      texts,
    };
  } finally {
    for (const t of textNodes) {
      const o = prevOpacity.get(t.id);
      if (o !== undefined) { try { t.opacity = o; } catch (_) {} }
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
    "fontName", "fontSize", "fills", "letterSpacing", "hyperlink",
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
    const opacity = fillOpacity * nodeOpacity;
    const ls = s.letterSpacing as LetterSpacing;
    const hl = s.hyperlink as { type: "URL" | "NODE"; value: string } | null;
    segments.push({
      text: s.characters,
      fontSize: s.fontSize as number,
      weight,
      italic,
      color,
      opacity,
      letterSpacing: { value: ls.value, unit: ls.unit === "PERCENT" ? "PERCENT" : "PIXELS" },
      hyperlink: hl?.type === "URL" ? hl.value : null,
      start: s.start,
      end: s.end,
    });
  }

  const lh = t.lineHeight as LineHeight;
  return {
    x, y,
    width: t.width,
    height: t.height,
    // WIDTH_AND_HEIGHT = auto-expanding single-line box — must never word-wrap in PDF.
    noWrap: t.textAutoResize === "WIDTH_AND_HEIGHT",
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
