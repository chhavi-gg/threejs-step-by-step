import * as THREE from 'three';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import { createStage } from './stage.js';

const { scene, every } = createStage({ from: [0, 1.4, 9], at: [0, 0.1, 0], turn: 0.7, floor: -2.7 });

const COUNT = 9000, SIZE = 0.085, WAVES = 0.75;

// Drawing 9,000 things one by one is slow. An instanced mesh draws them all in one go.
const metal = new THREE.MeshStandardMaterial({ metalness: 0.75, roughness: 0.28, envMapIntensity: 1.6 });
const swarm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), metal, COUNT);
swarm.castShadow = swarm.receiveShadow = true;
scene.add(swarm);

// Spread the places evenly over a ball, like the seeds of a sunflower.
const outward = Array.from({ length: COUNT }, (_, i) => {
  const y = 1 - (i + 0.5) / COUNT * 2, around = i * 2.399963, wide = Math.sqrt(1 - y * y);
  return new THREE.Vector3(Math.cos(around) * wide, y, Math.sin(around) * wide);
});

// Noise pushes some pieces out and pulls others in. Each one turns to face outwards.
const noise = new ImprovedNoise(), spot = new THREE.Object3D(), color = new THREE.Color();
const deep = new THREE.Color('#1a2338'), bright = new THREE.Color('#e02424');
every((time) => {
  outward.forEach((way, i) => {
    const n = noise.noise(way.x * 1.5 + time * 0.22, way.y * 1.5, way.z * 1.5 + time * 0.16);
    const push = THREE.MathUtils.smoothstep(n, -0.45, 0.5);
    spot.position.copy(way).multiplyScalar(1.7 + (push - 0.5) * WAVES * 1.7);
    spot.lookAt(way.x * 9, way.y * 9, way.z * 9);
    spot.rotateZ(n * 5);
    spot.scale.set(SIZE * (0.35 + push), SIZE * (0.35 + push), SIZE * (0.6 + push * 4));
    spot.updateMatrix();
    swarm.setMatrixAt(i, spot.matrix);
    swarm.setColorAt(i, color.lerpColors(deep, bright, push ** 1.5));
  });
  swarm.instanceMatrix.needsUpdate = swarm.instanceColor.needsUpdate = true;
});
