import * as THREE from "three";
import { farbeFuer } from "./farbe.ts";
import { findeLand, mitteVon, rasterIn, type Land, type Punkt } from "./karte.ts";
import { laufeAus } from "./steuerung.ts";

const GRAD = Math.PI / 180;
const NAH = 1.55;
const FERN = 4.6;

/** Längen- und Breitengrad als Punkt auf der Kugel. Der Nullmeridian zeigt nach +z. */
export function aufKugel(laenge: number, breite: number, radius = 1): THREE.Vector3 {
  const [l, b] = [laenge * GRAD, breite * GRAD];
  return new THREE.Vector3(Math.cos(b) * Math.sin(l), Math.sin(b), Math.cos(b) * Math.cos(l)).multiplyScalar(radius);
}

/** Eine dunkle Erde, auf der jedes Land aus Lichtpunkten besteht. Die Farbe zeigt, wie sauber sein Strom ist. */
export class Globus {
  private renderer: THREE.WebGLRenderer;
  private szene = new THREE.Scene();
  private kamera = new THREE.PerspectiveCamera(36, 1, 0.01, 60);
  private laender: Land[];
  private uniforms = { uZeit: { value: 0 }, uGewaehlt: { value: -1 }, uZeigt: { value: -1 }, uHoch: { value: 0 }, uGroesse: { value: 1 } };
  private umriss: THREE.LineSegments;
  private blick = { laenge: -40, breite: 18, zl: 10, zb: 28 };
  private abstand = 6;
  private zielabstand = 3.3;
  private schwung: [number, number] = [0, 0];
  /** Rückt den Globus zur Seite, wenn eine Tafel davorliegt. Anteil der Bildbreite und -höhe. */
  private versatz = { x: 0, y: 0, zx: 0, zy: 0 };
  private dreht = true;
  private hoch = 0;
  /** Abstand vor dem Flug in eine Stadt. */
  private vorher = 3;
  private letzte = 0;
  private ruhig = matchMedia("(prefers-reduced-motion: reduce)");

  constructor(huelle: HTMLCanvasElement, laender: Land[], grenzen: Punkt[][], anteile: Map<string, number>) {
    this.laender = laender;
    this.renderer = new THREE.WebGLRenderer({ canvas: huelle, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.umriss = linien([], 0xffffff, 0.95, 1.006);
    this.szene.add(sterne(), erde(), luft(), linien(grenzen, 0xf1ece2, 0.13, 1.002), this.umriss, this.punkte(anteile));
    this.passeAn();
    addEventListener("resize", () => this.passeAn());
    this.renderer.setAnimationLoop((zeit) => this.zeichne(zeit));
  }

  // ---- Bedienung ----

  /** Dreht den Globus. Weit weg dreht er schneller, nah dran feiner. */
  drehe(dx: number, dy: number) {
    this.dreht = false;
    this.schwung = [0, 0];
    this.rolle(dx, dy);
  }

  private rolle(dx: number, dy: number) {
    const tempo = 0.11 * (this.abstand - 0.9);
    this.blick.zl -= dx * tempo;
    this.blick.zb = THREE.MathUtils.clamp(this.blick.zb + dy * tempo, -80, 80);
  }

  wirf(x: number, y: number) {
    this.schwung = [x, y];
  }

  /** Hält den Globus an, wie mit einem Finger auf einer echten Kugel. Meldet, ob er sich noch deutlich gedreht hat. */
  halteAn(): boolean {
    const drehte = Math.hypot(...this.schwung) > 40;
    this.dreht = false;
    this.schwung = [0, 0];
    Object.assign(this.blick, { zl: this.blick.laenge, zb: this.blick.breite });
    return drehte;
  }

  /** Faktor über 1 zoomt heraus. */
  zoome(faktor: number) {
    this.zielabstand = THREE.MathUtils.clamp((this.zielabstand - 1) * faktor + 1, NAH, FERN);
  }

  /** Hebt ein Land an und dreht es auf Wunsch in die Mitte. */
  waehle(land: Land | null, dorthin: boolean) {
    this.uniforms.uGewaehlt.value = land ? this.laender.indexOf(land) : -1;
    this.hoch = 0;
    this.umriss.geometry.dispose();
    this.umriss.geometry = linienform(land?.flaechen.flat() ?? [], 1.006);
    if (!land || !dorthin) return;
    this.dreht = false;
    this.schwung = [0, 0];
    const { blick } = this;
    const [laenge, breite] = mitteVon(land);
    // Immer der kürzere Weg um die Kugel.
    blick.zl = blick.laenge + ((((laenge - blick.laenge + 180) % 360) + 360) % 360) - 180;
    blick.zb = THREE.MathUtils.clamp(breite, -70, 70);
    const [w, s, o, n] = land.kasten;
    const breit = Math.min(70, Math.max((o - w) * Math.cos(breite * GRAD), n - s));
    this.zielabstand = THREE.MathUtils.clamp(1.75 + breit / 42, 1.85, 3.1);
  }

  /** Hellt das Land unter der Maus auf. */
  zeige(land: Land | null) {
    this.uniforms.uZeigt.value = land ? this.laender.indexOf(land) : -1;
  }

  /** Stürzt auf ein Land zu, bis nur noch Wolken zu sehen sind. */
  tauche(land: Land) {
    this.vorher = this.zielabstand;
    this.waehle(land, true);
    this.zielabstand = 1.12;
    this.rueckeZurSeite(0, 0);
  }

  /** Steigt nach dem Besuch in einer Stadt wieder auf. */
  taucheAuf() {
    this.abstand = 1.2;
    this.zielabstand = Math.max(this.vorher, 1.9);
  }

  /** Solange eine Stadt zu sehen ist, muss die Grafikkarte den Globus nicht zeichnen. */
  pausiere(still: boolean) {
    this.renderer.setAnimationLoop(still ? null : (zeit) => this.zeichne(zeit));
  }

  /** Näher geht es nicht. */
  get ganzNah(): boolean {
    return this.zielabstand <= NAH + 0.001;
  }

  rueckeZurSeite(x: number, y: number) {
    Object.assign(this.versatz, { zx: x, zy: y });
  }

  /** Welches Land an dieser Stelle des Bildes liegt. Die Stelle geht von -1 bis 1. */
  landBei(x: number, y: number): Land | null {
    const strahl = new THREE.Raycaster();
    strahl.setFromCamera(new THREE.Vector2(x, y), this.kamera);
    const p = strahl.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(), 1), new THREE.Vector3());
    return p && findeLand(this.laender, Math.atan2(p.x, p.z) / GRAD, Math.asin(THREE.MathUtils.clamp(p.y, -1, 1)) / GRAD);
  }

