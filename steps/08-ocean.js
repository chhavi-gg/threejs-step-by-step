import * as THREE from 'three';
import { createStage, fullScreen } from './stage.js';

const stage = createStage({ from: [0, 1.7, 9], at: [0, 1.75, 0], turn: 0.15, glow: 0.18, sharp: 1.25 });
stage.controls.minPolarAngle = 1.2;
stage.controls.maxPolarAngle = 1.6;

const WAVES = 1.15, SPEED = 1.1, SUN = 0.075;

// There is no shape here at all. For every pixel, the shader sends out a ray and follows it to the water.
fullScreen(stage, { size: { value: WAVES }, speed: { value: SPEED }, sunAt: { value: new THREE.Vector3(-0.22, SUN, -1).normalize() } }, `
  uniform float size, speed; uniform vec3 sunAt;

  // Many waves on top of each other. Each is smaller and faster, and runs in a new direction.
  float water(vec2 p, int count) {
    float height = 0.0, total = 0.0, strong = 1.0, tight = 0.55, quick = 1.0, turn = 0.0;
    for (int i = 0; i < count; i++) {
      vec2 way = vec2(sin(turn), cos(turn));
      float x = dot(way, p) * tight + time * speed * quick;
      float wave = exp(sin(x) - 1.0); // sharp tops, wide valleys
      p -= way * wave * cos(x) * strong * 0.32; // waves push each other
      height += wave * strong; total += strong;
      strong *= 0.8; tight *= 1.19; quick *= 1.07; turn += 1232.4;
    }
    return (height / total - 1.0) * size;
  }

  vec3 skyColor(vec3 d) {
    float up = max(d.y, 0.0), near = max(dot(d, sunAt), 0.0);
    vec3 c = mix(vec3(1.0, 0.42, 0.2), vec3(0.95, 0.55, 0.42), smoothstep(0.0, 0.09, up));
    c = mix(c, vec3(0.3, 0.3, 0.55), smoothstep(0.04, 0.3, up));
    c = mix(c, vec3(0.05, 0.09, 0.26), smoothstep(0.2, 0.85, up));
    c *= 0.22 + 0.45 * pow(near, 3.0);
    return c + vec3(1.0, 0.5, 0.18) * (pow(near, 12.0) * 0.22 + pow(near, 200.0) * 0.9) + vec3(1.0, 0.8, 0.5) * smoothstep(0.99955, 0.9998, near) * 14.0;
  }

  vec3 look(vec3 eye, vec3 d) {
    if (d.y > -0.004) return skyColor(d);
    // Walk along the ray until it is under the water.
    float far = eye.y / -d.y, deep = (eye.y + size) / -d.y;
    vec3 p = eye + d * far;
    for (int i = 0; i < 40; i++) {
      float gap = p.y - water(p.xz, 9);
      if (gap < 0.004 * far) break;
      far += gap; p = eye + d * min(far, deep);
    }
    // The slope of the water here, softer when it is far away.
    float e = 0.012 + far * 0.0012, h = water(p.xz, 30);
    vec3 n = normalize(vec3(h - water(p.xz + vec2(e, 0.0), 30), e, h - water(p.xz + vec2(0.0, e), 30)));
    n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.85 * min(1.0, sqrt(far * 0.006))));
    // Seen flat, water is a mirror. Seen from above, you look into it.
    float mirror = 0.04 + 0.96 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);
    vec3 up = reflect(d, n); up.y = abs(up.y);
    vec3 inside = vec3(0.004, 0.025, 0.04) + vec3(0.01, 0.08, 0.085) * pow(clamp(1.0 + h / size, 0.0, 1.0), 2.0) * (0.4 + max(dot(d, sunAt), 0.0));
    vec3 c = mix(inside, min(skyColor(up), vec3(5.0)), mirror);
    return mix(c, skyColor(normalize(vec3(d.x, 0.004, d.z))), 1.0 - exp(-far * 0.007));
  }`);
