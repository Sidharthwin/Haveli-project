// ═══════════════════════════════════════════════════════════
// GHOSTS — the eight ancestors as translucent figures, sculpted
// from simple forms and shaded as cold smoke. They turn to face
// the player. A ninth shape, the Watcher, sometimes stands far
// off in the dark and is gone when approached.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { scene, camera } from '../core/engine.js';
import { smoke } from './textures.js';
import { setDread } from './atmosphere.js';
import { playWatcher } from '../systems/audio.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

const CAST = {
  ratan: { hat: 'turban', plume: true, arms: 'staff', beard: 0.12, wide: 1.18, scale: 1.08 },
  savitri: { woman: true, arms: 'prayer' },
  vikram: { hat: 'cap', arms: 'behind', coat: true, scale: 1.03 },
  meera: { woman: true, arms: 'open', scale: 0.98 },
  arjun: { arms: 'hang', beard: 0.05, lean: 0.13, coat: true },
  kamla: { woman: true, arms: 'reach', wide: 0.86, lean: 0.1, scale: 0.95 },
  devraj: { hat: 'cap', arms: 'clasped', coat: true },
  priya: { woman: true, arms: 'clasped', scale: 0.92, lean: 0.06 },
  watcher: { woman: true, arms: 'hang', wide: 0.8, scale: 1.16 },
};

const HANDS = { // right hand: elbow, then hand (left is mirrored)
  prayer: [[0.25, 1.06, 0.12], [0.02, 1.24, 0.24]],
  clasped: [[0.27, 1.08, 0.06], [0.03, 0.98, 0.24]],
  behind: [[0.3, 1.1, -0.1], [0.05, 0.94, -0.2]],
  hang: [[0.27, 1.08, 0.0], [0.27, 0.78, 0.07]],
  open: [[0.3, 1.08, 0.08], [0.3, 1.02, 0.34]],
  reach: [[0.24, 1.16, 0.18], [0.13, 1.2, 0.46]],
};

function lathe(points, segments, from = 0, length = Math.PI * 2) {
  const curve = new THREE.SplineCurve(points.map(([r, y]) => new THREE.Vector2(r, y)));
  return new THREE.LatheGeometry(curve.getPoints(26), segments, from, length);
}