  /** Das Land in der Mitte der Kugel, für die Bedienung mit Tasten. */
  get mitte(): Land | null {
    const laenge = ((((this.blick.laenge + 180) % 360) + 360) % 360) - 180;
    return findeLand(this.laender, laenge, this.blick.breite);
  }

  // ---- Zeichnen ----

  private passeAn() {
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.kamera.aspect = innerWidth / innerHeight;
  }

  private zeichne(zeit: number) {
    const dt = Math.min(0.1, (zeit - this.letzte) / 1000);
    this.letzte = zeit;
    const ruhig = this.ruhig.matches;
    const folge = (tempo: number) => (ruhig ? 1 : 1 - Math.exp(-dt * tempo));
    const { blick, versatz, uniforms } = this;
    if (ruhig) this.schwung = [0, 0];
    else if (this.dreht) blick.zl += dt * 2.5;
    if (this.schwung[0] || this.schwung[1]) {
      const [[wx, vx], [wy, vy]] = this.schwung.map((tempo) => laufeAus(tempo, dt));
      this.schwung = [vx, vy];
      this.rolle(wx, wy);
    }
    blick.laenge += (blick.zl - blick.laenge) * folge(4.5);
    blick.breite += (blick.zb - blick.breite) * folge(4.5);
    this.abstand += (this.zielabstand - this.abstand) * folge(3);
    versatz.x += (versatz.zx - versatz.x) * folge(4);
    versatz.y += (versatz.zy - versatz.y) * folge(4);
    this.hoch += (1 - this.hoch) * folge(5);
    uniforms.uHoch.value = this.hoch;
    this.umriss.scale.setScalar(1 + 0.022 * this.hoch);
    if (!ruhig) uniforms.uZeit.value += dt;

    const { kamera } = this;
    // Im Hochformat passt die Kugel sonst nicht ins Bild.
    kamera.fov = (2 * Math.atan(Math.tan(18 * GRAD) / Math.min(1, kamera.aspect * 1.02))) / GRAD;
    kamera.position.copy(aufKugel(blick.laenge, blick.breite, this.abstand));
    kamera.lookAt(0, 0, 0);
    kamera.setViewOffset(innerWidth, innerHeight, versatz.x * innerWidth, versatz.y * innerHeight, innerWidth, innerHeight);
    kamera.updateMatrixWorld();
    // So groß ist ein Punkt mit Durchmesser 1 im Abstand 1, in Bildpunkten.
    uniforms.uGroesse.value = (innerHeight * this.renderer.getPixelRatio()) / (2 * Math.tan((kamera.fov * GRAD) / 2));
    this.renderer.render(this.szene, kamera);
  }

