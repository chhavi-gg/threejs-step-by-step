import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { createStage } from './stage.js';

const { scene, camera, every } = createStage({ back: '#04050c', from: [0, 0.4, 8.5], turn: 1, glow: 0.3 });

const COUNT = 90000, SPEED = 1, PUSH = 0.9;

// Pick thousands of random places on the outside of any shape.
function pointsOn(shape) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(shape)).build(), spot = new THREE.Vector3();
  const list = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) { sampler.sample(spot); spot.toArray(list, i * 3); }
  return list;
}
// Or place them with a bit of maths: two strands with steps between them, like DNA.
function helix() {
  const list = new Float32Array(COUNT * 3), fuzz = () => (Math.random() + Math.random() - 1) * 0.09;
  for (let i = 0; i < COUNT; i++) {
    const step = i % 5 === 0, y = step ? (Math.floor(Math.random() * 26) + 0.5) / 26 * 4.8 - 2.4 : Math.random() * 4.8 - 2.4;
    const side = step ? Math.random() * 2 - 1 : i % 2 ? 1 : -1, angle = y * 1.9;
    list.set([Math.cos(angle) * 1.15 * side + fuzz(), y + fuzz() * 0.6, Math.sin(angle) * 1.15 * side + fuzz()], i * 3);
  }
  return list;
}
const shapes = [pointsOn(new THREE.TorusKnotGeometry(1.3, 0.42, 260, 40, 2, 3)), helix(), pointsOn(new THREE.IcosahedronGeometry(2, 12))];

const cloud = new THREE.BufferGeometry();
cloud.setAttribute('position', new THREE.BufferAttribute(shapes[0].slice(), 3)); // where they come from
cloud.setAttribute('goal', new THREE.BufferAttribute(shapes[1].slice(), 3)); // where they are going
cloud.setAttribute('chance', new THREE.BufferAttribute(new Float32Array(COUNT).map(Math.random), 1));

const material = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { time: { value: 0 }, way: { value: 0 }, push: { value: PUSH }, hand: { value: new THREE.Vector3(99, 99, 0) }, dots: { value: innerHeight * Math.min(devicePixelRatio, 2) } },
  vertexShader: `
    attribute vec3 goal; attribute float chance;
    uniform float time, way, push, dots; uniform vec3 hand; varying vec3 color;
    void main() {
      float go = smoothstep(chance * 0.45, chance * 0.45 + 0.55, way); // not all at once
      vec3 place = mix(position, goal, go);
      float loose = sin(go * 3.1416); // 0 at both ends, 1 on the way
      place += vec3(sin(place.y * 3.0 + time + chance * 6.0), sin(place.z * 3.0 + time * 1.2 + chance * 9.0), cos(place.x * 3.0 + time)) * (0.012 + loose * 0.75);
      vec3 world = (modelMatrix * vec4(place, 1.0)).xyz, off = world - hand;
      world += normalize(off + 0.0001) * push * exp(-dot(off, off) * 2.2); // step aside for the mouse
      vec4 seen = viewMatrix * vec4(world, 1.0);
      color = mix(mix(vec3(1.0, 0.05, 0.06), vec3(1.0, 0.42, 0.2), chance), vec3(0.25, 0.4, 1.0), loose * 0.85);
      color *= smoothstep(-11.5, -6.0, seen.z) * 0.9 + 0.1; // the far side is darker, so you see the depth
      gl_PointSize = dots * 0.015 * (0.5 + chance) / -seen.z;
      gl_Position = projectionMatrix * seen;
    }`,
  fragmentShader: `
    varying vec3 color;
    void main() { gl_FragColor = vec4(color, smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5)) * 0.85); }`
});
const particles = new THREE.Points(cloud, material);
particles.frustumCulled = false;
scene.add(particles);

// After each stop, the goal becomes the start and the next shape becomes the goal.
let now = 0, since = 0;
every((time, seconds) => {
  since += seconds;
  material.uniforms.time.value = time;
  material.uniforms.way.value = Math.min(1, since * SPEED * 0.45);
  if (since < 3 + 2.2 / SPEED) return;
  since = 0;
  now = (now + 1) % shapes.length;
  cloud.attributes.position.copyArray(shapes[now]).needsUpdate = true;
  cloud.attributes.goal.copyArray(shapes[(now + 1) % shapes.length]).needsUpdate = true;
  material.uniforms.way.value = 0;
});

// The mouse, on a flat sheet through the middle that always faces you.
const ray = new THREE.Raycaster(), sheet = new THREE.Plane();
addEventListener('pointermove', (e) => {
  ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
  sheet.normal.copy(camera.position).normalize();
  ray.ray.intersectPlane(sheet, material.uniforms.hand.value);
});
