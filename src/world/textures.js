// ═══════════════════════════════════════════════════════════
// TEXTURES — every surface is painted in code at startup: aged
// sandstone, cracked marble, wood, rugs and portraits. Each PBR
// set is { map, normalMap, roughnessMap } from one height field.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';

const SIZE = 512;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tileable value noise; u and v run 0..1 across the texture.
function makeNoise(seed) {
  const r = rng(seed);
  const N = 64;
  const g = Float32Array.from({ length: N * N }, r);
  const at = (x, y, px, py) => g[(((y % py) + py) % py) * N + (((x % px) + px) % px)];
  const noise = (u, v, px, py) => {
    const x = u * px, y = v * py;
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi, px, py), b = at(xi + 1, yi, px, py);
    const c = at(xi, yi + 1, px, py), d = at(xi + 1, yi + 1, px, py);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const fbm = (u, v, px = 4, py = px) => {
    let sum = 0, amp = 0.5;
    for (let o = 0; o < 4; o++) {
      sum += amp * noise(u, v, Math.min(64, px << o), Math.min(64, py << o));
      amp *= 0.5;
    }
    return sum / 0.9375;
  };
  return { noise, fbm };
}

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function toTexture(canvas, srgb) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// shade(u, v) → [r, g, b, height, roughness], all 0..1
function pbr(shade, bump) {
  const canvases = [0, 1, 2].map(() => Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }));
  const ctxs = canvases.map((c) => c.getContext('2d'));
  const [color, normal, rough] = ctxs.map((c) => c.createImageData(SIZE, SIZE));
  const H = new Float32Array(SIZE * SIZE);
  for (let y = 0, i = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++, i++) {
      const [r, g, b, h, ro] = shade(x / SIZE, y / SIZE);
      color.data.set([r * 255, g * 255, b * 255, 255], i * 4);
      rough.data.set([0, clamp(ro) * 255, 0, 255], i * 4); // roughness reads green
      H[i] = h;
    }
  }
  const M = SIZE - 1;
  for (let y = 0, i = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++, i++) {
      const dx = (H[y * SIZE + ((x - 1) & M)] - H[y * SIZE + ((x + 1) & M)]) * bump;
      const dy = (H[((y + 1) & M) * SIZE + x] - H[((y - 1) & M) * SIZE + x]) * bump;
      const l = 1 / Math.hypot(dx, dy, 1);
      normal.data.set([(dx * l * 0.5 + 0.5) * 255, (dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255, 255], i * 4);
    }
  }
  ctxs[0].putImageData(color, 0, 0);
  ctxs[1].putImageData(normal, 0, 0);
  ctxs[2].putImageData(rough, 0, 0);
  return { map: toTexture(canvases[0], true), normalMap: toTexture(canvases[1]), roughnessMap: toTexture(canvases[2]) };
}

export function sandstone() {
  const { noise, fbm } = makeNoise(11);
  const ROWS = 3, COLS = 2;
  return pbr((u, v) => {
    const row = Math.floor(v * ROWS);
    const cu = u * COLS + (row % 2) * 0.5 + (row === 2 ? 0.25 : 0);
    const col = Math.floor(cu) % COLS;
    const fx = cu - Math.floor(cu), fy = v * ROWS - row;
    const wobble = (noise(u, v, 32, 32) - 0.5) * 0.03;
    const edge = Math.min(Math.min(fx, 1 - fx) * 1.6, Math.min(fy, 1 - fy)) + wobble;
    const block = step(0.006, 0.03, edge);
    const tint = noise((col + 0.5) / COLS, (row + 0.5) / ROWS, 64, 64);
    const grain = fbm(u, v, 16);
    const stain = step(0.45, 0.75, fbm(u, v, 3));
    const drip = step(0.55, 0.85, fbm(u, v, 24, 2)) * 0.45;
    const pit = step(0.62, 0.78, fbm(u, v, 40)) * 0.6;
    const l = (0.42 + tint * 0.2 + grain * 0.22) * (0.62 + 0.38 * block) * (1 - stain * 0.5) * (1 - drip) * (1 - pit * 0.2);
    return [l * 1.0, l * 0.83, l * 0.65, block * 0.8 + fbm(u, v, 8) * 0.5 - pit * 0.12, 0.95 - stain * 0.3 - drip * 0.4];
  }, 3.2);
}