function figure(c) {
  const parts = [];
  // part: 0 cloth, 1 skin, 2 hair or headwear
  const put = (g, part = 0, m) => {
    if (m) g.applyMatrix4(m);
    g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(part), 1));
    parts.push(g);
  };
  const wide = c.wide || 1;
  const at = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) =>
    new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), V(sx, sy, sz));

  // Robe with hanging folds
  const robe = lathe(c.woman
    ? [[0.4, 0], [0.34, 0.25], [0.27, 0.7], [0.18, 0.98], [0.2, 1.2], [0.2, 1.36], [0.07, 1.44], [0.05, 1.52]]
    : c.coat
      ? [[0.24, 0], [0.24, 0.4], [0.27, 0.6], [0.21, 0.98], [0.23, 1.22], [0.23, 1.38], [0.08, 1.45], [0.06, 1.53]]
      : [[0.36, 0], [0.31, 0.35], [0.26, 0.75], [0.21, 1.0], [0.24, 1.22], [0.24, 1.38], [0.08, 1.45], [0.06, 1.53]], 56);
  const p = robe.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(x, z);
    const f = 1 + (Math.sin(a * 11 + y * 2.5) * 0.09 + Math.sin(a * 5 - y * 3) * 0.05) * Math.max(0, 1 - y / 1.05);
    p.setXYZ(i, x * f * wide * 1.08, y, z * f * 0.72);
  }
  robe.computeVertexNormals();
  put(robe);

  // Head, jaw, nose, neck
  put(new THREE.SphereGeometry(0.108, 28, 22), 1, at(0, 1.655, 0, 0.84, 1.08, 0.95));
  put(new THREE.SphereGeometry(0.075, 20, 14), 1, at(0, 1.585, 0.022, 0.84, 0.86, 0.95));
  put(new THREE.ConeGeometry(0.014, 0.05, 8), 1, at(0, 1.64, 0.107, 1, 1, 1, -0.25));

  // Arms and hands
  const [elbow, hand] = HANDS[c.arms] || HANDS.hang;
  [1, -1].forEach((s) => {
    let e = elbow, h = hand;
    if (c.arms === 'staff') { [e, h] = s > 0 ? [[0.3, 1.1, 0.12], [0.3, 1.12, 0.3]] : HANDS.clasped; }
    const path = new THREE.CatmullRomCurve3([V(s * 0.17 * wide, 1.35, 0), V(s * e[0], e[1], e[2]), V(s * h[0], h[1], h[2])]);
    put(new THREE.TubeGeometry(path, 14, c.woman ? 0.036 : 0.048, 10));
    put(new THREE.SphereGeometry(0.034, 10, 8), 1, at(s * h[0], h[1], h[2], 0.8, 1.3, 0.8));
  });
  if (c.arms === 'staff') put(new THREE.CylinderGeometry(0.014, 0.012, 1.36, 8), 2, at(0.3, 0.68, 0.32));

  if (c.woman) {
    // Dupatta over the head, falling down the back and shoulders
    const gap = 0.92;
    const veil = lathe([[0.02, 1.795], [0.1, 1.77], [0.133, 1.68], [0.135, 1.58], [0.16, 1.47], [0.24, 1.36], [0.29, 1.12], [0.31, 0.8], [0.35, 0.5]], 40, gap, Math.PI * 2 - gap * 2);
    const q = veil.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const a = Math.atan2(q.getX(i), q.getZ(i)), y = q.getY(i);
      const f = 1 + Math.sin(a * 9 + y * 4) * 0.06 * Math.max(0, 1.5 - y);
      q.setXYZ(i, q.getX(i) * f * wide, y, q.getZ(i) * f * 0.86);
    }
    veil.computeVertexNormals();
    put(veil);
  } else if (c.hat === 'turban') {
    [[1.71, 0.094, 0.04, 0.12], [1.745, 0.09, 0.042, -0.16], [1.78, 0.074, 0.04, 0.1]].forEach(([y, r, t, tilt]) =>
      put(new THREE.TorusGeometry(r, t, 12, 28), 2, at(0, y, 0, 1, 1, 1, Math.PI / 2 + tilt, 0)));
    put(new THREE.SphereGeometry(0.09, 18, 12), 2, at(0, 1.79, 0, 1, 0.6, 1));
    if (c.plume) put(new THREE.ConeGeometry(0.02, 0.2, 8), 2, at(0, 1.91, 0.06, 1, 1, 0.5, 0.18));
  } else {
    put(new THREE.SphereGeometry(0.112, 22, 14, 0, Math.PI * 2, 0, 1.75), 2, at(0, 1.672, -0.014, 0.88, 1.06, 0.98, -0.35));
    if (c.hat === 'cap') put(new THREE.CylinderGeometry(0.088, 0.1, 0.075, 24), 2, at(0, 1.765, -0.008, 0.95, 1, 1.12));
  }
  if (c.beard) put(new THREE.ConeGeometry(0.055, c.beard + 0.06, 12), 2, at(0, 1.55 - c.beard / 2, 0.055, 1, 1, 0.7, Math.PI));

  const g = mergeGeometries(parts.map((x) => { x.deleteAttribute('uv'); return x; }));
  g.scale(c.scale || 1, c.scale || 1, c.scale || 1);
  return g;
}

