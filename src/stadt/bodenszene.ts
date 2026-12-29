import * as THREE from "three";
import { Bild, baueHimmel } from "./bild.ts";
import type { Hauptstadt } from "./daten/hauptstaedte.ts";
import { Dampf } from "./dampf.ts";
import { baueKraftwerke, type Marke } from "./kraftwerke.ts";
import { Leben } from "./leben/index.ts";
import { matt, neuesGemeinsam, type Gemeinsam } from "./material.ts";
import { Rotoren } from "./rotoren.ts";
import { baueTal, neuerBoden } from "./tal.ts";
import { LANDHOEHE } from "./talform.ts";
import { baueStadt, bauplaene, bodenarten, wasserfarben } from "./wahrzeichen/index.ts";
import { baustoff } from "./wahrzeichen/material.ts";
import { schoenwetter } from "./wetterlage.ts";

/** Hier schwebt die Kamera, wenn man in einer Stadt ankommt. */
export const AUSBLICK = new THREE.Vector3(0, 108, 118);
const NEIGUNG = -0.2;
/** Hier dürfen Kraftwerke stehen, damit man sie neben der Tafel sieht. Im Hochformat rücken sie hintereinander. */
export const BREIT = { mitte: -0.03, weit: 0.5 };
export const SCHMAL = { mitte: 0.1, weit: 0.36 };

/** Eine Hauptstadt mit den Kraftwerken ihres Landes. Die Kamera schwebt davor und schaut zum Horizont. */
export class Bodenszene {
  readonly kamera = new THREE.PerspectiveCamera(48, 1, 0.5, 14000);
  readonly bild: Bild;
  marken: Marke[] = [];
  private szene = new THREE.Scene();
  private gemeinsam: Gemeinsam;
  private boden = neuerBoden();
  private tal: ReturnType<typeof baueTal>;
  private leben: Leben;
  private gebaeude: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private rotoren: Rotoren;
  private dampf: Dampf;

