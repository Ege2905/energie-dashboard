import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";

export type Punkt = [laenge: number, breite: number];
type Ring = Punkt[];
export type Land = { id: string; name: string; flaechen: Ring[][]; kasten: [west: number, sued: number, ost: number, nord: number] };

/** Liegt ein Punkt in einer Fläche? Gezählt wird, wie oft ein Strahl nach Osten den Rand kreuzt. */
function istInnen([laenge, breite]: Punkt, ringe: Ring[]): boolean {
  let innen = false;
  for (const ring of ringe)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [[ax, ay], [bx, by]] = [ring[i], ring[j]];
      if (ay > breite !== by > breite && laenge < ((bx - ax) * (breite - ay)) / (by - ay) + ax) innen = !innen;
    }
  return innen;
}

/** Länder über der Datumsgrenze laufen bis über 180° weiter. Deshalb zählt jeder Punkt auch eine Runde später. */
export const liegtIn = ({ kasten: [w, s, o, n], flaechen }: Land, laenge: number, breite: number) =>
  breite >= s && breite <= n && [laenge, laenge + 360].some((l) => l >= w && l <= o && flaechen.some((f) => istInnen([l, breite], f)));

export const findeLand = (laender: Land[], laenge: number, breite: number) => laender.find((land) => liegtIn(land, laenge, breite)) ?? null;

/** Springt eine Grenze von 180° auf −180°, zählt sie hier einfach weiter. Sonst stimmt „innen“ und „außen“ nicht. */
function ohneSprung(ring: Ring): Ring {
  let runde = 0;
  const glatt = ring.map(([l, b], i): Punkt => {
    const schritt = i ? l - ring[i - 1][0] : 0;
    if (Math.abs(schritt) > 180) runde -= Math.sign(schritt) * 360;
    return [l + runde, b];
  });
  if (runde) return ring; // Die Antarktis geht einmal ganz herum.
  return glatt.some(([l]) => l < -180.01) ? glatt.map(([l, b]) => [l + 360, b]) : glatt;
}

function kastenUm(punkte: Ring): Land["kasten"] {
  const kasten: Land["kasten"] = [Infinity, 90, -Infinity, -90];
  for (const [l, b] of punkte) {
    kasten[0] = Math.min(kasten[0], l);
    kasten[1] = Math.min(kasten[1], b);
    kasten[2] = Math.max(kasten[2], l);
    kasten[3] = Math.max(kasten[3], b);
  }
  return kasten;
}

type Sammlung = GeometryCollection<{ id: string; name: string }>;

export function leseLaender(topologie: Topology): Land[] {
  const laender = new Map<string, Land>();
  for (const { geometry: g, properties } of feature(topologie, topologie.objects.laender as Sammlung).features) {
    const roh = (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []) as Ring[][];
    // Ein paar Länder stehen in mehreren Einträgen in der Karte.
    const flaechen = [...(laender.get(properties.id)?.flaechen ?? []), ...roh.map((f) => f.map(ohneSprung))];
    if (flaechen.length) laender.set(properties.id, { ...properties, flaechen, kasten: kastenUm(flaechen.flatMap((f) => f[0])) });
  }
  return [...laender.values()];
}

/** Jede Grenze nur einmal. Linien innerhalb eines Landes fallen weg. */
export function leseGrenzen(topologie: Topology): Ring[] {
  const id = (g: unknown) => (g as { properties: { id: string } }).properties.id;
  return mesh(topologie, topologie.objects.laender as Sammlung, (a, b) => a === b || id(a) !== id(b)).coordinates as Ring[];
}

/** Die Mitte der größten Fläche. Bei Frankreich ist das Europa und nicht Guayana. */
export function mitteVon({ flaechen }: Land): Punkt {
  const kaesten = flaechen.map((f) => kastenUm(f[0]));
  const groesse = ([w, s, o, n]: Land["kasten"]) => (o - w) * (n - s) * Math.cos((((s + n) / 2) * Math.PI) / 180);
  const [w, s, o, n] = kaesten.reduce((a, b) => (groesse(b) > groesse(a) ? b : a));
  return [(w + o) / 2, (s + n) / 2];
}

/**
 * Punkte in gleichem Abstand auf der Kugel, zeilenweise von Süden nach Norden.
 * Jede Zeile wird nur einmal mit den Grenzen verglichen, sonst würden große Länder ruckeln.
 */
export function rasterIn(land: Land, abstand: number): Punkt[] {
  const punkte: Punkt[] = [];
  const [, s, , n] = land.kasten;
  const ringe = land.flaechen.flat();
  for (let zeile = Math.ceil(s / abstand); zeile * abstand < n; zeile++) {
    const breite = zeile * abstand + abstand * 0.013; // Nie genau auf einem Eckpunkt
    const schritt = abstand / Math.max(0.05, Math.cos((breite * Math.PI) / 180));
    const kreuzungen: number[] = [];
    for (const ring of ringe)
      for (let i = 1; i < ring.length; i++) {
        const [[ax, ay], [bx, by]] = [ring[i - 1], ring[i]];
        if (ay > breite !== by > breite) kreuzungen.push(ax + ((bx - ax) * (breite - ay)) / (by - ay));
      }
    kreuzungen.sort((a, b) => a - b);
    // Zwischen der ersten und zweiten Kreuzung liegt Land, zwischen der zweiten und dritten nicht, und so weiter.
    for (let k = 0; k + 1 < kreuzungen.length; k += 2)
      for (let spalte = Math.ceil(kreuzungen[k] / schritt); spalte * schritt < kreuzungen[k + 1]; spalte++) punkte.push([spalte * schritt, breite]);
  }
  return punkte.length ? punkte : [mitteVon(land)]; // Auch Malta bekommt einen Punkt.
}
