import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping; // bright spots stay soft, like in a photo
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#eceff4');
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 1.2, 7);
camera.lookAt(0, -0.2, 0);

// A room of soft lamps all around. Shiny things reflect it.
const room = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04);
scene.environment = room.texture;
scene.environmentIntensity = 0.55;

// One strong light, which also throws the shadow.
const sun = new THREE.DirectionalLight('#fff4e0', 3);
sun.position.set(4, 7, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 8;
scene.add(sun);

// Glossy red, with a clear coat on top, like car paint.
const paint = new THREE.MeshPhysicalMaterial({ color: '#d92323', roughness: 0.35, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 });
const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, 0.4, 300, 48), paint);
knot.castShadow = knot.receiveShadow = true;
scene.add(knot);

// The floor shows nothing but the shadow.
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.22 }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = -2;
floor.receiveShadow = true;
scene.add(floor);

renderer.render(scene, camera);
