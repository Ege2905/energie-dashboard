import type { Land } from "./karte.ts";
import { gebiet } from "./sprache.ts";

/** Andere Namen, unter denen man ein Land sucht. */
const auch: Record<string, string> = {
  USA: "USA Amerika America", GBR: "Großbritannien Great Britain England Schottland Scotland UK", NLD: "Holland", CZE: "Tschechische Republik Czech Republic", MMR: "Birma Burma", CIV: "Côte d’Ivoire", BLR: "Weißrussland",
  COD: "Demokratische Republik Kongo Democratic Republic of the Congo", COG: "Republik Kongo", ARE: "VAE UAE Dubai Emirate", TUR: "Türkiye", SWZ: "Swasiland", KOR: "Republik Korea", CPV: "Cabo Verde", PSE: "Gaza Westjordanland West Bank",
};

/** Ohne Akzente und Großbuchstaben. „Turkei“ findet so auch die Türkei. */
const einfach = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Alphabetisch. Namen, die mit dem Suchwort beginnen, stehen oben. */
export function suche<T extends Pick<Land, "id" | "name"> & { auch?: string }>(laender: T[], text: string): T[] {
  const wort = einfach(text);
  const rang = (land: T) => {
    const namen = einfach(`${land.name} ${auch[land.id] ?? ""}`);
    if (namen.startsWith(wort)) return 0;
    // In der anderen Sprache zählt nur der Anfang eines Wortes, sonst stünden Länder da, deren sichtbarer Name das Gesuchte gar nicht enthält.
    return `${namen} ${einfach(land.auch ?? "")}`.split(/[\s-]+/).some((teil) => teil.startsWith(wort)) || einfach(land.auch ?? "").startsWith(wort) ? 1 : namen.includes(wort) ? 2 : 3;
  };
  return laender
    .map((land) => ({ land, rang: rang(land) }))
    .filter((t) => t.rang < 3)
    .sort((a, b) => a.rang - b.rang || a.land.name.localeCompare(b.land.name, gebiet))
    .map((t) => t.land);
}
