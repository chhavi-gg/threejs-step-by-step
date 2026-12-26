import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// The renderer draws. The scene holds things. The camera looks.
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); // sharp on phones, but not too slow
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

// A small helper, so each part takes one line.
function part(shape, color, y, parent = scene) {
  const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color, flatShading: true }));
  mesh.position.y = y;
  parent.add(mesh);
  return mesh;
}

// The island: sand, rock and grass.
part(new THREE.CylinderGeometry(3.4, 3.9, 0.4, 24), '#f0d9a6', 0);
part(new THREE.CylinderGeometry(2.5, 3.1, 0.6, 14), '#a8a69b', 0.35);
part(new THREE.CylinderGeometry(2.3, 2.5, 0.25, 14), '#8fbf5a', 0.75);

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
  controls.update();
  renderer.render(scene, camera);
});
