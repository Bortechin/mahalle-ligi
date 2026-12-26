export class Sesler {
  constructor() { this.acik = true; this.k = null; }
  uyan() { if (!this.k) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; const k = (this.k = new K()), s = (this.cikis = k.createDynamicsCompressor()), g = (this.ses = k.createGain()); g.gain.value = 0.5; g.connect(s); s.connect(k.destination); const n = k.sampleRate * 2, d = (this.hisirti = k.createBuffer(1, n, k.sampleRate)), v = d.getChannelData(0); let a = 0; for (let i = 0; i < n; i++) { a = (a * 16807 + 11) % 2147483647; v[i] = ((a % 20011) / 10005 - 1) * 0.9; } } if (this.k.state === 'suspended') this.k.resume(); }
  ton(tip, f0, f1, sure, guc, { bas = 0, gir = 0.004 } = {}) { const k = this.k, t = k.currentTime + bas, o = k.createOscillator(), g = k.createGain(); o.type = tip; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + gir); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(this.ses); o.start(t); o.stop(t + sure + 0.02); return o; }
  hava(tip, f, q, sure, guc, { bas = 0, gir = 0.004, f1 = f } = {}) { const k = this.k, t = k.currentTime + bas, o = k.createBufferSource(), s = k.createBiquadFilter(), g = k.createGain(); o.buffer = this.hisirti; o.loop = true; s.type = tip; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f1, t + sure); s.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + gir); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(s); s.connect(g); g.connect(this.ses); o.start(t, (f * 0.37) % 1.4); o.stop(t + sure + 0.02); }
  duduk(uzun = 0.32, bas = 0) { const k = this.k, t = k.currentTime + bas, l = k.createOscillator(), lg = k.createGain(); l.frequency.value = 31; lg.gain.value = 110; for (const f of [2350, 2790]) { const o = this.ton('sine', f, f * 1.01, uzun, 0.085, { bas, gir: 0.015 }); l.connect(lg); lg.connect(o.frequency); } l.start(t); l.stop(t + uzun); this.hava('bandpass', 2600, 3, uzun, 0.05, { bas, gir: 0.015 }); }
  cal(ad, guc = 0.7) {
    if (!this.acik || !this.k || this.k.state !== 'running') return;
    switch (ad) {
      case 'vurus': this.ton('sine', 150 + 90 * guc, 58, 0.12, 0.20 + 0.42 * guc); this.hava('bandpass', 900 + 900 * guc, 0.9, 0.05, 0.10 + 0.22 * guc); break;
      case 'el': this.ton('sine', 210, 90, 0.10, 0.30); this.hava('lowpass', 1300, 0.7, 0.09, 0.30); break;
      case 'duvar': this.ton('triangle', 120, 70, 0.14, 0.34); this.hava('bandpass', 420, 1.2, 0.10, 0.24); break;
      case 'duduk': this.duduk(); break;
      case 'bitis': this.duduk(0.22); this.duduk(0.22, 0.34); this.duduk(0.7, 0.68); break;
      case 'gol': this.hava('bandpass', 760, 0.8, 1.9, 0.52, { gir: 0.16, f1: 1050 }); this.hava('bandpass', 1500, 1.4, 1.6, 0.26, { gir: 0.22, f1: 1250 }); [523, 659, 784, 1047].forEach((f, i) => this.ton('triangle', f, f, 0.34, 0.12, { bas: 0.05 + i * 0.09, gir: 0.01 })); break;
      case 'makas': for (const b of [0, 0.13]) { this.hava('highpass', 4200, 0.8, 0.07, 0.42, { bas: b }); this.ton('square', 3200, 2300, 0.05, 0.05, { bas: b }); } this.hava('lowpass', 900, 0.7, 0.7, 0.30, { bas: 0.2, gir: 0.02, f1: 160 }); break;
      case 'balkon': this.hava('bandpass', 620, 1.1, 0.5, 0.26, { gir: 0.1, f1: 380 }); this.ton('sine', 420, 230, 0.3, 0.10, { bas: 0.02 }); break;
      case 'alarm': for (let i = 0; i < 6; i++) this.ton('square', i % 2 ? 640 : 860, i % 2 ? 640 : 860, 0.14, 0.05, { bas: 0.05 + i * 0.15, gir: 0.01 }); break;
      case 'korna': for (const f of [392, 494]) { this.ton('sawtooth', f, f * 0.985, 0.32, 0.07, { gir: 0.02 }); this.ton('sawtooth', f, f * 0.985, 0.45, 0.07, { bas: 0.42, gir: 0.02 }); } break;
      case 'anne': this.ton('triangle', 520, 780, 0.26, 0.14, { gir: 0.04 }); this.ton('triangle', 780, 470, 0.5, 0.14, { bas: 0.27, gir: 0.03 }); break;
      case 'kapak': this.hava('highpass', 3000, 0.6, 0.35, 0.32, { gir: 0.004 }); this.ton('sine', 900, 1500, 0.06, 0.2); break;
    }
  }
}
export const OLAY_SESI = { vurus: 'vurus', sut: 'vurus', kafa: 'vurus', penaltiVurus: 'vurus', kurtaris: 'el', celdi: 'el', tuttu: 'el', yan: 'duvar', sekti: 'duvar', tas: 'duvar', alarm: 'alarm', gol: 'gol', teyze: 'balkon', araba: 'korna', anne: 'anne', korner: 'duduk', penalti: 'duduk', bitti: 'bitis' };
