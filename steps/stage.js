// The setup from steps 1 and 2 in one file, so the next steps can be short.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function createStage({ from = [0, 2, 8], at = [0, 0, 0], turn = 0, back = '#eef1f5', floor = null, glow = 0, sharp = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: !glow, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, sharp));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  document.body.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(back);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  // Drag to look around, scroll to go closer.
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
  camera.position.set(...from);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...at);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 2.5;
  controls.maxDistance = 40;
  controls.autoRotate = turn !== 0;
  controls.autoRotateSpeed = turn;

  const sun = new THREE.DirectionalLight('#fff4e0', 2.6);
  sun.position.set(5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 40 });
  scene.add(sun);

  if (floor !== null) {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.18 }));
    ground.position.y = floor;
    ground.receiveShadow = true;
    scene.add(ground);
  }

  // Glow: draw the picture, find the bright spots, blur them and add them back.
  let composer;
  if (glow) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), glow, 0.8, 0.6));
    composer.addPass(new OutputPass());
  }

  const resize = () => {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 54 : 38;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer?.setPixelRatio(renderer.getPixelRatio());
    composer?.setSize(innerWidth, innerHeight);
  };
  addEventListener('resize', resize);
  resize();

  const jobs = [], clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const seconds = Math.min(clock.getDelta(), 0.1), time = clock.elapsedTime;
    jobs.forEach((job) => job(time, seconds));
    controls.update();
    if (composer) composer.render(); else renderer.render(scene, camera);
  });
  // every(job) runs your job before each picture, with the time and the seconds since the last one.
  return { renderer, scene, camera, controls, sun, every: (job) => jobs.push(job) };
}

// A sheet that covers the whole screen. Its shader decides the colour of every pixel, from the way you look.
export function fullScreen({ scene, camera, every }, uniforms, code) {
  Object.assign(uniforms, { time: { value: 0 }, eye: { value: camera.position }, turned: { value: camera.matrixWorld }, lens: { value: camera.projectionMatrixInverse } });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false,
    vertexShader: `uniform mat4 turned, lens; varying vec3 ray;
      void main() { ray = (turned * vec4((lens * vec4(position.xy, 1.0, 1.0)).xyz, 0.0)).xyz; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `uniform float time; uniform vec3 eye; varying vec3 ray;
      ${code}
      void main() { gl_FragColor = vec4(look(eye, normalize(ray)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  sheet.frustumCulled = false;
  scene.add(sheet);
  every((time) => { uniforms.time.value = time; });
}

// Random numbers and soft noise for shaders.
export const NOISE = `
  float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float layers(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; } return v; }`;
