// One thread runs through every scene. renderAt(seconds) draws any moment from scratch.
import * as THREE from 'three';

const get = async (url) => (await fetch(url)).json();
const [timing, shots] = await Promise.all([get('/docs/viddeos/build-plan/timing.json'), get('/.cache/launch/shots/shots.json')]);
const T = Object.fromEntries(timing.cues.map((c) => [c.id, c.start]));
const beat = timing.beat;

// ---------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = (t) => t * t * t * (t * (6 * t - 15) + 10);
const quint = (t) => (t < .5 ? 16 * t ** 5 : 1 - (2 - 2 * t) ** 5 / 2);
const out = (t) => 1 - (1 - t) ** 4;
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const seg = (t, a, d, ease = inOut) => ease(clamp((t - a) / d));
// Keyframes are [arrival time, value, travel seconds, easing]. The first is the starting value.
const kf = (t, keys) => {
  let v = keys[0][1];
  for (const [at, to, d = .8, ease = inOut] of keys.slice(1)) {
    const k = seg(t, at - d, d, ease);
    v = Array.isArray(v) ? v.map((x, i) => lerp(x, to[i], k)) : lerp(v, to, k);
  }
  return v;
};
const seeded = (n) => () => { n = (n + 0x6d2b79f5) | 0; let r = Math.imul(n ^ (n >>> 15), 1 | n); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
const linear = (hex) => new THREE.Color(hex);

// ---------- stage
const W = 1920, H = 1080, S = 2;
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas'), preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, W / H, .1, 200);
const gap = 34;
const sets = [
  { bg: '#0f2a20', edge: '#081a13', ink: '#fffdf2', thread: '#ffd869' },
  { bg: '#cfe5d8', edge: '#a9ccb9', ink: '#142f24', thread: '#205e49' },
  { bg: '#ffd869', edge: '#f0b93a', ink: '#142f24', thread: '#174936' },
  { bg: '#1f5c46', edge: '#113b2c', ink: '#fffdf2', thread: '#ffd869' },
  { bg: '#efe5c8', edge: '#dccb9b', ink: '#142f24', thread: '#205e49' },
  { bg: '#0f2a20', edge: '#081a13', ink: '#fffdf2', thread: '#ffd869' },
  { bg: '#faf6e6', edge: '#ecdfb6', ink: '#142f24', thread: '#205e49' }
];
scene.add(new THREE.HemisphereLight('#ffffff', '#cfd8c8', 2.1));
const sun = new THREE.DirectionalLight('#fff4dc', 2.3);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.radius = 9;
sun.shadow.bias = -.0006;
sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 11, bottom: -11, near: 1, far: 60 });
scene.add(sun, sun.target);

// ---------- brand petals: the eight-part mark, reused as relief, confetti and logo
const petal = new THREE.Shape();
petal.moveTo(-3, 0); petal.bezierCurveTo(-3, 9, -4.5, 12, -4.5, 17.5);
petal.absarc(0, 17.5, 4.5, Math.PI, 0, true);
petal.bezierCurveTo(4.5, 12, 3, 9, 3, 0);
const petalGeometry = new THREE.ExtrudeGeometry(petal, { depth: 2.2, bevelEnabled: true, bevelSize: .5, bevelThickness: .6, bevelSegments: 3, curveSegments: 14 });

sets.forEach((set, i) => {
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(gap, 40), new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, { a: { value: linear(set.bg) }, b: { value: linear(set.edge) } }]),
    lights: true,
    vertexShader: `#include <common>\n#include <shadowmap_pars_vertex>\nvarying vec2 q;void main(){q=position.xy;vec3 objectNormal=normal;vec3 transformedNormal=normalMatrix*normal;vec4 worldPosition=modelMatrix*vec4(position,1.);\n#include <shadowmap_vertex>\ngl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
    fragmentShader: `#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nuniform vec3 a,b;varying vec2 q;void main(){float r=length(q*vec2(.055,.085)-vec2(.05,.18));vec3 c=mix(a,b,smoothstep(.15,1.35,r));c*=mix(.72,1.,getShadowMask());gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`
  }));
  wall.position.set(i * gap, 0, -6);
  wall.receiveShadow = true;
  scene.add(wall);
  const flower = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: ['#0f2a20'].includes(set.bg) ? linear('#1a4a37') : linear(set.bg).lerp(linear(set.edge), i === 6 ? .35 : .6), roughness: .9 });
  for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(petalGeometry, paint); m.rotation.z = k * Math.PI / 4; m.receiveShadow = true; flower.add(m); }
  flower.scale.set(.42, .42, .12);
  flower.position.set(i * gap + (i % 2 ? -8.5 : 8.5), i % 2 ? 4.6 : -4.4, -5.95);
  scene.add(flower);
  set.flower = flower;
});

