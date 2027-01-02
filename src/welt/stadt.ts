import type { Marke } from "../stadt/kraftwerke.ts";
import type { Stadtwelt } from "../stadt/stadtwelt.ts";
import { hauptstadtVon } from "../stadt/daten/hauptstaedte.ts";
import { html } from "../svg.ts";
import type { Globus } from "./globus.ts";
import type { Land } from "./karte.ts";
import { prozent, quellname, stadtname } from "./sprache.ts";
import { summe, type Landstrom } from "./strom.ts";

const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
const pause = (ms: number) => new Promise((fertig) => setTimeout(fertig, ms));
const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
const schmal = matchMedia("(max-width: 44rem), (max-aspect-ratio: 1/1)");
/** So lange sinkt der Globus in die Wolken, in Millisekunden. */
const ABSTIEG = 1300;

/** Der Besuch in einer Hauptstadt: Flug durch die Wolken, Tafel mit den Kraftwerken und Umsehen. */
export class Stadtbesuch {
  /** Läuft, wenn jemand zurück zum Globus will. Die Adresse der Seite ändert `main.ts`. */
  beiAbflug: () => void = () => {};
  private welt: Stadtwelt | null = null;
  private globus: Globus;
  private leinwand = $<HTMLCanvasElement>("stadt");
  private schilder: { marke: Marke; schild: HTMLElement; breite: number }[] = [];
  /** Zählt jeden Flug. Wer es sich unterwegs anders überlegt, bricht damit den alten ab. */
  private flug = 0;
  private finger = new Map<number, { x: number; y: number }>();
  private hinaus = 0;
  land: Land | null = null;

  constructor(globus: Globus) {
    this.globus = globus;
    this.bediene();
    addEventListener("resize", () => this.ordne());
  }

  async betritt(land: Land, strom: Landstrom) {
    const flug = ++this.flug;
    this.land = land;
    this.hinaus = 0;
    document.body.dataset.stadt = "";
    this.globus.tauche(land);
    $("wolken").dataset.dicht = "";
    const alles = summe(strom.twh);
    try {
      // Der Code der Städte ist groß, er wird erst beim ersten Besuch geladen.
      const [{ Stadtwelt }] = await Promise.all([import("../stadt/stadtwelt.ts"), pause(ruhig.matches ? 0 : ABSTIEG)]);
      if (flug !== this.flug) return;
      this.welt ??= new Stadtwelt(this.leinwand);
      this.welt.halte();
      await this.welt.baue(land.id, strom.twh.map((twh) => twh / alles));
    } catch (fehler) {
      if (flug === this.flug) this.verlasse();
      throw fehler;
    }
    if (flug !== this.flug) return;
    this.globus.pausiere(true);
    this.fuelleTafel(land);
    this.leinwand.hidden = $("stadttafel").hidden = $("marken").hidden = false;
    this.ordne();
    this.welt.nachBild = () => this.setzeSchilder();
    this.welt.lande();
    delete $("wolken").dataset.dicht;
    $("stadtname").focus({ preventScroll: true });
  }

  /** Steigt wieder auf. Danach ist der Globus wie vorher. */
  verlasse() {
    if (!this.land) return;
    const flug = ++this.flug;
    this.land = null;
    this.welt?.steigeAuf();
    $("wolken").dataset.dicht = "";
    $("stadttafel").hidden = $("marken").hidden = true;
    void pause(ruhig.matches || this.leinwand.hidden ? 0 : ABSTIEG).then(() => {
      if (flug !== this.flug) return;
      this.welt?.halte();
      this.leinwand.hidden = true;
      this.globus.pausiere(false);
      this.globus.taucheAuf();
      delete $("wolken").dataset.dicht;
      delete document.body.dataset.stadt;
    });
  }

  private fuelleTafel(land: Land) {
    const { marken } = this.welt!.boden;
    $("stadtname").textContent = stadtname(land.id, hauptstadtVon(land.id)!.name);
    $("stadtland").textContent = land.name;
    $("werke").replaceChildren(...marken.map((marke) => {
      const knopf = html("button", { type: "button", "aria-pressed": "false" }, html("i", { class: marke.quelle }), html("span", {}, quellname(marke.quelle)), html("b", {}, prozent(marke.anteil)));
      knopf.addEventListener("click", () => this.zeige(knopf.getAttribute("aria-pressed") === "true" ? null : marke));
      return html("li", {}, knopf);
    }));
    this.schilder = marken.map((marke) => ({ marke, breite: 0, schild: html("span", { class: "schild" }, html("i", { class: marke.quelle }), `${quellname(marke.quelle)} ${prozent(marke.anteil)}`) }));
    $("marken").replaceChildren(...this.schilder.map(({ schild }) => schild));
  }