  private punkte(anteile: Map<string, number>): THREE.Points {
    const [orte, farben, nummern]: number[][] = [[], [], []];
    this.laender.forEach((land, nummer) => {
      const farbe = new THREE.Color(`rgb(${farbeFuer(anteile.get(land.id) ?? null).join(",")})`);
      for (const [laenge, breite] of rasterIn(land, 0.8)) {
        orte.push(...aufKugel(laenge, breite, 1.004).toArray());
        farben.push(farbe.r, farbe.g, farbe.b);
        nummern.push(nummer);
      }
    });
    const form = new THREE.BufferGeometry();
    form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
    form.setAttribute("aFarbe", new THREE.BufferAttribute(new Float32Array(farben), 3));
    form.setAttribute("aNummer", new THREE.BufferAttribute(new Float32Array(nummern), 1));
    const netz = new THREE.Points(
      form,
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          attribute vec3 aFarbe;
          attribute float aNummer;
          uniform float uZeit, uGewaehlt, uZeigt, uHoch, uGroesse;
          varying vec3 vFarbe;
          varying float vDeckung;
          void main() {
            float gewaehlt = abs(aNummer - uGewaehlt) < 0.5 ? uHoch : 0.0;
            float gezeigt = abs(aNummer - uZeigt) < 0.5 ? 1.0 : 0.0;
            vec4 ort = modelViewMatrix * vec4(position * (1.0 + 0.022 * gewaehlt), 1.0);
            vec3 n = normalize(position);
            float schraeg = clamp(dot(n, normalize(cameraPosition - position)), 0.0, 1.0);
            // Ein leises Flimmern, wie Lichter einer Stadt aus der Ferne.
            float flimmern = 0.86 + 0.14 * sin(uZeit * 1.7 + dot(position, vec3(91.0, 57.0, 133.0)));
            float andere = uGewaehlt < -0.5 ? 0.0 : (1.0 - gewaehlt) * uHoch;
            vFarbe = mix(aFarbe, vec3(1.0), 0.1 * gewaehlt + 0.2 * gezeigt * (1.0 - gewaehlt)) * flimmern;
            vDeckung = smoothstep(0.02, 0.45, schraeg) * (1.0 - 0.5 * andere * (1.0 - gezeigt));
            gl_PointSize = max(1.6, uGroesse * 0.0125 * (1.0 + 0.18 * gewaehlt + 0.12 * gezeigt) / -ort.z);
            gl_Position = projectionMatrix * ort;
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vFarbe;
          varying float vDeckung;
          void main() {
            float r = length(gl_PointCoord - 0.5) * 2.0;
            gl_FragColor = vec4(vFarbe, vDeckung * smoothstep(1.0, 0.62, r));
            #include <colorspace_fragment>
          }`,
      }),
    );
    netz.renderOrder = 3;
    netz.frustumCulled = false;
    return netz;
  }
}

const vertexShader = `varying vec3 vOrt; void main() { vOrt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

function erde(): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.SphereGeometry(1, 128, 80),
    new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt;
        void main() {
          vec3 n = normalize(vOrt);
          float rand = 1.0 - max(dot(n, normalize(cameraPosition - vOrt)), 0.0);
          vec3 farbe = mix(vec3(0.0042, 0.0050, 0.0095), vec3(0.030, 0.036, 0.062), pow(rand, 2.4));
          gl_FragColor = vec4(farbe, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
}

/** Ein schmaler warmer Schein am Rand der Kugel. */
function luft(): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 96, 64),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt;
        void main() {
          vec3 r = normalize(vOrt - cameraPosition);
          vec3 naechster = cameraPosition - r * dot(cameraPosition, r);
          float hoehe = max(length(naechster) - 1.0, 0.0);
          gl_FragColor = vec4(vec3(0.34, 0.31, 0.30) * exp(-hoehe * 24.0) * smoothstep(0.2, 0.1, hoehe), 1.0);
        }`,
    }),
  );
}

function sterne(): THREE.Points {
  const orte: number[] = [];
  const farben: number[] = [];
  for (let i = 0; i < 1400; i++) {
    // Goldener Winkel statt Zufall, mit etwas Streuung, damit kein Muster zu sehen ist.
    const y = 1 - (2 * (i + 0.5)) / 1400;
    const w = i * 2.39996 + Math.sin(i * 12.9898) * 1.7;
    const r = Math.sqrt(1 - y * y);
    orte.push(30 * r * Math.cos(w), 30 * y, 30 * r * Math.sin(w));
    const h = 0.04 + Math.abs(Math.sin(i * 78.233)) ** 9 * 0.6;
    farben.push(h, h, h * 1.1);
  }
  const form = new THREE.BufferGeometry();
  form.setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
  form.setAttribute("color", new THREE.BufferAttribute(new Float32Array(farben), 3));
  return new THREE.Points(form, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true }));
}

function linienform(ringe: Punkt[][], radius: number): THREE.BufferGeometry {
  const orte: number[] = [];
  for (const ring of ringe)
    for (let i = 1; i < ring.length; i++) {
      // Am Rand der Karte bei 180° laufen künstliche Linien, die gehören nicht auf die Kugel.
      if ([ring[i], ring[i - 1]].every(([l]) => Math.abs(Math.abs(l) - 180) < 0.1)) continue;
      for (const [laenge, breite] of [ring[i - 1], ring[i]]) orte.push(...aufKugel(laenge, breite, radius).toArray());
    }
  return new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
}

function linien(ringe: Punkt[][], farbe: number, deckung: number, radius: number): THREE.LineSegments {
  const netz = new THREE.LineSegments(linienform(ringe, radius), new THREE.LineBasicMaterial({ color: farbe, transparent: true, opacity: deckung, depthWrite: false }));
  netz.renderOrder = 2;
  netz.frustumCulled = false;
  return netz;
}