  // Zweite Kamera unter dem Wasserspiegel. Ihr Bild ist die Spiegelung im See.
  private spiegelkamera = new THREE.PerspectiveCamera();
  private spiegelbild = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 });
  private spiegelmatrix = new THREE.Matrix4();

  private frisch = true;
  private dran = false;
  /** Liegt Wasser vor der Kamera? Sonst braucht es kein Spiegelbild. */
  private wasser = true;
  /** Wohin die Kamera will und wo sie gerade ist. `gier` dreht nach links, `neigung` nach oben. */
  private ziel = { ort: AUSBLICK.clone(), gier: 0, neigung: NEIGUNG };
  private jetzt = { ort: AUSBLICK.clone(), gier: 0, neigung: NEIGUNG };
  /** Von 0 (weit weg) bis 1 (nah), mit Rad oder zwei Fingern. */
  private naehe = 0;
  private gezeigt: Marke | null = null;
  /** Anteil des Bildes, den die Tafel unten oder rechts verdeckt. Das Motiv rückt in den freien Teil. */
  verdeckt = { unten: 0, rechts: 0 };

  constructor(rauschen: THREE.Texture, handy: boolean) {
    this.gemeinsam = neuesGemeinsam(rauschen);
    const { gemeinsam, boden } = this;
    gemeinsam.uDunst.value = 0.3;
    gemeinsam.uWolkenhoehe.value = 620;
    gemeinsam.uDecke.value = schoenwetter.decke;
    gemeinsam.uGrau.value = schoenwetter.grau;
    boden.uWind.value = schoenwetter.wind;
    this.leben = new Leben(gemeinsam, boden, this.spiegelbild.texture, this.spiegelmatrix, handy);
    this.tal = baueTal(gemeinsam, boden, this.spiegelbild.texture, this.spiegelmatrix, matt(gemeinsam), handy, this.leben.licht);
    this.gebaeude = new THREE.Mesh(new THREE.BufferGeometry(), baustoff(gemeinsam));
    this.gebaeude.frustumCulled = false;
    this.rotoren = new Rotoren(gemeinsam);
    this.dampf = new Dampf(gemeinsam);
    this.szene.add(baueHimmel(gemeinsam), this.tal.objekt, this.tal.nurDirekt, this.leben.objekt, this.gebaeude, this.rotoren.objekt, this.dampf.objekt);
    this.bild = new Bild(this.szene, this.kamera, gemeinsam, handy);
  }

  /** Baut Stadt und Kraftwerke auf. `anteile` steht in der Reihenfolge von `quellen`. */
  setzeStadt(stadt: Hauptstadt, anteile: number[]) {
    const { tal, boden } = this;
    const plan = bauplaene[stadt.name];
    const grund = plan.grund ?? "see";
    const bau = baueStadt(plan);
    const art = bodenarten[plan.boden ?? "wiese"];
    const gras = art.wiese ?? [1, 1, 1];
    // Die Hänge am Stausee haben die Farbe der Gegend.
    const werke = baueKraftwerke(bau, stadt, anteile, AUSBLICK, this.kamera.aspect < 0.9 ? SCHMAL : BREIT, art.sand ? art.ton! : [0.06 * gras[0], 0.1 * gras[1], 0.035 * gras[2]]);
    this.marken = werke.marken;
    this.rotoren.setze(werke.windraeder);
    this.dampf.setze(werke.dampf);
    this.gebaeude.geometry.dispose();
    this.gebaeude.geometry = bau.fertig();

    const aufbau = this.leben.setze({ name: stadt.name, land: stadt.land, grund, boden: plan.boden ?? "wiese", baum: plan.baum, form: this.gebaeude.geometry });
    const natur = aufbau.vorne === "natur" || aufbau.art === "natur";
    boden.uFlachstrand.value = aufbau.vorne === "strand" ? 1 : 0;
    boden.uKai.value = aufbau.kai;
    boden.uWeg.value = natur ? 1 : 0;
    boden.uBerge.value = plan.berge ?? 0;
    tal.steine.visible = aufbau.vorne === "natur";
    const { sand, strand, ton, wiese } = art;
    this.wasser = grund === "see" || grund === "meer";
    tal.see.visible = grund === "see";
    tal.meer.visible = grund === "meer";
    tal.gras.visible = !sand && !strand && natur && grund !== "platz";
    tal.setzeBaum(plan.baum === undefined ? "nadel" : plan.baum, grund === "meer", natur);
    boden.uSand.value = sand ? 1 : 0;
    boden.uStrand.value = strand ? 1 : 0;
    boden.uSandton.value.setRGB(...(ton ?? bodenarten.wueste.ton!));
    boden.uWiese.value.setRGB(...(wiese ?? [1, 1, 1]));
    boden.uLand.value = this.wasser ? 0 : 1;
    boden.uMeer.value = grund === "meer" ? 1 : 0;
    boden.uPflaster.value = grund === "platz" ? 1 : 0;
    boden.uPflasterton.value.setRGB(...(plan.pflaster ?? [0.2, 0.19, 0.18]));
    boden.uTief.value.setRGB(...wasserfarben[plan.wasser ?? "klar"]);

    // Es ist immer Mittag. Am Äquator steht die Sonne höher als im Norden, sie scheint von hinten rechts.
    const hoehe = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(80 - Math.abs(stadt.breite), 24, 52));
    const seite = THREE.MathUtils.degToRad(122);
    this.gemeinsam.uSonne.value.set(Math.sin(seite) * Math.cos(hoehe), Math.sin(hoehe), -Math.cos(seite) * Math.cos(hoehe));
    this.gemeinsam.uAufhellung.value = 1.25;
    this.ueberblick();
    this.frisch = true;
  }

  // ---- Kamera ----

  /** Zurück zur Ansicht, in der man die ganze Stadt sieht. */
  ueberblick() {
    this.gezeigt = null;
    this.naehe = 0;
    this.stelle();
  }

  /** Fliegt zu einem Kraftwerk, auf der geraden Linie dorthin. So steht nichts im Weg. */
  zeige(marke: Marke) {
    this.gezeigt = marke;
    this.naehe = 0;
    this.stelle();
  }

  /** Umsehen mit Maus oder Finger, in Bogenmaß. */
  schaue(dx: number, dy: number) {
    const { ziel } = this;
    ziel.gier = THREE.MathUtils.clamp(ziel.gier + dx, -1.1, 1.1);
    ziel.neigung = THREE.MathUtils.clamp(ziel.neigung + dy, -0.6, 0.25);
  }

  /** Näher heran oder weiter weg. Meldet `false`, wenn es nicht weiter weg geht. */
  zoome(schritt: number): boolean {
    if (schritt < 0 && this.naehe <= 0) return false;
    this.naehe = THREE.MathUtils.clamp(this.naehe + schritt, 0, 1);
    this.stelle(false);
    return true;
  }

  private stelle(drehen = true) {
    const { ziel, gezeigt, naehe } = this;
    if (gezeigt) {
      const weg = gezeigt.mitte.clone().sub(AUSBLICK);
      const abstand = Math.min(weg.length(), (150 + gezeigt.radius * 2.3) * (1 - 0.35 * naehe) * (this.kamera.aspect < 0.9 ? 1.25 : 1));
      weg.normalize();
      ziel.ort.copy(gezeigt.mitte).addScaledVector(weg, -abstand);
      if (drehen) Object.assign(ziel, { gier: Math.atan2(-weg.x, -weg.z), neigung: Math.asin(weg.y) });
    } else {
      ziel.ort.copy(AUSBLICK).lerp(new THREE.Vector3(10, 34, 20), naehe);
      // Im Hochformat ist wenig Platz, dann schaut die Kamera zum Wahrzeichen rechts der Mitte.
      if (drehen) Object.assign(ziel, { gier: this.kamera.aspect < 0.9 ? -0.12 : 0, neigung: NEIGUNG });
    }
  }

  setzeGroesse(breite: number, hoehe: number) {
    this.kamera.aspect = breite / hoehe;
    this.spiegelbild.setSize(Math.max(64, Math.round(breite * 0.5)), Math.max(64, Math.round(hoehe * 0.5)));
  }

  /** Übersetzt die Shader im Hintergrund, damit beim ersten Bild nichts stockt. */
  async bereiteVor(renderer: THREE.WebGLRenderer) {
    await Promise.all([this.bild.bereiteVor(renderer), this.leben.bereiteVor(renderer)]);
  }

  /** `flug` hebt die Kamera von der Stadt (0) bis in die Wolken (1). */
  bereite(renderer: THREE.WebGLRenderer, dt: number, ruhig: boolean, flug: number) {
    const { gemeinsam, boden, kamera, ziel, jetzt, verdeckt } = this;
    const sofort = ruhig || this.frisch;
    const folge = sofort ? 1 : 1 - Math.exp(-dt * 2.6);
    this.frisch = false;
    const zeitschritt = ruhig ? 0 : dt;
    gemeinsam.uZeit.value += zeitschritt * (1.2 + schoenwetter.wind * 0.35);
    boden.uFallzeit.value = (boden.uFallzeit.value + zeitschritt) % 3600;
    renderer.toneMappingExposure = 0.8;

    jetzt.ort.lerp(ziel.ort, folge);
    jetzt.gier += (ziel.gier - jetzt.gier) * folge;
    jetzt.neigung += (ziel.neigung - jetzt.neigung) * folge;
    kamera.position.copy(jetzt.ort);
    kamera.position.y = Math.max(LANDHOEHE + 12, jetzt.ort.y) + flug * flug * 620;
    kamera.rotation.set(jetzt.neigung - flug * 0.35, jetzt.gier, 0, "YXZ");
    kamera.fov = kamera.aspect < 0.9 ? 60 : 46;
    const [b, h] = [1000 * kamera.aspect, 1000];
    kamera.setViewOffset(b, h, verdeckt.rechts * 0.5 * b, verdeckt.unten * 0.5 * h, b, h);
    kamera.updateMatrixWorld();

    this.rotoren.bewege(zeitschritt);
    this.dampf.bewege(zeitschritt);
    this.leben.bewege(zeitschritt, { regen: 0, flocken: 0, gewitter: 0, kaelte: 0, wind: schoenwetter.wind }, 0, kamera.position);
    // Schatten und Spiegelbild wechseln sich ab, das halbiert die Arbeit und fällt nicht auf.
    this.dran = !this.dran;
    if (sofort || !this.dran) this.leben.zeichneSchatten(renderer);
    this.tal.spiegelung.uSpiegelda.value = this.leben.platte.netz.material.uniforms.uSpiegelda.value = 0;
    if (this.wasser && (sofort || this.dran)) this.spiegle(renderer);
    else this.tal.nurDirekt.visible = true;
  }

  /** Zeichnet die Landschaft von unterhalb der Wasserfläche. Alles unter Wasser wird weggeschnitten. */
  private spiegle(renderer: THREE.WebGLRenderer) {
    const { kamera, spiegelkamera: k } = this;
    const vorne = new THREE.Vector3(0, 0, -1).applyQuaternion(kamera.quaternion);
    const oben = new THREE.Vector3(0, 1, 0).applyQuaternion(kamera.quaternion);
    k.position.set(kamera.position.x, -kamera.position.y, kamera.position.z);
    k.up.set(-oben.x, oben.y, -oben.z).negate();
    k.lookAt(k.position.x + vorne.x, k.position.y - vorne.y, k.position.z + vorne.z);
    k.updateMatrixWorld();
    k.projectionMatrix.copy(kamera.projectionMatrix);
    // Das Spiegelbild ist seitenverkehrt, also auch die Verschiebung zur Seite.
    k.projectionMatrix.elements[8] *= -1;
    this.spiegelmatrix
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(k.projectionMatrix)
      .multiply(k.matrixWorldInverse);

    // Die vordere Schnittebene wird schräg auf die Wasserfläche gelegt (Verfahren nach Eric Lengyel).
    const ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02).applyMatrix4(k.matrixWorldInverse);
    const c = new THREE.Vector4(ebene.normal.x, ebene.normal.y, ebene.normal.z, ebene.constant);
    const e = k.projectionMatrix.elements;
    const q = new THREE.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    c.multiplyScalar(2 / c.dot(q));
    [e[2], e[6], e[10], e[14]] = [c.x, c.y, c.z + 1, c.w];
    k.projectionMatrixInverse.copy(k.projectionMatrix).invert();

    this.tal.nurDirekt.visible = false;
    this.leben.zeigeNurBoote(true);
    renderer.setRenderTarget(this.spiegelbild);
    renderer.clear();
    renderer.render(this.szene, k);
    renderer.setRenderTarget(null);
    this.tal.nurDirekt.visible = true;
    this.leben.zeigeNurBoote(false);
  }
}
