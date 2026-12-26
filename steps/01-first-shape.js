import * as THREE from 'three';

// The renderer draws the picture on the page.
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.append(renderer.domElement);

// The scene holds things. The camera looks at them.
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f4f6f9');
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 7);

// A mesh is a shape plus a material.
const shape = new THREE.TorusKnotGeometry(1.1, 0.4, 200, 32);
const material = new THREE.MeshBasicMaterial({ color: '#d92323' });
scene.add(new THREE.Mesh(shape, material));

renderer.render(scene, camera);
