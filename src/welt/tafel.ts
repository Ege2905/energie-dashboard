import { hauptstadtVon } from "../stadt/daten/hauptstaedte.ts";
import { html, svg } from "../svg.ts";
import { alsCss, farbeFuer } from "./farbe.ts";
import { eine, ganz, gebiet, mitProzent, prozent, quellname, stadtname, t } from "./sprache.ts";
import { quellen, sauberAnteil, summe, type Landstrom } from "./strom.ts";

const monatsname = new Intl.DateTimeFormat(gebiet, { month: "long", year: "numeric", timeZone: "UTC" });
/** Aus „2026-11“ wird „November 2026“, aus „2025“ bleibt „2025“. */
export const zeitraumText = (zeit: string) => (zeit.length === 4 ? zeit : monatsname.format(Date.parse(`${zeit}-01`)));

const menge = (twh: number) => (twh >= 10 ? ganz(twh) : eine(twh));
/** Winzige Anteile sollen nicht wie null aussehen. */
const anteilText = (anteil: number) => (anteil > 0 && anteil < 0.005 ? `< ${mitProzent("1")}` : prozent(anteil));

/** Was in der Tafel zu einem Land steht. `mitStadt` zeigt den Knopf zum Flug in die Hauptstadt. */
export function baueTafel(id: string, strom: Landstrom | undefined, jahrHeute: number, mitStadt = false): Node[] {
  if (!strom) return [html("p", {}, t("Für dieses Land gibt es keine Daten.", "There is no data for this country."))];
  const { twh } = strom;
  const alles = summe(twh);
  const sauber = sauberAnteil(twh);
  const reihe = quellen.map((quelle, i) => ({ ...quelle, twh: twh[i], anteil: twh[i] / alles })).filter((q) => q.twh > 0);

  const zahl = html("strong", {}, prozent(sauber));
  zahl.style.color = alsCss(farbeFuer(sauber));
  const teile: Node[] = [html("p", { class: "landzahl" }, zahl, html("span", {}, t("des Stroms entstehen ohne Kohle, Öl und Gas.", "of the electricity is made without coal, oil or gas.")))];

  const stadt = hauptstadtVon(id);
  if (stadt && mitStadt) teile.push(html("a", { class: "flugknopf", href: `#${id}/stadt` }, t(`Nach ${stadt.name} fliegen`, `Fly to ${stadtname(id, stadt.name)}`)));

  const balken = html("div", { class: "weltbalken", "aria-hidden": "true" });
  for (const q of reihe) {
    const teil = html("i", { class: q.id });
    teil.style.flexGrow = String(q.anteil);
    balken.append(teil);
  }
  const kopf = html("tr", {}, html("th", { scope: "col" }, html("span", { class: "unsichtbar" }, t("Quelle", "Source"))), html("th", { scope: "col" }, t("Anteil", "Share")), html("th", { scope: "col" }, t("Mrd. kWh", "TWh")));
  const koerper = [...reihe]
    .sort((a, b) => b.twh - a.twh)
    .map((q) => html("tr", {}, html("th", { scope: "row" }, html("i", { class: q.id }), quellname(q.id)), html("td", {}, anteilText(q.anteil)), html("td", {}, menge(q.twh))));
  const fuss = html("tr", {}, html("th", { scope: "row" }, t("Zusammen", "Total")), html("td", {}), html("td", {}, menge(alles)));
  teile.push(balken, html("table", {}, html("thead", {}, kopf), html("tbody", {}, ...koerper), html("tfoot", {}, fuss)));

  if (strom.monate) teile.push(baueMonate(strom.monate, strom.bis));
  const zeit = strom.von === strom.bis ? t(`Jahr ${strom.bis}`, `Year ${strom.bis}`) : `${zeitraumText(strom.von)} ${t("bis", "to")} ${zeitraumText(strom.bis)}`;
  const alt = jahrHeute - Number(strom.bis.slice(0, 4)) > 2 ? t(" Neuere Daten gibt es nicht.", " There is no newer data.") : "";
  teile.push(html("p", { class: "leise" }, `${zeit}.${alt}`));
  if (id === "DEU") teile.push(html("a", { class: stadt && mitStadt ? "nebenknopf" : "flugknopf", href: "./deutschland/" }, t("Deutschland Stunde für Stunde", "Germany hour by hour (in German)")));
  return teile;
}

/** Zwölf Säulen von 0 bis 100 Prozent. Sie zeigen, wie die Jahreszeiten den Strom verändern. */
function baueMonate(monate: number[], bis: string): HTMLElement {
  const [breite, hoehe] = [240, 56];
  const schritt = breite / monate.length;
  const [jahr, monat] = bis.split("-").map(Number);
  const wann = (i: number) => new Date(Date.UTC(jahr, monat - 1 - (monate.length - 1 - i), 1));
  const kurz = new Intl.DateTimeFormat(gebiet, { month: "short", timeZone: "UTC" });
  const saeulen = monate.map((anteil, i) =>
    svg("g", {},
      svg("rect", { x: i * schritt + 1, y: 0, width: schritt - 2, height: hoehe, class: "leer" }),
      svg("rect", { x: i * schritt + 1, y: hoehe * (1 - anteil), width: schritt - 2, height: hoehe * anteil, fill: alsCss(farbeFuer(anteil)) }),
      svg("title", {}, `${monatsname.format(wann(i))}: ${prozent(anteil)}`)),
  );
  const [tief, hoch] = [Math.min(...monate), Math.max(...monate)];
  return html("figure", { class: "monate" },
    html("figcaption", {}, t(`Je Monat zwischen ${prozent(tief)} und ${prozent(hoch)}`, `Between ${prozent(tief)} and ${prozent(hoch)} each month`)),
    svg("svg", { viewBox: `0 0 ${breite} ${hoehe}`, role: "img", "aria-label": t(`Anteil ohne Kohle, Öl und Gas je Monat, von ${prozent(tief)} bis ${prozent(hoch)}`, `Monthly share without coal, oil and gas, from ${prozent(tief)} to ${prozent(hoch)}`) }, ...saeulen),
    html("p", { class: "enden", "aria-hidden": "true" }, html("span", {}, kurz.format(wann(0))), html("span", {}, kurz.format(wann(monate.length - 1)))));
}
