"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

  // src/code.ts
  figma.showUI(__html__, { width: 320, height: 200 });
  function selectedFrameCount() {
    return figma.currentPage.selection.filter(
      (n) => n.type === "FRAME" || n.type === "COMPONENT" || n.type === "INSTANCE"
    ).length;
  }
  function sendSelection() {
    figma.ui.postMessage({ type: "selection", count: selectedFrameCount() });
  }
  sendSelection();
  figma.on("selectionchange", sendSelection);
  figma.ui.onmessage = async (msg) => {
    var _a;
    if (msg.type !== "run") return;
    const pngScale = (_a = msg.scale) != null ? _a : 2;
    try {
      const frames = figma.currentPage.selection.filter(
        (n) => n.type === "FRAME" || n.type === "COMPONENT" || n.type === "INSTANCE"
      );
      if (frames.length === 0) {
        figma.ui.postMessage({ type: "error", message: "Select at least one frame." });
        return;
      }
      const payloads = [];
      for (const frame of frames) {
        payloads.push(await buildFramePayload(frame, pngScale));
      }
      figma.ui.postMessage({ type: "export", frames: payloads });
    } catch (e) {
      figma.ui.postMessage({ type: "error", message: String(e) });
    }
  };
  function isEffectivelyVisible(node, frame) {
    let n = node;
    while (n && n !== frame.parent) {
      if ("visible" in n && !n.visible) return false;
      n = n.parent;
    }
    return true;
  }
  async function buildFramePayload(frame, pngScale) {
    var _a;
    const frameWidth = frame.width;
    const frameHeight = frame.height;
    const texts = [];
    const textNodes = frame.findAll((n) => n.type === "TEXT").filter((t) => isEffectivelyVisible(t, frame));
    for (const t of textNodes) {
      texts.push(extractTextBox(frame, t));
    }
    const prevOpacity = /* @__PURE__ */ new Map();
    try {
      for (const t of textNodes) {
        prevOpacity.set(t.id, (_a = t.opacity) != null ? _a : 1);
        try {
          t.opacity = 0;
        } catch (_) {
        }
      }
      const png = await frame.exportAsync({
        format: "PNG",
        constraint: { type: "SCALE", value: pngScale }
      });
      return {
        name: frame.name,
        width: frameWidth,
        height: frameHeight,
        pngScale,
        png: Array.from(png),
        texts
      };
    } finally {
      for (const t of textNodes) {
        const o = prevOpacity.get(t.id);
        if (o !== void 0) {
          try {
            t.opacity = o;
          } catch (_) {
          }
        }
      }
    }
  }
  function extractTextBox(frame, t) {
    var _a, _b, _c, _d, _e;
    const fa = frame.absoluteTransform;
    const ta = t.absoluteTransform;
    const x = ta[0][2] - fa[0][2];
    const y = ta[1][2] - fa[1][2];
    const bulletMap = buildBulletMap(t);
    const styled = t.getStyledTextSegments([
      "fontName",
      "fontSize",
      "fills",
      "letterSpacing",
      "hyperlink",
      "textDecoration",
      "textCase"
    ]);
    const nodeOpacity = (_a = t.opacity) != null ? _a : 1;
    const segments = [];
    for (const s of styled) {
      const fontName = s.fontName;
      const weight = styleToWeight(fontName.style);
      const italic = /italic/i.test(fontName.style);
      const fill = s.fills.find((f) => f.type === "SOLID");
      const color = fill ? fill.color : { r: 0, g: 0, b: 0 };
      const fillOpacity = fill ? (_b = fill.opacity) != null ? _b : 1 : 1;
      const opacity = fillOpacity * nodeOpacity;
      const ls = s.letterSpacing;
      const hl = s.hyperlink;
      const tc = (_c = s.textCase) != null ? _c : "ORIGINAL";
      const baseProps = {
        fontSize: s.fontSize,
        weight,
        italic,
        color,
        opacity,
        letterSpacing: { value: ls.value, unit: ls.unit === "PERCENT" ? "PERCENT" : "PIXELS" },
        start: s.start,
        end: s.end
      };
      const bulletPositions = [...bulletMap.entries()].filter(([pos]) => pos >= s.start && pos < s.end).sort((a, b) => a[0] - b[0]);
      let cursor = s.start;
      const rawText = s.characters;
      for (const [pos, bullet] of bulletPositions) {
        if (pos > cursor) {
          segments.push(__spreadProps(__spreadValues({}, baseProps), {
            text: applyTextCase(rawText.slice(cursor - s.start, pos - s.start), tc),
            hyperlink: (hl == null ? void 0 : hl.type) === "URL" ? hl.value : null,
            textDecoration: (_d = s.textDecoration) != null ? _d : "NONE"
          }));
        }
        segments.push(__spreadProps(__spreadValues({}, baseProps), {
          text: bullet,
          hyperlink: null,
          textDecoration: "NONE"
        }));
        cursor = pos;
      }
      const remaining = rawText.slice(cursor - s.start);
      if (remaining) {
        segments.push(__spreadProps(__spreadValues({}, baseProps), {
          text: applyTextCase(remaining, tc),
          hyperlink: (hl == null ? void 0 : hl.type) === "URL" ? hl.value : null,
          textDecoration: (_e = s.textDecoration) != null ? _e : "NONE"
        }));
      }
    }
    const lh = t.lineHeight;
    return {
      x,
      y,
      width: t.width,
      height: t.height,
      // WIDTH_AND_HEIGHT = auto-expanding single-line box — must never word-wrap in PDF.
      noWrap: t.textAutoResize === "WIDTH_AND_HEIGHT",
      characters: t.characters,
      segments,
      lineHeight: lh.unit === "AUTO" ? { unit: "AUTO", value: 0 } : { unit: lh.unit, value: lh.value },
      alignH: t.textAlignHorizontal,
      alignV: t.textAlignVertical
    };
  }
  function buildBulletMap(t) {
    const chars = t.characters;
    if (!chars) return /* @__PURE__ */ new Map();
    const listSegs = t.getStyledTextSegments(["listOptions"]);
    const getListTypeAt = (idx) => {
      for (const s of listSegs) {
        if (idx >= s.start && idx < s.end) return s.listOptions.type;
      }
      return "NONE";
    };
    const map = /* @__PURE__ */ new Map();
    let orderedCounter = 1;
    let prevWasOrdered = false;
    const processParagraphStart = (idx) => {
      if (idx >= chars.length) return;
      const type = getListTypeAt(idx);
      if (type === "UNORDERED") {
        map.set(idx, "\u2022 ");
        prevWasOrdered = false;
      } else if (type === "ORDERED") {
        if (!prevWasOrdered) orderedCounter = 1;
        map.set(idx, `${orderedCounter}. `);
        orderedCounter++;
        prevWasOrdered = true;
      } else {
        if (prevWasOrdered) orderedCounter = 1;
        prevWasOrdered = false;
      }
    };
    processParagraphStart(0);
    for (let i = 0; i < chars.length; i++) {
      if (chars[i] === "\n") processParagraphStart(i + 1);
    }
    return map;
  }
  function applyTextCase(text, tc) {
    switch (tc) {
      case "UPPER":
        return text.toUpperCase();
      case "LOWER":
        return text.toLowerCase();
      case "TITLE":
        return text.replace(/\b\w/g, (c) => c.toUpperCase());
      case "SMALL_CAPS":
        return text.toUpperCase();
      // approximate — no true small-caps in pdf-lib
      default:
        return text;
    }
  }
  function styleToWeight(style) {
    const s = style.toLowerCase();
    if (s.includes("thin")) return 100;
    if (s.includes("extra light") || s.includes("extralight")) return 200;
    if (s.includes("light")) return 300;
    if (s.includes("medium")) return 500;
    if (s.includes("semi bold") || s.includes("semibold")) return 600;
    if (s.includes("extra bold") || s.includes("extrabold")) return 800;
    if (s.includes("black")) return 900;
    if (s.includes("bold")) return 700;
    return 400;
  }
})();