// ---------- threads
class Tube {
  constructor(n, m, radius) {
    Object.assign(this, { n, m, radius });
    this.position = new Float32Array(n * m * 3); this.normal = new Float32Array(n * m * 3); this.color = new Float32Array(n * m * 3);
    const index = [];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) {
      const a = i * m + j, b = i * m + (j + 1) % m; index.push(a, b, a + m, b, b + m, a + m);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.position, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.normal, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.color, 3));
    g.setIndex(index);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: THREE.DoubleSide }));
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.cap = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ roughness: .55 }));
    this.cap.castShadow = true;
    scene.add(this.mesh, this.cap);
  }
  update(points, paint, until = 1) {
    const { n, m, position: P, normal: N, color: C } = this;
    let radius = this.radius;
    const u = new THREE.Vector3(0, 0, 1), d = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
    const last = Math.max(1, Math.floor(until * (n - 1)));
    for (let i = 0; i <= last; i++) {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], p = points[i];
      d.subVectors(b, a).normalize(); u.addScaledVector(d, -u.dot(d)).normalize(); v.crossVectors(d, u);
      paint(p, i / (n - 1), c);
      if (this.taper) radius = lerp(this.radius, this.taper, inOut(clamp((i / (n - 1) - .94) / .06)));
      for (let j = 0; j < m; j++) {
        const h = j / m * Math.PI * 2, x = Math.cos(h), y = Math.sin(h), k = (i * m + j) * 3;
        const nx = u.x * x + v.x * y, ny = u.y * x + v.y * y, nz = u.z * x + v.z * y;
        N[k] = nx; N[k + 1] = ny; N[k + 2] = nz;
        P[k] = p.x + nx * radius; P[k + 1] = p.y + ny * radius; P[k + 2] = p.z + nz * radius;
        C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b;
      }
    }
    const g = this.mesh.geometry;
    for (const key of ['position', 'normal', 'color']) g.attributes[key].needsUpdate = true;
    g.setDrawRange(0, last * m * 6);
    this.cap.position.copy(points[last]); this.cap.scale.setScalar(radius); this.cap.material.color.copy(c);
    this.mesh.visible = this.cap.visible = until > .001;
  }
}
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const curve = (list, n) => { const c = new THREE.CatmullRomCurve3(list, false, 'centripetal'); c.arcLengthDivisions = 12000; return c.getSpacedPoints(n - 1); };

// The tangle, and the same thread pulled straight.
const tangleCount = 1500;
const rand = seeded(7);
const knot = [V(-16, -3, 1), V(-9, -1.5, 0), V(-5, -1, 0)];
for (let i = 0; i < 46; i++) {
  const a = i * 2.05 + rand() * .7, r = 2.6 + rand() * 1.9, tilt = rand() * 2 - 1;
  knot.push(V(Math.cos(a) * r * 1.25, Math.sin(a) * r, Math.sin(a * .61 + tilt) * 2.4));
}
knot.push(V(5, 1, 0), V(9, 1.2, 0), V(18, -2.6, 0));
const tangled = curve(knot, tangleCount);
const pulled = curve([V(-16, -3, 1), V(-10, -4.1), V(-4, -3.1), V(2, -3.9), V(8, -3.1), V(18, -2.6)], tangleCount);
const tangleTube = new Tube(tangleCount, 10, .1);

// The thread that crosses every set and leads each swipe.
const g = (i, x, y, z = 0) => V(i * gap + x, y, z);
const path = [
  g(0, 18, -2.6), g(1, -13, -3.6, -1), g(1, -8, -3.4, .6), g(1, -5.6, -2.3, 1.2), g(1, -6.4, -1.4, .8), g(1, -7.2, -2.3, .2), g(1, -5, -4.2, -.6), g(1, 2, -4.6, -1.5), g(1, 9, -4.3, -1), g(1, 14, -2, -1),
  g(2, -13, 3.5, -1), g(2, -8, 4.7, -1.2), g(2, 0, 4.4, -1.8), g(2, 6, 4.7, -1.5), g(2, 11, 3.6, -1), g(2, 15, 3, 0),
  g(3, -13, 2.6), g(3, -8.6, 2.5), g(3, -4, 1.85), g(3, 0, 1.6), g(3, 4, 1.85), g(3, 8.6, 2.5), g(3, 13, 2.7),
  g(4, -13, -3.4, -1), g(4, -7, -3.7, .2), g(4, -1, -4.1, -1.5), g(4, 7, -4.4, -1.5), g(4, 12, -3.4, -1),
  g(5, -13, -3.2, -1), g(5, -8, -3.6, .2), g(5, -4, -3.75, -1), g(5, 3, -4.6, -1.8), g(5, 10, -4.2, -1), g(5, 15, -2, 0),
  g(6, -14, -1.5, -.4), g(6, -10.5, -1, 0), g(6, -8.12, -.086, 0)
];
const longCount = 2600;
const long = curve(path, longCount);
const longTube = new Tube(longCount, 10, .1);
longTube.taper = .07; // Match the sketch it becomes.
const untilX = (x) => { let a = 0, b = longCount - 1; while (b - a > 1) { const m = (a + b) >> 1; if (long[m].x < x) a = m; else b = m; } return a / (longCount - 1); };
const dyed = (p, s, c) => {
  const at = p.x / gap + .5, i = clamp(Math.floor(at), 0, 6);
  c.copy(sets[i].tint ??= linear(sets[i].thread));
};

// The finale redraws perche's own sketch from its SVG.
const ui = await (await fetch('/web/ui.js')).text();
const holder = document.createElement('div');
holder.style.cssText = 'position:absolute;left:0;top:0;width:290px;height:102px;visibility:hidden';
holder.innerHTML = /const sketch = `(<svg[\s\S]*?<\/svg>)`/.exec(ui)[1];
document.body.append(holder);
const svg = holder.querySelector('svg');
svg.style.cssText = 'width:290px;height:102px;display:block';
const origin = [g(6, 0, .9, 0), .058];
const plot = (path, transform) => {
  // Break "M" jumps into separate strokes.
  const strokes = path.getAttribute('d').split(/(?=[Mm])/).filter(Boolean), list = [];
  let pen = null;
  for (const d of strokes) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d[0] === 'm' && pen ? `M${pen.x} ${pen.y}${d}` : d);
    svg.append(el);
    const length = el.getTotalLength(), count = Math.max(12, Math.round(length * 1.6)), pts = [];
    // Length zero is still the previous pen position, so start just after the move.
    for (let i = 0; i < count; i++) {
      let p = el.getPointAtLength(Math.max(.02, length * i / (count - 1)));
      if (transform) p = p.matrixTransform(transform);
      pts.push(origin[0].clone().add(V((p.x - 145) * origin[1], (51 - p.y) * origin[1], (length > 60 ? .25 : 0) * Math.sin(i / count * 9))));
    }
    pen = el.getPointAtLength(length);
    el.remove();
    list.push(curve(pts, count * 2));
  }
  return list;
};
const svgPaths = [...svg.querySelectorAll('path')];
const spin = svg.createSVGMatrix().translate(239, 54).rotate(11).translate(-239, -54);
const strokes = svgPaths.flatMap((p, i) => (i === 3 ? [] : plot(p, i > 2 ? spin : null)).map((pts) => ({ pts, group: i, tube: new Tube(pts.length, 8, i === 6 ? .085 : i === 5 ? .055 : .07) })));
const glassPoints = plot(svgPaths[3], spin)[0];
const glass = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(glassPoints.map((p) => new THREE.Vector2(p.x - origin[0].x, p.y - origin[0].y))), { depth: .12, bevelEnabled: false }),
  new THREE.MeshBasicMaterial({ color: '#ffd869', transparent: true }));
