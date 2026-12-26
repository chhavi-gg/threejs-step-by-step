import * as THREE from 'three';
import { createStage } from './stage.js';

const { scene, every } = createStage({ from: [0, 0.6, 9], back: '#f3f4f7' });

const BEND = 1.32, RAINBOW = 6, THICK = 1.4;

// Glass lets light through and bends it. Dispersion bends each colour a bit differently.
const glass = new THREE.MeshPhysicalMaterial({
  transmission: 1, thickness: THICK, ior: BEND, dispersion: RAINBOW,
  roughness: 0.02, clearcoat: 1, envMapIntensity: 1.6,
  iridescence: 0.5, iridescenceIOR: 1.25, attenuationColor: '#ffd9d9', attenuationDistance: 6
});
const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.25, 0.46, 360, 64, 2, 3), glass);
scene.add(knot);

// Glass is only as interesting as the things behind it.
const red = new THREE.MeshStandardMaterial({ color: '#d92323', roughness: 0.5 });
const dark = new THREE.MeshStandardMaterial({ color: '#161d2e', roughness: 0.4 });
const disc = new THREE.Mesh(new THREE.CircleGeometry(1.45, 96), red);
disc.position.set(0.9, 0.5, -2.6);
scene.add(disc);
for (let i = 0; i < 31; i++) {
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.035, 7, 0.02), dark);
  line.position.set((i - 15) * 0.42, 0, -2.5);
  scene.add(line);
}
every((time) => { knot.rotation.set(time * 0.18, time * 0.26, 0); });
