export const PERSONAL_ITEM_CATEGORY_VALUES = [
  "books",
  "films",
  "music",
  "places",
  "memories",
  "other",
] as const;

export const PERSONAL_ITEM_CATEGORIES = [
  { value: "books", label: "Books" },
  { value: "films", label: "Films / TV" },
  { value: "music", label: "Music" },
  { value: "places", label: "Places / travel" },
  { value: "memories", label: "Memories / milestones" },
  { value: "other", label: "Other" },
] as const;

export type PersonalItemCategory = (typeof PERSONAL_ITEM_CATEGORIES)[number]["value"];

export function isAllowedPersonalItemUrl(value: string) {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
