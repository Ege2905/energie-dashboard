type Farbe = [rot: number, gruen: number, blau: number];

/** Orange heißt viel Kohle, Öl und Gas, Türkis heißt fast keins. In der Mitte liegt ein neutrales Grau. */
const stufen: Farbe[] = [[240, 104, 48], [216, 142, 104], [176, 172, 166], [104, 186, 176], [38, 204, 188]];
export const OHNE_DATEN: Farbe = [62, 66, 84];

export function farbeFuer(anteil: number | null): Farbe {
  if (anteil === null) return OHNE_DATEN;
  const stelle = Math.max(0, Math.min(1, anteil)) * (stufen.length - 1);
  const i = Math.min(stufen.length - 2, Math.floor(stelle));
  return stufen[i].map((wert, k) => Math.round(wert + (stufen[i + 1][k] - wert) * (stelle - i))) as Farbe;
}

export const alsCss = (farbe: Farbe) => `rgb(${farbe.join(" ")})`;
export const verlauf = `linear-gradient(90deg, ${stufen.map(alsCss).join(", ")})`;
