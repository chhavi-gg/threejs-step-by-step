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
camera.position.set(2, 1.5, 4);
camera.lookAt(0, 0, 0);

// Drag to look around, scroll to go closer.
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// One soft light from the sky, one strong light from the sun.
const sky = new THREE.HemisphereLight('#ffffff', '#8aa39b', 1.6);
const sun = new THREE.DirectionalLight('#fff1d6', 2.5);
sun.position.set(4, 6, 3);
scene.add(sky, sun);

// This material reacts to light. The one before it didn't.
const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ff6a4d' }));
scene.add(box);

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
  box.rotation.y += seconds * 0.8;
  controls.update();
  renderer.render(scene, camera);
});
