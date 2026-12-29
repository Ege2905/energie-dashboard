import { eine, ganz, prozent } from "../format.ts";
import { hauptstadtVon } from "../stadt/daten/hauptstaedte.ts";
import { html, svg } from "../svg.ts";
import { alsCss, farbeFuer } from "./farbe.ts";
import { quellen, sauberAnteil, summe, type Landstrom } from "./strom.ts";

const monatsname = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });
/** Aus „2026-11“ wird „November 2026“, aus „2025“ bleibt „2025“. */
export const zeitraumText = (zeit: string) => (zeit.length === 4 ? zeit : monatsname.format(Date.parse(`${zeit}-01`)));

const menge = (twh: number) => (twh >= 10 ? ganz(twh) : eine(twh));
/** Winzige Anteile sollen nicht wie null aussehen. */
const anteilText = (anteil: number) => (anteil > 0 && anteil < 0.005 ? "< 1 %" : prozent(anteil));

/** Was in der Tafel zu einem Land steht. `mitStadt` zeigt den Knopf zum Flug in die Hauptstadt. */
export function baueTafel(id: string, strom: Landstrom | undefined, jahrHeute: number, mitStadt = false): Node[] {
  if (!strom) return [html("p", {}, "Für dieses Land gibt es keine Daten.")];
  const { twh } = strom;
  const alles = summe(twh);
  const sauber = sauberAnteil(twh);
  const reihe = quellen.map((quelle, i) => ({ ...quelle, twh: twh[i], anteil: twh[i] / alles })).filter((q) => q.twh > 0);

  const zahl = html("strong", {}, prozent(sauber));
  zahl.style.color = alsCss(farbeFuer(sauber));
  const teile: Node[] = [html("p", { class: "landzahl" }, zahl, html("span", {}, "des Stroms entstehen ohne Kohle, Öl und Gas."))];

  const stadt = hauptstadtVon(id);
  if (stadt && mitStadt) teile.push(html("a", { class: "flugknopf", href: `#${id}/stadt` }, `Nach ${stadt.name} fliegen`));

  const balken = html("div", { class: "weltbalken", "aria-hidden": "true" });
  for (const q of reihe) {
    const teil = html("i", { class: q.id });
    teil.style.flexGrow = String(q.anteil);
    balken.append(teil);
  }
  const kopf = html("tr", {}, html("th", { scope: "col" }, html("span", { class: "unsichtbar" }, "Quelle")), html("th", { scope: "col" }, "Anteil"), html("th", { scope: "col" }, "Mrd. kWh"));
  const koerper = [...reihe]
    .sort((a, b) => b.twh - a.twh)
    .map((q) => html("tr", {}, html("th", { scope: "row" }, html("i", { class: q.id }), q.name), html("td", {}, anteilText(q.anteil)), html("td", {}, menge(q.twh))));
  const fuss = html("tr", {}, html("th", { scope: "row" }, "Zusammen"), html("td", {}), html("td", {}, menge(alles)));
  teile.push(balken, html("table", {}, html("thead", {}, kopf), html("tbody", {}, ...koerper), html("tfoot", {}, fuss)));

  if (strom.monate) teile.push(baueMonate(strom.monate, strom.bis));
  const zeit = strom.von === strom.bis ? `Jahr ${strom.bis}` : `${zeitraumText(strom.von)} bis ${zeitraumText(strom.bis)}`;
  const alt = jahrHeute - Number(strom.bis.slice(0, 4)) > 2 ? " Neuere Daten gibt es nicht." : "";
  teile.push(html("p", { class: "leise" }, `${zeit}.${alt}`));
  if (id === "DEU") teile.push(html("a", { class: stadt && mitStadt ? "nebenknopf" : "flugknopf", href: "./deutschland/" }, "Deutschland Stunde für Stunde"));
  return teile;
}

/** Zwölf Säulen von 0 bis 100 Prozent. Sie zeigen, wie die Jahreszeiten den Strom verändern. */
function baueMonate(monate: number[], bis: string): HTMLElement {
  const [breite, hoehe] = [240, 56];
  const schritt = breite / monate.length;
  const [jahr, monat] = bis.split("-").map(Number);
  const wann = (i: number) => new Date(Date.UTC(jahr, monat - 1 - (monate.length - 1 - i), 1));
  const kurz = new Intl.DateTimeFormat("de-DE", { month: "short", timeZone: "UTC" });
  const saeulen = monate.map((anteil, i) =>
    svg("g", {},
      svg("rect", { x: i * schritt + 1, y: 0, width: schritt - 2, height: hoehe, class: "leer" }),
      svg("rect", { x: i * schritt + 1, y: hoehe * (1 - anteil), width: schritt - 2, height: hoehe * anteil, fill: alsCss(farbeFuer(anteil)) }),
      svg("title", {}, `${monatsname.format(wann(i))}: ${prozent(anteil)}`)),
  );
  const [tief, hoch] = [Math.min(...monate), Math.max(...monate)];
  return html("figure", { class: "monate" },
    html("figcaption", {}, `Je Monat zwischen ${prozent(tief)} und ${prozent(hoch)}`),
    svg("svg", { viewBox: `0 0 ${breite} ${hoehe}`, role: "img", "aria-label": `Anteil ohne Kohle, Öl und Gas je Monat, von ${prozent(tief)} bis ${prozent(hoch)}` }, ...saeulen),
    html("p", { class: "enden", "aria-hidden": "true" }, html("span", {}, kurz.format(wann(0))), html("span", {}, kurz.format(wann(monate.length - 1)))));
}
