export type Weight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

export interface Segment {
  text: string;
  fontSize: number;
  weight: Weight;
  italic: boolean;
  color: { r: number; g: number; b: number }; // 0..1
  opacity: number;  // fill.opacity * node.opacity, 0..1
  letterSpacing: { value: number; unit: "PIXELS" | "PERCENT" };
  hyperlink: string | null; // URL from Figma hyperlink; null if none or NODE-type
  textDecoration: "NONE" | "UNDERLINE" | "STRIKETHROUGH";
  start: number;
  end: number;
}

export interface TextBox {
  x: number;        // left, relative to frame, px
  y: number;        // top, relative to frame, px
  width: number;
  height: number;
  noWrap: boolean;  // true when textAutoResize === "WIDTH_AND_HEIGHT" — never wrap
  characters: string;
  segments: Segment[];
  lineHeight: { unit: "PIXELS" | "PERCENT" | "AUTO"; value: number };
  alignH: "LEFT" | "CENTER" | "RIGHT" | "JUSTIFIED";
  alignV: "TOP" | "CENTER" | "BOTTOM";
}

export interface FramePayload {
  name: string;
  width: number;     // px
  height: number;    // px
  pngScale: number;  // e.g. 2
  png: number[];     // PNG bytes (Uint8Array serialized as array for postMessage)
  texts: TextBox[];
}

export type MsgToUI =
  | { type: "export"; frames: FramePayload[] }
  | { type: "error"; message: string }
  | { type: "selection"; count: number };

export type MsgToCode =
  | { type: "ready" }
  | { type: "done" }
  | { type: "error"; message: string };
