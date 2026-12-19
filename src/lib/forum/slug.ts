/** URL slugs for forum topics ("{slug}-{id}"), Turkish and Russian titles transliterated. Pure. */
const MAP: Record<string, string> = {
  ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u",
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

export function slugify(title: string, max = 60): string {
  const out = title
    .toLowerCase()
    .replace(/i̇/g, "i")
    .replace(/[\p{L}]/gu, (c) => MAP[c] ?? c.normalize("NFD").replace(/[\u0300-\u036f]/g, ""))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return out.slice(0, max).replace(/-+$/g, "") || "konu";
}

/** "{slug}-{id}" -> id (the id never contains "-"). */
export function topicIdOf(segment: string): string {
  return segment.slice(segment.lastIndexOf("-") + 1);
}

export const topicSegment = (slug: string, id: string): string => `${slug}-${id}`;
