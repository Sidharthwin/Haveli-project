// ═══════════════════════════════════════════════════════════
// HAVELI — the procedural architecture: walls, pillars, arches,
// jharokhas, fountain, doors, torches, diyas, ceiling beams,
// ancestral portraits, rugs, and the eight interactable spirit
// orbs. Every solid structure registers a collider so the player
// can no longer walk through it.
// Exports what other systems need: `interactables` (for the
// raycaster + evidence glow) and `water` (animated each frame).
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene } from '../core/engine.js';
import { box, cyl, tor } from './builders.js';
import {
  mat, stoneMat, darkStone, floorMat, ceilMat, woodMat, archMat, diyaMat, glowMat,
} from './materials.js';
import { addFlame } from './lighting.js';
import { addBoxCollider, addCircleCollider } from '../player/collision.js';

export const interactables = [];
export let water = null;

// Extra materials for Phase 3 detail (shared across many meshes).
const beamMat = mat(0x33200c);
const rugRed = mat(0x5a1510);
const rugOchre = mat(0x6b4418);
const canvasMat = mat(0x171009);
const frameMat = mat(0x7a5a24, 0x2a1c05, 0.15);

function wallBox(w, h, d, material, x, y, z) {
  const m = box(w, h, d, material, x, y, z);
  addBoxCollider(x, z, w, d);
  return m;
}

