// ═══════════════════════════════════════════════════════════
// MATERIALS — shared materials so hundreds of meshes reuse a
// handful of GPU programs instead of each creating their own.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';

export function mat(color, emissive = 0x000000, emissInt = 0) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: emissInt,
    roughness: 0.7,
    metalness: 0.1,
  });
}

export const stoneMat = mat(0x3a2a1a);
export const darkStone = mat(0x1f1208);
export const floorMat = mat(0x2a1a0a);
export const ceilMat = mat(0x150a04);
export const woodMat = mat(0x4a2a10);
export const archMat = mat(0x5a3a1f);
export const diyaMat = mat(0x8B4513, 0xff8800, 0.6);
export const glowMat = mat(0xffcc44, 0xffaa00, 1.0);
