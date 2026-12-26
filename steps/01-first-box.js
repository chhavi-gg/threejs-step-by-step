import * as THREE from 'three';

// The renderer draws. The scene holds things. The camera looks.
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#cfe8f5');
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(2, 1.5, 4);
camera.lookAt(0, 0, 0);

// A mesh is a shape plus a material.
const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ff6a4d' }));
scene.add(box);

renderer.render(scene, camera);