export function marble() {
  const { noise, fbm } = makeNoise(29);
  const N = 4;
  return pbr((u, v) => {
    const x = Math.floor(u * N), y = Math.floor(v * N);
    const fx = u * N - x, fy = v * N - y;
    const edge = Math.min(fx, 1 - fx, fy, 1 - fy);
    const tile = step(0.008, 0.028, edge);
    // Eight-pointed star inlaid in the pale tiles
    const ax = Math.abs(fx - 0.5), ay = Math.abs(fy - 0.5);
    const star = Math.min(Math.max(ax, ay), (ax + ay) * 0.7071) < 0.17 && Math.min(Math.max(ax, ay), (ax + ay) * 0.7071) > 0.135;
    const pale = (x + y) % 2 === 0;
    const vein = 1 - step(0, 0.05, Math.abs(fbm(u, v, 5) - 0.5));
    const crack = 1 - step(0, 0.012, Math.abs(fbm(u, v, 3) - 0.47));
    const grime = fbm(u, v, 4);
    let l = pale ? 0.5 - vein * 0.12 : 0.11 + vein * 0.1;
    if (star && pale) l = 0.2;
    l *= (0.4 + 0.6 * tile) * (1 - step(0.45, 0.8, grime) * 0.5) * (1 - crack * 0.7);
    return [l, l * 0.9, l * 0.78, tile - crack * 0.6 + noise(u, v, 64, 64) * 0.05, 0.42 + grime * 0.4 + crack * 0.2];
  }, 1.8);
}

export function wood() {
  const { fbm } = makeNoise(47);
  return pbr((u, v) => {
    const ring = fbm(u, v, 2, 16);
    const fibre = fbm(u, v, 4, 64);
    const plank = Math.min(((v * 4) % 1), 1 - ((v * 4) % 1));
    const seam = step(0, 0.04, plank);
    const l = (0.16 + ring * 0.24 + fibre * 0.14) * (0.35 + 0.65 * seam);
    return [l * 1.1, l * 0.68, l * 0.42, seam * 0.7 + fibre * 0.35, 0.62 + fibre * 0.3];
  }, 2.4);
}

export function plaster() {
  const { noise, fbm } = makeNoise(83);
  return pbr((u, v) => {
    const a = fbm(u, v, 4);
    const peel = step(0.55, 0.6, fbm(u, v, 6));
    const mould = step(0.5, 0.8, fbm(v, u, 3));
    const l = (0.32 + a * 0.2) * (1 - peel * 0.35) * (1 - mould * 0.5);
    return [l * 1.0, l * 0.9, l * 0.74, (1 - peel) * 0.5 + noise(u, v, 64, 64) * 0.12, 0.95];
  }, 2.6);
}

