import * as THREE from 'three';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import { createStage, fullScreen } from './stage.js';

const stage = createStage({ from: [5, 5, 17], at: [0, 2.2, 0], turn: 0.25 });
const { scene, sun, controls } = stage;
controls.maxPolarAngle = 1.45;

const HEIGHT = 6.2, MIST = 1.2, SNOW = 2.7;

// Turned-over noise makes sharp ridges. Each layer is smaller, and only rough where the land is high.
const noise = new ImprovedNoise();
function landHeight(x, z) {
  let height = 0, size = 0.5, scale = 0.115, rough = 1;
  for (let i = 0; i < 8; i++) {
    const ridge = (1 - Math.abs(noise.noise(x * scale + 3.7, i * 7.3, z * scale)) * 1.7) ** 2;
    height += ridge * size * rough;
    rough = Math.min(1, ridge * 1.25);
    size *= 0.48;
    scale *= 2.07;
  }
  return (height - 0.28) * HEIGHT;
}

const land = new THREE.PlaneGeometry(56, 56, 640, 640).rotateX(-Math.PI / 2);
const points = land.attributes.position, colors = new Float32Array(points.count * 3), color = new THREE.Color();
for (let i = 0; i < points.count; i++) points.setY(i, landHeight(points.getX(i), points.getZ(i)));
land.computeVertexNormals();
const rock = new THREE.Color('#30323d'), warm = new THREE.Color('#4d413e'), snow = new THREE.Color('#f7f8ff');
for (let i = 0; i < points.count; i++) {
  const y = points.getY(i), flat = land.attributes.normal.getY(i);
  color.lerpColors(rock, warm, noise.noise(points.getX(i), y * 3, points.getZ(i)) * 0.5 + 0.5);
  color.lerp(snow, THREE.MathUtils.smoothstep(flat, 0.5, 0.72) * THREE.MathUtils.smoothstep(y, SNOW - 1.6, SNOW)); // snow stays on flat, high places
  color.toArray(colors, i * 3);
}
land.setAttribute('color', new THREE.BufferAttribute(colors, 3));

// The sky: a low sun, warm near it and blue far away.
const SKY = `uniform vec3 sunAt;
  vec3 skyColor(vec3 d) { float near = max(dot(d, sunAt), 0.0), up = clamp(d.y * 2.2, 0.0, 1.0);
    vec3 c = mix(mix(vec3(0.36, 0.4, 0.6), vec3(1.0, 0.5, 0.26), pow(near, 3.0)), vec3(0.06, 0.13, 0.36), pow(up, 0.7));
    return c + vec3(1.0, 0.6, 0.3) * (pow(near, 900.0) * 6.0 + pow(near, 24.0) * 0.35); }`;
sun.position.set(-15, 5.2, -12);
sun.color.set('#ffb27a');
sun.intensity = 7;
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 16, bottom: -16, far: 60 });
sun.shadow.mapSize.set(4096, 4096);
scene.environmentIntensity = 0.3;
const sunAt = { value: sun.position.clone().normalize() };
fullScreen(stage, { sunAt }, `${SKY} vec3 look(vec3 eye, vec3 d) { return skyColor(d); }`);

// Mist lies low and hides what is far. Two extra lines in the normal material do that.
const ground = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
ground.onBeforeCompile = (shader) => {
  shader.uniforms.sunAt = sunAt;
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 world;').replace('#include <begin_vertex>', '#include <begin_vertex>\nworld = position;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 world;\n${SKY}`)
    .replace('#include <opaque_fragment>', `
      vec3 way = world - cameraPosition; float far = length(way);
      float mist = 1.0 - exp(-max(far - 9.0, 0.0) * 0.022 - max(${MIST.toFixed(2)} - world.y, 0.0) * 0.75);
      outgoingLight = mix(outgoingLight, skyColor(normalize(vec3(way.x, max(way.y, 0.0) + 0.02 * far, way.z))), clamp(mist, 0.0, 1.0));
      #include <opaque_fragment>`);
};
const mountains = new THREE.Mesh(land, ground);
mountains.castShadow = mountains.receiveShadow = true;
scene.add(mountains);
