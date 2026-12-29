/** Der Strommix aller Länder. Das Skript bei GitHub und die Webseite benutzen denselben Code. */

export type Quelle = "atom" | "sonne" | "wasser" | "bio" | "wind" | "kohle" | "gas" | "oel";

/** Reihenfolge im Balken: erst alles ohne Kohle, Öl und Gas. Nachbarn sind auch bei Farbenblindheit unterscheidbar. */
export const quellen: { id: Quelle; name: string; sauber: boolean; beiEmber: string }[] = [
  { id: "atom", name: "Atomkraft", sauber: true, beiEmber: "Nuclear" },
  { id: "sonne", name: "Sonne", sauber: true, beiEmber: "Solar" },
  { id: "wasser", name: "Wasser", sauber: true, beiEmber: "Hydro" },
  { id: "bio", name: "Bio und andere", sauber: true, beiEmber: "Bioenergy" },
  { id: "wind", name: "Wind", sauber: true, beiEmber: "Wind" },
  { id: "kohle", name: "Kohle", sauber: false, beiEmber: "Coal" },
  { id: "gas", name: "Gas", sauber: false, beiEmber: "Gas" },
  { id: "oel", name: "Öl und andere", sauber: false, beiEmber: "Other fossil" },
];

/** Strom in Terawattstunden, in der Reihenfolge von `quellen`. */
export type Mengen = number[];

export type Landstrom = {
  /** Zwölf Monate am Stück oder, wo es keine Monatswerte gibt, ein Kalenderjahr. */
  von: string;
  bis: string;
  twh: Mengen;
  /** Anteil ohne Kohle, Öl und Gas für jeden der zwölf Monate. Fehlt bei Jahreswerten. */
  monate?: number[];
};

export type Weltstrom = { stand: string; laender: Record<string, Landstrom> };

export const summe = (twh: Mengen) => twh.reduce((a, b) => a + b, 0);

/** Anteil des Stroms, der nicht aus Kohle, Öl und Gas kommt, von 0 bis 1. */
export const sauberAnteil = (twh: Mengen) => {
  const alles = summe(twh);
  return alles > 0 ? twh.reduce((a, wert, i) => a + (quellen[i].sauber ? wert : 0), 0) / alles : 0;
};

/** Zerlegt eine Zeile einer CSV-Datei. In Anführungszeichen darf ein Komma stehen. */
export function zerlege(zeile: string): string[] {
  const felder: string[] = [];
  let [feld, innen] = ["", false];
  for (const z of zeile) {
    if (z === '"') innen = !innen;
    else if (z === "," && !innen) {
      felder.push(feld);
      feld = "";
    } else feld += z;
  }
  return [...felder, feld];
}

/** Land, dann Monat oder Jahr, dann Mengen. `null` heißt: Für diese Quelle steht nichts in der Datei. */
export type Reihen = Map<string, Map<string, (number | null)[]>>;

/** Liest eine Datei von Ember. `spalte` ist `Date` bei Monatswerten und `Year` bei Jahreswerten. */
export function leseEmber(text: string, spalte: "Date" | "Year"): Reihen {
  const zeilen = text.trim().split(/\r?\n/);
  const kopf = zerlege(zeilen[0]);
  const stelle = (name: string) => {
    const i = kopf.indexOf(name);
    if (i < 0) throw new Error(`Bei Ember fehlt die Spalte „${name}“`);
    return i;
  };
  const [land, zeit, art, sammel, menge] = [stelle("ISO 3 code"), stelle(spalte), stelle("Electricity source"), stelle("Is aggregated source"), stelle("Generation (TWh)")];
  // Erdwärme und Gezeiten sind winzig, sie zählen zu „Bio und andere“.
  const nummer = new Map([...quellen.map((q, i): [string, number] => [q.beiEmber, i]), ["Other renewables", quellen.findIndex((q) => q.id === "bio")]]);
  const reihen: Reihen = new Map();
  for (const zeile of zeilen.slice(1)) {
    const f = zerlege(zeile);
    const i = nummer.get(f[art]);
    const wert = Number(f[menge]);
    if (!f[land] || i === undefined || f[sammel] !== "False" || f[menge] === "" || !(wert >= 0)) continue;
    const zeiten = reihen.get(f[land]) ?? new Map<string, (number | null)[]>();
    reihen.set(f[land], zeiten);
    const wann = f[zeit].slice(0, spalte === "Date" ? 7 : 4);
    const mengen = zeiten.get(wann) ?? quellen.map(() => null);
    zeiten.set(wann, mengen);
    mengen[i] = (mengen[i] ?? 0) + wert;
  }
  return reihen;
}

const monatszahl = (monat: string) => Number(monat.slice(0, 4)) * 12 + Number(monat.slice(5, 7));
const ohneLuecken = (mengen: (number | null)[]) => mengen.map((m) => m ?? 0);
const rund = (wert: number, stellen: number) => Math.round(wert * 10 ** stellen) / 10 ** stellen;

/**
 * Nimmt die letzten zwölf Monate, denn einzelne Monate sind nicht vergleichbar: Im Sommer scheint mehr Sonne.
 * Fehlt ein Monat oder in einem Monat eine wichtige Quelle, zählt das letzte Jahr.
 */
export function fasseZusammen(monatlich: Reihen, jaehrlich: Reihen, stand: string): Weltstrom {
  const laender: Weltstrom["laender"] = {};
  for (const id of [...new Set([...monatlich.keys(), ...jaehrlich.keys()])].sort()) {
    const jahre = jaehrlich.get(id) ?? new Map<string, (number | null)[]>();
    const jahr = [...jahre.keys()].sort().at(-1);
    const monate = [...(monatlich.get(id) ?? new Map<string, (number | null)[]>())].sort(([a], [b]) => (a < b ? -1 : 1)).slice(-12);
    const teile = monate.map(([, mengen]) => ohneLuecken(mengen));
    const twh = quellen.map((_, i) => teile.reduce((a, m) => a + m[i], 0));
    const wichtig = quellen.map((_, i) => twh[i] > 0.05 * summe(twh));
    const vollstaendig =
      monate.length === 12 &&
      monatszahl(monate[11][0]) - monatszahl(monate[0][0]) === 11 &&
      monate.every(([, mengen]) => mengen.every((m, i) => m !== null || !wichtig[i])) &&
      summe(twh) > 0;
    // Monatswerte nur, wenn sie nicht älter sind als das letzte volle Jahr.
    if (vollstaendig && (!jahr || monate[11][0] >= `${jahr}-12`))
      laender[id] = { von: monate[0][0], bis: monate[11][0], twh: twh.map((m) => rund(m, 3)), monate: teile.map((m) => rund(sauberAnteil(m), 3)) };
    else if (jahr) {
      const mengen = ohneLuecken(jahre.get(jahr)!);
      if (summe(mengen) > 0) laender[id] = { von: jahr, bis: jahr, twh: mengen.map((m) => rund(m, 3)) };
    }
  }
  return { stand, laender };
}
