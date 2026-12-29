import { anteil, type Mix } from "./daten/auswertung.ts";
import { STUNDE } from "./daten/zeit.ts";
import type { Punktwolke } from "./punktwolke.ts";
import { gleite, sonnenhoehe, strecke, weich, type Lauf } from "./szene/fahrt.ts";
import type { Landschaft, Wetterlage } from "./szene/landschaft.ts";
import { himmelAus } from "./szene/wetterlage.ts";

type Auswahl = { mix: Mix; zeit: number; taeglich: boolean };

/** Verbindet das Scrollen mit der Landschaft: Stelle der Fahrt, Einblenden der Tafeln, Wetter im Bild. */
export class Kapitel {
  private teile = [...document.querySelectorAll<HTMLElement>(".kapitel")];
  private tafeln = this.teile.map((teil) => teil.querySelector<HTMLElement>(".tafel")!);
  private schluss = document.querySelector<HTMLElement>(".schluss")!;
  private landschaft: Landschaft | null = null;
  private stelle = 0;
  /** Wo die Fahrt gerade ist, in Pixeln. Sie läuft dem Scrollen mit Schwung hinterher. */
  private lauf: Lauf = { ort: scrollY, tempo: 0 };
  private letzte = 0;
  private bild = 0;
  private gesamt: Mix | null = null;
  private auswahl: Auswahl | null = null;
  private wind: Punktwolke;
  private sonne: Punktwolke;
  private ruhig = matchMedia("(prefers-reduced-motion: reduce)");

  private laufe: (anteil: number) => void;

  /** `laufe` meldet beim Strommix, wie weit gescrollt ist. Damit laufen die Tage durch. */
  constructor(wind: Punktwolke, sonne: Punktwolke, laufe: (anteil: number) => void) {
    this.laufe = laufe;
    this.wind = wind;
    this.sonne = sonne;
    addEventListener("scroll", () => this.starte(), { passive: true });
    const beobachter = new ResizeObserver(() => this.scrolle());
    for (const tafel of this.tafeln) beobachter.observe(tafel);
    addEventListener("resize", () => this.springe());
    this.scrolle();
    void this.ladeLandschaft();
  }

  zeige(gesamt: Mix | null, auswahl: Auswahl | null) {
    this.gesamt = gesamt;
    this.auswahl = auswahl;
    this.setzeLage();
  }

  zumMix() {
    const [teil, tafel] = [this.teile[3], this.tafeln[3]];
    // Ist die Tafel höher als das Fenster, soll der Balken oben stehen, sonst die Mitte des Zeitraums gewählt sein.
    const zuHoch = tafel.offsetHeight > innerHeight;
    const raster = tafel.querySelector<HTMLElement>(".mixraster")!;
    const abstand = raster.getBoundingClientRect().top - tafel.getBoundingClientRect().top;
    const ziel = teil.offsetTop + (zuHoch ? abstand - 110 : teil.offsetHeight * (0.17 + this.mixende(teil)) * 0.5);
    scrollTo({ top: ziel, behavior: this.ruhig.matches ? "auto" : "smooth" });
  }

  /** Die 3D-Landschaft kommt erst nach den Zahlen. Ohne WebGL bleibt ein ruhiger Verlauf als Hintergrund. */
  private async ladeLandschaft() {
    try {
      const { Landschaft } = await import("./szene/landschaft.ts");
      const leinwand = document.querySelector<HTMLCanvasElement>("#landschaft")!;
      this.landschaft = new Landschaft(leinwand);
      // Manche Geräte nehmen der Seite die Grafikkarte wieder weg.
      leinwand.addEventListener("webglcontextlost", () => {
        this.landschaft = null;
        leinwand.remove();
        this.ohneBild();
      });
      this.scrolle();
      this.setzeLage();
    } catch (fehler) {
      console.warn("Die Landschaft kann hier nicht gezeichnet werden.", fehler);
      this.ohneBild();
    }
  }

  private ohneBild() {
    document.body.classList.add("ohne-bild");
    this.scrolle();
  }

  /** Lässt die Fahrt laufen, bis sie dort ankommt, wo gescrollt ist. Danach steht die Rechnung still. */
  private starte() {
    if (this.ruhig.matches) return this.springe();
    if (this.bild) return;
    this.letzte = performance.now();
    this.bild = requestAnimationFrame(this.rolle);
  }

  private rolle = (zeit: number) => {
    const dt = Math.min(0.1, Math.max(0, zeit - this.letzte) / 1000);
    this.letzte = zeit;
    this.lauf = gleite(this.lauf, scrollY, dt);
    // Nach einem weiten Sprung nicht den ganzen Weg nachholen.
    this.lauf.ort = Math.max(scrollY - innerHeight, Math.min(scrollY + innerHeight, this.lauf.ort));
    const da = Math.abs(this.lauf.ort - scrollY) < 0.5 && Math.abs(this.lauf.tempo) < 5;
    if (da) this.lauf = { ort: scrollY, tempo: 0 };
    this.bild = da ? 0 : requestAnimationFrame(this.rolle);
    this.scrolle();
  };

