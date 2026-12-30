// ═══════════════════════════════════════════════════════════
// HAVELI — the procedural architecture: walls, pillars, arches,
// jharokhas, fountain, doors, torches, diyas, ceiling beams,
// ancestral portraits, rugs, and the eight ancestors' ghosts.
// Every solid structure registers a collider so the player
// can no longer walk through it.
// Exports what other systems need: `interactables` (for the
// raycaster + evidence glow) and `water` (animated each frame).
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene } from '../core/engine.js';
import { box, cyl, tor, cuspedArch } from './builders.js';
import {
  mat, stoneMat, darkStone, floorMat, ceilMat, woodMat, darkWoodMat, archMat, diyaMat,
} from './materials.js';
import { addFlame } from './lighting.js';
import { rug, portrait, smoke } from './textures.js';
import { addGhost } from './ghosts.js';
import { addBoxCollider, addCircleCollider } from '../player/collision.js';

export const interactables = [];
export let water = null;

const beamMat = darkWoodMat;
const rugMat = (base, accent) => new THREE.MeshStandardMaterial({ map: rug(base, accent), roughness: 1 });
const rugRed = rugMat('#5e1712', '#b08a45');
const rugOchre = rugMat('#4a3414', '#a88a58');
const frameMat = new THREE.MeshStandardMaterial({ color: 0x9a7432, roughness: 0.42, metalness: 0.75 });
const paint = (seed, look) => {
  const map = portrait(seed, look);
  // A little self-light, so the faces are always just visible
  return new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.22 });
};
const nightMat = new THREE.MeshBasicMaterial({ color: 0x24506a });

function wallBox(w, h, d, material, x, y, z) {
  const m = box(w, h, d, material, x, y, z);
  addBoxCollider(x, z, w, d);
  return m;
}

