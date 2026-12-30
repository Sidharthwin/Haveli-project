// ═══════════════════════════════════════════════════════════
// FURNITURE — each spirit's location gets furnishings that tell
// its story: the patriarch's gaddi, the zenana shrine, Vikram's
// law desk, Meera's veena at the fountain, Arjun's armchair and
// bottles, Devraj's library, Priya's letter table. Solid pieces
// register colliders.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene } from '../core/engine.js';
import { box, cyl, sphere } from './builders.js';
import { mat, woodMat, darkWoodMat, stoneMat } from './materials.js';
import { addFlame } from './lighting.js';
import { addBoxCollider } from '../player/collision.js';

const darkWood = darkWoodMat;
const paperMat = mat(0xc9b896);
const brassMat = new THREE.MeshStandardMaterial({ color: 0x9a7b2d, roughness: 0.35, metalness: 0.85 });
const clothRed = mat(0x6e1f16);
const clothGold = mat(0x8a6a28);
const glassMat = new THREE.MeshStandardMaterial({
  color: 0x3a5a3a, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.7,
});

// A simple four-legged table; registers its own collider.
function table(x, z, w = 1.4, d = 0.8, h = 0.78, topMat = woodMat) {
  box(w, 0.07, d, topMat, x, h, z);
  const lx = w / 2 - 0.08;
  const lz = d / 2 - 0.08;
  [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([ox, oz]) => {
    box(0.09, h, 0.09, darkWood, x + ox, h / 2, z + oz);
  });
  addBoxCollider(x, z, w, d);
}

// A low stack of books.
function bookStack(x, y, z, n = 3) {
  const colors = [0x4a2618, 0x263b2a, 0x3a2a4a, 0x5a4418];
  for (let i = 0; i < n; i++) {
    box(
      0.3 - i * 0.03, 0.05, 0.22,
      mat(colors[(i + Math.floor(x * 7 + z * 3)) % colors.length]),
      x, y + 0.05 * i + 0.025, z,
      0, (i % 2) * 0.3
    );
  }
}

