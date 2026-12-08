// Unicode coverage of the bundled subsets. Pure functions with no font bytes,
// so both the sandbox (to decide which layers can be real text) and the UI (to
// route characters) can use them.

// Vietnamese subset (from the fontsource unicode-range for "vietnamese").
export function isVietnamese(cp: number): boolean {
  return (cp >= 0x0102 && cp <= 0x0103) ||
    (cp >= 0x0110 && cp <= 0x0111) ||
    (cp >= 0x0128 && cp <= 0x0129) ||
    (cp >= 0x0168 && cp <= 0x0169) ||
    (cp >= 0x01A0 && cp <= 0x01A1) ||
    (cp >= 0x01AF && cp <= 0x01B0) ||
    cp === 0x0300 || cp === 0x0301 ||
    (cp >= 0x0303 && cp <= 0x0304) ||
    (cp >= 0x0308 && cp <= 0x0309) ||
    cp === 0x0323 || cp === 0x0329 ||
    (cp >= 0x1EA0 && cp <= 0x1EF9) ||
    cp === 0x20AB;
}

// Latin subset (from the fontsource unicode-range for "latin").
export function isLatin(cp: number): boolean {
  return (cp >= 0x0000 && cp <= 0x00FF) ||
    cp === 0x0131 ||
    (cp >= 0x0152 && cp <= 0x0153) ||
    (cp >= 0x02BB && cp <= 0x02BC) ||
    cp === 0x02C6 || cp === 0x02DA || cp === 0x02DC ||
    cp === 0x0304 || cp === 0x0308 || cp === 0x0329 ||
    (cp >= 0x2000 && cp <= 0x206F) ||
    cp === 0x20AC || cp === 0x2122 ||
    cp === 0x2191 || cp === 0x2193 ||
    cp === 0x2212 || cp === 0x2215 ||
    cp === 0xFEFF || cp === 0xFFFD;
}

/**
 * Why a string can't be real text in a family, or null if it can.
 * - "vietnamese": it has Vietnamese characters and the family has no Vietnamese subset.
 * - "glyphs": it has characters outside every bundled subset (CJK, arrows, emoji…).
 */
export function coverageProblem(text: string, familyHasVietnamese: boolean): "vietnamese" | "glyphs" | null {
  let problem: "vietnamese" | "glyphs" | null = null;
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (isLatin(cp)) continue;
    if (isVietnamese(cp)) {
      if (!familyHasVietnamese) problem = "vietnamese";
      continue;
    }
    return "glyphs";
  }
  return problem;
}
