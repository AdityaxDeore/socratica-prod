// Shape library. Every shape is a signed distance function, written as the
// body of `float SD(vec3 p)` in GLSL. The engine pastes it into the raymarch
// shader, so a shape can use any helper in HELPERS below.
//
// Fields
//   words    words that pick this shape when typed
//   sd       GLSL body, returns distance. Keep the shape inside radius `bound`.
//   albedo   optional GLSL body, returns 0..1 surface brightness (land vs sea)
//   bound    bounding sphere radius, used to frame the camera
//   view     [azimuth, elevation] in degrees
//   tilt     axis tilt in radians (the spin happens around the tilted axis)
//   motion   'spin' (full turn), 'sway' (rock side to side), 'still'
//   swing    how far 'sway' turns, in radians (0.5 default; long shapes less)
//   text     true when the shape is the extruded word (needs the text SDF)

export const HELPERS = /* glsl */ `
float dot2(vec2 v) { return dot(v, v); }
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float sdSphere(vec3 p, float r) { return length(p) - r; }
float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
float sdRoundBox(vec3 p, vec3 b, float r) { return sdBox(p, b - r) - r; }
float sdBoxFrame(vec3 p, vec3 b, float e) {
  p = abs(p) - b;
  vec3 q = abs(p + e) - e;
  return min(min(
    length(max(vec3(p.x, q.y, q.z), 0.0)) + min(max(p.x, max(q.y, q.z)), 0.0),
    length(max(vec3(q.x, p.y, q.z), 0.0)) + min(max(q.x, max(p.y, q.z)), 0.0)),
    length(max(vec3(q.x, q.y, p.z), 0.0)) + min(max(q.x, max(q.y, p.z)), 0.0));
}
float sdTorus(vec3 p, vec2 t) { return length(vec2(length(p.xz) - t.x, p.y)) - t.y; }
float sdCylinder(vec3 p, float r, float h) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}
float sdCapsule(vec3 p, float h, float r) { p.y -= clamp(p.y, -h, h); return length(p) - r; }
float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}
float sdCone(vec3 p, float r, float h) {
  // cone standing on y = -h, tip at y = +h
  vec2 q = vec2(length(p.xz), p.y + h);
  vec2 k1 = vec2(0.0, 2.0 * h);
  vec2 k2 = vec2(-r, 2.0 * h);
  vec2 ca = vec2(q.x - min(q.x, q.y < h ? r : 0.0), abs(q.y - h) - h);
  vec2 cb = q - k1 + k2 * clamp(dot(k1 - q, k2) / dot2(k2), 0.0, 1.0);
  float s = (cb.x < 0.0 && ca.y < 0.0) ? -1.0 : 1.0;
  return s * sqrt(min(dot2(ca), dot2(cb)));
}
float sdPyramid(vec3 p, float h) {
  float m2 = h * h + 0.25;
  p.xz = abs(p.xz);
  p.xz = (p.z > p.x) ? p.zx : p.xz;
  p.xz -= 0.5;
  vec3 q = vec3(p.z, h * p.y - 0.5 * p.x, h * p.x + 0.5 * p.y);
  float s = max(-q.x, 0.0);
  float t = clamp((q.y - 0.5 * p.z) / (m2 + 0.25), 0.0, 1.0);
  float a = m2 * (q.x + s) * (q.x + s) + q.y * q.y;
  float b = m2 * (q.x + 0.5 * t) * (q.x + 0.5 * t) + (q.y - m2 * t) * (q.y - m2 * t);
  float d2 = min(q.y, -q.x * m2 - q.y * 0.5) > 0.0 ? 0.0 : min(a, b);
  return sqrt((d2 + q.z * q.z) / m2) * sign(max(q.z, -p.y));
}
float extrude(float d2, float z, float h) {
  vec2 w = vec2(d2, abs(z) - h);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0));
}
float sdHeart2(vec2 p) {
  p.x = abs(p.x);
  if (p.y + p.x > 1.0) return sqrt(dot2(p - vec2(0.25, 0.75))) - sqrt(2.0) / 4.0;
  return sqrt(min(dot2(p - vec2(0.0, 1.0)), dot2(p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y);
}
float sdStar2(vec2 p, float r, float rf) {
  const vec2 k1 = vec2(0.809016994375, -0.587785252292);
  const vec2 k2 = vec2(-k1.x, k1.y);
  p.x = abs(p.x);
  p -= 2.0 * max(dot(k1, p), 0.0) * k1;
  p -= 2.0 * max(dot(k2, p), 0.0) * k2;
  p.x = abs(p.x);
  p.y -= r;
  vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
  float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise3(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x),
                 mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
                 mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float landAt(vec3 p) {
  vec3 n = normalize(p);
  vec2 uv = vec2(atan(n.z, n.x) / 6.2831853 + 0.5, acos(clamp(n.y, -1.0, 1.0)) / 3.14159265);
  return texture(uLand, uv).r;
}
`;

