import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// The renderer draws. The scene holds things. The camera looks.
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); // sharp on phones, but not too slow
renderer.shadowMap.enabled = true;
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#cfe8f5');
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(6, 4.5, 10);

// Drag to look around, scroll to go closer.
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.5, 0);
controls.maxPolarAngle = 1.5; // never go under the sea

// One soft light from the sky, one strong light from the sun.
const sky = new THREE.HemisphereLight('#ffffff', '#8aa39b', 1.6);
const sun = new THREE.DirectionalLight('#fff1d6', 2.5);
sun.position.set(-5, 6, 4);
scene.add(sky, sun);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });

// A small helper, so each part takes one line.
function part(shape, color, y, parent = scene) {
  const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color, flatShading: true }));
  mesh.position.y = y;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// The island: sand, rock and grass.
part(new THREE.CylinderGeometry(3.4, 3.9, 0.4, 24), '#f0d9a6', 0);
part(new THREE.CylinderGeometry(2.5, 3.1, 0.6, 14), '#a8a69b', 0.35);
part(new THREE.CylinderGeometry(2.3, 2.5, 0.25, 14), '#8fbf5a', 0.75);

// The lighthouse is a group, so all its parts move together.
const lighthouse = new THREE.Group();
lighthouse.position.set(-0.6, 0.85, -0.4);
scene.add(lighthouse);
for (let i = 0; i < 5; i++) {
  const low = 0.7 - i * 0.07;
  part(new THREE.CylinderGeometry(low - 0.07, low, 0.6, 20), i % 2 ? '#ffffff' : '#ff5a43', 0.3 + i * 0.6, lighthouse);
}
part(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 20), '#2b2d2a', 3.05, lighthouse);
const lamp = part(new THREE.CylinderGeometry(0.26, 0.26, 0.45, 16), '#ffe9a3', 3.32, lighthouse);
part(new THREE.ConeGeometry(0.45, 0.4, 20), '#ff5a43', 3.75, lighthouse);

// Forty trees in one draw: the same shape, placed forty times.
const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.2, 0.62, 7), new THREE.MeshStandardMaterial({ color: '#3f8f4e', flatShading: true }), 40);
const spot = new THREE.Object3D();
let planted = 0;
while (planted < trees.count) {
  const angle = Math.random() * Math.PI * 2, away = 0.4 + Math.random() * 1.75;
  spot.position.set(Math.cos(angle) * away, 1.15, Math.sin(angle) * away);
  if (spot.position.distanceTo(new THREE.Vector3(-0.6, 1.15, -0.4)) < 0.95) continue; // not inside the lighthouse
  spot.scale.setScalar(0.7 + Math.random() * 0.6);
  spot.updateMatrix();
  trees.setMatrixAt(planted++, spot.matrix);
}
trees.castShadow = true;
scene.add(trees);

// The sea is a flat sheet with many points. Moving the points makes waves.
const sea = new THREE.Mesh(new THREE.PlaneGeometry(40, 40, 70, 70), new THREE.MeshStandardMaterial({ color: '#3f9fc4', flatShading: true, roughness: 0.5 }));
sea.rotation.x = -Math.PI / 2;
scene.add(sea);
scene.fog = new THREE.Fog('#cfe8f5', 14, 24);
function moveSea(time) {
  const points = sea.geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i);
    points.setZ(i, Math.sin(x * 0.9 + time) * 0.07 + Math.cos(y * 1.1 + time * 0.8) * 0.07);
  }
  points.needsUpdate = true; // tell the graphics card about the change
}

// The beam is a see-through cone. It turns around the lamp.
const beam = new THREE.Group();
beam.position.y = 3.32;
lighthouse.add(beam);
const shape = new THREE.CylinderGeometry(0.12, 1.1, 7, 32, 12, true).rotateZ(Math.PI / 2).translate(3.6, 0, 0);
// Give each corner its own colour: yellow at the lamp, black far away. Adding black changes nothing, so the end fades out.
const colors = [];
for (let i = 0; i < shape.attributes.position.count; i++) {
  const fade = Math.max(0, 1 - shape.attributes.position.getX(i) / 7.1) ** 3;
  colors.push(...[1, 0.75, 0.25].map((c) => c * fade));
}
shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
const cone = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({
  vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.5, depthWrite: false, fog: false
}));
beam.add(cone);

// Click the lighthouse to change between day and night.
let night = false;
const pointer = new THREE.Vector2(), ray = new THREE.Raycaster();
const DAY = { sky: '#cfe8f5', sun: 2.5, soft: 1.6, beam: 0.35 };
const NIGHT = { sky: '#10204a', sun: 0.12, soft: 0.35, beam: 0.7 };
let down = [0, 0];
addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; // that was a drag, not a click
  pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  ray.setFromCamera(pointer, camera);
  const hits = ray.intersectObject(lighthouse).filter((hit) => hit.object !== cone);
  if (!hits.length) return;
  night = !night;
});

// Move a little closer to the goal in every frame. That makes any change smooth.
const goalSky = new THREE.Color(), glow = new THREE.Color(), GLOW = new THREE.Color('#ffd257'), OFF = new THREE.Color('#000000');
function blend(seconds) {
  const goal = night ? NIGHT : DAY, step = 1 - Math.exp(-3 * seconds);
  scene.background.lerp(goalSky.set(goal.sky), step);
  scene.fog.color.copy(scene.background);
  sun.intensity += (goal.sun - sun.intensity) * step;
  sky.intensity += (goal.soft - sky.intensity) * step;
  cone.material.opacity += (goal.beam - cone.material.opacity) * step;
  lamp.material.emissive.copy(glow.lerp(night ? GLOW : OFF, step));
  stars.material.opacity += ((night ? 1 : 0) - stars.material.opacity) * step;
}

// Stars: 600 points on a big ball around you.
const places = [];
for (let i = 0; i < 600; i++) places.push(new THREE.Vector3().randomDirection().multiplyScalar(45));
const stars = new THREE.Points(
  new THREE.BufferGeometry().setFromPoints(places),
  new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })
);
scene.add(stars);

// Keep the picture right when the window changes size.
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// Draw again and again. "seconds" is the time since the last picture, so speed is the same on every screen.
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const seconds = clock.getDelta();
  moveSea(clock.elapsedTime);
  beam.rotation.y += seconds * 0.9;
  blend(seconds);
  controls.update();
  renderer.render(scene, camera);
});
