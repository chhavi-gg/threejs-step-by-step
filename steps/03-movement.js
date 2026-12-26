import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createStage } from './stage.js'; // steps 1 and 2 in one file

const { scene, every } = createStage({ floor: 0, from: [9, 8, 11], at: [0, 0.8, 0] });

// 400 bars in a square. They share one shape, which saves memory.
const SIDE = 20;
const shape = new RoundedBoxGeometry(0.42, 1, 0.42, 3, 0.05).translate(0, 0.5, 0);
const bars = [];
for (let x = 0; x < SIDE; x++) for (let z = 0; z < SIDE; z++) {
  const bar = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ roughness: 0.4 }));
  bar.position.set((x - SIDE / 2 + 0.5) * 0.48, 0, (z - SIDE / 2 + 0.5) * 0.48);
  bar.castShadow = bar.receiveShadow = true;
  scene.add(bar);
  bars.push(bar);
}

// Before every picture, each bar gets a new height. That is all movement is.
const low = new THREE.Color('#ffffff'), high = new THREE.Color('#d92323');
every((time) => {
  for (const bar of bars) {
    const away = Math.hypot(bar.position.x, bar.position.z);
    const wave = Math.sin(away * 1.5 - time * 2) * 0.5 + 0.5; // from 0 to 1
    bar.scale.y = 0.25 + wave * 1.8;
    bar.material.color.lerpColors(low, high, wave ** 2);
  }
});