export const SHAPES = {
  // Two poses per figure. The landing page samples the first frame and the
  // next frame once, then animates the individual grains between them.
  question: {
    words: [],
    sd: `if (uTime == 0.0) {
  vec2 q = p.xy - vec2(0.0, 0.59);
  float hook = abs(length(q) - 0.58) - 0.19;
  hook = max(hook, min(q.x, -q.y - 0.04));
  float stem = length(vec2(p.x, p.y - clamp(p.y, -0.38, 0.02))) - 0.19;
  return min(extrude(min(hook, stem), p.z, 0.18) - 0.045, sdSphere(p + vec3(0.0, 0.98, 0.0), 0.25));
}
float paper = sdRoundBox(p, vec3(1.0, 1.32, 0.14), 0.13);
vec3 q = p;
q.y -= clamp(round(q.y / 0.49), -1.0, 1.0) * 0.49;
return max(paper, -sdRoundBox(q, vec3(0.63, 0.10, 0.3), 0.08));`,
    bound: 1.8, view: [-12, 6], tilt: -0.1, motion: 'still',
  },
  explain: {
    words: [],
    sd: `if (uTime == 0.0) {
  float edge = max(max(-p.x - 1.27, -p.y - 1.12), (p.x + p.y - 0.26) * 0.707);
  return extrude(abs(edge + 0.09) - 0.095, p.z, 0.12) - 0.04;
}
float top = sdCapsule(p.yxz - vec3(0.84, 0.0, 0.0), 1.19, 0.18);
vec3 q = vec3(abs(p.x) - 0.67, p.y + 0.09, p.z);
return min(top, sdCapsule(q, 0.94, 0.2));`,
    bound: 2.0, extent: [1.85, 1.85], view: [14, 7], motion: 'still',
  },
  interrupt: {
    words: [],
    sd: `if (uTime == 0.0) {
  p.x = abs(p.x) - 0.53;
  return sdRoundBox(p, vec3(0.29, 1.12, 0.23), 0.1);
}
float play = max(-p.x - 0.83, 0.5 * p.x + 0.866 * abs(p.y) - 0.54);
return extrude(play, p.z, 0.15) - 0.11;`,
    bound: 1.58, view: [-18, 9], motion: 'still',
  },
  feedback: {
    words: [],
    sd: `if (uTime == 0.0) {
  float rim = length(vec2(length(p.xy + vec2(0.33, -0.33)) - 0.81, p.z)) - 0.16;
  p.xy = rot2(0.7854) * p.xy;
  return min(rim, sdCapsule(p + vec3(0.0, 1.09, 0.0), 0.46, 0.19));
}
p.xy = rot2(0.7854) * (p.xy + vec2(0.37, 0.78));
float longArm = sdCapsule(p.yxz - vec3(0.0, 1.05, 0.0), 1.05, 0.23);
return min(longArm, sdCapsule(p - vec3(0.0, 0.52, 0.0), 0.52, 0.23));`,
    bound: 1.76, view: [10, 6], motion: 'still',
  },
  models: {
    words: [],
    sd: `p.xy = rot2(-0.7854) * p.xy;
float ring = length(vec2(length(p.xy - vec2(0.0, 0.83)) - 0.55, p.z)) - 0.18;
float shaft = sdCapsule(p + vec3(0.0, 0.62, 0.0), 0.8, 0.16);
p.y = abs(p.y + 1.14) - 0.28;
float teeth = sdRoundBox(p - vec3(0.29, 0.0, 0.0), vec3(0.31, 0.14, 0.15), 0.07);
return min(ring, min(shaft, teeth));`,
    bound: 1.93, view: [-16, 10], motion: 'still',
  },
  simulate: {
    words: [],
    sd: `if (uTime == 0.0) {
  float support = sdCapsule(p.yxz - vec3(1.15, 0.0, 0.0), 1.0, 0.11);
  p.y -= 1.15;
  float arc = abs(length(p.xy) - 2.1);
  float trace = max(length(vec2(arc, p.z)) - 0.05, max(abs(p.x) - 1.21, p.y));
  p.xy = rot2(0.52) * p.xy;
  float cord = sdCapsule(p + vec3(0.0, 1.05, 0.0), 1.05, 0.08);
  float bob = sdSphere(p + vec3(0.0, 2.1, 0.0), 0.43);
  return min(min(support, trace), min(cord, bob));
}
float row = clamp(round(p.y / 0.94), -1.0, 1.0);
p.y -= row * 0.94;
float rail = sdCapsule(p.yxz, 1.26, 0.09);
float knob = sdSphere(p - vec3(row == 0.0 ? 0.59 : -0.52, 0.0, 0.0), 0.31);
return min(rail, knob);`,
    bound: 1.9, view: [10, 6], motion: 'still',
  },
  socratica: {
    words: [],
    sd: 'return textSdf(p) + 0.031;',
    bound: 1.8, view: [1, 6], motion: 'still', text: true,
  },
  graph: {
    words: [],
    sd: `float x = p.x;
float y = uTime == 0.0 ? 0.81 * x * x - 0.76 : 0.85 * sin(2.65 * x);
float slope = uTime == 0.0 ? 1.62 * x : 2.25 * cos(2.65 * x);
float curve = length(vec2((p.y - y) / sqrt(1.0 + slope * slope), p.z)) - 0.11;
float axis = min(sdCapsule(p, 1.36, 0.055), sdCapsule(p.yxz, 1.64, 0.055));
return min(axis, max(curve, abs(x) - 1.56)) * 0.48;`,
    bound: 2.2, extent: [1.9, 1.75], view: [-8, 5], motion: 'still',
  },
  geometry: {
    words: [],
    sd: `if (uTime == 0.0) return sdSphere(p, 1.29);
return sdBoxFrame(p, vec3(0.86), 0.085);`,
    bound: 1.63, view: [29, 21], tilt: 0.13, motion: 'still',
  },
  ask: {
    words: [],
    sd: `bool chat = uTime == 0.0;
vec3 q = p - (chat ? vec3(1.10, -0.83, 0.28) : vec3(-0.04, -0.04, 0.0));
q.xy = rot2(0.58) * q.xy;
float size = chat ? 0.64 : 1.0;
q /= size;
float tip = max(abs(q.x) + 0.44 * q.y - 0.48, -q.y - 0.32);
float stem = max(abs(q.x) - 0.21, abs(q.y + 0.55) - 0.46);
float cursor = (extrude(min(tip * 0.91, stem), q.z, 0.16) - 0.055) * size;
if (!chat) {
  vec2 ray = rot2(0.58) * (p.xy - vec2(-0.70, 0.96));
  float mark = sdCapsule(vec3(ray.x, ray.y - 0.34, p.z), 0.11, 0.06);
  ray.x = abs(ray.x);
  ray = rot2(-1.22) * ray;
  mark = min(mark, sdCapsule(vec3(ray.x, ray.y - 0.34, p.z), 0.11, 0.06));
  return min(cursor, mark);
}
q = p - vec3(-0.31, 0.49, -0.09);
float bubble = sdRoundBox(q, vec3(1.16, 0.74, 0.24), 0.23);
float tail = max(abs(q.x + 0.55) - 0.5 * q.y - 0.59, q.y + 0.56);
bubble = min(bubble, extrude(tail, q.z, 0.15) - 0.04);
float dotX = q.x - clamp(round(q.x / 0.59), -1.0, 1.0) * 0.59;
float dots = length(vec2(dotX, q.y)) - 0.18;
return min(cursor, max(bubble, -dots));`,
    albedo: 'return p.z > 0.25 ? 0.42 : 0.88 + 0.25 * p.y;',
    bound: 2.1, extent: [1.8, 1.75], view: [-9, 4], motion: 'still',
  },
  voice: {
    words: [],
    sd: `if (uTime == 0.0) {
  float k = clamp(round(abs(p.x) / 0.38), 0.0, 4.0);
  float height = (1.0 - k * 0.19) * (0.92 + 0.22 * cos(k * 3.14));
  return sdCapsule(vec3(abs(p.x) - k * 0.38, p.y, p.z), height, 0.13);
}
vec3 q = p - vec3(0.0, 0.38, 0.0);
float mic = sdCapsule(q, 0.48, 0.51);
q.y -= clamp(round(q.y / 0.28), -1.0, 1.0) * 0.28;
mic = max(mic, -sdRoundBox(q, vec3(0.31, 0.089, 0.6), 0.04));
q = vec3(p.x, min(0.0, p.y), p.z);
float cradle = max(length(vec2(length(q.xy) - 0.82, q.z)) - 0.13, p.y - 0.18);
float stem = sdCapsule(p + vec3(0.0, 1.08, 0.0), 0.23, 0.11);
float foot = sdCapsule(p.yxz + vec3(1.35, 0.0, 0.0), 0.5, 0.11);
return min(min(mic, cradle), min(stem, foot));`,
    albedo: 'return 0.9 + 0.32 * p.y;',
    bound: 1.8, extent: [1.8, 1.75], view: [-6, 4], motion: 'still',
  },
  resume: {
    words: [],
    sd: `if (uTime == 0.0) {
  float page = sdRoundBox(p, vec3(0.94, 1.27, 0.23), 0.17);
  float notch = (abs(p.x) * 0.72 + p.y + 0.57) * 0.8;
  float star = sdStar2(p.xy - vec2(0.0, 0.27), 0.49, 0.51);
  return max(page, -min(notch, star));
}
float rim = sdTorus(p.xzy, vec2(1.13, 0.17));
vec3 q = p;
q.xy = rot2(-0.98) * p.xy;
float minute = sdCapsule(q - vec3(0.0, 0.37, 0.0), 0.37, 0.11);
q.xy = rot2(0.97) * p.xy;
float hour = sdCapsule(q - vec3(0.0, 0.26, 0.0), 0.26, 0.125);
return min(rim, min(minute, hour));`,
    albedo: 'return 0.9 + 0.32 * p.y;',
    bound: 2.0, extent: [1.8, 1.75], view: [12, 4], motion: 'still',
  },
  earth: {
    words: ['earth', 'globe', 'world', 'planet earth', 'map'],
    sd: 'return sdSphere(p, 1.3);',
    albedo: 'return mix(0.1, 1.0, smoothstep(0.35, 0.65, landAt(p)));',
    bound: 1.32, view: [0, 12], tilt: 0.41, motion: 'spin',
  },
  saturn: {
    words: ['saturn', 'planet', 'ringed planet', 'jupiter'],
    sd: `float ball = sdSphere(p, 0.82);
float ring = max(abs(length(p.xz) - 1.32) - 0.34, abs(p.y) - 0.025);
return min(ball, ring);`,
    albedo: 'return length(p) < 0.9 ? 0.85 + 0.15 * sin(p.y * 22.0) : 0.6;',
    bound: 1.7, view: [0, 18], tilt: 0.42, motion: 'spin',
  },
  moon: {
    words: ['moon', 'asteroid', 'rock', 'luna'],
    sd: 'return sdSphere(p, 1.2) + 0.05 * noise3(p * 4.0);',
    albedo: 'return 0.45 + 0.55 * smoothstep(0.3, 0.7, noise3(p * 2.2));',
    bound: 1.3, view: [0, 8], tilt: 0.1, motion: 'spin',
  },
  sun: {
    words: ['sun', 'star ball', 'fire', 'blob'],
    sd: 'return sdSphere(p, 1.12) - 0.08 * sin(p.x * 6.0 + uTime) * sin(p.y * 6.0 + uTime * 0.7) * sin(p.z * 6.0);',
    albedo: 'return 1.0;',
    bound: 1.3, view: [0, 10], tilt: 0.0, motion: 'spin',
  },
  sphere: {
    words: ['sphere', 'ball', 'orb', 'circle', 'dot'],
    sd: 'return sdSphere(p, 1.2);',
    bound: 1.22, view: [30, 25], tilt: 0.0, motion: 'spin',
  },
  cube: {
    words: ['cube', 'box', 'block', 'dice', 'square'],
    sd: 'return sdRoundBox(p, vec3(0.9), 0.08);',
    bound: 1.6, view: [45, 35.26], tilt: 0.0, motion: 'spin',
  },
  frame: {
    words: ['frame', 'wireframe', 'cage', 'outline'],
    sd: 'return sdBoxFrame(p, vec3(0.92), 0.12) - 0.04;',
    bound: 1.65, view: [45, 35.26], tilt: 0.0, motion: 'spin',
  },
  slabs: {
    words: ['slabs', 'stack', 'layers', 'layer', 'pancakes', 'books'],
    sd: `vec3 q = p; q.y = q.y - 0.7 * clamp(floor(q.y / 0.7 + 0.5), -1.0, 1.0);
return sdRoundBox(q, vec3(1.0, 0.13, 1.0), 0.05);`,
    bound: 1.75, view: [45, 35.26], tilt: 0.0, motion: 'spin',
  },
  corners: {
    words: ['corners', 'cubes', 'eight cubes', 'grid'],
    sd: 'return sdRoundBox(abs(p) - vec3(0.72), vec3(0.26), 0.05);',
    bound: 1.75, view: [45, 35.26], tilt: 0.0, motion: 'spin',
  },
  stairs: {
    words: ['stairs', 'staircase', 'steps', 'step', 'growth'],
    sd: `p.z = -p.z; // steps climb away from the camera
float d = 1e9;
for (int i = 0; i < 4; i++) {
  float k = float(i);
  float h = 0.25 * (k + 1.0);
  d = min(d, sdRoundBox(p - vec3(0.0, -1.0 + h, -0.75 + 0.5 * k), vec3(1.0, h, 0.25), 0.04));
}
return d;`,
    bound: 1.75, view: [45, 35.26], tilt: 0.0, motion: 'spin',
  },
  torus: {
    words: ['torus', 'donut', 'doughnut', 'ring', 'bagel', 'tire'],
    sd: 'return sdTorus(p, vec2(1.0, 0.42));',
    bound: 1.45, view: [0, 38], tilt: 0.35, motion: 'spin',
  },
  heart: {
    words: ['heart', 'love', 'like'],
    sd: `vec2 q = p.xy / 1.9 + vec2(0.0, 0.55);
float d = sdHeart2(q) * 1.9;
return extrude(d + 0.12, p.z, 0.22) - 0.14;`,
    bound: 1.5, view: [0, 8], tilt: 0.0, motion: 'sway',
  },
  star: {
    words: ['star', 'favorite', 'favourite', 'sparkle'],
    sd: 'return extrude(sdStar2(p.xy, 1.35, 0.45) + 0.08, p.z, 0.16) - 0.1;',
    bound: 1.5, view: [0, 8], tilt: 0.0, motion: 'sway',
  },
  pyramid: {
    words: ['pyramid', 'triangle', 'egypt'],
    sd: 'return sdPyramid(p / 2.2 + vec3(0.0, 0.32, 0.0), 1.0) * 2.2;',
    bound: 1.7, view: [30, 22], tilt: 0.0, motion: 'spin',
  },
  diamond: {
    words: ['diamond', 'gem', 'crystal', 'octahedron', 'jewel'],
    sd: 'return sdOctahedron(p * vec3(1.0, 0.8, 1.0), 1.35) - 0.02;',
    bound: 1.75, view: [20, 15], tilt: 0.0, motion: 'spin',
  },
  capsule: {
    words: ['capsule', 'pill', 'medicine', 'tablet'],
    sd: 'p.xy = rot2(0.7) * p.xy; return sdCapsule(p, 0.75, 0.5);',
    bound: 1.3, view: [20, 20], tilt: 0.0, motion: 'spin',
  },
  cylinder: {
    words: ['cylinder', 'can', 'coin', 'tube', 'pillar', 'database', 'db'],
    sd: 'return sdCylinder(p, 0.9, 0.9) - 0.05;',
    bound: 1.35, view: [20, 30], tilt: 0.0, motion: 'spin',
  },
  cone: {
    words: ['cone', 'tree', 'spike', 'traffic cone'],
    sd: 'return sdCone(p, 1.0, 1.1);',
    bound: 1.5, view: [20, 20], tilt: 0.0, motion: 'spin',
  },
  atom: {
    words: ['atom', 'science', 'physics', 'orbit', 'react'],
    sd: `float d = sdSphere(p, 0.3);
vec3 q = p;
q.xy = rot2(0.0) * q.xy;  d = min(d, sdTorus(q.xzy * vec3(1.0, 1.0, 1.0), vec2(1.25, 0.06)));
q = p; q.xz = rot2(1.047) * q.xz; q.yz = rot2(1.2) * q.yz; d = min(d, sdTorus(q, vec2(1.25, 0.06)));
q = p; q.xz = rot2(-1.047) * q.xz; q.yz = rot2(1.2) * q.yz; d = min(d, sdTorus(q, vec2(1.25, 0.06)));
return d;`,
    bound: 1.35, view: [10, 15], tilt: 0.0, motion: 'spin',
  },
  goldenGate: {
    words: ['golden gate', 'golden gate bridge', 'goldengate', 'bridge', 'san francisco', 'sf', 'suspension bridge'],
    // Two towers with three portal beams, a deck, the two main cables
    // (parabolic sag across the main span, a hanging curve down to each
    // anchor) and vertical suspenders every 0.14.
    sd: `float gx = abs(p.x);
float d = sdBox(p - vec3(0.0, -0.3, 0.0), vec3(1.75, 0.045, 0.14));
vec3 leg = vec3(gx - 0.85, p.y + 0.08, abs(p.z) - 0.11);
d = min(d, sdBox(leg, vec3(0.05, 0.84, 0.045)));
for (int i = 0; i < 3; i++) {
  float y = 0.68 - float(i) * 0.34;
  d = min(d, sdBox(vec3(gx - 0.85, p.y - y, p.z), vec3(0.04, 0.035, 0.13)));
}
float top = 0.74, low = -0.2, anchor = -0.27, span = 0.85, end = 1.75;
float yc, slope;
if (gx < span) {
  float u = gx / span;
  yc = low + (top - low) * u * u; slope = 2.0 * (top - low) * u / span;
} else {
  float u = clamp((gx - span) / (end - span), 0.0, 1.0);
  yc = anchor + (top - anchor) * (1.0 - u) * (1.0 - u); slope = 2.0 * (top - anchor) * (1.0 - u) / (end - span);
}
float cz = abs(p.z) - 0.12;
float cable = length(vec3(max(gx - end, 0.0), (p.y - yc) / sqrt(1.0 + slope * slope), cz)) - 0.035;
d = min(d, cable);
float qx = gx - 0.14 * floor(gx / 0.14 + 0.5);
float hanger = max(length(vec2(qx, cz)) - 0.014, max(p.y - yc, -0.26 - p.y));
if (gx < end) d = min(d, hanger);
return d;`,
    // long shapes sway less: turning them shortens them on screen
    bound: 1.95, extent: [1.8, 1.0], view: [20, 8], tilt: 0.0, motion: 'sway', swing: 0.22,
  },
  fuji: {
    words: ['mount fuji', 'mt fuji', 'fuji', 'mountain', 'volcano', 'japan'],
    // A revolved profile with concave slopes and a flat crater, plus gullies
    // that run from base to summit and snow that reaches down into them. A
    // perfectly round mountain looks frozen while it spins, so the gullies
    // are what make the whole thing turn as one body.
    sd: `float r = length(p.xz);
float R = 1.9;
float u = clamp(1.0 - r / R, 0.0, 1.0);
float a = atan(p.z, p.x);
float gully = 0.5 + 0.5 * sin(a * 16.0 + 2.0 * sin(a * 5.0));
float ys = min(-0.55 + 1.3 * pow(u, 2.1), 0.66) - 0.035 * gully * u * (1.0 - u) * 4.0;
float slope = r < R ? 1.3 * 2.1 * pow(max(u, 0.001), 1.1) / R : 0.0;
float d = (p.y - ys) / sqrt(1.0 + slope * slope);
d = max(d, -0.62 - p.y);
return max(d, r - R - 0.02) * 0.85;`,
    albedo: `float a = atan(p.z, p.x);
float gully = 0.5 + 0.5 * sin(a * 16.0 + 2.0 * sin(a * 5.0));
float line = 0.32 + 0.06 * sin(a * 9.0) - 0.16 * gully;
float snow = smoothstep(line - 0.03, line + 0.03, p.y);
return mix(mix(0.3, 0.55, gully), 1.0, snow);`,
    bound: 2.0, extent: [2.0, 0.85], view: [10, 3], tilt: 0.0, motion: 'spin',
  },
  plus: {
    words: ['plus', 'cross', 'add', 'health', 'medical'],
    sd: 'return min(sdRoundBox(p, vec3(1.2, 0.38, 0.38), 0.06), sdRoundBox(p, vec3(0.38, 1.2, 0.38), 0.06));',
    bound: 1.75, view: [30, 20], tilt: 0.0, motion: 'spin',
  },
};

// The fallback: any word without a shape becomes that word in 3D.
export const TEXT_SHAPE = {
  sd: 'return textSdf(p);',
  bound: 1.75, view: [22, 14], tilt: 0.0, motion: 'sway', text: true,
};

const PLURAL = /(ies|es|s)$/;

// Turn what someone typed into a shape. Returns { key, def, word }.
export function resolveShape(input) {
  const raw = String(input ?? '').trim();
  const q = raw.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return { key: 'earth', def: SHAPES.earth, word: 'Earth' };
  if (SHAPES[q]) return { key: q, def: SHAPES[q], word: raw };
  // whole phrase first, then each word, then singular forms
  for (const [key, def] of Object.entries(SHAPES)) if (def.words.includes(q)) return { key, def, word: raw };
  const tokens = q.split(' ');
  for (const t of tokens) {
    const forms = [t, t.replace(PLURAL, ''), t.replace(/s$/, '')];
    for (const [key, def] of Object.entries(SHAPES)) {
      if (forms.some((f) => f === key || def.words.includes(f))) return { key, def, word: raw };
    }
  }
  return { key: 'text', def: TEXT_SHAPE, word: raw.slice(0, 14) };
}
