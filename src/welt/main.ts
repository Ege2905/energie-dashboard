import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/hanken-grotesk";
import "../style.css";
import "./welt.css";
import type { Topology } from "topojson-specification";
import { hauptstadtVon } from "../stadt/daten/hauptstaedte.ts";
import { html } from "../svg.ts";
import { alsCss, farbeFuer, verlauf } from "./farbe.ts";
import type { Globus } from "./globus.ts";
import { leseGrenzen, leseLaender, type Land } from "./karte.ts";
import { gebiet, landnamen, prozent, sprache, t, uebersetzeSeite } from "./sprache.ts";
import { Rollart, Zugtempo } from "./steuerung.ts";
import { sauberAnteil, type Weltstrom } from "./strom.ts";
import type { Stadtbesuch } from "./stadt.ts";
import { suche } from "./suche.ts";
import { baueTafel } from "./tafel.ts";

const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
const leinwand = $<HTMLCanvasElement>("globus");

let globus: Globus | null = null;
let besuch: Stadtbesuch | null = null;
let laender: (Land & { auch: string })[] = [];
let strom: Weltstrom = { stand: "", laender: {} };
let gewaehlt: Land | null = null;
const anteile = new Map<string, number>();

// ---- Sprache ----

uebersetzeSeite();
/** Wechselt die Sprache und bleibt beim selben Land. */
const sprachknopf = $<HTMLAnchorElement>("sprache");
sprachknopf.addEventListener("click", () => {
  sprachknopf.href = `?lang=${sprache === "de" ? "en" : "de"}${location.hash}`;
});
sprachknopf.href = `?lang=${sprache === "de" ? "en" : "de"}`;

// ---- Land wählen ----

const schmal = matchMedia("(max-width: 44rem), (max-aspect-ratio: 1/1)");

/** Liegt eine Tafel offen, rückt der Globus in den freien Teil des Fensters. */
function ordne() {
  const offen = [$("tafel"), $("liste")].find((brett) => !brett.hidden);
  if (!offen) return globus?.rueckeZurSeite(0, 0);
  const kasten = offen.getBoundingClientRect();
  if (schmal.matches) globus?.rueckeZurSeite(0, (kasten.height / innerHeight) * 0.42);
  else globus?.rueckeZurSeite((kasten.width / innerWidth) * 0.5, 0);
}

function waehle(land: Land | null, dorthin: boolean) {
  gewaehlt = land;
  oeffneListe(false);
  $("tafel").hidden = !land;
  if (land) {
    $("landname").textContent = land.name;
    $("inhalt").replaceChildren(...baueTafel(land.id, strom.laender[land.id], new Date().getFullYear(), !!besuch));
    $("tafel").scrollTop = 0;
  }
  history.replaceState(null, "", land ? `#${land.id}` : location.pathname + location.search);
  zeigeHinweis(null);
  globus?.waehle(land, dorthin);
  ordne();
}

/** Der Link kann auf ein Land zeigen, zum Beispiel `#NOR`, oder auf seine Hauptstadt: `#NOR/stadt`. */
function ausAdresse(): { land: Land | null; stadt: boolean } {
  const [id, mehr] = location.hash.slice(1).split("/");
  const land = laender.find((l) => l.id === id.toUpperCase()) ?? null;
  return { land, stadt: mehr === "stadt" && !!land && !!besuch && anteile.has(land.id) && !!hauptstadtVon(land.id) };
}

function folgeAdresse() {
  const { land, stadt } = ausAdresse();
  if (!stadt) {
    vomGlobus = false;
    besuch?.verlasse();
    return waehle(land, true);
  }
  if (besuch!.land === land) return;
  $("tafel").hidden = $("liste").hidden = true;
  zeigeHinweis(null);
  besuch!.betritt(land!, strom.laender[land!.id]).catch((fehler: unknown) => {
    console.warn("Die Stadt kann hier nicht gezeichnet werden.", fehler);
    besuch = null;
    waehle(land, true);
  });
}

/** Zurück zum Globus. Kam man von dort, geht es wie mit der Zurück-Taste, sonst wäre der Verlauf doppelt. */
let vomGlobus = false;
function fliegeAb() {
  if (vomGlobus) {
    vomGlobus = false;
    return history.back();
  }
  history.replaceState(null, "", location.hash.split("/")[0]);
  folgeAdresse();
}

addEventListener("hashchange", folgeAdresse);

