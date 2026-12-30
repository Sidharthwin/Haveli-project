// ═══════════════════════════════════════════════════════════
// MATERIALS — shared materials so hundreds of meshes reuse a
// handful of GPU programs instead of each creating their own.
// `userData.tile` is how many metres one texture repeat covers;
// builders.js scales UVs with it so stone is never stretched.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { sandstone, marble, wood, plaster } from './textures.js';

export function mat(color, emissive = 0x000000, emissInt = 0) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: emissInt,
    roughness: 0.75,
    metalness: 0,
  });
}

function textured(maps, color, tile, extra = {}) {
  const { grain, ...params } = extra;
  const m = new THREE.MeshStandardMaterial({ ...maps, color, roughness: 1, metalness: 0, ...params });
  m.userData = { tile, grain };
  return m;
}

const stoneMaps = sandstone();
const woodMaps = wood();

export const stoneMat = textured(stoneMaps, 0xb09a86, 1.6);
export const darkStone = textured(stoneMaps, 0xb4aca4, 3.4);
export const archMat = textured(stoneMaps, 0xdcc4a4, 2.6);
export const floorMat = textured(marble(), 0xb8b0a8, 4);
export const ceilMat = textured(plaster(), 0x8a8078, 3);
export const woodMat = textured(woodMaps, 0xd0a070, 0.9, { grain: true });
export const darkWoodMat = textured(woodMaps, 0x8a6446, 0.9, { grain: true });
export const diyaMat = mat(0x7a3a1c, 0xff6a10, 0.08);
