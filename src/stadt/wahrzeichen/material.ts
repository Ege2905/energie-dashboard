import * as THREE from "three";
import { himmel } from "../glsl.ts";
import { beleuchtung, type Gemeinsam } from "../material.ts";

/** Ein Material für alle Gebäude. `aArt` sagt je Fläche, ob sie Fenster hat, spiegelt oder leuchtet. */
export function baustoff(gemeinsam: Gemeinsam): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...gemeinsam },
    vertexColors: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aArt;
      varying vec3 vOrt, vNormale, vFarbe;
      varying float vArt;
      void main() {
        vFarbe = color.rgb;
        vArt = aArt;
        vOrt = position;
        vNormale = normal;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vFarbe;
      varying float vArt;
      uniform float uSchnee, uNacht;
      ${himmel}
      ${beleuchtung}
      void main() {
        int art = int(vArt + 0.5);
        vec3 weg = vOrt - cameraPosition;
        float weite = length(weg);
        vec3 blick = weg / weite;
        vec3 n = normalize(vNormale) * (gl_FrontFacing ? 1.0 : -1.0);
        // Nachts ist die Kamera empfindlicher, deshalb brauchen Lampen dann weniger Licht.
        float lampe = mix(0.8, 0.5, uNacht);
        if (art == 5) { gl_FragColor = vec4(vFarbe * lampe, 1.0); return; }
        vec3 farbe = vFarbe;
        vec3 zusatz = vec3(0.0);
        // Berge und Dächer sind nicht einfarbig.
        if (art == 0) {
          vec2 q = vec2(vOrt.x + vOrt.z * 0.6, vOrt.y * 0.7 + vOrt.z * 0.5);
          farbe *= 0.62 + 0.45 * rauschen(q * 0.035) + 0.35 * mix(0.5, rauschen(q * 0.21), smoothstep(3000.0, 900.0, weite));
        }
        bool wand = abs(n.y) < 0.5;
        if ((art == 1 || art == 2) && wand) {
          // Fensterraster entlang der Wand. In der Ferne geht es in einen Mittelwert über, sonst flimmert es.
          vec2 stelle = vec2(dot(vOrt.xz, normalize(vec2(-n.z, n.x))), vOrt.y) / (art == 1 ? vec2(3.0, 3.6) : vec2(3.4, 4.0));
          vec2 zelle = floor(stelle), innen = fract(stelle);
          vec2 breite = max(fwidth(stelle), vec2(1e-4));
          float nah = 1.0 - smoothstep(0.35, 0.9, max(breite.x, breite.y));
          vec2 von = art == 1 ? vec2(0.26, 0.24) : vec2(0.05, 0.10);
          vec2 kante = smoothstep(von - breite, von + breite, innen) * smoothstep(1.0 - von + 0.04 + breite, 1.0 - von + 0.04 - breite, innen);
          float mittel = art == 1 ? 0.28 : 0.72;
          float scheibe = mix(mittel, kante.x * kante.y, nah);
          vec3 r = reflect(blick, n);
          r.y = abs(r.y);
          vec3 himmelbild = himmelsfarbe(r) * (0.75 + 0.25 * rauschen(stelle * 0.35));
          float fresnel = 0.10 + 0.9 * pow(1.0 - max(dot(-blick, n), 0.0), 4.0);
          if (art == 1) farbe = mix(farbe, vec3(0.018, 0.022, 0.030), scheibe * 0.9);
          zusatz += himmelbild * scheibe * (art == 1 ? fresnel * 0.5 : 0.28 + fresnel * 0.6) * (1.0 - 0.3 * uGrau);
          float glanz = pow(max(dot(r, uSonne), 0.0), 300.0);
          zusatz += sonnenlicht() * glanz * scheibe * 0.8 * (1.0 - uDecke * 0.6);
          float los = zufall(zelle * 0.37 + floor(n.xz * 5.0) + 3.1);
          float an = mix(0.34, step(0.66, los), nah);
          vec3 warm = mix(vec3(1.0, 0.56, 0.22), vec3(1.0, 0.86, 0.66), fract(los * 9.0));
          zusatz += warm * scheibe * an * uNacht * 0.42;
        }
        // Angestrahlt: Nachts leuchten Scheinwerfer die Wahrzeichen von unten an.
        if (art == 3) zusatz += farbe * vec3(1.0, 0.70, 0.40) * uNacht * (0.55 + 0.45 * abs(dot(n, normalize(vec3(0.5, -0.35, 0.8)))));
        float liegt = uSchnee * smoothstep(0.30, 0.65, n.y + (rauschen(vOrt.xz * 0.6 + vOrt.y) - 0.5) * 0.4);
        farbe = mix(farbe, vec3(0.62, 0.66, 0.72), liegt);
        gl_FragColor = vec4(beleuchte(farbe, n, blick, art == 2 ? 0.3 : 0.0) + zusatz * (1.0 - liegt), 1.0);
      }`,
  });
}
