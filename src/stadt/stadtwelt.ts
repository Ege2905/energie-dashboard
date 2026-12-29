import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Bodenszene } from "./bodenszene.ts";
import { hauptstadtVon } from "./daten/hauptstaedte.ts";
import type { Marke } from "./kraftwerke.ts";
import { baueRauschen } from "./rauschen.ts";
import { weich } from "./rechnen.ts";

const FLUGZEIT = 2.6;

/** Zeichnet die Hauptstädte auf eine eigene Leinwand, die über dem Globus liegt. */
export class Stadtwelt {
  /** Läuft nach jedem Bild, für die Schilder über den Kraftwerken. */
  nachBild: () => void = () => {};
  readonly boden: Bodenszene;
  private renderer: THREE.WebGLRenderer;
  private bild: EffectComposer;
  private leinwand: HTMLCanvasElement;
  private ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  private schaerfe: number;
  private letzte = 0;
  /** 1 über den Wolken, 0 über der Stadt. */
  private flug = 0;
  private flugziel = 0;
  private takt = { bilder: 0, zeit: 0 };
  private uebersetzt = false;

  constructor(leinwand: HTMLCanvasElement) {
    this.leinwand = leinwand;
    const handy = matchMedia("(max-width: 44rem)").matches;
    this.renderer = new THREE.WebGLRenderer({ canvas: leinwand, antialias: false, powerPreference: "high-performance" });
    // Die Prüfung auf Tippfehler wartet auf jeden Shader einzeln. Das kostet Sekunden und hilft nur beim Entwickeln.
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.schaerfe = Math.min(devicePixelRatio, handy ? 1.25 : 1.5);
    this.boden = new Bodenszene(baueRauschen(this.renderer).texture, handy);
    this.bild = new EffectComposer(this.renderer);
    this.bild.addPass(this.boden.bild);
    this.bild.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.22, 0.6, 1.1));
    this.bild.addPass(new OutputPass());
    addEventListener("resize", () => this.passeAn());
  }

  /** Baut die Hauptstadt eines Landes. Danach kann `lande` beginnen. */
  async baue(id: string, anteile: number[]) {
    const stadt = hauptstadtVon(id);
    if (!stadt) throw new Error(`Keine Hauptstadt für ${id}`);
    this.passeAn();
    this.boden.setzeStadt(stadt, anteile);
    if (!this.uebersetzt) await this.boden.bereiteVor(this.renderer);
    this.uebersetzt = true;
  }

  lande() {
    this.flug = this.ruhig.matches ? 0 : 1;
    this.flugziel = 0;
    this.letzte = performance.now();
    this.renderer.setAnimationLoop((zeit) => this.zeichne(zeit));
  }

  steigeAuf() {
    this.flugziel = 1;
  }

  halte() {
    this.renderer.setAnimationLoop(null);
  }

  /** Wo ein Schild im Fenster steht, in Bildpunkten. `null`, wenn es hinter der Kamera liegt. */
  ortVon({ oben }: Marke): { x: number; y: number } | null {
    const p = oben.clone().project(this.boden.kamera);
    return p.z > 1 ? null : { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight };
  }

  private passeAn() {
    const [b, h] = [innerWidth, innerHeight];
    this.renderer.setPixelRatio(this.schaerfe);
    this.renderer.setSize(b, h, false);
    this.bild.setPixelRatio(this.schaerfe);
    this.bild.setSize(b, h);
    this.boden.setzeGroesse(b * this.schaerfe, h * this.schaerfe);
  }

  private zeichne(zeit: number) {
    const dt = Math.min(0.1, Math.max(0, zeit - this.letzte) / 1000);
    this.letzte = zeit;
    const schritt = this.ruhig.matches ? 1 : dt / FLUGZEIT;
    this.flug = this.flugziel ? Math.min(1, this.flug + schritt * 1.6) : Math.max(0, this.flug - schritt);
    this.passeSchaerfeAn(dt);
    this.boden.bereite(this.renderer, dt, this.ruhig.matches, weich(this.flug));
    this.bild.render(dt);
    this.leinwand.dataset.bereit = "";
    this.nachBild();
  }

  /** Läuft es ruckelig, wird das Bild etwas unschärfer gerechnet. */
  private passeSchaerfeAn(dt: number) {
    if (dt >= 0.1 || this.flug > 0) return;
    const { takt } = this;
    takt.bilder++;
    takt.zeit += dt;
    if (takt.bilder < 45) return;
    if (takt.zeit / takt.bilder > 1 / 42 && this.schaerfe > 0.55) {
      this.schaerfe = Math.max(0.55, this.schaerfe * 0.82);
      this.passeAn();
    }
    takt.bilder = takt.zeit = 0;
  }
}