const vertexShader = /* glsl */ `
  uniform float uTime, uSeed, uScale; attribute float aPart; varying vec3 vN, vV, vL; varying float vDist, vPart;
  void main() {
    vL = position / uScale; vPart = aPart;
    vec3 p = position;
    float loose = 1.0 - smoothstep(0.0, 1.3, vL.y);
    p.x += sin(vL.y * 4.0 + uTime * 1.1 + uSeed) * 0.045 * loose;
    p.z += cos(vL.y * 3.0 + uTime * 0.8 + uSeed) * 0.045 * loose;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalize(normalMatrix * normal); vV = -mv.xyz; vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const fragmentShader = /* glsl */ `
  uniform float uTime, uSeed, uFade, uPeace, uDark; uniform sampler2D uNoise;
  varying vec3 vN, vV, vL; varying float vDist, vPart;
  void main() {
    vec3 n = normalize(vN), v = normalize(vV);
    if (!gl_FrontFacing) n = -n;
    float a1 = texture2D(uNoise, vec2(vL.x * 0.5 + vL.z * 0.4 + uSeed, vL.y * 0.4 - uTime * 0.03)).r;
    float body = smoothstep(0.1, 1.05, vL.y + (a1 - 0.5) * 1.7);
    float near = smoothstep(0.45, 1.4, vDist);
    float vis = uFade * body * near;
    if (vis < 0.03) discard;
    #ifdef DEPTH_ONLY
      gl_FragColor = vec4(0.0);
    #else
      float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.2);
      float top = 0.5 + 0.5 * n.y;
      float key = 0.25 + 0.75 * clamp(dot(n, normalize(vec3(0.35, 0.55, 0.75))), 0.0, 1.0);
      vec3 cold = vec3(0.24, 0.5, 0.58), warm = vec3(0.95, 0.62, 0.26);
      vec3 tone = mix(cold, warm, uPeace);
      vec3 c = tone * (0.16 + 0.34 * key * (0.5 + top * 0.5)) + tone * rim * 0.8;
      // Hanging cloth, frayed and stained; hair and headwear stay dark
      float around = atan(vL.x, vL.z);
      float cloth = 1.0 - step(0.5, vPart);
      float fold = sin(around * 15.0 + vL.y * 5.0 * sin(around * 2.0) + a1 * 5.0);
      float drape = sin((vL.x * 0.9 + vL.y) * 58.0 + a1 * 6.0) * smoothstep(0.95, 1.1, vL.y);
      c *= mix(1.0, 0.72 + 0.13 * fold + 0.08 * drape, cloth);
      c *= mix(1.0, 0.45, step(1.5, vPart));
      c *= 0.35 + a1 * 1.25;
      // Hollow eyes and mouth, with a faint ember inside each socket
      vec2 e = vec2(abs(vL.x) - 0.037, vL.y - 1.664);
      float face = step(0.055, vL.z);
      float socket = (1.0 - smoothstep(0.3, 1.0, length(e / vec2(0.034, 0.03)))) * face;
      float mouth = (1.0 - smoothstep(0.4, 1.0, length(vec2(vL.x / 0.026, (vL.y - 1.582) / (0.013 + 0.012 * uDark))))) * face;
      c *= 1.0 - 0.97 * max(socket, mouth * 0.85);
      c += tone * 1.8 * (1.0 - smoothstep(0.0, 0.004, length(e))) * face;
      // The soul still burning in the chest
      float soul = exp(-dot(vL - vec3(0.0, 1.2, 0.1), vL - vec3(0.0, 1.2, 0.1)) * 150.0);
      c += mix(vec3(0.5, 0.95, 1.0), vec3(1.0, 0.6, 0.2), uPeace) * soul * (0.32 + 0.14 * sin(uTime * 1.7 + uSeed));
      float ember = (1.0 - smoothstep(0.004, 0.012, length(e))) * face;
      c = mix(c, vec3(0.003, 0.005, 0.006) + tone * (rim * rim * 0.55 + ember * 5.0), uDark);
      float fog = exp(-0.0016 * vDist * vDist);
      gl_FragColor = vec4(c * mix(0.35, 1.0, fog), vis * mix(clamp((0.5 + rim * 0.45) * (0.55 + a1 * 0.9) + socket * 0.5 + soul * 0.4, 0.0, 0.95), 0.95, uDark));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    #endif
  }`;

let noise = null;
const ghosts = [];
const time = { value: 0 };

function makeGhost(key, x, y, z, dark = 0) {
  noise ||= smoke();
  const c = CAST[key];
  const geo = figure(c);
  const uniforms = {
    uTime: time, uNoise: { value: noise }, uSeed: { value: Math.random() * 20 }, uScale: { value: c.scale || 1 },
    uFade: { value: dark ? 0 : 1 }, uPeace: { value: 0 }, uDark: { value: dark },
  };
  const common = { uniforms, vertexShader, fragmentShader, side: THREE.DoubleSide };
  // Depth first, so the far side of the body never shows through.
  const pre = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...common, defines: { DEPTH_ONLY: 1 }, colorWrite: false, transparent: true }));
  const skin = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...common, transparent: true, depthWrite: false }));
  pre.renderOrder = 2;
  skin.renderOrder = 3;
  const group = new THREE.Group();
  group.add(pre, skin);
  group.position.set(x, y, z);
  group.rotation.x = 0;
  scene.add(group);
  const ghost = { key, group, uniforms, baseY: y, lean: c.lean || 0, peace: 0, home: null };
  if (!dark) ghosts.push(ghost);
  return ghost;
}

export function addGhost(key, x, y, z, yaw = 0) {
  const g = makeGhost(key, x, y, z);
  g.home = yaw;
  g.group.rotation.set(g.lean, yaw, 0, 'YXZ');
  return { setFound() { g.peace = 1; } };
}

// ── The Watcher ──
let watcher = null;
let glow = null;
let nextWatch = 40;
let watchState = 'gone';
let watchUntil = 0;
const POSTS = [[-7.6, -17.2], [7.6, -17.2], [-7.4, 1.5], [7.4, 1.5], [0, -11], [-7.4, 11.4], [7.4, 11.4], [-7.4, -5.6], [7.4, -5.6]];
const dir = V(0, 0, 0);

export function initGhosts() {
  watcher = makeGhost('watcher', 0, 0, 0, 1);
  watcher.group.visible = false;
  glow = new THREE.PointLight(0x5fc4d8, 0, 5);
  scene.add(glow);
}

// Is the line from the camera clear of the dividing walls and cellar?
function clearView(x, z) {
  const c = camera.position;
  if ((c.z + 4.6) * (z + 4.6) < 0) {
    const k = (-4.6 - c.z) / (z - c.z);
    if (Math.abs(c.x + (x - c.x) * k) < 1.7) return false;
  }
  return [[4, 2], [-8, 1]].every(([wz, half]) => {
    if ((c.z - wz) * (z - wz) > 0) return true;
    const k = (wz - c.z) / (z - c.z);
    return Math.abs(c.x + (x - c.x) * k) < half - 0.2;
  });
}

export function summonWatcher(t) {
  camera.getWorldDirection(dir);
  const options = POSTS.filter(([x, z]) => {
    const dx = x - camera.position.x, dz = z - camera.position.z;
    const d = Math.hypot(dx, dz);
    return d > 7 && d < 19 && (dx * dir.x + dz * dir.z) / d > 0.72 && clearView(x, z);
  });
  if (!options.length) return false;
  const [x, z] = options[Math.floor(Math.random() * options.length)];
  watcher.group.position.set(x, 0, z);
  watcher.group.visible = true;
  watchState = 'here';
  watchUntil = t + 6;
  return true;
}

export function updateGhosts(dt, t, paused) {
  time.value = t;
  let nearest = null, best = 1e9;
  for (const g of ghosts) {
    const p = g.group.position;
    const dx = camera.position.x - p.x, dz = camera.position.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d < best) { best = d; nearest = g; }
    const want = d < 6.5 ? Math.atan2(dx, dz) : g.home;
    let turn = want - g.group.rotation.y;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    g.group.rotation.y += turn * (1 - Math.exp(-dt * 1.3));
    p.y = g.baseY + Math.sin(t * 0.9 + g.uniforms.uSeed.value) * 0.035;
    g.uniforms.uPeace.value += (g.peace - g.uniforms.uPeace.value) * (1 - Math.exp(-dt * 0.8));
  }
  if (nearest) {
    const p = nearest.group.position;
    glow.position.set(p.x + Math.sin(nearest.group.rotation.y) * 0.5, p.y + 1.3, p.z + Math.cos(nearest.group.rotation.y) * 0.5);
    glow.intensity = 3.2 * Math.max(0, 1 - best / 9);
    glow.color.setHex(nearest.peace ? 0xffa850 : 0x5fc4d8);
  }

  // The Watcher keeps its distance and never appears mid-conversation.
  if (watchState === 'gone' && !paused) {
    nextWatch -= dt;
    if (nextWatch <= 0) nextWatch = summonWatcher(t) ? 45 + Math.random() * 45 : 4;
  }
  const fade = watcher.uniforms.uFade;
  if (watchState !== 'gone') {
    const p = watcher.group.position;
    const d = Math.hypot(camera.position.x - p.x, camera.position.z - p.z);
    watcher.group.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
    if (watchState === 'here' && (d < 6 || t > watchUntil)) { watchState = 'leaving'; playWatcher(); }
    const target = watchState === 'here' ? 1 : 0;
    fade.value += (target - fade.value) * (1 - Math.exp(-dt * (target ? 1.5 : 5)));
    if (watchState === 'leaving' && fade.value < 0.03) { fade.value = 0; watchState = 'gone'; watcher.group.visible = false; }
  }
  const closeness = nearest && !nearest.peace ? Math.max(0, 1 - best / 3.5) * 0.5 : 0;
  setDread(Math.min(1, Math.max(closeness, fade.value)));
}
