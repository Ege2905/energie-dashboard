import type { Land } from "./karte.ts";

/** Andere Namen, unter denen man ein Land sucht. */
const auch: Record<string, string> = {
  USA: "USA Amerika", GBR: "Großbritannien England Schottland UK", NLD: "Holland", CZE: "Tschechische Republik", MMR: "Birma Burma", CIV: "Côte d’Ivoire", BLR: "Weißrussland",
  COD: "Demokratische Republik Kongo", COG: "Republik Kongo", ARE: "VAE Dubai Emirate", TUR: "Türkiye", SWZ: "Swasiland", KOR: "Republik Korea", CPV: "Cabo Verde", PSE: "Gaza Westjordanland",
};

/** Ohne Akzente und Großbuchstaben. „Turkei“ findet so auch die Türkei. */
const einfach = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Alphabetisch. Namen, die mit dem Suchwort beginnen, stehen oben. */
export function suche<T extends Pick<Land, "id" | "name">>(laender: T[], text: string): T[] {
  const wort = einfach(text);
  const rang = (land: T) => {
    const namen = einfach(`${land.name} ${auch[land.id] ?? ""}`);
    if (namen.startsWith(wort)) return 0;
    return namen.split(/[\s-]+/).some((teil) => teil.startsWith(wort)) ? 1 : namen.includes(wort) ? 2 : 3;
  };
  return laender
    .map((land) => ({ land, rang: rang(land) }))
    .filter((t) => t.rang < 3)
    .sort((a, b) => a.rang - b.rang || a.land.name.localeCompare(b.land.name, "de"))
    .map((t) => t.land);
}