  /** Fliegt zu einem Kraftwerk oder, ohne Angabe, zurück zum Überblick. */
  private zeige(marke: Marke | null) {
    const { boden } = this.welt!;
    if (marke) boden.zeige(marke);
    else boden.ueberblick();
    [...$("werke").querySelectorAll("button")].forEach((knopf, i) => knopf.setAttribute("aria-pressed", String(boden.marken[i] === marke)));
  }

  /** Schilder über den Kraftwerken. Wo zwei sich überdecken würden, bleibt das mit dem größeren Anteil. */
  private setzeSchilder() {
    const frei = $("stadttafel").getBoundingClientRect();
    const kaesten: [number, number, number, number][] = [[frei.left, frei.top, frei.right, frei.bottom]];
    for (const eintrag of this.schilder) {
      const { marke, schild } = eintrag;
      eintrag.breite ||= schild.offsetWidth;
      const ort = this.welt!.ortVon(marke);
      const [x, y, b, h] = [(ort?.x ?? -999) - eintrag.breite / 2, Math.max(10, (ort?.y ?? 0) - 30), eintrag.breite, 30];
      const passt = x > 4 && x + b < innerWidth - 4 && y + h < innerHeight && !kaesten.some(([x0, y0, x1, y1]) => x < x1 + 4 && x + b > x0 - 4 && y < y1 + 3 && y + h > y0 - 3);
      schild.style.transform = `translate(${x}px, ${y}px)`;
      schild.style.opacity = passt ? "1" : "0";
      if (passt) kaesten.push([x, y, x + b, y + h]);
    }
  }

  private ordne() {
    if (!this.welt || $("stadttafel").hidden) return;
    const kasten = $("stadttafel").getBoundingClientRect();
    this.welt.boden.verdeckt = schmal.matches ? { unten: kasten.height / innerHeight, rechts: 0 } : { unten: 0, rechts: (kasten.width / innerWidth) * 0.8 };
    for (const eintrag of this.schilder) eintrag.breite = 0;
  }

  /** Wer in der Übersicht noch weiter herauszoomt, landet wieder beim Globus. */
  private zoome(schritt: number) {
    const { boden } = this.welt!;
    if (boden.zoome(schritt)) this.hinaus = 0;
    else if ((this.hinaus -= schritt) > 0.45) {
      this.hinaus = 0;
      this.beiAbflug();
    }
  }

  private bediene() {
    const { leinwand, finger } = this;
    const spanne = () => {
      const [a, b] = [...finger.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const bereit = () => this.welt && this.land;
    leinwand.addEventListener("pointerdown", (e) => {
      leinwand.setPointerCapture(e.pointerId);
      finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    leinwand.addEventListener("pointermove", (e) => {
      const vorher = finger.get(e.pointerId);
      if (!vorher || !bereit()) return;
      const alt = finger.size === 2 ? spanne() : 0;
      finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (finger.size === 2) return this.zoome((spanne() - alt) / 260);
      const mass = 1.1 / innerHeight;
      this.welt!.boden.schaue((e.clientX - vorher.x) * mass, (e.clientY - vorher.y) * mass);
    });
    for (const art of ["pointerup", "pointercancel"] as const) leinwand.addEventListener(art, (e) => finger.delete(e.pointerId));
    leinwand.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (!bereit()) return;
      const weit = e.deltaY * (e.deltaMode ? 30 : 1) * (e.ctrlKey ? 0.008 : 0.0011);
      this.zoome(-Math.max(-0.14, Math.min(0.14, weit)));
    }, { passive: false });
    leinwand.addEventListener("keydown", (e) => {
      const richtung: Record<string, [number, number]> = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.07], ArrowDown: [0, -0.07] };
      if (!bereit()) return;
      if (e.key in richtung) this.welt!.boden.schaue(...richtung[e.key]);
      else if (e.key === "+") this.zoome(0.2);
      else if (e.key === "-") this.zoome(-0.2);
      else return;
      e.preventDefault();
    });
    $("abflug").addEventListener("click", () => this.beiAbflug());
    $("stadttafel").querySelector(".zu")!.addEventListener("click", () => this.beiAbflug());
  }
}