glass.position.set(origin[0].x, origin[0].y, -.35);
scene.add(glass);
const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } },
  vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float k;varying vec2 q;void main(){float r=1.-min(1.,length(q));gl_FragColor=vec4(1.,.68,.14,r*r*.62*k);}' }));
glow.position.set(origin[0].x + 94 * origin[1], origin[0].y, -.6);
scene.add(glow);

// ---------- product windows
const loader = new THREE.TextureLoader();
const pages = {};
const load = async (url) => { const t = await loader.loadAsync(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
await Promise.all(Object.keys(shots).filter((k) => shots[k].height).map(async (k) => { pages[k] = await load(`/.cache/launch/shots/${k}.png`); }));
pages.nothing = new THREE.DataTexture(new Uint8Array([250, 249, 244, 255]), 1, 1); pages.nothing.colorSpace = THREE.SRGBColorSpace; pages.nothing.needsUpdate = true;
shots.nothing = { height: 700, boxes: {} };
const U = .01, PW = 1120, PH = 700;
const rounded = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2); s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5); return s; };
const arrow = await (async () => {
  const c = document.createElement('canvas'); c.width = 272; c.height = 312; const x = c.getContext('2d'); x.scale(8, 8);
  const p = new Path2D('M2 2L29 21L17 22L23 34L16 37L11 25L2 33Z'); x.lineJoin = 'round'; x.lineWidth = 3; x.strokeStyle = '#fff'; x.fillStyle = '#142f24'; x.stroke(p); x.fill(p);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
})();
class Window {
  constructor() {
    this.root = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(PW * U + .16, PH * U + .16, .3), { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 20 }),
      new THREE.MeshStandardMaterial({ color: '#fffdf6', roughness: .6 }));
    body.position.z = -.14; body.castShadow = true;
    this.uniforms = { a: { value: pages.nothing }, b: { value: pages.nothing }, info: { value: new THREE.Vector4(700, 0, 700, 0) }, k: { value: 0 }, slide: { value: 0 } };
    this.face = new THREE.Mesh(new THREE.ShapeGeometry(rounded(PW * U, PH * U, .24), 20), new THREE.ShaderMaterial({ uniforms: this.uniforms,
      vertexShader: 'varying vec2 q;void main(){q=vec2(position.x/.01+560.,350.-position.y/.01);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D a,b;uniform vec4 info;uniform float k,slide;varying vec2 q;
        vec3 page(sampler2D s,vec2 p,float h){vec3 c=texture2D(s,vec2(p.x/1120.,1.-p.y/h)).rgb;return p.y>h-1.?vec3(.955,.947,.905):c;}
        void main(){vec2 pa=q+vec2(0.,info.y),pb=q+vec2(0.,info.w);
        vec3 c;if(slide>.5){float edge=1120.*(1.-k);vec3 A=page(a,pa+vec2(1120.*k*.35,0.),info.x)*(1.-.12*k);vec3 B=page(b,pb-vec2(edge,0.),info.z);
        c=q.x<edge?A*(1.-.22*k*(1.-k)*4.*smoothstep(90.,0.,edge-q.x)):B;}else c=mix(page(a,pa,info.x),page(b,pb,info.z),k);
        gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` }));
    this.cursor = new THREE.Mesh(new THREE.PlaneGeometry(.34, .39).translate(.14, -.17, 0), new THREE.MeshBasicMaterial({ map: arrow, transparent: true, alphaTest: .02 }));
    this.cursor.renderOrder = 5;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 48), new THREE.MeshBasicMaterial({ color: '#ee9a12', transparent: true }));
    this.root.add(body, this.face, this.cursor, this.ring);
    scene.add(this.root);
  }
  // states: [time, page name, crossfade seconds, slide?]; scroll and pointer are keyframes in page pixels.
  update(t, { states, scroll = [[0, 0]], pointer, clicks = [], position, rotation, scale = 1 }) {
    let i = 0; while (i < states.length - 1 && t >= states[i + 1][0]) i++;
    const [at, name, d = .14, slide] = states[i], before = states[Math.max(0, i - 1)][1];
    const y = kf(t, scroll), max = (n) => Math.min(y, Math.max(0, shots[n].height - PH));
    this.uniforms.a.value = pages[before]; this.uniforms.b.value = pages[name];
    this.uniforms.info.value.set(shots[before].height, slide ? kf(at - .001, scroll) : max(before), shots[name].height, slide ? 0 : max(name));
    this.uniforms.k.value = i ? seg(t, at, d) : 1; this.uniforms.slide.value = slide && i ? 1 : 0;
    this.root.position.set(...position); this.root.rotation.set(...rotation); this.root.scale.setScalar(scale);
    this.cursor.visible = this.ring.visible = !!pointer;
    if (!pointer) return;
    const [px, py] = kf(t, pointer);
    const place = (m, z) => m.position.set((px - 560) * U, (350 - py) * U, z);
    place(this.cursor, .12); place(this.ring, .06);
    const hit = clicks.findLast((c) => t >= c - .1);
    const age = hit === undefined ? 9 : t - hit;
    this.cursor.scale.setScalar(1.5 * (1 - .2 * Math.exp(-(((age - .02) / .07) ** 2))));
    this.ring.material.opacity = age > 0 && age < .6 ? 1 - age / .6 : 0;
    this.ring.scale.setScalar(.1 + .45 * out(clamp(age / .6)));
  }
}
// A piece of the page that lifts off the window.
class Lift {
  constructor(name, box) {
    const [x, y, w, h] = box, height = shots[name].height, geometry = new THREE.ShapeGeometry(rounded(w * U, h * U, .15), 16), uv = geometry.attributes.uv, pos = geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + w / 2 + pos.getX(i) / U) / PW, 1 - (y + h / 2 - pos.getY(i) / U) / height);
    this.mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: pages[name], side: THREE.DoubleSide }));
    this.mesh.castShadow = true;
    this.base = [(x + w / 2 - 560) * U, y + h / 2];
  }
}
const [blank, first, risk, copier, offer, form] = Array.from({ length: 6 }, () => new Window());
const claim = new Lift('plan0', shots.plan0.boxes.before);
risk.root.add(claim.mesh);
const caret = new THREE.Mesh(new THREE.PlaneGeometry(.05, .62), new THREE.MeshBasicMaterial({ color: '#174936' }));
caret.position.set(-4.7, 2.3, .03); blank.root.add(caret);

// ---------- five prompts, strung up like bunting
await document.fonts.ready;
await Promise.all(['500 80px Newsreader', '400 20px "DM Sans"', '600 40px "DM Sans"', 'italic 400 118px Newsreader'].map((f) => document.fonts.load(f)));
const cards = Array.from({ length: 5 }, (_, i) => {
  const { title, text } = shots['prompt' + i], c = document.createElement('canvas'); c.width = 900; c.height = 1475;
  const x = c.getContext('2d');
  x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 900, 1475);
  x.fillStyle = '#ffd869'; x.beginPath(); x.arc(130, 210, 62, 0, 7); x.fill();
  x.fillStyle = '#142f24'; x.font = '600 66px "DM Sans"'; x.textAlign = 'center'; x.fillText(i + 1, 130, 233); x.textAlign = 'left';
  x.font = '500 104px Newsreader'; let y = 400;
  const wrap = (words, width, step) => { let line = ''; for (const w of words.split(' ')) { if (x.measureText(line + w).width > width && line) { x.fillText(line, 72, y); y += step; line = ''; } line += w + ' '; } x.fillText(line, 72, y); y += step; };
  wrap(title, 780, 104);
  x.fillStyle = '#4c6a5c'; x.font = '400 38px "DM Sans"'; y += 14;
  for (const line of text.split(/\n\n/)) { if (y > 1340) break; wrap(line.replace(/\n/g, ' '), 745, 53); y += 24; }
  const fade = x.createLinearGradient(0, 1255, 0, 1435); fade.addColorStop(0, '#fffdf600'); fade.addColorStop(1, '#fffdf6'); x.fillStyle = fade; x.fillRect(0, 1255, 900, 220);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16;
  const w = 3.1, h = 5.08, shape = new THREE.ShapeGeometry(rounded(w, h, .2), 16), uv = shape.attributes.uv, p = shape.attributes.position;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, p.getX(k) / w + .5, p.getY(k) / h + .5);
  const root = new THREE.Group(), front = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ map }));
  front.castShadow = true;
  const sheet = new THREE.Group(), rear = new THREE.Mesh(new THREE.ShapeGeometry(rounded(w, h, .2), 16), new THREE.MeshBasicMaterial({ color: '#ffd869' }));
  rear.rotation.y = Math.PI; rear.position.z = -.012; rear.castShadow = true;
  const seal = new THREE.Group(), green = new THREE.MeshBasicMaterial({ color: '#205e49' });
  for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.ShapeGeometry(petal, 14), green); m.rotation.z = k * Math.PI / 4 + .12; seal.add(m); }
  seal.scale.setScalar(.04); seal.rotation.y = Math.PI; seal.position.z = -.03;
  sheet.add(front, rear, seal); sheet.position.y = -h / 2 - .1;
  const clip = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .42, 6, 14), new THREE.MeshStandardMaterial({ color: '#ee9a12', roughness: .4 }));
  clip.position.set(0, 0, .12); clip.castShadow = true;
  root.add(sheet, clip); scene.add(root); root.sheet = sheet;
  return root;
});

// ---------- confetti
const clicks = {
  plan: T.plan + 1.25, copies: [T.copy + .55, T.copy + 2.05, T.once + .3, T.once + 1.75, T.once + 3.05],
  talk: T.talk + .55, remove: T.take + .3, back: T.back + .35, send: T.send + 1.85
};
const swipes = [T.settled - .95, T.check - .85, T.five - .75, T.copy - 1, T.alone - 1, T.tangle - .85];
const colors = ['#ffd869', '#ee9a12', '#a6debd', '#286749', '#fffdf2'].map(linear);
const bits = [];
const r2 = seeded(21);
for (let s = 0; s < 7; s++) for (let i = 0; i < 20; i++) bits.push({ home: g(s, (r2() - .5) * 28, (r2() - .5) * 14, -5 + r2() * 3), speed: .15 + r2() * .35, phase: r2() * 9, size: .008 + r2() * .012, color: colors[i % 5] });
const burst = (at, from, count, power, life = 2.4) => { for (let i = 0; i < count; i++) { const a = r2() * 6.283, e = .35 + r2() * .65; bits.push({ at, from, life, v: V(Math.cos(a) * e * power, Math.sin(a) * e * power * .8 + power * .35, (.1 + r2()) * power * .55), phase: r2() * 9, size: .009 + r2() * .012, color: colors[i % 5] }); } };
const at = (s, wx, wy, box, scroll, scale = 1) => g(s, wx + (box[0] + box[2] / 2 - 560) * U * scale, wy + (350 - (box[1] + box[3] / 2 - scroll)) * U * scale, .3);
const scrolls = [430, 470, 560, 670, 755];
clicks.copies.forEach((c, i) => burst(c, at(4, 2.7, 0, shots['plan' + i].boxes.copy, scrolls[i]), 16, 3));
burst(clicks.send, at(5, 2.75, 0, shots.form.boxes.send, 339), 90, 7, 3);
burst(T.hand + .15, glow.position.clone().setZ(.4), 130, 8.5, 5.5);
const confetti = new THREE.InstancedMesh(petalGeometry, new THREE.MeshStandardMaterial({ roughness: .6, side: THREE.DoubleSide }), bits.length);
confetti.castShadow = true; confetti.frustumCulled = false;
bits.forEach((b, i) => { if (b.home) { const s = Math.round(b.home.x / gap), x = b.home.x - s * gap; if (s < 6 && (x < -1.5 || !s || s === 3) && Math.abs(b.home.y) < 7) b.home.y = b.phase > 4.5 ? 7.2 + b.speed * 2 : -5.6 - b.speed * 3; } confetti.setColorAt(i, b.color); });
scene.add(confetti);

// ---------- type
const frame = document.querySelector('#frame');
const type = [];
// Words rise from a mask and leave upwards. The block belongs to its set, so it travels with the swipe.
function say(set, x, y, html, start, end, { size = 118, step = .07, color } = {}) {
  const el = document.createElement('p'); el.className = 'line';
  el.innerHTML = html.split('/').map((row) => row.trim().split(' ').map((w) => { const em = w.startsWith('*'); return `<span class="w"><i>${em ? '<em>' : ''}${w.replaceAll('*', '')}${em ? '</em>' : ''}</i></span>`; }).join(' ')).join('<br>');
  el.style.cssText = `left:${x}px;top:${y}px;font-size:${size}px;color:${color || sets[set].ink}`;
  if (x === 'center') { el.style.left = '0'; el.style.width = '1920px'; el.style.textAlign = 'center'; }
  frame.append(el);
  type.push({ el, set, start, end, step, words: [...el.querySelectorAll('.w > i')] });
}
const never = 999;
say(0, 'center', 90, 'You untangled the idea.', T.untangled - .05, T.answered - .15, { size: 150 });
say(0, 'center', 90, 'You answered the *hard* questions.', T.answered, T.blank - .95, { size: 132 });
say(0, 110, 330, 'So why/is the next/page still/*blank?*', T.blank, never, { size: 132, step: .16 });
say(1, 96, 250, 'It used/to end/here.', T.settled, T.line - .15);
say(1, 96, 250, 'Now there’s/*one* *more*/*line.*', T.line, T.plan - .95, { step: .1, size: 104 });
say(1, 96, 250, 'No waiting./No new/questions.', T.instant + .55, never, { size: 108, step: .13 });
say(2, 96, 250, 'Check/this *before*/*you* *build.*', T.check + .5, never, { size: 112, step: .1 });
say(3, 'center', 62, 'Five prompts. *One* *stage* *at* *a* *time.*', T.five + .2, never, { size: 122, step: .08 });
say(4, 96, 250, 'Copy one./The next/*one* *opens.*', T.copy, T.once - .15, { size: 112, step: .12 });
say(4, 96, 250, 'You only/explain it/*once.*', T.once + .5, never, { step: .14 });
say(5, 96, 250, 'Rather/not build/it *alone?*', T.alone, T.talk - .75, { step: .1 });
say(5, 96, 250, 'It comes/with you.', T.comes, T.read - .15, { step: .1 });
const verbs = [['read', 'Read it.'], ['change', 'Change it.'], ['take', 'Take it out.'], ['back', 'Put it back.']];
verbs.forEach(([k, w], i) => say(5, 96, 190 + i * 128, w, T[k], T.send - .2, { size: 100, step: .05 }));
say(5, 96, 250, 'Nothing/is sent/*until* *you*/*press* *Send.*', T.send, clicks.send + .15, { size: 98, step: .14 });
say(5, 96, 250, 'Sent.', clicks.send + .75, never, { size: 150 });
say(6, 'center', 628, 'That’s settled.', T.done, never, { size: 150, step: .09 });
say(6, 'center', 772, '*Now* *build* *it.*', T.build, never, { size: 150, step: .12, color: '#205e49' });
const tags = [[1, 'The real app, with scripted AI answers'], [5, 'Preview. This offer isn’t switched on yet.']].map(([set, text]) => { const el = document.createElement('div'); el.className = 'tag'; el.textContent = text; el.style.color = sets[set].ink; frame.append(el); return { el, set }; });
const logo = document.createElement('img'); logo.src = '/web/logo-light.svg'; logo.className = 'logo'; logo.style.cssText = 'width:230px;left:845px;top:968px'; frame.append(logo); await logo.decode();
// Hold type still through small camera moves, then let it travel with the set.
const settle = (x) => Math.sign(x) * Math.max(0, Math.abs(x) - 160);
const pixels = (x, z = 0) => 960 * (x - camera.position.x) / ((camera.position.z - z) * Math.tan(Math.PI / 12) * W / H);

// ---------- direction
const set = (i, x, y, d) => [i * gap + x, y, d];
const link = shots.settled.boxes.plan;
const bottom = shots.settled.height - PH;
const shotsList = [
  [0, set(0, .6, .2, 9.5)], [2.9, set(0, 0, .5, 19), 2.9, out], [T.blank, set(0, 0, .3, 19.6), 1.6], [swipes[0] + .1, set(0, .3, .2, 18.6), 2],
  [swipes[0] + .95, set(1, 0, 0, 19), .95, quint], [T.plan + .55, set(1, .9, -1.35, 11.8), 1.5], [clicks.plan + .9, set(1, 0, 0, 19), 1],
  [swipes[1] + .95, set(2, 0, 0, 19), .95, quint], [T.check + 4.5, set(2, .35, .05, 17.2), 4],
  [swipes[2] + .95, set(3, 0, 0, 18.7), .95, quint], [T.s4 + 1.2, set(3, 0, -.1, 19.4), 6.4],
  [swipes[3] + .95, set(4, .4, 0, 18.2), .95, quint], [T.once + 4.2, set(4, 0, 0, 19), 5],
  [swipes[4] + .95, set(5, 0, 0, 19), .95, quint], [clicks.talk - .15, set(5, .5, -.3, 15.6), 1.7], [T.comes, set(5, 0, 0, 19), 1.2], [T.read + 1, set(5, .1, -.05, 17.8), 1.2], [clicks.send, set(5, .3, -.3, 16.2), 1.5], [clicks.send + 1, set(5, 0, 0, 18.6), 1],
  [swipes[5] + .95, set(6, -3.2, .9, 13), .95, quint], [T.toplan + .8, set(6, 0, .9, 14), 1.5], [T.hand + .6, set(6, 3.4, .95, 12.2), 1.5], [T.done + .35, set(6, 0, -.95, 19.6), 1.5], [timing.duration, set(6, 0, -.95, 18.9), 4.5]
];
const look = (t) => kf(t, shotsList);
const lead = (t) => kf(t, [[0, 18], [swipes[0] + .5, gap + 13, .9], [swipes[1] + .5, 2 * gap + 13, .9], [swipes[2] + .5, 3 * gap + 13, .9], [swipes[3] + .5, 4 * gap + 13, .9], [swipes[4] + .5, 5 * gap + 13, .9], [swipes[5] + .75, 6 * gap - 8.12, .9]]);
const center = (box, scroll) => [box[0] + box[2] / 2, box[1] + box[3] / 2 - scroll];
const typed = Array.from({ length: 15 }, (_, i) => [T.comes + .15 + i * .085, 'email' + (i + 1), .02]);
const edits = Array.from({ length: 12 }, (_, i) => [T.change + .1 + i * .085, 'edit' + i, .02]);
const formTop = shots.form.height - PH;

function pose(t) {
  const [x, y, d] = look(t);
  camera.position.set(x + .12 * Math.sin(t * .5), y + .08 * Math.sin(t * .7), d);
  camera.lookAt(x, y, 0);
  const low = clamp((x - gap * 5.5) / (gap * .3)); sun.position.set(x - 7 + low * 4, y + 11 - low * 6.5, 17); sun.target.position.set(x, y, -2);
  sets.forEach((s, i) => { s.flower.rotation.z = t * .07 * (i % 2 ? 1 : -1); });

  // Hook: the tangle pulls straight and leads to an empty page.
  tangleTube.mesh.parent.updateMatrixWorld();
  const near = x < gap * .9;
  if (near) {
    const spun = t * .28, points = tangled.map((p, i) => {
      const s = i / tangleCount, k = seg(t, T.answered - .5 + (1 - s) * 1.1, 1.6);
      const inner = clamp(1 - Math.abs(s - .5) * 2.15, 0, 1) > .02 ? 1 : 0, c = Math.cos(spun * inner), n = Math.sin(spun * inner);
      const w = 1 + .025 * Math.sin(t * 2.2 + s * 60);
      const q = pulled[i];
      return V(lerp((p.x * c + p.z * n) * w, q.x, k), lerp(p.y * w - .9, q.y + .12 * Math.sin(q.x * .8 + t * 2), k), lerp((p.z * c - p.x * n) * w, q.z, k));
    });
    tangleTube.update(points, dyed);
  }
  tangleTube.mesh.visible = near; tangleTube.cap.visible = false;
  longTube.update(long, dyed, untilX(lead(t)));

  // Bright empty page.
  const drop = seg(t, T.blank - .45, 1.1, back);
  blank.root.visible = near && t > T.blank - .5;
  blank.update(t, { states: [[0, 'nothing']], position: [3.3, lerp(11, .2, drop), 0], rotation: [.03 * Math.sin(t), -.2 + .03 * Math.sin(t * .8), .02 * Math.sin(t * 1.1)], scale: .86 });
  caret.visible = Math.floor((t - T.blank) / beat) % 2 === 0;

  // One more line.
  first.root.visible = Math.abs(x - gap) < 26;
  first.update(t, {
    states: [[0, 'settled'], [clicks.plan + .16, 'plan0', .7, true]],
    scroll: [[0, 0], [T.line + .9, bottom, 1.2]],
    pointer: [[0, [980, 640]], [clicks.plan - .1, center(link, bottom), 1.2], [T.instant + 1.8, [700, 560], 1.2]], clicks: [clicks.plan],
    position: [gap + 2.75, .1 + .07 * Math.sin(t * 1.1), 0], rotation: [.015 * Math.sin(t * .9), kf(t, [[0, -.5], [T.settled + .8, -.13, 1.6, out], [T.plan + .5, 0, 1.2], [T.instant + .8, -.1, 1]]), 0]
  });

  // Check this first: the untested claim lifts off the page.
  risk.root.visible = Math.abs(x - gap * 2) < 26;
  const lift = seg(t, T.check + .35, 1.3), box = shots.plan0.boxes.before, scroll = 130;
  risk.update(t, { states: [[0, 'plan0']], scroll: [[0, scroll]],
    position: [2 * gap + 3, -.1 + .06 * Math.sin(t), lerp(0, -1.6, lift)], rotation: [.02 * Math.sin(t * .8), kf(t, [[0, .45], [T.check + .2, -.16, 1.5, out], [T.check + 4.8, -.24, 4]]), 0] });
  claim.mesh.position.set(lerp(claim.base[0], -.3, lift), (350 - claim.base[1] + scroll) * U + lift * .15, .02 + lift * 2.6);
  claim.mesh.rotation.set(0, lift * .16, lift * -.02);
  claim.mesh.scale.setScalar(1 + lift * .16);

  // Five prompts.
  cards.forEach((card, i) => {
    const start = T.five + .35 + i * beat / 2, age = t - start, flip = seg(t, T['s' + i] - .18, .6, back), kick = t - T['s' + i], px = (i - 2) * 3.42, p = long[Math.round(untilX(3 * gap + px) * (longCount - 1))];
    card.visible = age > -.1 && x > gap * 2 && x < gap * 4;
    card.position.set(3 * gap + px, p.y + 7 * (1 - seg(t, start, .42, out)), .12 + i % 2 * .1);
    card.rotation.set(-.12 * Math.exp(-age * 1.4) * Math.cos(age * 5), .05 * Math.sin(t + i), .34 * Math.exp(-age * 1.5) * Math.sin(age * 6.2) * (i % 2 ? 1 : -1) + .014 * Math.sin(t * 1.7 + i) + (kick > 0 ? .1 * Math.exp(-kick * 2.4) * Math.sin(kick * 8) : 0));
    card.sheet.rotation.y = Math.PI * (1 - flip);
    card.sheet.position.z = .9 * Math.sin(Math.PI * clamp(flip));
  });

  // Copy one, and the next one opens.
  copier.root.visible = Math.abs(x - gap * 4) < 26;
  const spots = clicks.copies.map((_, i) => center(shots['plan' + i].boxes.copy, scrolls[i]));
  copier.update(t, {
    states: [[0, 'plan0'], ...clicks.copies.map((c, i) => [c + .05, 'plan' + (i + 1), .14])],
    scroll: [[0, 330], [T.copy + .1, scrolls[0], .8], ...clicks.copies.slice(0, 4).map((c, i) => [c + .85, scrolls[i + 1], .65])],
    pointer: [[0, [1010, 690]], [clicks.copies[0] - .1, spots[0], .9], ...clicks.copies.slice(0, 4).map((c, i) => [clicks.copies[i + 1] - .1, spots[i + 1], .75])], clicks: clicks.copies,
    position: [4 * gap + 2.7, .06 * Math.sin(t * 1.1), 0], rotation: [.012 * Math.sin(t), kf(t, [[0, -.45], [T.copy + .3, -.1, 1.5, out], [T.once + 4, -.04, 5]]), 0]
  });

  // Talk to Quinn: the contact page arrives in front of the plan.
  const come = seg(t, clicks.talk + .15, 1.1), here = Math.abs(x - gap * 5) < 26;
  offer.root.visible = here;
  offer.update(t, { states: [[0, 'plan5']], scroll: [[0, 600], [T.alone + .9, 860, 1.2]],
    pointer: [[0, [980, 660]], [clicks.talk - .1, center(shots.plan5.boxes.talk, 860), 1.1]], clicks: [clicks.talk],
    position: [5 * gap + lerp(2.7, 3.9, come), lerp(0, .7, come), lerp(0, -3, come)], rotation: [0, lerp(kf(t, [[0, -.45], [T.alone + .4, -.1, 1.5, out]]), -.3, come), 0] });
  offer.cursor.visible &&= come < .2;
  form.root.visible = here && come > .001;
  const f = shots.form.boxes, r = shots.removed.boxes;
  form.update(t, {
    states: [[0, 'form'], ...typed, ...edits, [clicks.remove + .05, 'removed', .25], [clicks.back + .05, 'back', .25], [clicks.send + .05, 'sending', .1], [clicks.send + .7, 'sent', .35]],
    scroll: [[0, 0], [T.read, 300, .9], [clicks.remove - .05, 60, .5], [clicks.back + .75, formTop, .6], [clicks.send + .7, 0, .1]],
    pointer: [[0, [900, 560]], [T.comes + .1, center(f.email, 0), .7], [T.read + .25, [430, 330], .8], [T.change + .1, [520, 470], .5], [clicks.remove - .05, center(f.remove, 60), .6], [clicks.back - .05, center(r.back, 60), .4], [clicks.send - .15, center(f.send, formTop), 1.1]],
    clicks: [T.comes + .1, T.change + .1, clicks.remove, clicks.back, clicks.send],
    position: [5 * gap + lerp(17, 2.75, come), .05 * Math.sin(t * 1.2), lerp(4, .3, come)], rotation: [.012 * Math.sin(t), lerp(-.9, kf(t, [[0, -.12], [clicks.send, -.03, 3], [clicks.send + 1.4, -.14, 1]]), come), 0]
  });

  // Finale: the thread becomes the sketch, then the bulb comes on.
  const finale = x > gap * 5.3, lit = seg(t, T.hand + .1, .5, out);
  const draws = { 0: [T.tangle - .35, 1.35], 1: [T.toplan - .25, 1], 2: [T.toplan + .65, .3], 4: [T.hand - .75, .95], 5: [T.hand - .1, .6], 6: [T.hand + .2, .35] };
  for (const s of strokes) { const [a, d] = draws[s.group]; const k = finale ? clamp((t - a) / d) : 0; s.tube.update(s.pts, dyed, k <= 0 ? 0 : inOut(k)); }
  glass.visible = glow.visible = finale; glass.material.opacity = lit; glow.material.uniforms.k.value = lit * (1 + .12 * Math.sin((t - T.hand) * Math.PI / beat)) ; glow.scale.setScalar(9 + 5 * lit);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V(0, 0), z = V(1, 1, 1);
  bits.forEach((b, i) => {
    let size = b.size;
    if (b.home) { p.copy(b.home); p.y += Math.sin(t * b.speed + b.phase) * 1.1; p.x += Math.cos(t * b.speed * .8 + b.phase) * .7; }
    else {
      const age = t - b.at;
      if (age < 0 || age > b.life) size = 0;
      else { const drag = (1 - Math.exp(-age * 2.1)) / 2.1; p.copy(b.from).addScaledVector(b.v, drag); p.y -= .55 * age * age; p.x += .25 * Math.sin(age * 4 + b.phase); size *= Math.min(1, age * 14) * Math.min(1, (b.life - age) * 2); }
    }
    const turn = b.home ? t * .5 : (t - b.at) * 2.6;
    e.set(turn + b.phase, turn * .7 + b.phase * 2, b.phase * 3); q.setFromEuler(e);
    confetti.setMatrixAt(i, m.compose(p, q, z.setScalar(Math.max(size, 1e-6))));
  });
  confetti.instanceMatrix.needsUpdate = true;
}

// ---------- shutter: average many moments of each frame while the camera swipes
const target = () => new THREE.WebGLRenderTarget(W * S, H * S, { type: THREE.HalfFloatType, samples: 4 });
const shutter = target(), sum = new THREE.WebGLRenderTarget(W * S, H * S, { type: THREE.FloatType, depthBuffer: false });
const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = (fragmentShader, uniforms, extra) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader, ...extra }))); return s; };
const add = quad('uniform sampler2D s;uniform float w;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(s,v).rgb*w,1.);}', { s: { value: shutter.texture }, w: { value: 1 } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
const show = quad(`uniform sampler2D s;varying vec2 v;void main(){vec2 p=vec2(.25/1920.,.25/1080.);vec3 c=(texture2D(s,v+p).rgb+texture2D(s,v-p).rgb+texture2D(s,v+vec2(p.x,-p.y)).rgb+texture2D(s,v+vec2(-p.x,p.y)).rgb)*.25;vec2 d=v-.5;c*=1.-.32*dot(d,d);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`, { s: { value: sum.texture } });
const blur = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
blur.setAttribute('width', 0); blur.setAttribute('height', 0); blur.style.position = 'absolute';
blur.innerHTML = '<filter id="motion" x="-60%" width="220%" y="-10%" height="120%"><feGaussianBlur stdDeviation="0 0"/></filter>';
document.body.append(blur);

window.duration = timing.duration;
window.renderAt = async (t) => {
  const fps = 30, speed = Math.abs(look(t + .5 / fps)[0] - look(t)[0]) * 105, samples = clamp(Math.ceil(speed / 4), 1, 56);
  renderer.autoClear = true;
  renderer.setRenderTarget(sum); renderer.setClearColor(0, 1); renderer.clear();
  for (let i = 0; i < samples; i++) {
    pose(t + i / samples * .5 / fps);
    renderer.autoClear = true; renderer.setRenderTarget(shutter); renderer.render(scene, camera);
    add.children[0].material.uniforms.w.value = 1 / samples;
    renderer.autoClear = false; renderer.setRenderTarget(sum); renderer.render(add, quadCamera);
  }
  renderer.setRenderTarget(null); renderer.render(show, quadCamera);
  pose(t + .25 / fps);
  blur.querySelector('feGaussianBlur').setAttribute('stdDeviation', `${(speed / 3.4).toFixed(2)} 0`);
  const filter = speed > 4 ? 'url(#motion)' : 'none';
  for (const { el, set, start, end, step, words } of type) {
    const x = settle(pixels(set * gap));
    const on = t > start - .05 && t < end + .6 && Math.abs(x) < 2400;
    el.style.display = on ? '' : 'none';
    if (!on) continue;
    el.style.transform = `translateX(${x}px)`; el.style.filter = filter;
    words.forEach((w, i) => { const a = 1 - seg(t, start + i * step, .62, out), b = seg(t, end + i * .025, .34, (k) => k ** 3); w.style.transform = `translateY(${a * 118 - b * 118}%) rotate(${a * 5}deg)`; });
  }
  for (const { el, set } of tags) {
    const until = set === 1 ? 4 : 5, near = pixels(clamp(camera.position.x / gap, set, until) * gap);
    el.style.display = Math.abs(near) < 1900 ? '' : 'none'; el.style.transform = `translateX(${settle(near)}px)`;
    if (set === 1) { const i = Math.round(camera.position.x / gap); el.style.color = sets[clamp(i, 1, 4)].ink; }
    el.style.filter = filter; el.style.opacity = set === 5 ? .9 : .72;
  }
  const k = seg(t, T.build + .55, .7, out);
  logo.style.opacity = k; logo.style.transform = `translateY(${(1 - k) * 30}px)`;
  renderer.getContext().finish();
};
await renderAt(0);
document.title = 'ready';
