/** Font files for one face (weight + style): Latin subset, plus Vietnamese when the family has it. */
export interface FaceFiles {
  la: Uint8Array;
  vi?: Uint8Array;
}

export type FontCategory = "sans" | "serif" | "mono";

/** What is bundled for one family, without the bytes. */
export interface FamilyInfo {
  category: FontCategory;
  vietnamese: boolean;  // has the Vietnamese subset
  faces: string[];      // "400-normal", "700-italic", …
}
