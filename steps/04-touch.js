import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createStage } from './stage.js';

const { scene, camera, every } = createStage({ floor: 0, from: [9, 9, 11], at: [0, 0.4, 0] });

const SIDE = 20;
const shape = new RoundedBoxGeometry(0.42, 1, 0.42, 3, 0.05).translate(0, 0.5, 0);
const bars = [];
for (let x = 0; x < SIDE; x++) for (let z = 0; z < SIDE; z++) {
  const bar = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ roughness: 0.4 }));
  bar.position.set((x - SIDE / 2 + 0.5) * 0.48, 0, (z - SIDE / 2 + 0.5) * 0.48);
  bar.scale.y = 0.25;
  bar.castShadow = bar.receiveShadow = true;
  scene.add(bar);
  bars.push(bar);
}

// The mouse is a flat spot. A ray goes from it into the scene and finds the place you point at.
const mouse = new THREE.Vector2(), ray = new THREE.Raycaster();
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4);
const hand = new THREE.Vector3(1, 0, 1);
addEventListener('pointermove', (e) => {
  mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  ray.setFromCamera(mouse, camera);
  ray.ray.intersectPlane(ground, hand);
});

// Bars near your hand want to be tall. Each one goes part of the way there, so it feels soft.
const REACH = 1.6, SOFT = 6;
const low = new THREE.Color('#ffffff'), high = new THREE.Color('#d92323');
every((time, seconds) => {
  for (const bar of bars) {
    const away = Math.hypot(bar.position.x - hand.x, bar.position.z - hand.z);
    const near = Math.exp(-((away / REACH) ** 2)); // 1 at your hand, 0 far away
    bar.scale.y += (0.25 + near * 2.6 - bar.scale.y) * (1 - Math.exp(-SOFT * seconds));
    bar.material.color.lerpColors(low, high, (bar.scale.y - 0.25) / 2.6);
  }
});
