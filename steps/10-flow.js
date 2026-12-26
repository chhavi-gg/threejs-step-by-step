import * as THREE from 'three';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';
import { createStage, NOISE } from './stage.js';

const { scene, renderer, every } = createStage({ back: '#04050c', from: [0, 0.6, 8.6], turn: 0.5, glow: 0.35 });

const SIDE = 512, SPEED = 0.55, CURLS = 0.62; // 512 × 512 = 262,144 particles

// The particles live in a picture. Every pixel is one particle: red, green and blue hold its place, alpha its age.
const maths = new GPUComputationRenderer(SIDE, SIDE, renderer);
const first = maths.createTexture(), data = first.image.data;
const way = new THREE.Vector3();
for (let i = 0; i < data.length; i += 4) {
  way.randomDirection().multiplyScalar(2 + Math.random() * 0.15);
  data.set([way.x, way.y, way.z, Math.random()], i);
}

// This shader draws the next picture from the last one, so each particle remembers where it was.
const places = maths.addVariable('places', `
  uniform float time, seconds, speed, curls;
  ${NOISE}
  vec3 field(vec3 p) { return vec3(noise(p), noise(p + 31.4), noise(p + 71.9)); }
  // Curl: a flow that turns and never bunches up, like smoke or water.
  vec3 curl(vec3 p) {
    const float e = 0.09;
    vec3 dx = field(p + vec3(e, 0, 0)) - field(p - vec3(e, 0, 0)), dy = field(p + vec3(0, e, 0)) - field(p - vec3(0, e, 0)), dz = field(p + vec3(0, 0, e)) - field(p - vec3(0, 0, e));
    return vec3(dy.z - dz.y, dz.x - dx.z, dx.y - dy.x) / (2.0 * e);
  }
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec4 p = texture2D(places, uv);
    p.xyz += curl(p.xyz * curls + time * 0.035) * speed * seconds;
    p.a += seconds * 0.16;
    if (p.a > 1.0) { // too old: start again on the ball
      float up = hash(vec3(uv * 917.0, time)) * 2.0 - 1.0, around = hash(vec3(uv.yx * 731.0, time + 5.0)) * 6.2832;
      p = vec4(vec3(cos(around) * sqrt(1.0 - up * up), up, sin(around) * sqrt(1.0 - up * up)) * 2.0, 0.0);
    }
    gl_FragColor = p;
  }`, first);
maths.setVariableDependencies(places, [places]);
const sums = Object.assign(places.material.uniforms, { time: { value: 0 }, seconds: { value: 0 }, speed: { value: SPEED }, curls: { value: CURLS } });
maths.init();

// Each point only needs to know which pixel is its own.
const spots = new Float32Array(SIDE * SIDE * 3).map((_, i) => { const n = Math.floor(i / 3); return i % 3 === 0 ? (n % SIDE + 0.5) / SIDE : i % 3 === 1 ? (Math.floor(n / SIDE) + 0.5) / SIDE : 0; });
const points = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(spots, 3));
const material = new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { places: { value: null }, dots: { value: innerHeight * Math.min(devicePixelRatio, 2) } },
  vertexShader: `uniform sampler2D places; uniform float dots; varying vec4 color;
    void main() {
      vec4 p = texture2D(places, position.xy);
      vec4 seen = modelViewMatrix * vec4(p.xyz, 1.0);
      float away = clamp((length(p.xyz) - 1.3) / 2.0, 0.0, 1.0);
      vec3 paint = mix(mix(vec3(1.0, 0.05, 0.07), vec3(1.0, 0.32, 0.12), smoothstep(0.1, 0.45, away)), vec3(0.2, 0.32, 1.0), smoothstep(0.4, 1.0, away));
      color = vec4(paint, sin(p.a * 3.1416) * 0.55);
      gl_PointSize = max(1.2, dots * 0.014 / -seen.z); gl_Position = projectionMatrix * seen;
    }`,
  fragmentShader: `varying vec4 color; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(color.rgb, color.a * smoothstep(1.0, 0.2, d)); }`
});
const flow = new THREE.Points(points, material);
flow.frustumCulled = false;
scene.add(flow);
every((time, seconds) => {
  sums.time.value = time;
  sums.seconds.value = seconds;
  maths.compute();
  material.uniforms.places.value = maths.getCurrentRenderTarget(places).texture;
});
