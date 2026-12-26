import * as THREE from 'three';
import { RoundedBoxGeometry } from '../kutup/RoundedBoxGeometry.js';
import { mergeVertices, mergeGeometries } from '../kutup/BufferGeometryUtils.js';
export { THREE, mergeGeometries };

export const TAU = Math.PI * 2;
export const karis = (a, b, t) => a + (b - a) * t;
export const sinirla = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const yumusak = (a, b, x) => { const t = sinirla((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const aciFark = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const aciKaris = (a, b, t) => a + aciFark(a, b) * t;
export const gurultu = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
export const dalga = (t, k = 0) => Math.sin(t + k) * 0.5 + Math.sin(t * 1.71 + k * 2.7) * 0.3 + Math.sin(t * 0.53 + k * 4.1) * 0.2;
export const vurus = (t, t0, sonme = 6) => (t < t0 ? 0 : Math.exp(-(t - t0) * sonme));
export const titresim = (t, t0, hz = 9, sonme = 6) => (t < t0 ? 0 : Math.exp(-(t - t0) * sonme) * Math.sin((t - t0) * hz * TAU));
export function rastgele(tohum = 1) {
  let a = (tohum * 2654435761) >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.ara = (x, y) => x + r() * (y - x);
  r.sec = (d) => d[Math.floor(r() * d.length)];
  return r;
}

export const TAKIM = {
  senin: { ad: 'Senin Takımın', renk: '#7b48c8', koyu: '#4c2787', acik: '#c9a2ff', govde: '#efe4f6', goz: 'yuvarlak' },
  claude: { ad: 'Claude', renk: '#d9602f', koyu: '#a8401d', acik: '#ff9a62', govde: '#f4e6d2', goz: 'yay' },
  chatgpt: { ad: 'ChatGPT', renk: '#2f7a4d', koyu: '#1c5434', acik: '#7fd6a2', govde: '#f1efe6', goz: 'yuvarlak' },
  gemini: { ad: 'Gemini', renk: '#2f6fdc', koyu: '#1c479c', acik: '#8fbcff', govde: '#d9e1ec', goz: 'yildiz' },
  grok: { ad: 'Grok', renk: '#2b2630', koyu: '#141118', acik: '#b9b2c4', govde: '#57505f', goz: 'kizgin' },
  mahalle: { ad: 'Bizim Mahalle', renk: '#c9a13b', koyu: '#8c6b1f', acik: '#ffe08a', govde: '#e9d9c4', goz: 'nokta' },
};

export const ORTAM = {
  uZaman: { value: 0 },
  uAksam: { value: 0 },
  uKenarYon: { value: new THREE.Vector3(-0.78, 0.34, 0.52).normalize() },
  uKenarRenk: { value: new THREE.Color(1.0, 0.44, 0.15) },
  uPusRenk: { value: new THREE.Color(0.98, 0.52, 0.34) },
  uPus: { value: 0.0065 },
  uPusBas: { value: 22 },
  uEkran: { value: new THREE.Vector2(1920, 1080) },
  uCizgi: { value: 1 },
};

const rampaDoku = (n) => {
  const G = 256, d = new Uint8Array(G * 4);
  for (let i = 0; i < G; i++) { const x = i / (G - 1), v = n === 2 ? 0.08 + 0.92 * yumusak(0.51, 0.56, x) : 0.05 + 0.45 * yumusak(0.46, 0.52, x) + 0.50 * yumusak(0.69, 0.75, x); d.set([v * 255, v * 255, v * 255, 255], i * 4); }
  const t = new THREE.DataTexture(d, G, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t;
};
const RAMPA = {}, rampa = (n) => (RAMPA[n] ??= rampaDoku(n));

const GURULTU = `
float k3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float g3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(k3(i), k3(i + vec3(1,0,0)), f.x), mix(k3(i + vec3(0,1,0)), k3(i + vec3(1,1,0)), f.x), f.y), mix(mix(k3(i + vec3(0,0,1)), k3(i + vec3(1,0,1)), f.x), mix(k3(i + vec3(0,1,1)), k3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
const DESEN = {
  duz: 'k = .97 + .06 * g3(q * 3.);',
  ahsap: 'float d = g3(vec3(q.x * 2.2, q.y * 26., q.z * 26.)); float l = sin((q.y + q.z * .6) * 46. + d * 7. + q.x * .7); k = .82 + .20 * d + .10 * smoothstep(.55, .95, l) - .16 * smoothstep(.80, .97, g3(vec3(q.x * 2.6, q.y * 60. + 9., q.z * 60.)));',
  tas: 'k = .78 + .28 * g3(q * 6.) + .14 * g3(q * 21.) - .14 * smoothstep(.72, .8, g3(q * 9. + 7.));',
  siva: 'k = .88 + .14 * g3(q * 1.3) + .08 * g3(q * 9.) - .10 * smoothstep(.70, .82, g3(q * 2.1 + 5.));',
  metal: 'k = .94 + .10 * g3(q * 4.);',
  kiremit: 'k = .78 + .34 * g3(vec3(q.x * 5., q.y * 9., q.z * 9.));',
  yaprak: 'k = .72 + .46 * smoothstep(.35, .75, g3(q * 7.)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.35, 1.12, .55), .35 * g3(q * 2.6 + 3.));',
  kumas: 'k = .90 + .10 * g3(q * 34.) + .06 * g3(q * 8.);',
  asfalt: 'float a1 = g3(vDunP * 1.1), a2 = g3(vDunP * 7.), a3 = g3(vDunP * 46.); k = .80 + .16 * a1 + .12 * a2 + .16 * (a3 - .5) - .16 * smoothstep(.74, .80, g3(vDunP * .55 + 4.));',
};

export function boya({ renk = '#ffffff', doku = null, tur = 'duz', basamak = 3, kenar = 0.5, isima = null, isimaGuc = 1, isimaDoku = null, saydam = 1, kesik = 0, iki = false, olcek = 1, koseRenk = false, pus = 1, parlak = 0 } = {}) {
  const m = new THREE.MeshToonMaterial({ color: renk, gradientMap: rampa(basamak), map: doku, side: iki ? THREE.DoubleSide : THREE.FrontSide, vertexColors: koseRenk });
  if (kesik) { m.alphaTest = kesik; m.alphaToCoverage = true; }
  if (saydam < 1) { m.transparent = true; m.opacity = saydam; m.depthWrite = false; }
  if (isima) { m.emissive = new THREE.Color(isima); m.emissiveIntensity = isimaGuc; m.emissiveMap = isimaDoku; }
  const u = { uKenarG: { value: kenar }, uOlcek: { value: olcek }, uPusG: { value: pus }, uParlak: { value: parlak }, ...ORTAM }; m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNes, vDunN, vDunP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNes = position;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 dp4 = vec4(transformed, 1.); vec3 dn4 = objectNormal;
      #ifdef USE_INSTANCING
      dp4 = instanceMatrix * dp4; dn4 = mat3(instanceMatrix) * dn4;
      #endif
      vDunP = (modelMatrix * dp4).xyz; vDunN = normalize(mat3(modelMatrix) * dn4);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vNes, vDunN, vDunP; uniform float uKenarG, uOlcek, uPusG, uParlak, uZaman, uAksam, uPus, uPusBas; uniform vec3 uKenarYon, uKenarRenk, uPusRenk;${GURULTU}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q = vNes * uOlcek; float k = 1.; ${DESEN[tur]} diffuseColor.rgb *= k; }`)
      .replace('#include <opaque_fragment>', `
      { vec3 N = normalize(vDunN), B = cameraPosition - vDunP; float uz = length(B); B /= uz; if (dot(N, B) < 0.) N = -N;
        float f = pow(1. - max(dot(N, B), 0.), 2.4), y = smoothstep(.0, .75, dot(N, uKenarYon) * .5 + .5);
        outgoingLight += uKenarRenk * smoothstep(.28, .56, f * y) * uKenarG * (.30 + diffuseColor.rgb) * (1. - .75 * uAksam);
        if (uParlak > 0.) { vec3 Y = reflect(-B, N); float p = smoothstep(.86, .95, dot(Y, normalize(uKenarYon + vec3(0., .25, 0.)))) + .45 * smoothstep(.93, .98, dot(Y, normalize(vec3(.5, .6, .6)))); outgoingLight += uParlak * p * (diffuseColor.rgb * .8 + vec3(.55, .42, .30)) * (1. - .6 * uAksam); }
        float pz = (1. - exp(-uPus * max(0., uz - uPusBas))) * uPusG; outgoingLight = mix(outgoingLight, uPusRenk, clamp(pz, 0., .92)); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'mahalle-' + tur; return m;
}

export function isiltili(renk = '#ffcf8a', guc = 1, { doku = null, saydam = 1, toplam = false, iki = true } = {}) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(renk).multiplyScalar(guc), map: doku, transparent: toplam || saydam < 1 || !!doku, opacity: saydam, side: iki ? THREE.DoubleSide : THREE.FrontSide, depthWrite: !(toplam || saydam < 1) });
  if (toplam) m.blending = THREE.AdditiveBlending; return m;
}

const cizgiler = new Map();
export function cizgiMalzeme(kalin = 2.6, renk = '#26121c') {
  const a = kalin + renk; if (cizgiler.has(a)) return cizgiler.get(a);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uK: { value: kalin }, uR: { value: new THREE.Color(renk) }, uEkran: ORTAM.uEkran, uCizgi: ORTAM.uCizgi, uPus: ORTAM.uPus, uPusBas: ORTAM.uPusBas, uPusRenk: ORTAM.uPusRenk },
    vertexShader: `attribute vec3 aDuz; uniform float uK, uCizgi; uniform vec2 uEkran; varying float vU; void main() { vec4 p = vec4(position, 1.); vec3 n = aDuz;
      #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      #endif
      vec4 d = modelViewMatrix * p; vU = -d.z; vec3 g = normalize(normalMatrix * n); vec4 k = projectionMatrix * d; vec2 e = normalize((projectionMatrix * vec4(g, 0.)).xy * uEkran + 1e-6) / uEkran;
      float i = uK * uCizgi * mix(1., .38, smoothstep(9., 46., vU)); k.xy += e * i * 2. * k.w; k.z += .00004 * k.w; gl_Position = k; }`,
    fragmentShader: 'uniform vec3 uR, uPusRenk; uniform float uPus, uPusBas; varying float vU; void main() { float p = 1. - exp(-uPus * max(0., vU - uPusBas)); gl_FragColor = vec4(mix(uR, uPusRenk, clamp(p, 0., .92)), 1.); }' });
  cizgiler.set(a, m); return m;
}
export function duzYon(geo) {
  if (geo.attributes.aDuz) return geo; const p = geo.attributes.position, m = geo.attributes.normal, c = p.count, boy = 1 << Math.ceil(Math.log2(Math.max(8, c * 2))), mas = boy - 1, T = new Int32Array(boy).fill(-1), K = new Int32Array(c * 3), kume = new Int32Array(c), S = new Float64Array(c * 3), son = new Int32Array(c).fill(-1), once = new Int32Array(c).fill(-1), yon = new Int32Array(c), a = new Float32Array(c * 3); let say = 0;
  for (let i = 0; i < c; i++) {
    const x = Math.round(p.getX(i) * 4000), y = Math.round(p.getY(i) * 4000), z = Math.round(p.getZ(i) * 4000), nx = m.getX(i), ny = m.getY(i), nz = m.getZ(i); let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791), e; h = (h ^ (h >>> 15)) & mas;
    while ((e = T[h]) !== -1 && (K[e * 3] !== x || K[e * 3 + 1] !== y || K[e * 3 + 2] !== z)) h = (h + 1) & mas; if (e === -1) { e = T[h] = say++; K[e * 3] = x; K[e * 3 + 1] = y; K[e * 3 + 2] = z; } kume[i] = e;
    const d = (Math.round(nx * 100) + 100) * 40401 + (Math.round(ny * 100) + 100) * 201 + Math.round(nz * 100) + 100; let j = son[e]; while (j !== -1 && yon[j] !== d) j = once[j]; if (j === -1) { yon[i] = d; once[i] = son[e]; son[e] = i; S[e * 3] += nx; S[e * 3 + 1] += ny; S[e * 3 + 2] += nz; }
  }
  for (let i = 0; i < c; i++) { const e = kume[i] * 3, u = Math.hypot(S[e], S[e + 1], S[e + 2]) || 1; a[i * 3] = S[e] / u; a[i * 3 + 1] = S[e + 1] / u; a[i * 3 + 2] = S[e + 2] / u; }
  geo.setAttribute('aDuz', new THREE.BufferAttribute(a, 3)); return geo;
}
export function parca(geo, mal, { cizgi = 2.6, golge = true, alir = true, cizgiRenk = '#26121c' } = {}) {
  const m = new THREE.Mesh(geo, mal); m.castShadow = golge; m.receiveShadow = alir;
  if (cizgi > 0) { const c = new THREE.Mesh(duzYon(geo), cizgiMalzeme(cizgi, cizgiRenk)); c.userData.cizgi = true; c.raycast = () => {}; m.add(c); }
  return m;
}
export function cokParca(geo, mal, matrisler, { cizgi = 2.6, golge = true, alir = true, cizgiRenk = '#26121c', renkler = null } = {}) {
  const n = matrisler.length, g = new THREE.Group(), a = new THREE.InstancedMesh(geo, mal, n); matrisler.forEach((M, i) => a.setMatrixAt(i, M)); renkler?.forEach((r, i) => a.setColorAt(i, new THREE.Color(r))); a.castShadow = golge; a.receiveShadow = alir; a.frustumCulled = false; g.add(a); g.asil = a;
  if (cizgi > 0) { const c = new THREE.InstancedMesh(duzYon(geo), cizgiMalzeme(cizgi, cizgiRenk), n); c.instanceMatrix = a.instanceMatrix; c.frustumCulled = false; g.add(c); }
  return g;
}
export const matris = (x, y, z, { ry = 0, rx = 0, rz = 0, s = 1, sx = s, sy = s, sz = s } = {}) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

export const kutu = (g, b, d, r = 0.02, p = 2) => new RoundedBoxGeometry(g, b, d, p, Math.min(r, g / 2.01, b / 2.01, d / 2.01));
export const silindir = (r0, r1, b, n = 20, yum = 0.015) => { const p = [[0, -b / 2], [r1 - yum, -b / 2], [r1, -b / 2 + yum], [r0, b / 2 - yum], [r0 - yum, b / 2], [0, b / 2]].map(([x, y]) => new THREE.Vector2(Math.max(0, x), y)); return sertKenar(new THREE.LatheGeometry(p, n)); };
export const torna = (noktalar, n = 24) => sertKenar(new THREE.LatheGeometry(noktalar.map(([x, y]) => new THREE.Vector2(x, y)), n));
export function sertKenar(g, aci = 42) {
  g = mergeVertices((() => { const q = g.index ? g.toNonIndexed() : g.clone(); q.deleteAttribute('normal'); return q; })(), 1e-4); const p = g.attributes.position, id = g.index.array, yz = [], kom = Array.from({ length: p.count }, () => []), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < id.length; i += 3) { a.fromBufferAttribute(p, id[i]); b.fromBufferAttribute(p, id[i + 1]); c.fromBufferAttribute(p, id[i + 2]); const n = b.clone().sub(a).cross(c.clone().sub(a)), al = n.length(); if (al > 0) n.normalize(); yz.push([n, al]); for (let k = 0; k < 3; k++) kom[id[i + k]].push(i / 3); }
  const P = new Float32Array(id.length * 3), N = new Float32Array(id.length * 3), U = g.attributes.uv ? new Float32Array(id.length * 2) : null, e = Math.cos((aci * Math.PI) / 180);
  for (let i = 0; i < id.length; i++) { const v = id[i], f = yz[(i / 3) | 0][0], n = new THREE.Vector3(); for (const k of kom[v]) if (yz[k][0].dot(f) > e) n.addScaledVector(yz[k][0], yz[k][1]); if (n.lengthSq() === 0) n.copy(f); n.normalize(); P.set([p.getX(v), p.getY(v), p.getZ(v)], i * 3); N.set([n.x, n.y, n.z], i * 3); if (U) U.set([g.attributes.uv.getX(v), g.attributes.uv.getY(v)], i * 2); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (U) r.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return r;
}
export function dogal(r, { bol = 3, guc = 0.18, siklik = 1.6, tohum = 1, ezY = 1, alt = null } = {}) {
  const g = mergeVertices((() => { const q = new THREE.IcosahedronGeometry(r, bol); q.deleteAttribute('uv'); q.deleteAttribute('normal'); return q; })(), 1e-4), p = g.attributes.position, ras = rastgele(tohum), k = Array.from({ length: 7 }, () => [ras.ara(-1, 1) * siklik, ras.ara(-1, 1) * siklik, ras.ara(-1, 1) * siklik, ras() * 6.28]);
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), n = v.clone().normalize(); let d = 0; k.forEach((q, j) => { d += Math.sin((n.x * q[0] + n.y * q[1] + n.z * q[2]) * 3 + q[3]) / (1 + j * 0.35); }); v.multiplyScalar(1 + (d / 3.4) * guc); v.y *= ezY; if (alt !== null && v.y < alt) v.y = alt; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
export function birlestir(liste) {
  const l = liste.map(([g, M, renk]) => { const q = (g.index ? g.toNonIndexed() : g.clone()); for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); if (M) q.applyMatrix4(M); if (renk) { const c = new THREE.Color(renk), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); } return q; });
  return mergeGeometries(l);
}

export const kaynak = { adres: (ad) => ad };
const onbellek = new Map();
export function resimDoku(ad, { tekrar = false } = {}) {
  const k = ad + (tekrar ? '+' : ''); if (!onbellek.has(k)) onbellek.set(k, new THREE.TextureLoader().loadAsync(kaynak.adres(ad)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }));
  return onbellek.get(k);
}
export function tuvalDoku(g, b, ciz, { kat = 1, tekrar = false, renk = true } = {}) {
  const t = document.createElement('canvas'); t.width = Math.round(g * kat); t.height = Math.round(b * kat); const c = t.getContext('2d'); c.scale(kat, kat); ciz(c, g, b);
  const d = new THREE.CanvasTexture(t); if (renk) d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; d.generateMipmaps = true; d.minFilter = THREE.LinearMipmapLinearFilter; if (tekrar) d.wrapS = d.wrapT = THREE.RepeatWrapping; return d;
}

export class Isik extends THREE.Group {
  constructor({ harita = 4096, alan = 27, derin = 90 } = {}) {
    super(); this.gunes = new THREE.DirectionalLight('#ffd9a8', 3); this.gunes.castShadow = true; const c = this.gunes.shadow.camera; c.left = -alan; c.right = alan; c.top = alan * 0.62; c.bottom = -alan * 0.62; c.near = 1; c.far = derin; this.gunes.shadow.mapSize.set(harita, harita); this.gunes.shadow.bias = -0.0005; this.gunes.shadow.normalBias = 0.028; this.gunes.shadow.radius = 2.2;
    this.gok = new THREE.HemisphereLight('#9a86ff', '#c8745a', 1.3); this.add(this.gunes, this.gunes.target, this.gok); this.yon = new THREE.Vector3(-0.70, 0.46, 0.55).normalize(); this.uzak = derin * 0.5; this.guncelle(0);
  }
  guncelle(aksam = 0, hedef = null) {
    const a = sinirla(aksam), h = hedef || new THREE.Vector3(0, 0, 0); this.gunes.target.position.copy(h); this.gunes.position.copy(h).addScaledVector(this.yon, this.uzak);
    this.gunes.color.set('#ffdcae').lerp(new THREE.Color('#8f7dff'), yumusak(0.35, 1, a)); this.gunes.intensity = karis(3.0, 0.75, yumusak(0.15, 1, a)); this.gok.color.set('#a591ff').lerp(new THREE.Color('#5a55c8'), a); this.gok.groundColor.set('#d07f5f').lerp(new THREE.Color('#5a3a6a'), a); this.gok.intensity = karis(1.35, 1.15, a);
    ORTAM.uAksam.value = a; ORTAM.uKenarRenk.value.setRGB(karis(1.0, 0.55, a), karis(0.44, 0.38, a), karis(0.15, 0.85, a)); ORTAM.uPusRenk.value.setRGB(karis(0.98, 0.22, a), karis(0.52, 0.16, a), karis(0.36, 0.42, a)); return this;
  }
}
