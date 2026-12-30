// ═══════════════════════════════════════════════════════════
// BUILDERS — tiny geometry helpers shared by every world module.
// Each returns the mesh so callers can keep references.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene } from '../core/engine.js';

function add(geometry, material, x, y, z) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// Scale UVs to metres; wood grain follows each face's long side.
function tileBox(geo, w, h, d, { tile, grain }) {
  const uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) {
    const [fw, fh] = dims[Math.floor(i / 4)];
    const u = (uv.getX(i) * fw) / tile;
    const v = (uv.getY(i) * fh) / tile;
    if (grain && fh > fw) uv.setXY(i, v, u);
    else uv.setXY(i, u, v);
  }
}

export function box(w, h, d, material, x, y, z, rx = 0, ry = 0) {
  const geo = new THREE.BoxGeometry(w, h, d);
  if (material.userData.tile) tileBox(geo, w, h, d, material.userData);
  const m = add(geo, material, x, y, z);
  m.rotation.x = rx;
  m.rotation.y = ry;
  return m;
}

export function cyl(rt, rb, h, seg, material, x, y, z) {
  const geo = new THREE.CylinderGeometry(rt, rb, h, seg);
  const { tile, grain } = material.userData;
  if (tile) {
    const uv = geo.attributes.uv;
    const around = Math.max(1, Math.round((Math.PI * 2 * Math.max(rt, rb)) / tile));
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i) * around, v = (uv.getY(i) * h) / tile;
      if (grain) uv.setXY(i, v, u);
      else uv.setXY(i, u, v);
    }
  }
  return add(geo, material, x, y, z);
}

export function tor(r, t, seg, material, x, y, z, rx = Math.PI / 2) {
  const m = add(new THREE.TorusGeometry(r, t, 8, seg), material, x, y, z);
  m.rotation.x = rx;
  return m;
}

export function sphere(r, seg, material, x, y, z) {
  return add(new THREE.SphereGeometry(r, seg, seg), material, x, y, z);
}

// A scalloped Rajput archway filling a gap `w` wide, from `y0` to `y1`.
export function cuspedArch(w, y0, y1, depth, material, x, z) {
  const s = new THREE.Shape();
  const half = w / 2;
  s.moveTo(-half, y0); s.lineTo(-half, y1); s.lineTo(half, y1); s.lineTo(half, y0);
  const rise = (y1 - y0) * 0.82;
  const inner = half * 0.94;
  const CUSPS = 7;
  s.lineTo(inner, y0);
  const at = (k) => {
    const a = (k / CUSPS) * Math.PI;
    const point = Math.pow(Math.sin(a), 0.85) + 0.12 * Math.pow(Math.sin(a), 10); // ogee tip
    return [Math.cos(a) * inner, y0 + point * rise * 0.9];
  };
  for (let k = 0; k < CUSPS; k++) {
    const [ax, ay] = at(k), [bx, by] = at(k + 1);
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    // push each scallop outward from the arch centre
    const len = Math.hypot(mx, my - y0) || 1;
    const bulge = 0.2 * Math.hypot(bx - ax, by - ay) * 1.6;
    s.quadraticCurveTo(mx + (mx / len) * bulge, Math.min(y1 - 0.05, my + ((my - y0) / len) * bulge), bx, by);
  }
  s.lineTo(-half, y0);
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 6 });
  const { tile } = material.userData;
  if (tile) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile); }
  return add(geo, material, x, 0, z - depth / 2);
}