export function buildHaveli() {
  // Floor + ceiling
  box(40, 0.3, 60, floorMat, 0, -0.15, 0);
  // The roof has fallen in above the fountain; moonlight enters there.
  box(40, 0.3, 28.6, ceilMat, 0, 5.15, -15.7);
  box(40, 0.3, 28.6, ceilMat, 0, 5.15, 15.7);
  box(18.6, 0.3, 2.8, ceilMat, -10.7, 5.15, 0);
  box(18.6, 0.3, 2.8, ceilMat, 10.7, 5.15, 0);

  // Outer walls (movement is also clamped at ±9.3 / −19.3 / 13)
  box(0.5, 5.5, 60, darkStone, -10, 2.5, 0);  // left
  box(0.5, 5.5, 60, darkStone, 10, 2.5, 0);   // right
  box(40, 5.5, 0.5, darkStone, 0, 2.5, -20);  // back

  // Inner dividing walls with central archways (colliders included)
  wallBox(8, 5.5, 0.5, darkStone, -6, 2.5, 4);
  wallBox(8, 5.5, 0.5, darkStone, 6, 2.5, 4);
  box(40, 0.5, 0.5, darkStone, 0, 4.8, 4);    // arch lintel
  cuspedArch(4, 2.5, 4.6, 0.4, archMat, 0, 4);

  wallBox(9, 5.5, 0.5, darkStone, -5.5, 2.5, -8);
  wallBox(9, 5.5, 0.5, darkStone, 5.5, 2.5, -8);
  box(40, 0.5, 0.5, darkStone, 0, 4.8, -8);
  cuspedArch(2, 2.5, 4.6, 0.4, archMat, 0, -8);

  // Pillars — durbar hall (carved: shaft + capital + base)
  const pillarPositions = [[-6, 2.5, 2], [6, 2.5, 2], [-6, 2.5, -6], [6, 2.5, -6], [-6, 2.5, -14], [6, 2.5, -14]];
  pillarPositions.forEach(([x, y, z]) => {
    cyl(0.33, 0.4, 5.2, 24, archMat, x, y, z);
    cyl(0.62, 0.36, 0.45, 24, archMat, x, 4.75, z);
    cyl(0.42, 0.56, 0.35, 24, archMat, x, 0.2, z);
    box(0.9, 0.3, 0.9, archMat, x, 5.1, z);
    box(0.7, 0.3, 0.7, archMat, x, -0.1, z);
    // Carved ring details on the shaft
    tor(0.385, 0.045, 28, archMat, x, 1.0, z, Math.PI / 2);
    tor(0.345, 0.045, 28, archMat, x, 4.2, z, Math.PI / 2);
    addBoxCollider(x, z, 0.9, 0.9);
  });

  // Ceiling beams — dark wood spanning the width
  for (let z = -18; z <= 12; z += 3) {
    if (z === 0) continue; // the fallen section
    box(19.5, 0.22, 0.3, beamMat, 0, 4.95, z);
  }

  // Jharokha (window balcony) elements on back wall, with jali lattice
  [-4, 4].forEach((x) => {
    box(2.5, 3, 0.4, archMat, x, 2.5, -19.6);
    box(2.7, 0.3, 0.5, archMat, x, 4.1, -19.6);
    box(2.7, 0.3, 0.5, archMat, x, 1.0, -19.6);
    box(2.1, 2.5, 0.02, nightMat, x, 2.55, -19.39).castShadow = false;
    // Jali lattice, black against the night
    for (let i = -5; i <= 5; i++) box(0.035, 2.6, 0.06, darkStone, x + i * 0.2, 2.5, -19.35);
    for (let i = -6; i <= 6; i++) box(2.2, 0.035, 0.06, darkStone, x, 2.5 + i * 0.2, -19.35);
    addBoxCollider(x, -19.6, 2.7, 0.8);
  });

  // Fountain — central courtyard
  cyl(1.6, 1.8, 0.4, 48, archMat, 0, 0.05, 0);
  tor(1.52, 0.09, 56, archMat, 0, 0.27, 0);
  cyl(0.22, 0.32, 0.5, 24, archMat, 0, 0.35, 0);
  addCircleCollider(0, 0, 1.55);
  const waterGeo = new THREE.CylinderGeometry(1.45, 1.45, 0.05, 48);
  const ripples = smoke();
  ripples.repeat.set(2, 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0a1c20,
    roughness: 0.3, // glossier water makes glints that bloom into squares
    metalness: 0.3,
    bumpMap: ripples,
    bumpScale: 1.5,
  });
  water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(0, 0.28, 0);
  scene.add(water);
  // Floating lotus discs
  [[0.7, 0.4], [-0.5, -0.6], [0.2, -0.9]].forEach(([x, z]) => {
    cyl(0.12, 0.12, 0.03, 8, mat(0x883355, 0x441122, 0.2), x, 0.33, z);
  });

  // Entrance steps (low — the player steps over them)
  box(6, 0.25, 1.5, stoneMat, 0, 0.1, 12);
  box(6, 0.5, 1.5, stoneMat, 0, 0.25, 10.5);

  // Rugs — thin, no colliders
  box(3.2, 0.02, 5.0, rugRed, 0, 0.02, -16);     // durbar hall, before the portrait
  box(2.4, 0.02, 3.6, rugOchre, -8, 0.02, -11);  // zenana
  box(2.4, 0.02, 3.6, rugOchre, 8, 0.02, -11);   // study
  box(2.2, 0.02, 3.2, rugRed, -8, 0.02, 6.5);    // eastern wing
  box(2.2, 0.02, 3.2, rugRed, 8, 0.02, 6.5);     // library
  box(2.6, 0.02, 4.5, rugOchre, 0, 0.02, 9);     // entrance runner

  // Decorative door frames (posts get thin colliders)
  function doorFrame(x, z, ry = 0) {
    const g = new THREE.Group();
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 0.3), woodMat);
    l.position.set(-0.9, 1.75, 0);
    g.add(l);
    const r2 = l.clone();
    r2.position.x = 0.9;
    g.add(r2);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2, 0.25, 0.3), woodMat);
    top.position.set(0, 3.62, 0);
    g.add(top);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 8, 20, Math.PI), archMat);
    arch.position.set(0, 3.62, 0);
    g.add(arch);
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    scene.add(g);
  }
  doorFrame(0, 14);
  doorFrame(-9.75, -5, Math.PI / 2);
  doorFrame(9.75, -5, -Math.PI / 2);

  // Wall torches
  // (back-wall torches flank the great portrait instead of covering it)
  const torchPositions = [
    [-9.5, 3, -4], [-9.5, 3, -12], [9.5, 3, -4], [9.5, 3, -12],
    [-9.5, 3, 8], [9.5, 3, 8], [-2.5, 3, -19], [2.5, 3, -19],
  ];
  torchPositions.forEach(([x, y, z]) => {
    cyl(0.08, 0.08, 0.6, 6, woodMat, x, y - 0.3, z);
    cyl(0.15, 0.08, 0.2, 14, frameMat, x, y, z);
    addFlame(x, y + 0.2, z, 0xffa860, 1.3, 7, false, 0.32);
  });

  // Floor diyas
  const diyaPositions = [[-2, 0.32, 6], [2, 0.32, 6], [-1, 0.32, -1], [1, 0.32, -1], [0, 0.32, -17], [-3, 0.32, -17], [3, 0.32, -17]];
  diyaPositions.forEach(([x, y, z]) => {
    cyl(0.15, 0.2, 0.08, 12, diyaMat, x, y, z);
    addFlame(x, y + 0.15, z, 0xffc488, 0.5, 3);
  });

  // Carved wall decorations
  for (let z = -18; z <= 12; z += 4) {
    [-9.7, 9.7].forEach((x) => {
      box(0.15, 1.5, 0.15, archMat, x, 3.5, z);
      box(0.4, 0.15, 0.4, archMat, x, 4.3, z);
      box(0.4, 0.15, 0.4, archMat, x, 2.7, z);
    });
  }

  // The great portrait of Thakur Ratan Singh — back wall of the durbar hall
  box(2.2, 2.8, 0.1, frameMat, 0, 3.05, -19.65);
  box(1.8, 2.4, 0.06, paint(1), 0, 3.05, -19.57);

  // Ancestral portrait gallery along the durbar hall side walls
  [[-9.72, -16], [-9.72, -18], [9.72, -16], [9.72, -18]].forEach(([x, z], i) => {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 0.9), frameMat);
    const canvas2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.7), paint(i + 2, [{ turban: '#3b4a20' }, { turban: '#6a2a34', woman: true }, { turban: '#8a6a24' }, { turban: '#2c3a52', woman: true }][i]));
    g.add(frame);
    g.add(canvas2);
    g.position.set(x, 2.5, z);
    scene.add(g);
  });

  // ─── The ancestors ─── `pos` is where the feet are.
  const interactData = [
    { key: 'ratan', pos: [0, 0, -16], yaw: 0, label: 'Portrait of Thakur Ratan Singh' },
    { key: 'savitri', pos: [-8.3, 0, -10], yaw: -1.6, label: 'Zenana Quarters — Savitri\'s Shrine' },
    { key: 'vikram', pos: [8.5, 0, -11.3], yaw: 0.4, label: 'Vikram\'s Study Table' },
    { key: 'meera', pos: [0, 0.5, 0], yaw: 0.6, label: 'Courtyard Fountain — Meera\'s Veena' },
    { key: 'arjun', pos: [-8.2, 0, 5.6], yaw: 1.9, label: 'Eastern Wing — Arjun\'s Chair' },
    { key: 'kamla', pos: [0, 0, -3.2], yaw: 0, label: 'Hidden Cellar — Sealed Door' },
    { key: 'devraj', pos: [8.6, 0, 5.1], yaw: 1.4, label: 'Library Shelf' },
    { key: 'priya', pos: [0.3, 0.45, 11], yaw: 3.1, label: 'Grandmother\'s Room — Her Letters' },
  ];

  interactData.forEach(({ key, pos: [x, y, z], yaw, label }) => {
    const ghost = addGhost(key, x, y, z, yaw);
    // Invisible body the player's gaze can land on
    const hit = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 1.0, 4, 10), new THREE.MeshBasicMaterial());
    hit.position.set(x, y + 1, z);
    hit.visible = false;
    hit.userData = { key, label, ghost };
    scene.add(hit);
    interactables.push(hit);
  });

  // Sealed cellar door (Kamla's hiding place) — solid, with rubble
  const cellarDoor = box(
    1.2, 2.2, 0.15,
    darkWoodMat,
    0, 1.1, -4.2
  );
  cellarDoor.userData = { isCellar: true };
  // Stone housing over the stair, crossed with iron bands
  box(0.5, 2.7, 1.1, archMat, -0.86, 1.35, -4.6);
  box(0.5, 2.7, 1.1, archMat, 0.86, 1.35, -4.6);
  box(2.4, 0.45, 1.2, archMat, 0, 2.45, -4.6);
  box(1.3, 2.3, 0.1, darkStone, 0, 1.15, -5.1);
  [0.55, 1.65].forEach((y) => box(1.24, 0.09, 0.03, mat(0x2a2624), 0, y, -4.11));
  addBoxCollider(0, -4.6, 2.3, 1.2);
  box(0.5, 0.3, 0.4, stoneMat, -0.8, 0.15, -4.0);
  box(0.35, 0.22, 0.3, stoneMat, 0.75, 0.11, -3.95);
  box(0.3, 0.18, 0.28, stoneMat, -0.4, 0.09, -3.7);
}

// Slow ripples across the fountain.
export function updateWorld(t) {
  water.material.bumpMap.offset.set(t * 0.012, t * 0.017);
}
