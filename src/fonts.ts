import type { Weight } from "./types";

// Cache by "weight-italic"
const cache = new Map<string, Uint8Array>();

// Variable-font TTFs on the google/fonts mirror (CORS: * on raw.githubusercontent).
const INTER_ROMAN =
  "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz,wght%5D.ttf";
const INTER_ITALIC =
  "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter-Italic%5Bopsz,wght%5D.ttf";

// Cache the raw variable font bytes so we only fetch once per axis direction.
const variableCache = new Map<string, Uint8Array>();

export async function getInterFont(weight: Weight, italic: boolean): Promise<Uint8Array> {
  const key = `${weight}-${italic ? "i" : "n"}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const url = italic ? INTER_ITALIC : INTER_ROMAN;
  const varKey = italic ? "italic" : "roman";

  let variableTtf = variableCache.get(varKey);
  if (!variableTtf) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`font fetch failed: ${res.status} ${url}`);
    variableTtf = new Uint8Array(await res.arrayBuffer());
    variableCache.set(varKey, variableTtf);
  }

  // Variable font instancing: create a static instance at the requested weight.
  // fontkit (bundled with @pdf-lib/fontkit) supports variable fonts via getVariation(),
  // but does not expose a re-serialization path. So we embed the full variable TTF and
  // accept that pdf-lib uses the default axis value (Regular weight) for rendering weight.
  // Visual weight fidelity comes from the raster background; the real text layer primarily
  // exists for selectability/searchability. Switch to bundled static TTFs (option 1 in
  // the spec) when weight fidelity in the text layer matters.
  const staticTtf = variableTtf;

  cache.set(key, staticTtf);
  return staticTtf;
}
