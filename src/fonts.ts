import type { Weight } from "./types";

// Per-variant cache: "Family:weight:i|n" -> woff2 bytes
const cache = new Map<string, Uint8Array>();
// Per-URL cache so two weights that share a file (rare) don't double-fetch
const urlCache = new Map<string, Uint8Array>();

/**
 * Fetch a font from Google Fonts for a given family, weight, and style.
 *
 * Flow:
 *   1. Hit fonts.googleapis.com/css2 to get the @font-face CSS for the variant.
 *   2. Parse the last fonts.gstatic.com URL from the CSS (the "latin" subset block).
 *   3. Fetch the woff2 file from fonts.gstatic.com.
 *   4. Return the bytes — @pdf-lib/fontkit supports woff2 natively (built-in Brotli).
 *
 * To support any Google Font later, swap "Inter" for the family name from the text node.
 */
export async function getGoogleFont(
  family: string,
  weight: Weight,
  italic: boolean
): Promise<Uint8Array> {
  const cacheKey = `${family}:${weight}:${italic ? "i" : "n"}`;
  const hit = cache.get(cacheKey);
  if (hit) return hit;

  // Build the CSS API URL for this exact variant.
  // Use ital,wght axis to get the correct slice even for italic.
  const ital = italic ? 1 : 0;
  const apiUrl = italic
    ? `https://fonts.googleapis.com/css2?family=${enc(family)}:ital,wght@1,${weight}&display=swap`
    : `https://fonts.googleapis.com/css2?family=${enc(family)}:wght@${weight}&display=swap`;

  const cssRes = await fetch(apiUrl);
  if (!cssRes.ok) {
    throw new Error(`Google Fonts CSS fetch failed (${cssRes.status}) for ${family} ${weight}${italic ? " italic" : ""}`);
  }
  const css = await cssRes.text();

  // The CSS response contains one @font-face block per unicode range.
  // The last fonts.gstatic.com URL is the "latin" (base Latin) subset, which is
  // sufficient for most PDF content. pdf-lib subsets it further to used glyphs only.
  const fontUrl = parseLastGstaticUrl(css);
  if (!fontUrl) {
    throw new Error(`No font URL found in Google Fonts response for ${family} ${weight}. CSS snippet: ${css.slice(0, 200)}`);
  }

  let bytes = urlCache.get(fontUrl);
  if (!bytes) {
    const fontRes = await fetch(fontUrl);
    if (!fontRes.ok) {
      throw new Error(`Font file fetch failed (${fontRes.status}): ${fontUrl}`);
    }
    bytes = new Uint8Array(await fontRes.arrayBuffer());
    urlCache.set(fontUrl, bytes);
  }

  cache.set(cacheKey, bytes);
  return bytes;
}

// Walk the CSS string looking for url(...) values that come from fonts.gstatic.com.
// Returns the last one found (Google Fonts puts the base Latin block last).
function parseLastGstaticUrl(css: string): string | null {
  let last: string | null = null;
  let pos = 0;
  while (pos < css.length) {
    const open = css.indexOf("url(", pos);
    if (open === -1) break;
    const close = css.indexOf(")", open);
    if (close === -1) break;
    let url = css.slice(open + 4, close).trim();
    // Strip surrounding single or double quotes
    if (url.length >= 2) {
      const q = url[0];
      if ((q === '"' || q === "'") && url[url.length - 1] === q) {
        url = url.slice(1, -1);
      }
    }
    if (url.indexOf("fonts.gstatic.com") !== -1) {
      last = url;
    }
    pos = close + 1;
  }
  return last;
}

function enc(s: string): string {
  return encodeURIComponent(s);
}

// Convenience alias used by the rest of the codebase.
export async function getInterFont(weight: Weight, italic: boolean): Promise<Uint8Array> {
  return getGoogleFont("Inter", weight, italic);
}
