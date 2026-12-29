import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { faerbe, matt, type Gemeinsam } from "./material.ts";

/** Nabe eines Windrads: Ort, Größe und Drehung zum Wind. */
export type Nabe = { x: number; y: number; z: number; mass: number; dreh: number };
/** Länge eines Flügels in Metern bei `mass` 1. */
const FLUEGEL = 46;
const MEISTE = 80;

/** Ein Flügel: an der Nabe breit und verdreht, zur Spitze schmal. */
function fluegel(): THREE.BufferGeometry {
  const form = new THREE.BoxGeometry(1, FLUEGEL, 0.5, 1, 10).translate(0, FLUEGEL / 2 + 1, 0);
  const ort = form.getAttribute("position");
  for (let i = 0; i < ort.count; i++) {
    const v = (ort.getY(i) - 1) / FLUEGEL;
    const breit = (v < 0.08 ? 1.6 : 4.6 * (1 - v) ** 0.8 + 0.7) * ort.getX(i);
    const w = 0.35 * (1 - v);
    const tief = ort.getZ(i) * (1.6 - v);
    ort.setXYZ(i, breit * Math.cos(w) - tief * Math.sin(w), ort.getY(i), breit * Math.sin(w) + tief * Math.cos(w));
  }
  return form;
}

/** Die drehenden Flügel aller Windräder. Masten und Gondeln gehören zu den Gebäuden. */
export class Rotoren {
  readonly objekt: THREE.InstancedMesh;
  private naben: Nabe[] = [];
  private winkel = 0;
  private hilfe = new THREE.Object3D();

  constructor(gemeinsam: Gemeinsam) {
    const teile = [0, 1, 2].map((i) => fluegel().rotateZ((i * Math.PI * 2) / 3));
    const form = mergeGeometries([...teile, new THREE.SphereGeometry(2.4, 12, 8)]).toNonIndexed();
    form.computeVertexNormals();
    this.objekt = new THREE.InstancedMesh(faerbe(form, () => [0.62, 0.63, 0.65]), matt(gemeinsam), MEISTE);
    this.objekt.frustumCulled = false;
    this.objekt.count = 0;
  }

  setze(naben: Nabe[]) {
    this.naben = naben.slice(0, MEISTE);
    this.objekt.count = this.naben.length;
    this.bewege(0);
  }

  bewege(dt: number) {
    this.winkel -= dt * 1.25;
    const { hilfe } = this;
    this.naben.forEach(({ x, y, z, mass, dreh }, i) => {
      hilfe.position.set(x, y, z);
      hilfe.rotation.set(0, dreh, this.winkel * (0.9 + ((i * 7) % 5) * 0.05) + i * 1.7, "YXZ");
      hilfe.scale.setScalar(mass);
      hilfe.updateMatrix();
      this.objekt.setMatrixAt(i, hilfe.matrix);
    });
    this.objekt.instanceMatrix.needsUpdate = true;
  }
}