export function buildHaveli() {
  // Floor + ceiling
  box(40, 0.3, 60, floorMat, 0, -0.15, 0);
  box(40, 0.3, 60, ceilMat, 0, 5.15, 0);

  // Outer walls (movement is also clamped at ±9.3 / −19.3 / 13)
  box(0.5, 5.5, 60, darkStone, -10, 2.5, 0);  // left
  box(0.5, 5.5, 60, darkStone, 10, 2.5, 0);   // right
  box(40, 5.5, 0.5, darkStone, 0, 2.5, -20);  // back

  // Inner dividing walls with central archways (colliders included)
  wallBox(8, 5.5, 0.5, darkStone, -6, 2.5, 4);
  wallBox(8, 5.5, 0.5, darkStone, 6, 2.5, 4);
  box(40, 0.5, 0.5, darkStone, 0, 4.8, 4);    // arch lintel
  tor(1.5, 0.3, 24, archMat, 0, 4.5, 4, Math.PI / 2);

  wallBox(9, 5.5, 0.5, darkStone, -5.5, 2.5, -8);
  wallBox(9, 5.5, 0.5, darkStone, 5.5, 2.5, -8);
  box(40, 0.5, 0.5, darkStone, 0, 4.8, -8);
  tor(1.5, 0.3, 24, archMat, 0, 4.5, -8, Math.PI / 2);

  // Pillars — durbar hall (carved: shaft + capital + base)
  const pillarPositions = [[-6, 2.5, 2], [6, 2.5, 2], [-6, 2.5, -6], [6, 2.5, -6], [-6, 2.5, -14], [6, 2.5, -14]];
  pillarPositions.forEach(([x, y, z]) => {
    cyl(0.35, 0.4, 5.2, 10, archMat, x, y, z);
    box(0.9, 0.3, 0.9, archMat, x, 5.1, z);
    box(0.7, 0.3, 0.7, archMat, x, -0.1, z);
    // Carved ring details on the shaft
    tor(0.4, 0.05, 16, beamMat, x, 1.0, z, Math.PI / 2);
    tor(0.38, 0.05, 16, beamMat, x, 4.2, z, Math.PI / 2);
    addBoxCollider(x, z, 0.9, 0.9);
  });

  // Ceiling beams — dark wood spanning the width
  for (let z = -18; z <= 12; z += 3) {
    box(19.5, 0.22, 0.3, beamMat, 0, 4.95, z);
  }

  // Jharokha (window balcony) elements on back wall, with jali lattice
  [-4, 4].forEach((x) => {
    box(2.5, 3, 0.4, archMat, x, 2.5, -19.6);
    box(2.7, 0.3, 0.5, archMat, x, 4.1, -19.6);
    box(2.7, 0.3, 0.5, archMat, x, 1.0, -19.6);
    for (let i = -1; i <= 1; i++) {
      box(0.08, 2.6, 0.1, darkStone, x + i * 0.7, 2.5, -19.4);
    }
    addBoxCollider(x, -19.6, 2.7, 0.8);
  });

  // Fountain — central courtyard
  cyl(1.5, 1.8, 0.4, 16, archMat, 0, 0.05, 0);
  cyl(0.3, 0.3, 0.6, 12, mat(0x6a4a2a, 0.8), 0, 0.5, 0);
  addCircleCollider(0, 0, 1.55);
  const waterGeo = new THREE.CylinderGeometry(1.35, 1.35, 0.05, 24);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x334433,
    transparent: true,
    opacity: 0.85,
    roughness: 0.1,
    metalness: 0.8,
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
  function doorFrame(x, z, ry = 0, withColliders = false) {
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
    if (withColliders) {
      // Slim colliders so the doorway stays comfortably passable.
      addBoxCollider(x - 0.9, z, 0.12, 0.2);
      addBoxCollider(x + 0.9, z, 0.12, 0.2);
    }
  }
  doorFrame(0, 14);
  doorFrame(0, 4.25, 0, true);
  doorFrame(0, -7.75, 0, true);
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
    cyl(0.15, 0.1, 0.2, 8, mat(0x8B4513, 0.7), x, y, z);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), glowMat);
    flame.position.set(x, y + 0.2, z);
    scene.add(flame);
    addFlame(x, y + 0.2, z, 0xff8800, 0.8, 5);
  });

  // Floor diyas
  const diyaPositions = [[-2, 0.32, 6], [2, 0.32, 6], [-1, 0.32, -1], [1, 0.32, -1], [0, 0.32, -17], [-3, 0.32, -17], [3, 0.32, -17]];
  diyaPositions.forEach(([x, y, z]) => {
    cyl(0.15, 0.2, 0.08, 12, diyaMat, x, y, z);
    addFlame(x, y + 0.15, z, 0xff9900, 0.5, 3);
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
  box(2.2, 2.8, 0.1, frameMat, 0, 2.4, -19.65);
  box(1.8, 2.4, 0.06, canvasMat, 0, 2.4, -19.6);

  // Ancestral portrait gallery along the durbar hall side walls
  [[-9.72, -16], [-9.72, -18], [9.72, -16], [9.72, -18]].forEach(([x, z]) => {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 0.9), frameMat);
    const canvas2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.7), canvasMat);
    g.add(frame);
    g.add(canvas2);
    g.position.set(x, 2.5, z);
    scene.add(g);
  });

  // ─── Interactive spirit orbs — one per character ───
  const interactData = [
    { key: 'ratan', pos: [0, 1.2, -16], label: 'Portrait of Thakur Ratan Singh' },
    { key: 'savitri', pos: [-8.5, 1.5, -10], label: 'Zenana Quarters — Savitri\'s Shrine' },
    { key: 'vikram', pos: [8.5, 1.5, -10], label: 'Vikram\'s Study Table' },
    { key: 'meera', pos: [0, 1.2, 0], label: 'Courtyard Fountain — Meera\'s Veena' },
    { key: 'arjun', pos: [-8.5, 1.5, 6], label: 'Eastern Wing — Arjun\'s Chair' },
    { key: 'kamla', pos: [0, 1.0, -4.5], label: 'Hidden Cellar — Sealed Door' },
    { key: 'devraj', pos: [8.5, 1.5, 6], label: 'Library Shelf' },
    { key: 'priya', pos: [0, 1.5, 11], label: 'Grandmother\'s Room — Her Letters' },
  ];

  interactData.forEach(({ key, pos, label }) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xffaa33,
        emissive: 0xff8800,
        emissiveIntensity: 1.2,
        roughness: 0.4,
        metalness: 0.8,
      })
    );
    orb.position.set(...pos);
    orb.userData = { key, label, isInteractable: true };
    scene.add(orb);
    interactables.push(orb);

    // Soft additive glow halo around each orb
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 12, 12),
      new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending,
      })
    );
    glow.position.set(...pos);
    scene.add(glow);
  });

  // Sealed cellar door (Kamla's hiding place) — solid, with rubble
  const cellarDoor = box(
    1.2, 2.2, 0.15,
    new THREE.MeshStandardMaterial({ color: 0x2a1500, emissive: 0x331100, emissiveIntensity: 0.2, roughness: 0.8 }),
    0, 1.1, -4.2
  );
  cellarDoor.userData = { isCellar: true };
  addBoxCollider(0, -4.2, 1.3, 0.25);
  box(0.5, 0.3, 0.4, stoneMat, -0.8, 0.15, -4.0);
  box(0.35, 0.22, 0.3, stoneMat, 0.75, 0.11, -3.95);
  box(0.3, 0.18, 0.28, stoneMat, -0.4, 0.09, -3.7);
}

// Per-frame animation of world elements (orbs pulse, water shimmers).
export function updateWorld(t) {
  interactables.forEach((orb, i) => {
    orb.position.y += Math.sin(t * 2 + i) * 0.0008;
    orb.material.emissiveIntensity = 1.2 + Math.sin(t * 3 + i) * 0.4;
  });
  if (water) water.material.opacity = 0.6 + Math.sin(t * 1.5) * 0.1;
}