export function rug(base, accent) {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 384 });
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 384);
  g.strokeStyle = accent;
  [[10, 7], [24, 2], [32, 2]].forEach(([i, w]) => { g.lineWidth = w; g.strokeRect(i, i, 256 - 2 * i, 384 - 2 * i); });
  g.fillStyle = accent;
  for (let i = 0; i < 40; i++) { g.fillRect(17 + (i % 20) * 11.4, i < 20 ? 15 : 365, 5, 5); }
  for (let i = 0; i < 32; i++) { g.fillRect(i % 2 ? 15 : 237, 24 + Math.floor(i / 2) * 22, 5, 5); }
  const petal = (x, y, r, n) => {
    for (let k = 0; k < n; k++) {
      g.save(); g.translate(x, y); g.rotate((k / n) * Math.PI * 2);
      g.beginPath(); g.ellipse(0, -r * 0.6, r * 0.18, r * 0.42, 0, 0, 7); g.stroke(); g.restore();
    }
  };
  g.lineWidth = 2;
  petal(128, 192, 74, 12); petal(128, 192, 40, 8);
  [[62, 72], [194, 72], [62, 312], [194, 312]].forEach(([x, y]) => petal(x, y, 32, 8));
  const r = rng(5);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.28})`; g.fillRect(r() * 256, r() * 384, 1 + r() * 7, 1 + r() * 2); }
  return toTexture(c, true);
}

// Ancestral oil portraits. The eyes have been scratched out.
export function portrait(seed, { turban = '#6b1b16', woman = false } = {}) {
  const W = 256, HH = 340;
  const c = Object.assign(document.createElement('canvas'), { width: W, height: HH });
  const g = c.getContext('2d');
  const r = rng(seed);
  let grad = g.createRadialGradient(128, 130, 20, 128, 160, 210);
  grad.addColorStop(0, '#4a3a22'); grad.addColorStop(1, '#0c0805');
  g.fillStyle = grad; g.fillRect(0, 0, W, HH);
  grad = g.createLinearGradient(40, 0, 220, 0);
  grad.addColorStop(0, '#5a2018'); grad.addColorStop(0.6, '#34110d'); grad.addColorStop(1, '#120605');
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(14, HH); g.quadraticCurveTo(24, 222, 100, 208); g.lineTo(156, 208); g.quadraticCurveTo(232, 222, 242, HH); g.fill();
  g.strokeStyle = '#a5833c'; g.lineWidth = 3;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(128, 210, 30 + i * 11, 26 + i * 16, 0, 0.2, Math.PI - 0.2); g.stroke(); }
  g.fillStyle = '#6d4a30'; g.fillRect(110, 176, 36, 40);
  grad = g.createLinearGradient(84, 0, 172, 0);
  grad.addColorStop(0, '#a87a52'); grad.addColorStop(0.55, '#7d5638'); grad.addColorStop(1, '#2e1c10');
  g.fillStyle = grad; g.beginPath(); g.ellipse(128, 138, 42, 56, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(40,20,10,.75)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(129, 126); g.lineTo(122, 154); g.lineTo(134, 156); g.stroke();
  g.beginPath(); g.moveTo(112, 174); g.quadraticCurveTo(128, 170, 144, 174); g.stroke();
  if (woman) {
    g.fillStyle = turban; g.beginPath(); g.ellipse(128, 128, 70, 88, 0, Math.PI * 0.86, Math.PI * 2.14); g.quadraticCurveTo(196, 220, 168, 226); g.quadraticCurveTo(176, 130, 128, 92); g.quadraticCurveTo(80, 130, 88, 226); g.quadraticCurveTo(60, 220, 64, 150); g.fill();
    g.fillStyle = '#7a120c'; g.beginPath(); g.arc(128, 108, 4, 0, 7); g.fill();
  } else {
    g.fillStyle = turban; g.beginPath(); g.ellipse(128, 88, 58, 36, -0.08, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(128, 92 + i * 5, 56, 26, -0.25 + i * 0.07, Math.PI, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#17100a'; g.beginPath(); g.moveTo(128, 160); g.quadraticCurveTo(96, 158, 80, 144); g.quadraticCurveTo(92, 172, 128, 168); g.quadraticCurveTo(164, 172, 176, 144); g.quadraticCurveTo(160, 158, 128, 160); g.fill();
  }
  [110, 147].forEach((x) => {
    grad = g.createRadialGradient(x, 130, 1, x, 130, 15);
    grad.addColorStop(0, '#000'); grad.addColorStop(0.55, 'rgba(0,0,0,.95)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad; g.fillRect(x - 16, 114, 32, 32);
    g.strokeStyle = 'rgba(190,165,120,.5)'; g.lineWidth = 1;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(x - 13 + r() * 8, 118 + r() * 24); g.lineTo(x + 5 + r() * 9, 118 + r() * 24); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, 138); g.lineTo(x + (r() - 0.5) * 6, 180 + r() * 60); g.stroke();
  });
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '190,150,90'},${r() * 0.12})`; g.fillRect(r() * W, r() * HH, 1 + r() * 14, 1); }
  return toTexture(c, true);
}

// Soft cloud used for mist and flame flicker (single channel in alpha).
export function smoke() {
  const { fbm } = makeNoise(101);
  const S = 128;
  const c = Object.assign(document.createElement('canvas'), { width: S, height: S });
  const g = c.getContext('2d');
  const d = g.createImageData(S, S);
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) {
    const n = fbm(x / S, y / S, 4) * 255;
    d.data.set([n, n, n, 255], i);
  }
  g.putImageData(d, 0, 0);
  return toTexture(c);
}
