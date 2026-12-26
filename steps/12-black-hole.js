import * as THREE from 'three';
import { createStage, fullScreen, NOISE } from './stage.js';

const stage = createStage({ back: '#000000', from: [0, 1.75, 17], turn: 0.25, glow: 0.4, sharp: 1.25 });
stage.controls.minDistance = 9;

const PULL = 1.0, HOT = 1.0, EDGE = 8.5;

// Near a black hole, light doesn't travel straight. So walk along each ray and bend it a little at every step.
fullScreen(stage, { pull: { value: PULL }, hot: { value: HOT }, edge: { value: EDGE } }, `
  uniform float pull, hot, edge;
  ${NOISE}

  vec3 stars(vec3 d) {
    vec3 p = d * 130.0, cell = floor(p); float chance = hash(cell);
    float star = step(0.988, chance) * smoothstep(0.42, 0.0, length(fract(p) - 0.5));
    return vec3(0.75, 0.85, 1.0) * star * (chance - 0.985) * 130.0 + vec3(0.05, 0.035, 0.08) * pow(layers(d * 2.6), 3.0);
  }

  // The disc of hot gas. It turns faster near the middle, which pulls it into long threads.
  vec4 gas(vec3 p, vec3 d) {
    float r = length(p.xz);
    float inside = smoothstep(2.7, 3.3, r) * smoothstep(edge, edge * 0.45, r);
    if (inside <= 0.0) return vec4(0.0);
    float angle = atan(p.z, p.x) + time * 2.6 / pow(r, 1.5);
    vec3 where = vec3(cos(angle) * 1.6, r * 3.4, sin(angle) * 1.6);
    float threads = layers(where + layers(where * 0.7) * 0.8);
    float thick = inside * smoothstep(0.24, 0.72, threads);
    vec3 way = normalize(vec3(p.z, 0.0, -p.x));
    float toUs = pow(1.0 / (1.0 + dot(way, d) * 0.55 / sqrt(r * 0.4)), 3.0); // the side that comes towards you is brighter
    vec3 color = mix(vec3(1.0, 0.24, 0.05), vec3(1.0, 0.78, 0.5), smoothstep(6.0, 2.9, r));
    return vec4(color * toUs * hot * (0.35 + 9.0 / (r * r)) * (0.4 + threads * 1.5), thick * 0.85);
  }

  vec3 look(vec3 eye, vec3 d) {
    vec3 p = eye, color = vec3(0.0); float seen = 1.0;
    vec3 side = cross(p, d); float spin = dot(side, side);
    p += d * max(0.0, length(eye) - 14.0);
    for (int i = 0; i < 220; i++) {
      float r = length(p);
      if (r < 1.0) return color; // it fell in: no light comes back
      if (r > 16.0 && dot(p, d) > 0.0) break;
      float step = clamp(r * 0.055, 0.03, 0.6);
      d -= 1.5 * pull * spin * p / pow(r, 5.0) * step; // gravity bends the ray
      vec3 next = p + d * step;
      if (p.y * next.y < 0.0) { // it crossed the disc
        vec4 g = gas(mix(p, next, p.y / (p.y - next.y)), normalize(d));
        color += seen * g.rgb * g.a; seen *= 1.0 - g.a;
      }
      p = next;
    }
    return color + seen * stars(normalize(d));
  }`);