function fliegeHin(land: Land | null) {
  if (!land || !besuch || !anteile.has(land.id) || !hauptstadtVon(land.id)) return;
  vomGlobus = true;
  location.hash = `${land.id}/stadt`;
}
$("inhalt").addEventListener("click", (e) => {
  if ((e.target as Element).closest('a[href$="/stadt"]')) vomGlobus = true;
});

/** Wer ganz nah am Globus weiter hineinzoomt, fliegt in die Hauptstadt des Landes in der Mitte. */
let hinein = 0;
function zoome(faktor: number) {
  if (!globus || besuch?.land) return;
  hinein = faktor < 1 && globus.ganzNah ? hinein - Math.log(faktor) : 0;
  globus.zoome(faktor);
  if (hinein < 0.9) return;
  hinein = 0;
  fliegeHin(globus.mitte);
}

// ---- Liste und Suche ----

function oeffneListe(offen: boolean) {
  $("liste").hidden = !offen;
  $("listenknopf").setAttribute("aria-expanded", String(offen));
  if (!offen) return;
  $("tafel").hidden = true;
  $<HTMLInputElement>("suche").value = "";
  zeigeTreffer();
  // Am Handy würde die Tastatur sofort die halbe Liste verdecken.
  if (!schmal.matches) $("suche").focus();
  $("liste").scrollTop = 0;
}

function zeigeTreffer() {
  const treffer = suche(laender.filter((land) => anteile.has(land.id)), $<HTMLInputElement>("suche").value);
  $("treffer").replaceChildren(
    ...treffer.map((land) => {
      const anteil = anteile.get(land.id)!;
      const punkt = html("i", {});
      punkt.style.background = alsCss(farbeFuer(anteil));
      const knopf = html("button", { type: "button" }, punkt, html("span", {}, land.name), html("b", {}, prozent(anteil)));
      knopf.addEventListener("click", () => {
        waehle(land, true);
        $("landname").focus({ preventScroll: true });
      });
      return html("li", {}, knopf);
    }),
  );
  if (!treffer.length) $("treffer").append(html("li", { class: "leise" }, t("Kein Land gefunden.", "No country found.")));
}

$("listenknopf").addEventListener("click", () => {
  const offen = $("liste").hidden;
  if (offen) waehle(null, false);
  oeffneListe(offen);
  ordne();
});
$("suche").addEventListener("input", zeigeTreffer);
$("suche").addEventListener("keydown", (e) => e.key === "Enter" && $("treffer").querySelector("button")?.click());

function schliesse() {
  const warListe = !$("liste").hidden;
  waehle(null, false);
  (warListe ? $("listenknopf") : leinwand).focus({ preventScroll: true });
}
for (const knopf of document.querySelectorAll("[data-zu]")) knopf.addEventListener("click", schliesse);
addEventListener("keydown", (e) => e.key === "Escape" && (besuch?.land ? fliegeAb() : (gewaehlt || !$("liste").hidden) && schliesse()));

// ---- Maus, Finger und Tasten ----

const finger = new Map<number, { x: number; y: number }>();
const zugtempo = new Zugtempo();
const rollart = new Rollart();
let gezogen = 0;
const spanne = () => {
  const [a, b] = [...finger.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
};
const landUnter = (e: PointerEvent) => globus?.landBei((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2) ?? null;

function zeigeHinweis(land: Land | null, x = 0, y = 0) {
  const hinweis = $("hinweis");
  hinweis.hidden = !land;
  leinwand.style.cursor = land ? "pointer" : "";
  globus?.zeige(land);
  if (!land) return;
  const anteil = anteile.get(land.id);
  hinweis.textContent = `${land.name} · ${anteil === undefined ? t("keine Daten", "no data") : prozent(anteil)}`;
  // Am rechten Rand steht der Hinweis links von der Maus.
  hinweis.style.transform = `translate(${x}px, ${y}px) translate(${x > innerWidth - 240 ? "calc(-100% - 14px)" : "14px"}, 14px)`;
}

leinwand.addEventListener("pointerdown", (e) => {
  leinwand.setPointerCapture(e.pointerId);
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  zugtempo.beginne();
  // Wer den drehenden Globus antippt, will ihn anhalten und kein Land wählen.
  gezogen = finger.size > 1 || globus?.halteAn() ? 99 : 0;
});
leinwand.addEventListener("pointermove", (e) => {
  const vorher = finger.get(e.pointerId);
  if (!vorher) {
    if (e.pointerType === "mouse") zeigeHinweis(landUnter(e), e.clientX, e.clientY);
    return;
  }
  const alt = finger.size === 2 ? spanne() : 0;
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (finger.size === 2) return zoome(alt / Math.max(1, spanne()));
  const [dx, dy] = [e.clientX - vorher.x, e.clientY - vorher.y];
  gezogen += Math.abs(dx) + Math.abs(dy);
  zugtempo.merke(dx, dy, e.timeStamp);
  if (gezogen >= 6) zeigeHinweis(null);
  globus?.drehe(dx, dy);
});
const loslassen = (e: PointerEvent) => {
  if (e.type === "pointerup" && gezogen < 6) waehle(landUnter(e), true);
  finger.delete(e.pointerId);
  if (e.type === "pointerup" && !finger.size && gezogen >= 6) globus?.wirf(...zugtempo.beim(e.timeStamp));
  zugtempo.beginne();
};
leinwand.addEventListener("pointerup", loslassen);
leinwand.addEventListener("pointercancel", loslassen);
leinwand.addEventListener("pointerleave", () => zeigeHinweis(null));
leinwand.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (rollart.erkenne(e) === "drehen") return globus?.drehe(-e.deltaX, -e.deltaY);
  // Manche Mäuse melden Zeilen statt Bildpunkte. Beim Auseinanderziehen zweier Finger sind die Schritte viel kleiner.
  const weit = e.deltaY * (e.deltaMode ? 30 : 1) * (e.ctrlKey ? 0.01 : 0.0014);
  zoome(Math.exp(Math.max(-0.17, Math.min(0.17, weit))));
}, { passive: false });

