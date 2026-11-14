// ═══════════════════════════════════════════════════════════
// ENGINE — renderer, scene, camera, resize handling.
// This is the only module that talks directly to WebGL setup.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';

// The original game was written against Three.js r128, before the
// library switched to physically-correct lighting and automatic
// sRGB color management. These two lines keep the exact original
// look; Phase 3 (world/lighting rework) will migrate to the modern
// color pipeline and re-tune every light properly.
THREE.ColorManagement.enabled = false;

export const canvas = document.getElementById('c');

export const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // cap for perf on retina
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // match legacy r128 output
renderer.useLegacyLights = true; // match legacy r128 light intensities

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x0a0400, 0.045);

export const camera = new THREE.PerspectiveCamera(
  72,
  window.innerWidth / window.innerHeight,
  0.1,
  80
);
camera.position.set(0, 1.7, 8);
camera.rotation.order = 'YXZ';

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});