  private springe() {
    this.lauf = { ort: scrollY, tempo: 0 };
    this.scrolle();
  }

  private scrolle() {
    // Ist eine Tafel höher als das Fenster, scrollt sie erst bis unten und bleibt dann stehen.
    for (const tafel of this.tafeln) tafel.style.top = `${Math.min(0, innerHeight - tafel.offsetHeight)}px`;
    const weitBei = (ort: number) => this.teile.map((teil) => strecke(ort, teil.offsetTop, teil.offsetTop + teil.offsetHeight));
    const fortschritt = weitBei(this.lauf.ort);
    const gescrollt = weitBei(scrollY);
    this.stelle = fortschritt.reduce((summe, p) => summe + p, 0);

    const [, wind, sonne, mix] = fortschritt;
    const fest = this.ruhig.matches || document.body.classList.contains("ohne-bild");
    const sichtbarkeit = [
      (p: number) => 1 - weich(strecke(p, 0.06, 0.34)),
      (p: number) => weich(strecke(p, 0.1, 0.24)) * (1 - weich(strecke(p, 0.7, 0.86))),
      (p: number) => weich(strecke(p, 0.1, 0.24)) * (1 - weich(strecke(p, 0.7, 0.86))),
      (p: number) => weich(strecke(p, 0.06, 0.2)),
    ];
    sichtbarkeit.forEach((wert, i) => {
      // Die Tafel selbst scrollt ohne Schwung. Sie muss weg sein, bevor sie sich löst, sonst sieht man ihre Kante.
      const sichtbar = Math.min(wert(fortschritt[i]), wert(gescrollt[i]));
      this.tafeln[i].style.opacity = fest ? "1" : sichtbar.toFixed(3);
      this.tafeln[i].inert = !fest && sichtbar < 0.05 && i > 0;
    });
    this.wind.enthuelle(fest ? 1 : strecke(wind, 0.2, 0.62));
    this.sonne.enthuelle(fest ? 1 : strecke(sonne, 0.2, 0.62));
    if (mix > 0) this.laufe(this.zeitlauf(mix));

    if (this.landschaft) {
      this.landschaft.fahre(this.stelle);
      this.landschaft.verdeckt = this.schluss.getBoundingClientRect().top < -0.4 * innerHeight;
    }
    this.setzeLage();
  }

  /** Steht die Tafel fest, zählt das Kapitel. Am Handy ist sie zu hoch, dort zählt der Weg des Verlaufs. */
  private zeitlauf(mix: number): number {
    const [teil, tafel] = [this.teile[3], this.tafeln[3]];
    if (tafel.offsetHeight < teil.offsetHeight * 0.5) return strecke(mix, 0.17, this.mixende(teil));
    const oben = tafel.querySelector(".verlauf")!.getBoundingClientRect().top + scrollY - this.lauf.ort;
    return strecke(innerHeight * 0.6 - oben, 0, innerHeight * 0.55);
  }

  /** Kurz bevor sich die Tafel löst, ist der letzte Tag erreicht. */
  private mixende(teil: HTMLElement) {
    return 1 - innerHeight / teil.offsetHeight - 0.02;
  }

  /** Welches Wetter die Landschaft zeigt. Im Kapitel zählt die Kurve, im Strommix die gewählte Stunde. */
  private setzeLage() {
    if (!this.landschaft || !this.gesamt) return;
    const { stelle, auswahl, gesamt } = this;
    const lage: Wetterlage = { wind: gesamt.windtempo, kohle: anteil(gesamt, "kohle"), sonne: null, himmel: {} };
    if (stelle > 1.05 && stelle < 1.95) {
      lage.wind = this.wind.stand?.x ?? lage.wind;
    } else if (stelle > 2.15 && stelle < 2.85) {
      const kraft = strecke(this.sonne.stand?.x ?? 0, 0, this.sonne.groesstes);
      lage.sonne = 3 + 9 * kraft;
      lage.himmel.decke = 0.58 - 0.24 * kraft;
    } else if (stelle >= 3 && auswahl) {
      const { mix } = auswahl;
      // Bei Tageswerten zeigt die Landschaft den Mittag.
      const hoehe = sonnenhoehe(auswahl.zeit + (auswahl.taeglich ? 12 : 0.5) * STUNDE);
      lage.wind = mix.windtempo;
      lage.kohle = anteil(mix, "kohle");
      lage.sonne = Math.max(-12, hoehe);
      lage.himmel = himmelAus(mix.himmel, auswahl.taeglich);
    }
    this.landschaft.setzeLage(lage);
  }
}