// Safari meldet das Auseinanderziehen auf dem Touchpad mit eigenen Ereignissen. Am iPhone zählen schon die Finger oben.
let spreizung = 1;
for (const art of ["gesturestart", "gesturechange"])
  leinwand.addEventListener(art, (e) => {
    e.preventDefault();
    const { scale } = e as Event & { scale: number };
    if (art === "gesturechange" && !finger.size) zoome(spreizung / scale);
    spreizung = scale;
  }, { passive: false });

leinwand.addEventListener("keydown", (e) => {
  const richtung: Record<string, [number, number]> = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  if (e.key in richtung) globus?.drehe(richtung[e.key][0] * 45, richtung[e.key][1] * 45);
  else if (e.key === "-") zoome(1.25);
  else if (e.key === "+") zoome(0.8);
  else if (e.key === "Enter" && globus) waehle(globus.mitte, true);
  else return;
  e.preventDefault();
});
addEventListener("resize", ordne);

// ---- Laden ----

async function lade<T>(pfad: string): Promise<T> {
  const antwort = await fetch(pfad, { cache: "no-cache" });
  if (!antwort.ok) throw new Error(`${pfad}: Status ${antwort.status}`);
  return (await antwort.json()) as T;
}

function melde(text: string) {
  $("meldung").textContent = text;
  $("meldung").hidden = false;
}

async function starte() {
  let topologie: Topology;
  try {
    [strom, topologie] = await Promise.all([lade<Weltstrom>("./daten/welt.json"), lade<Topology>("./karte/laender.json")]);
  } catch (fehler) {
    console.warn(fehler);
    return melde(t("Die Daten konnten nicht geladen werden. Bitte lade die Seite neu.", "The data could not be loaded. Please reload the page."));
  }
  laender = leseLaender(topologie).map((land) => ({ ...land, ...landnamen(land.id, land.name) }));
  for (const [id, land] of Object.entries(strom.laender)) anteile.set(id, sauberAnteil(land.twh));
  const stand = new Date(strom.stand).toLocaleDateString(gebiet, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  for (const e of document.querySelectorAll(".stand")) e.textContent = stand;
  $("farbband").style.background = verlauf;
  $("skala").hidden = false;
  try {
    const { Globus } = await import("./globus.ts");
    globus = new Globus(leinwand, laender, leseGrenzen(topologie), anteile);
    leinwand.dataset.bereit = "";
    besuch = new (await import("./stadt.ts")).Stadtbesuch(globus);
    besuch.beiAbflug = fliegeAb;
  } catch (fehler) {
    // Ohne WebGL bleibt die Liste, darin steht alles.
    console.warn("Der Globus kann hier nicht gezeichnet werden.", fehler);
    leinwand.hidden = true;
    melde(t("Der Globus braucht WebGL 2. Alle Zahlen stehen unter „Alle Länder“.", "The globe needs WebGL 2. You can find all figures under “All countries”."));
  }
  if (ausAdresse().land) folgeAdresse();
}
void starte();
