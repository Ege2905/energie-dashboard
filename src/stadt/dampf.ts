import * as THREE from "three";
import { himmel } from "./glsl.ts";
import type { Gemeinsam } from "./material.ts";

/** Wo Dampf oder Rauch aufsteigt: Ort, Breite der Öffnung, Länge der Fahne und Farbe (1 weiß, 0 dunkel). */
export type Fahne = { x: number; y: number; z: number; breit: number; lang: number; hell: number };
const JE_FAHNE = 34;

/** Dampffahnen aus vielen weichen Scheiben, die immer zur Kamera zeigen. Jede steigt auf, wächst und löst sich auf. */
export class Dampf {
  readonly objekt: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private zeit = { value: 40 };

  constructor(gemeinsam: Gemeinsam) {
    this.objekt = new THREE.Mesh(
      new THREE.InstancedBufferGeometry(),
      new THREE.ShaderMaterial({
        uniforms: { ...gemeinsam, uDampfzeit: this.zeit },
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          attribute vec4 aOrt, aArt;
          uniform float uDampfzeit;
          varying vec2 vEcke;
          varying float vAlter, vHell, vSaat, vHoehe;
          void main() {
            // aArt: Länge der Fahne, Helligkeit, Platz in der Fahne, Zufall
            float alter = fract(aArt.z + uDampfzeit * 0.045);
            float weg = pow(alter, 0.8);
            float groesse = aOrt.w * (0.85 + 1.9 * weg);
            vec3 ort = aOrt.xyz + vec3(aArt.x * (0.16 * weg + 0.75 * weg * weg), aArt.x * 0.8 * weg, 0.0);
            ort += (vec3(aArt.w, fract(aArt.w * 7.3), fract(aArt.w * 13.7)) - 0.5) * aOrt.w * (0.4 + 1.6 * weg);
            float w = aArt.w * 6.28 + alter * (aArt.w - 0.5) * 3.0;
            vec2 ecke = mat2(cos(w), -sin(w), sin(w), cos(w)) * position.xy;
            vEcke = position.xy;
            vHoehe = position.x * sin(w) + position.y * cos(w);
            vAlter = alter;
            vHell = aArt.y;
            vSaat = aArt.w * 31.0;
            vec4 p = viewMatrix * vec4(ort, 1.0);
            p.xy += ecke * groesse;
            gl_Position = projectionMatrix * p;
          }`,
        fragmentShader: /* glsl */ `
          varying vec2 vEcke;
          varying float vAlter, vHell, vSaat, vHoehe;
          ${himmel}
          void main() {
            float r = length(vEcke);
            float wolle = rauschen(vEcke * 1.7 + vSaat) * 0.6 + rauschen(vEcke * 4.1 - vSaat) * 0.4;
            float dichte = smoothstep(1.0, 0.25, r + (wolle - 0.5) * 0.9);
            dichte *= smoothstep(0.0, 0.05, vAlter) * pow(1.0 - vAlter, 1.3) * mix(0.42, 0.62, vHell);
            vec3 licht = himmelsfarbe(vec3(0.0, 1.0, 0.0)) * 0.75 + sonnenlicht() * (0.20 + 0.16 * vHoehe + 0.1 * wolle);
            gl_FragColor = vec4(licht * mix(0.20, 1.0, vHell), dichte);
          }`,
      }),
    );
    this.objekt.frustumCulled = false;
    this.objekt.renderOrder = 5;
  }

  setze(fahnen: Fahne[]) {
    const form = new THREE.InstancedBufferGeometry();
    const flaeche = new THREE.PlaneGeometry(2, 2);
    form.index = flaeche.index;
    form.setAttribute("position", flaeche.getAttribute("position"));
    const [orte, arten]: number[][] = [[], []];
    // Hinten beginnen, damit nahe Fahnen über fernen liegen.
    for (const f of [...fahnen].sort((a, b) => a.z - b.z))
      for (let i = 0; i < JE_FAHNE; i++) {
        orte.push(f.x, f.y, f.z, f.breit);
        arten.push(f.lang, f.hell, i / JE_FAHNE, (i * 0.618) % 1);
      }
    form.setAttribute("aOrt", new THREE.InstancedBufferAttribute(new Float32Array(orte), 4));
    form.setAttribute("aArt", new THREE.InstancedBufferAttribute(new Float32Array(arten), 4));
    form.instanceCount = orte.length / 4;
    this.objekt.geometry.dispose();
    this.objekt.geometry = form;
    this.objekt.visible = fahnen.length > 0;
  }

  bewege(dt: number) {
    this.zeit.value += dt;
  }
}