export function buildFurniture() {
  // ── DURBAR HALL — Thakur Ratan Singh (orb at 0, -16) ──
  // Raised gaddi (throne seat) with bolsters, facing the hall.
  box(2.2, 0.25, 1.4, darkWood, 0, 0.125, -18.2);
  box(1.9, 0.12, 1.1, clothRed, 0, 0.31, -18.2);
  cyl(0.14, 0.14, 0.9, 10, clothGold, -0.75, 0.48, -18.5).rotation.z = Math.PI / 2;
  cyl(0.14, 0.14, 0.9, 10, clothGold, 0.75, 0.48, -18.5).rotation.z = Math.PI / 2;
  addBoxCollider(0, -18.2, 2.2, 1.4);
  // Two standing oil lamps flanking the gaddi
  [-1.6, 1.6].forEach((x) => {
    cyl(0.05, 0.12, 1.3, 8, brassMat, x, 0.65, -18.2);
    cyl(0.12, 0.06, 0.08, 8, brassMat, x, 1.34, -18.2);
    addFlame(x, 1.5, -18.2, 0xffaa33, 0.5, 4);
  });

  // ── ZENANA — Rani Savitri Devi (orb at -8.5, -10) ──
  // Small shrine: stone pedestal, brass bell, diya, marigolds.
  box(0.9, 0.9, 0.6, stoneMat, -9.4, 0.45, -10);
  box(1.0, 0.08, 0.7, darkWood, -9.4, 0.94, -10);
  sphere(0.09, 8, brassMat, -9.4, 1.1, -10.2);
  cyl(0.1, 0.13, 0.07, 10, mat(0x7a3a1c, 0xff6a10, 0.08), -9.4, 1.02, -9.85);
  addFlame(-9.4, 1.15, -9.85, 0xffbb44, 0.4, 3);
  // Marigold garland dots along the shrine edge
  for (let i = -2; i <= 2; i++) {
    sphere(0.045, 6, mat(0xcc7711, 0x663300, 0.3), -9.4 + i * 0.2, 0.98, -9.68);
  }
  addBoxCollider(-9.4, -10, 1.0, 0.7);
  // Prayer mat
  box(0.7, 0.015, 1.1, clothRed, -8.6, 0.03, -10);

  // ── STUDY — Vikram Singh (orb at 8.5, -10) ──
  table(9.1, -10, 1.5, 0.8);
  // The letters and diary on the desk
  box(0.35, 0.015, 0.25, paperMat, 9.0, 0.83, -10.1, 0, 0.2);
  box(0.35, 0.015, 0.25, paperMat, 9.25, 0.84, -9.9, 0, -0.35);
  bookStack(8.7, 0.815, -9.8, 3);
  // Inkwell and a desk candle
  cyl(0.04, 0.05, 0.08, 8, brassMat, 9.4, 0.86, -10.2);
  cyl(0.03, 0.04, 0.14, 8, brassMat, 9.55, 0.89, -9.75);
  addFlame(9.55, 1.02, -9.75, 0xffcc77, 0.35, 3);
  // Chair
  box(0.5, 0.45, 0.5, darkWood, 8.0, 0.25, -10);
  box(0.5, 0.6, 0.08, darkWood, 7.78, 0.78, -10);
  addBoxCollider(8.0, -10, 0.55, 0.55);

  // ── COURTYARD FOUNTAIN — Meera Devi (orb at 0, 0) ──
  // Her veena resting against the fountain rim.
  const veenaBody = cyl(0.16, 0.16, 0.1, 12, darkWood, 1.6, 0.3, 0.8);
  veenaBody.rotation.x = Math.PI / 2.3;
  const neck = box(0.07, 1.1, 0.06, woodMat, 1.85, 0.75, 0.55);
  neck.rotation.z = -0.5;
  neck.rotation.x = -0.25;
  sphere(0.09, 8, darkWood, 2.1, 1.15, 0.4);

  // ── EASTERN WING — Arjun Singh (orb at -8.5, 6) ──
  // A worn armchair facing the wall, side table with bottles.
  box(0.7, 0.4, 0.65, clothRed, -9.2, 0.22, 6);
  box(0.7, 0.75, 0.12, clothRed, -9.5, 0.75, 6);
  box(0.14, 0.5, 0.65, darkWood, -8.85, 0.45, 6);
  addBoxCollider(-9.2, 6, 0.8, 0.7);
  table(-9.0, 7.2, 0.6, 0.5, 0.55);
  cyl(0.055, 0.055, 0.28, 8, glassMat, -9.1, 0.73, 7.15);
  cyl(0.05, 0.05, 0.22, 8, glassMat, -8.9, 0.7, 7.3);
  // A fallen bottle on the floor
  const fallen = cyl(0.05, 0.05, 0.24, 8, glassMat, -8.3, 0.06, 6.6);
  fallen.rotation.z = Math.PI / 2;

  // ── HIDDEN PASSAGE — Kamla (orb at 0, -4.5): rubble handled by
  //    haveli.js next to the sealed door; add her small clay diya.
  cyl(0.09, 0.12, 0.06, 10, mat(0x6e4a28), 0.5, 0.04, -3.9);

  // ── LIBRARY — Devraj Singh (orb at 8.5, 6) ──
  // Two bookshelves standing against the east wall, facing the room.
  [5.2, 7.6].forEach((z0) => {
    box(0.08, 2.6, 1.6, darkWood, 9.92, 1.3, z0);              // back panel
    box(0.45, 2.6, 0.06, darkWood, 9.68, 1.3, z0 - 0.8);       // side panels
    box(0.45, 2.6, 0.06, darkWood, 9.68, 1.3, z0 + 0.8);
    box(0.5, 0.06, 1.66, darkWood, 9.68, 2.6, z0);             // top
    for (let shelf = 0; shelf < 4; shelf++) {
      const y = 0.35 + shelf * 0.62;
      box(0.45, 0.05, 1.5, darkWood, 9.68, y, z0);             // plank
      // Books standing on the plank, spines facing the room
      for (let i = 0; i < 7; i++) {
        const h = 0.3 + ((i * 37 + shelf * 13) % 10) * 0.014;
        const c = [0x4a2618, 0x263b2a, 0x3a2a4a, 0x5a4418, 0x44281a][(i + shelf) % 5];
        box(0.26, h, 0.1, mat(c), 9.7, y + 0.025 + h / 2, z0 - 0.66 + i * 0.22);
      }
    }
    addBoxCollider(9.7, z0, 0.7, 1.75);
  });
  // Reading table with the 1952 blueprint rolled on it, and a candle
  table(8.4, 6.4, 1.0, 0.65);
  const roll = cyl(0.05, 0.05, 0.6, 8, paperMat, 8.4, 0.85, 6.4);
  roll.rotation.z = Math.PI / 2;
  cyl(0.03, 0.04, 0.14, 8, brassMat, 8.7, 0.89, 6.15);
  addFlame(8.7, 1.02, 6.15, 0xffcc77, 0.35, 3);

  // ── GRANDMOTHER'S ROOM — Priya (orb at 0, 11) ──
  // Her letter-writing table beside the entrance.
  table(1.8, 11.5, 1.1, 0.7);
  box(0.3, 0.012, 0.22, paperMat, 1.7, 0.82, 11.4, 0, 0.3);
  box(0.3, 0.012, 0.22, paperMat, 1.95, 0.83, 11.6, 0, -0.2);
  // Her reading lamp
  cyl(0.04, 0.09, 0.5, 8, brassMat, 2.15, 1.06, 11.3);
  addFlame(2.15, 1.35, 11.3, 0xffcc77, 0.4, 3.5);
  // A shawl folded over a low stool
  box(0.5, 0.35, 0.5, darkWood, -1.6, 0.18, 11.3);
  box(0.55, 0.06, 0.55, clothGold, -1.6, 0.39, 11.3);
  addBoxCollider(-1.6, 11.3, 0.55, 0.55);
}
