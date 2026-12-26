import * as THREE from 'three';
import { ORTAM } from '../sahne/stil.js';

const TAM = `out vec2 vUV; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vUV = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const gecit = (fs, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;' + TAM, fragmentShader: 'precision highp float; in vec2 vUV; out vec4 cik;' + fs, uniforms: u, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const PARLAK = `uniform sampler2D uGir; uniform vec2 uTexel; void main() { vec3 s = vec3(0.); for (int i = 0; i < 4; i++) s += min(texture(uGir, vUV + (vec2(i & 1, i >> 1) * 2. - 1.) * uTexel).rgb, vec3(12.)); s *= .25; float p = max(s.r, max(s.g, s.b)), y = clamp(p - .70, 0., .44); y = y * y / .8801; cik = vec4(s * max(y, p - .92) / max(p, 1e-4), 1.); }`;
const SON = `uniform sampler2D uGir, uIsi; uniform float uIsiG, uVinyet, uKarart, uBulanik; uniform vec2 uBoy;
vec3 ekran(vec3 c) { c = max(c, vec3(0.)); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
vec3 isi(float l) { vec2 t = exp2(l) / vec2(textureSize(uIsi, 0)); return (textureLod(uIsi, vUV, l).rgb * 2. + textureLod(uIsi, vUV + t * vec2(.7, .3), l).rgb + textureLod(uIsi, vUV + t * vec2(-.3, .7), l).rgb + textureLod(uIsi, vUV + t * vec2(-.7, -.3), l).rgb + textureLod(uIsi, vUV + t * vec2(.3, -.7), l).rgb) / 6.; }
void main() {
  vec3 c = texture(uGir, vUV).rgb;
  if (uBulanik > .001) { vec3 s = vec3(0.); float a = 0.; for (int i = 0; i < 24; i++) { float r = sqrt((float(i) + .5) / 24.), q = float(i) * 2.39996; vec2 d = vec2(cos(q), sin(q)) * r * uBulanik * vec2(uBoy.y / uBoy.x, 1.) * .012; s += min(texture(uGir, vUV + d).rgb, vec3(4.)); a += 1.; } c = s / a; }
  if (uIsiG > 0.) c += (isi(1.) + isi(2.) + isi(3.) + isi(4.) + isi(5.)) * uIsiG;
  vec3 x = max(c - .88, 0.); c = min(c, vec3(.88)) + .12 * (1. - exp(-x / .12)); c = ekran(c);
  float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.05); c = mix(vec3(.42), c, 1.03); c += vec3(.010, 0., .018) * (1. - smoothstep(0., .55, l)) + vec3(.010, 0., 0.) * smoothstep(.45, 1., l);
  vec2 q = (vUV - .5) * vec2(min(uBoy.x / uBoy.y, 1.78), 1.12); c *= 1. - uVinyet * smoothstep(.32, 1.05, length(q)); cik = vec4(clamp(c * (1. - uKarart), 0., 1.), 1.);
}`;

export const KALITE = [
  { ad: 'Düşük', enCok: 1.25, piksel: 0.55e6, ornek: 0, golge: 1024, isi: false, ayrinti: 0.5, sik: 2 },
  { ad: 'Orta', enCok: 2, piksel: 1.3e6, ornek: 2, golge: 2048, isi: true, ayrinti: 1, sik: 1 },
  { ad: 'Yüksek', enCok: 2, piksel: 3.8e6, ornek: 4, golge: 4096, isi: true, ayrinti: 1, sik: 1 },
];

export class Cizici {
  constructor(tuval) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas: tuval, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' })); this.tuval = tuval;
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    const gl = r.getContext(); this.tur = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.kart = (() => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; })();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); this.ucgen = new THREE.Mesh(g); this.ucgen.frustumCulled = false; this.sahne = new THREE.Scene(); this.sahne.add(this.ucgen); this.kam = new THREE.Camera();
    this.mParlak = gecit(PARLAK, { uGir: { value: null }, uTexel: { value: new THREE.Vector2() } }); this.mSon = gecit(SON, { uGir: { value: null }, uIsi: { value: null }, uIsiG: { value: 0 }, uVinyet: { value: 0.26 }, uKarart: { value: 0 }, uBulanik: { value: 0 }, uBoy: { value: new THREE.Vector2(1, 1) } }); this.duzey = 1; this.kare = 0;
  }
  boyutla(g, b, duzey = this.duzey) {
    const K = KALITE[(this.duzey = duzey)], oran = Math.min(K.enCok, window.devicePixelRatio || 1, Math.sqrt(K.piksel / Math.max(1, g * b))), G = Math.max(64, Math.round(g * oran)), B = Math.max(64, Math.round(b * oran)); if (this.G === G && this.B === B && this.kurulu === duzey) return;
    this.G = G; this.B = B; this.kurulu = duzey; this.r.setSize(G, B, false); this.ana?.dispose(); this.isi?.dispose(); this.isi = null; this.ana = new THREE.WebGLRenderTarget(G, B, { type: this.tur, samples: K.ornek, depthBuffer: true });
    if (K.isi) this.isi = new THREE.WebGLRenderTarget(G >> 1, B >> 1, { type: this.tur, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); ORTAM.uEkran.value.set(G, B); ORTAM.uCizgi.value = Math.max(0.42, Math.min(G, B * 1.78) / 1920);
  }
  golgeBoyu(isik) { const h = KALITE[this.duzey].golge, s = isik.gunes.shadow; if (s.mapSize.x === h) return; s.mapSize.set(h, h); s.map?.dispose(); s.map = null; }
  gec(m, hedef) { this.ucgen.material = m; this.r.setRenderTarget(hedef); this.r.render(this.sahne, this.kam); }
  ciz(sahne, kam, { karart = 0, bulanik = 0 } = {}) {
    const r = this.r, K = KALITE[this.duzey]; r.shadowMap.autoUpdate = this.kare++ % K.sik === 0; r.setRenderTarget(this.ana); r.setClearColor(0x1a0f33, 1); r.clear(true, true, false); r.render(sahne, kam);
    if (this.isi) { const p = this.mParlak.uniforms; p.uGir.value = this.ana.texture; p.uTexel.value.set(1 / this.G, 1 / this.B); this.gec(this.mParlak, this.isi); }
    const u = this.mSon.uniforms; u.uGir.value = this.ana.texture; u.uIsi.value = this.isi?.texture || this.ana.texture; u.uIsiG.value = this.isi ? 0.17 : 0; u.uBoy.value.set(this.G, this.B); u.uKarart.value = karart; u.uBulanik.value = bulanik; this.gec(this.mSon, null);
  }
}

export class Olcer {
  constructor(degis) { this.degis = degis; this.d = []; this.bekle = 40; this.inis = 0; }
  sifirla(n = 40) { this.d.length = 0; this.bekle = n; }
  kare(ms, duzey) {
    if (ms > 400) return; if (this.bekle > 0) { this.bekle--; return; } this.d.push(ms); if (this.d.length < 50) return; const s = this.d.sort((a, b) => a - b), o = s[s.length >> 1]; this.d = []; if (o > 30 && duzey > 0) { this.inis++; this.degis(duzey - 1); this.sifirla(90); } else if (o < 13 && duzey < 2 && !this.inis) { this.degis(duzey + 1); this.sifirla(90); }
  }
}
