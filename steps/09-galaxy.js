import * as THREE from 'three';
import { createStage } from './stage.js';

const { scene, every } = createStage({ back: '#02030a', from: [1, 4, 6.2], at: [0.3, -0.2, 0], glow: 0.42 });

const STARS = 220000, CLOUDS = 5200, ARMS = 2, TWIST = 3.4;

// Real spirals follow a curve: each step outwards turns by the same amount.
const bell = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 0.7;
function placeInGalaxy(loose) {
  if (Math.random() < 0.16) { // the round middle
    const away = Math.random() ** 2.2 * 1.1;
    const way = new THREE.Vector3().randomDirection().multiplyScalar(away);
    return [way.x, way.y * 0.6, way.z];
  }
  const away = 0.12 - Math.log(1 - Math.random() * 0.97) * 1.15;
  const arm = Math.floor(Math.random() * ARMS) / ARMS * Math.PI * 2;
  const angle = arm + Math.log(away + 0.35) * TWIST + (Math.random() < 0.22 ? Math.random() * 6.3 : bell() * (loose + 0.35 / away));
  return [Math.cos(angle) * away, bell() * 0.13 * Math.exp(-away * 0.25), Math.sin(angle) * away];
}

function makeCloud(count, loose, paint) {
  const places = new Float32Array(count * 3), colors = new Float32Array(count * 4), color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const place = placeInGalaxy(loose);
    places.set(place, i * 3);
    const size = paint(color, Math.hypot(...place));
    colors.set([color.r, color.g, color.b, size], i * 4);
  }
  const points = new THREE.BufferGeometry();
  points.setAttribute('position', new THREE.BufferAttribute(places, 3));
  points.setAttribute('paint', new THREE.BufferAttribute(colors, 4));
  // The middle turns faster than the edge. The graphics card moves every point.
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, dots: { value: innerHeight * Math.min(devicePixelRatio, 2) } },
    vertexShader: `attribute vec4 paint; uniform float time, dots; varying vec3 color;
      void main() {
        float turn = time * 0.09 / (0.6 + length(position.xz));
        vec3 p = position; p.xz = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * p.xz;
        vec4 seen = modelViewMatrix * vec4(p, 1.0);
        float size = dots * paint.a / -seen.z;
        color = paint.rgb * min(1.0, size * size); // too small to draw? make it dimmer instead
        gl_PointSize = max(size, 1.0); gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: `varying vec3 color;
      void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(color * exp(-d * d * 4.0) * smoothstep(1.0, 0.7, d), 1.0); }`
  });
  every((time) => { material.uniforms.time.value = time; });
  const cloud = new THREE.Points(points, material);
  cloud.rotation.z = 0.16;
  scene.add(cloud);
}

// Old stars in the middle are gold. Young ones in the arms are blue.
const gold = new THREE.Color('#ffc58a'), blue = new THREE.Color('#8fb2ff'), pink = new THREE.Color('#ff3d6e'), haze = new THREE.Color('#3f63e0');
makeCloud(STARS, 0.62, (color, away) => {
  const big = Math.random() ** 40; // only a few are large
  color.lerpColors(gold, blue, THREE.MathUtils.smoothstep(away, 0.3, 2.2)).multiplyScalar(0.9 + Math.random() * 1.6 + big * 4);
  return 0.0042 + big * 0.022;
});
// Large, faint clouds of gas between the stars.
makeCloud(CLOUDS, 0.5, (color, away) => {
  color.lerpColors(gold, Math.random() < 0.22 ? pink : haze, THREE.MathUtils.smoothstep(away, 0.2, 1.3)).multiplyScalar(0.036 * Math.exp(-Math.max(0, away - 1.6) * 0.55));
  return 0.1 + Math.random() * 0.4;
});

// Far stars all around.
const far = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 2500 }, () => new THREE.Vector3().randomDirection().multiplyScalar(120)));
scene.add(new THREE.Points(far, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, color: '#8d9cc4', transparent: true, opacity: 0.6 })));
