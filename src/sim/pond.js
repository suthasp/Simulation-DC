// บ่อปลา: ปลาคาร์ป 8 ลาย ว่ายส่ายตัวตามแนวโค้ง บัวสาย (ใบมีรอยเว้า ดอกกลีบซ้อน ดอกตูม) และผิวน้ำใสมีระลอก
//   ปลาทั้งบ่อวาดด้วย InstancedMesh (ตัว ครีบ เงาก้นบ่อ) บัวทั้งบ่อรวมเป็นชิ้นเดียว  น้ำพุเคลื่อนไหวใน GPU ทั้งหมด  กลางคืนมีไฟใต้น้ำส่องน้ำพุ
import * as THREE from 'three';

const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const random = (s) => { let a = s * 2654435761 >>> 0; const f = (lo = 0, hi = 1) => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return lo + (hi - lo) * ((t ^ t >>> 14) >>> 0) / 4294967296; }; f(); f(); return f; };
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const lin = (hex, k = 1) => { const c = new THREE.Color(hex).convertSRGBToLinear(); return [c.r * k, c.g * k, c.b * k]; };
/** เส้นโค้งผ่านจุด [x, y] เรียงตาม x */
const curve = (P) => (x) => { let i = 0; while(i < P.length - 2 && x > P[i + 1][0]) i++; const [x0, y0] = P[i], [x1, y1] = P[i + 1], h = x1 - x0, t = clamp((x - x0) / h), s = (a, b) => (b[1] - a[1]) / (b[0] - a[0]), m = s(P[i], P[i + 1]), m0 = i ? (s(P[i - 1], P[i]) + m) / 2 : m, m1 = i < P.length - 2 ? (m + s(P[i + 1], P[i + 2])) / 2 : m;
  return (1 + 2 * t) * (1 - t) ** 2 * y0 + t * (1 - t) ** 2 * h * m0 + t * t * (3 - 2 * t) * y1 + t * t * (t - 1) * h * m1; };

// ── รูปทรงจากตาราง: f(u, v) → [x, y, z], uv, สี, ค่ากระพือครีบ ──
export class Mesh {
  constructor(){ this.P = []; this.U = []; this.C = []; this.F = []; this.I = []; }
  grid(nu, nv, f, uv, col, flap = () => 0){ const b = this.P.length / 3, w = nv + 1; for(let i = 0; i <= nu; i++) for(let j = 0; j <= nv; j++){ const u = i / nu, v = j / nv; this.P.push(...f(u, v)); this.U.push(...uv(u, v)); this.C.push(...(typeof col === 'function' ? col(u, v) : col)); this.F.push(flap(u, v)); }
    for(let i = 0; i < nu; i++) for(let j = 0; j < nv; j++){ const q = b + i * w + j; this.I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } }
  geometry(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('flap', new THREE.Float32BufferAttribute(this.F, 1)); g.setIndex(this.I); g.computeVertexNormals(); return g; }
}

// ══ ปลาคาร์ป ══
// ลายละ 512×256: แนวนอน = หัวไปหาง, แนวตั้ง = รอบตัว (กลาง = สันหลัง ขอบ = ท้อง)
const RED = '#d8371a', INK = '#17181c', KOI = [
  { base: '#f3eee4', fin: '#f6f0e6', spots: [[RED, [[.13, .5, .1, .15], [.36, .47, .15, .2], [.62, .55, .11, .17], [.86, .5, .06, .12]]]] },                                    // โคฮากุ
  { base: '#f4efe6', fin: '#f3ede2', spots: [['#de4220', [[.16, .52, .11, .16], [.47, .46, .19, .2], [.8, .53, .08, .15]]], [INK, [[.33, .6, .035, .06], [.42, .37, .045, .05], [.63, .55, .05, .06], [.72, .4, .03, .05]]]] },   // ซันเก้
  { base: '#1c1d22', fin: '#8b8683', spots: [['#efe8dc', [[.1, .4, .08, .13], [.4, .3, .1, .12], [.58, .68, .1, .13], [.84, .45, .07, .16]]], ['#d6381c', [[.2, .58, .1, .14], [.48, .5, .13, .15], [.72, .47, .08, .13]]]] },    // โชวะ
  { base: '#e2a62c', fin: '#f3cf74', spots: [['#f1c65a', [[.45, .5, .45, .09]]]] },                                                                                         // ยามาบูกิ (ทอง)
  { base: '#e8691f', fin: '#f4a160', spots: [['#f08a35', [[.5, .5, .4, .06]]]] },                                                                                            // ส้มล้วน
  { base: '#f6f3ec', fin: '#f8f5ee', spots: [[RED, [[.115, .5, .06, .11]]]] },                                                                                             // ตันโจ (จุดแดงกลางหัว)
  { base: '#7189a0', fin: '#dc8a55', net: 1, belly: '#d96a35', spots: [['#c9d3da', [[.09, .5, .09, .2]]]] },                                                                   // อาซากิ
  { base: '#f1ede3', fin: '#cfcac2', spots: [[INK, [[.14, .42, .06, .11], [.3, .58, .09, .13], [.5, .42, .1, .15], [.7, .57, .09, .13], [.88, .45, .05, .1]]]] } ];                 // อุตสึริ
const W = 512, H = 256;
function koiSkin(){
  return canvas(W * 2, H * 4, (g) => KOI.forEach((k, n) => { const r = random(n + 21); g.save(); g.translate(n % 2 * W, (n >> 1) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.fillStyle = k.base; g.fillRect(0, 0, W, H);
    // ปื้นสีขอบหยัก
    for(const [c, L] of k.spots) for(const [x, y, a, b] of L){ const s = r(0, 9); for(const [m, al] of [[1.07, .35], [1, 1]]){ g.globalAlpha = al; g.fillStyle = c; g.beginPath(); for(let i = 0; i <= 90; i++){ const t = i / 90 * TAU, q = m * (1 + .16 * Math.sin(t * 2 + s) + .13 * Math.sin(t * 3 + s * 2) + .07 * Math.sin(t * 7 + s) + .035 * Math.sin(t * 17 + s)); g.lineTo((x + Math.cos(t) * a * q) * W, (y + Math.sin(t) * b * q) * H); } g.fill(); } }
    g.globalAlpha = 1;
    // เกล็ดเรียงสลับ (ข้ามส่วนหัว)
    for(let i = 0; i < 38; i++) for(let j = 0; j < 26; j++){ const x = 104 + i * 11, y = (j + i % 2 / 2) * 10; g.strokeStyle = k.net ? 'rgba(30,44,62,.6)' : 'rgba(40,20,10,.17)'; g.lineWidth = k.net ? 1.7 : 1.1; g.beginPath(); g.arc(x - 5, y, 6.6, -1, 1); g.stroke(); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(x - 3, y, 2.6, 0, TAU); g.fill(); }
    // ท้องสีอ่อน/ส้ม, แนวเส้นข้างตัว, หัวเรียบ, แผ่นเหงือก, รูจมูก
    for(const s of [0, 1]){ const q = g.createLinearGradient(0, s * H, 0, s ? H * .72 : H * .28), c = k.belly || '#fffaf0', a = k.belly ? 'ff' : n === 2 ? '55' : 'cc'; q.addColorStop(0, c + a); q.addColorStop(.35, c + (k.belly ? 'bb' : '55')); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(0, s ? H * .72 : 0, W, H * .28); }
    g.setLineDash([4, 5]); g.strokeStyle = 'rgba(40,25,15,.25)'; g.lineWidth = 1.4; for(const y of [.27, .73]){ g.beginPath(); g.moveTo(112, y * H); g.lineTo(W, y * H); g.stroke(); } g.setLineDash([]);
    for(const s of [-1, 1]){ g.strokeStyle = 'rgba(60,25,15,.42)'; g.lineWidth = 3; g.beginPath(); g.moveTo(84, H / 2 + s * 36); g.quadraticCurveTo(122, H / 2 + s * 66, 88, H / 2 + s * 108); g.stroke(); g.fillStyle = 'rgba(30,15,10,.6)'; g.beginPath(); g.arc(20, H / 2 + s * 24, 2.6, 0, TAU); g.fill(); }
    const m = g.createLinearGradient(0, 0, 26, 0); m.addColorStop(0, 'rgba(225,150,130,.75)'); m.addColorStop(1, 'rgba(225,150,130,0)'); g.fillStyle = m; g.fillRect(0, 0, 26, H); g.restore(); }));
}
// ครีบโปร่งมีก้านครีบแผ่จากโคน (u = โคนไปปลาย)
function finSkin(){ return canvas(256, 256, (g) => { const d = g.createImageData(256, 256); for(let y = 0; y < 256; y++) for(let x = 0; x < 256; x++){ const u = x / 255, v = y / 255, i = (y * 256 + x) * 4, ray = .5 + .5 * Math.cos(v * TAU * 13 + Math.sin(u * 9 + v * 20) * .25), l = lerp(.72, 1, ray), edge = clamp((1 - u + .035 * Math.cos(v * TAU * 13)) * 14); d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * l; d.data[i + 3] = 255 * edge * clamp(lerp(1.02, .42, u) + ray * .26); } g.putImageData(d, 0, 0); }); }

const HI = curve([[0, .016], [.05, .04], [.14, .068], [.28, .093], [.42, .1], [.58, .088], [.74, .062], [.88, .04], [1, .036]]), WD = curve([[0, .017], [.05, .042], [.14, .064], [.28, .08], [.42, .083], [.58, .07], [.74, .045], [.88, .023], [1, .012]]), X = (s) => .5 - s * .8;
function koiBody(){
  const m = new Mesh(), W1 = [1, 1, 1];
  m.grid(26, 18, (u, v) => { const a = v * TAU, s = u * u * .35 + u * .65, h = HI(s), c = -Math.cos(a); return [X(s), c * h * (c > 0 ? 1.04 : .92) - .004, Math.sin(a) * WD(s) * (1 - .1 * Math.max(0, c))]; }, (u, v) => [(u * u * .35 + u * .65) / 2 * .99 + .002, v / 4], W1);
  m.grid(3, 18, (u, v) => { const a = v * TAU, q = 1 - u; return [X(0) + .006 * u, -Math.cos(a) * HI(0) * q - .004, Math.sin(a) * WD(0) * q]; }, () => [.002, .125], (u) => u > .5 ? [.25, .1, .08] : W1);
  // ตาและหนวด
  for(const s of [-1, 1]){ const e = [X(.085), .017, s * .05]; for(const [R, c, o] of [[.0125, [.75, .6, .3], 0], [.0095, [.012, .012, .015], .0055]]) m.grid(6, 10, (u, v) => { const a = u * Math.PI, b = v * TAU; return [e[0] + Math.sin(a) * Math.cos(b) * R, e[1] + Math.sin(a) * Math.sin(b) * R, e[2] + s * (Math.cos(a) * R * .7 + o)]; }, () => [.25, .125], c);
    for(const [x, l] of [[.49, .034], [.472, .046]]) m.grid(4, 4, (u, v) => { const a = v * TAU, q = .0035 * (1 - u * .8); return [x + u * l * .25 + Math.cos(a) * q, -.018 - u * l * .75 + Math.sin(a) * q * .4, s * (.016 + u * l * .7) + Math.sin(a) * q]; }, () => [.02, .125], [.85, .62, .5]); }
  return m.geometry();
}
function koiFins(){
  const m = new Mesh(), uv = (u, v) => [u * .98 + .01, v], c = [1, 1, 1], top = (x) => HI((.5 - x) / .8) * 1.04 - .008;
  m.grid(6, 10, (u, v) => { const q = v * 2 - 1, L = .25 * (.56 + .44 * Math.abs(q) ** 1.3); return [X(1) + .02 - u * L, q * (.034 + .115 * u ** .8), .006 * Math.sin(v * 9) * u]; }, uv, c);                                                 // หางแฉก
  m.grid(4, 12, (u, v) => { const x = lerp(.2, -.19, v), h = .085 * (v < .12 ? v / .12 : 1 - .62 * ((v - .12) / .88) ** .8) + .006; return [x - u * .045, top(x) + u * h, 0]; }, uv, c);                                       // ครีบหลัง
  for(const s of [-1, 1]){ const fan = (x, y, z, L, a0, a1, dy, k) => m.grid(5, 7, (u, v) => { const a = lerp(a0, a1, v), q = L * u * (.78 + .22 * Math.sin(clamp(v * .9 + .1) * Math.PI)); return [x - Math.sin(a) * q - .03 * (v - .5) * (1 - u), y + dy * q, s * (z + Math.cos(a) * q)]; }, uv, c, (u) => s * k * u);
    fan(.235, -.045, .052, .15, .35, 1.25, -.18, 1); fan(-.01, -.076, .035, .09, .7, 1.4, -.35, .5); }                                                                                                                    // ครีบอก ครีบท้อง
  m.grid(3, 5, (u, v) => [-.16 - v * .05 - u * .05, -HI((.66 + v * .05)) * .9 - u * .065 * (1 - v * .4), 0], uv, c);                                                                                                       // ครีบก้น
  return m.geometry();
}
const SWIM = `float kw=clamp((.42-position.x)/.9,0.,1.2), kp=kFish.z+position.x*5.2; transformed.z+=(.006+.085*kw*kw)*sin(kp)*kSwim-kFish.w*(position.x-.1)*(position.x-.1); transformed.y+=abs(flap)*.022*sin(kFish.z*.37+1.); transformed.x-=abs(flap)*.012*cos(kFish.z*.37);`;
const swimGL = (s, u) => { s.uniforms.kSwim = u; s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec4 kFish; attribute float flap; uniform float kSwim;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWIM)
  .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{ float w=clamp((.42-position.x)/.9,0.,1.2), d=(.006+.085*w*w)*5.2*cos(kFish.z+position.x*5.2)-2.*kFish.w*(position.x-.1); objectNormal=normalize(vec3(objectNormal.x-d*objectNormal.z,objectNormal.y,objectNormal.z+d*objectNormal.x)); }'); };

/** เส้นทางวงปิดจาก f(0..1) → [x, z] เดินด้วยความเร็วคงที่ */
function route(f, n = 160){ let P = Array.from({ length: n }, (_, i) => f(i / n)); const L = [0];
  for(let k = 0; k < 3; k++) P = P.map((_, i) => { const q = [0, 0]; for(let j = -5; j <= 5; j++) for(const c of [0, 1]) q[c] += P[(i + j + n) % n][c] / 11; return q; }); P.push(P[0]);   // ลบมุมหักของแนวบ่อ ให้ปลาเลี้ยวโค้งนุ่ม
  for(let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = L[n];
  return { len, at(d, o){ d = (d % len + len) % len; let a = 0, b = n; while(b - a > 1){ const m = a + b >> 1; if(L[m] <= d) a = m; else b = m; } const t = (d - L[a]) / (L[b] - L[a] || 1); o[0] = lerp(P[a][0], P[b][0], t); o[1] = lerp(P[a][1], P[b][1], t); return o; } }; }

// ══ บัวสาย ══
// ภาพ 1024×512: ซ้าย = ใบบัว, ขวาบน = กลีบดอก (โคนอยู่ล่าง), ขวาล่าง = ขาวล้วน (ก้าน เกสร)
function lilySkin(){
  return canvas(1024, 512, (g) => { const r = random(5), c = 256; g.fillStyle = '#5a7f33'; g.fillRect(0, 0, 512, 512);
    const q = g.createRadialGradient(c, c, 8, c, c, 256); q.addColorStop(0, '#7f9a45'); q.addColorStop(.1, '#4f7a2e'); q.addColorStop(.7, '#3b6626'); q.addColorStop(.93, '#466828'); q.addColorStop(1, '#7a5230'); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
    for(let i = 0; i < 420; i++){ const a = r(0, TAU), R = Math.sqrt(r(.03, 1)) * 250, s = r(3, 15); g.fillStyle = r() < .32 ? `rgba(92,44,34,${r(.05, .24)})` : r() < .5 ? `rgba(30,62,20,${r(.05, .2)})` : `rgba(160,190,90,${r(.04, .16)})`; g.beginPath(); g.ellipse(c + Math.cos(a) * R, c + Math.sin(a) * R, s, s * r(.3, .7), a, 0, TAU); g.fill(); }
    const vein = (x, y, a, L, w, d) => { const n = 9; let px = x, py = y; g.strokeStyle = `rgba(140,170,84,${d ? .3 : .5})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for(let i = 1; i <= n; i++){ px += Math.cos(a) * L / n; py += Math.sin(a) * L / n; a += r(-.035, .035); g.lineTo(px, py); if(i === 5 && d < 2) for(const s of [-1, 1]) q2.push([px, py, a + s * r(.16, .24), L * .48, w * .6, d + 1]); } g.stroke(); }, q2 = [];
    for(let i = 0; i < 19; i++) vein(c, c, (i + .5) / 19 * TAU, 238, 3.4, 0); while(q2.length) vein(...q2.shift());
    g.strokeStyle = 'rgba(120,60,45,.7)'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 253, 0, TAU); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(512, 0, 512, 512); const p = g.createLinearGradient(0, 256, 0, 0); p.addColorStop(0, '#ffe9c9'); p.addColorStop(.16, '#fff'); p.addColorStop(.6, '#ececec'); p.addColorStop(1, '#cfcfcf'); g.fillStyle = p; g.fillRect(512, 0, 512, 256);
    for(let i = 0; i < 34; i++){ const x = 516 + i * 15; g.strokeStyle = i % 2 ? 'rgba(90,0,30,.17)' : 'rgba(255,255,255,.4)'; g.lineWidth = r(1.5, 4); g.beginPath(); g.moveTo(768 + (x - 768) * .55, 256); g.quadraticCurveTo(x, 130, 768 + (x - 768) * .4, 0); g.stroke(); } });
}
const PADUV = (x, z) => [.25 + x * .246, .5 + z * .49], PETUV = (u, v) => [.505 + v * .49, .505 + u * .49], WHITE = () => [.75, .25];
function pad(m, r, x, y, z, R, rot, top){
  const cut = r(.14, .24), ph = r(0, 9), curl = r(.01, .065), c = lerp(.78, 1.15, r()), tint = r() < .16 ? [1.25 * c, .82 * c, .6 * c] : [c * r(.9, 1.12), c, c * .85], tilt = r(-.03, .03), ti2 = r(-.03, .03);
  m.grid(7, 46, (u, v) => { const a = cut + v * (TAU - cut * 2), k = u * (1 + .018 * Math.sin(a * 5 + ph)) * (1 - .09 * Math.exp(-Math.min(v, 1 - v) * 55) * u), e = Math.max(0, u - .8) / .2, q = a + rot, px = Math.cos(q) * k * R, pz = Math.sin(q) * k * R;
    return [x + px, y + (.004 + .006 * u * Math.sin(a * 4 + ph) + curl * e * e * (.35 + .65 * Math.sin(a * 2 + ph) ** 2)) * R / .3 + tilt * px + ti2 * pz, z + pz]; }, (u, v) => { const a = cut + v * (TAU - cut * 2); return PADUV(Math.cos(a) * u, Math.sin(a) * u); }, tint);
  return top;
}
function petal(m, C, a, el, L, w, col, cup = .5, up = .9){   // กลีบปลายแหลม โค้งเป็นอุ้ง
  const ca = Math.cos(a), sa = Math.sin(a); m.grid(6, 4, (u, v) => { const e = el + up * (u - .35) * .55, s = (v - .5) * 2, b = w * Math.sin(Math.PI * clamp(.13 + u * .87) ** .82) ** .75 * (u > .985 ? .05 : 1), d = L * u, o = .012 + Math.cos(e) * d - Math.sin(e) * cup * b * s * s, h = Math.sin(e) * d + Math.cos(e) * cup * b * s * s; return [C[0] + ca * o - sa * b * s, C[1] + h, C[2] + sa * o + ca * b * s]; }, PETUV, (u) => { const k = lerp(.95, 1.08, u); return [col[0] * k, col[1] * lerp(1.5, .85, u), col[2] * lerp(1.35, .9, u)]; });
}
const stem = (m, A, B, r0, col) => m.grid(6, 5, (u, v) => { const a = v * TAU, q = u * u * (3 - 2 * u); return [lerp(A[0], B[0], q) + Math.cos(a) * r0, lerp(A[1], B[1], u), lerp(A[2], B[2], q) + Math.sin(a) * r0]; }, WHITE, col);
const GREEN = lin(0x7f9348), MAROON = lin(0x6d3a34), STEM = lin(0x6b6a3c);
function flower(m, r, x, y, z, R, open, tint){   // open: 0 = ตูม .. 1 = บานเต็มที่
  const C = [x, y, z], a0 = r(0, TAU), c = tint.map((q) => q * r(.88, 1.12)), k = 1 - open;
  for(let i = 0; i < 4; i++) petal(m, [x, y - .006, z], a0 + i / 4 * TAU, lerp(.06, 1.42, k), R * 1.0, R * .19, i % 2 ? GREEN : MAROON.map((q, j) => (q + GREEN[j]) / 2), .45, lerp(.5, .5, k));
  if(open < .15){ for(let i = 0; i < 7; i++) petal(m, C, a0 + i / 7 * TAU + .3, 1.44, R * .97, R * .17, c, .6, .45); return; }
  const layers = [[8, .16, 1, .2], [8, .42, .97, .2], [8, .72, .88, .19], [7, 1.02, .74, .17]];
  layers.forEach(([n, el, l, w], j) => { for(let i = 0; i < n; i++) petal(m, C, a0 + (i + j * .5) / n * TAU + r(-.06, .06), lerp(el, 1.3, k * .85) + r(-.05, .05), R * l * r(.95, 1.04), R * w, c.map((q) => q * lerp(1.08, .86, j / 3)), .5); });
  const Y = lin(0xf3b51f), O = lin(0xd9622a); m.grid(2, 10, (u, v) => [x + Math.cos(v * TAU) * R * .13 * u, y + R * (.14 - .03 * u), z + Math.sin(v * TAU) * R * .13 * u], WHITE, Y);
  for(let i = 0; i < 38; i++){ const a = i * 2.39996, q = i / 38, s = R * lerp(.07, .2, q), h = R * lerp(.36, .27, q) * r(.9, 1.1), bx = x + Math.cos(a) * s, bz = z + Math.sin(a) * s, out = R * lerp(-.02, .12, q); m.grid(2, 3, (u, v) => { const t = v * TAU, w = R * .014 * (1 - u * .45); return [bx + Math.cos(a) * out * u * u + Math.cos(t) * w, y + R * .05 + h * u, bz + Math.sin(a) * out * u * u + Math.sin(t) * w]; }, WHITE, (u) => u > .9 ? Y : O); }
}

export function createPonds(std){
  const T = { value: 0 }, swim = { value: 1 }, kits = []; let skin, fins, blob, lilyMat, bodyG, finG;
  // ไฟใต้น้ำ: pN = ความสว่าง (0 กลางวัน .. 1 กลางคืน), pL = ตำแหน่งโคม 12 ดวง (w = 1 เมื่อใช้)
  const N = { value: 0 }, L = { value: Array.from({ length: 12 }, () => new THREE.Vector4()) };
  /** ให้วัสดุรับแสงไฟใต้น้ำ: kind = 'body' ของในน้ำ, 'water' ผิวน้ำ, 'jet' สายน้ำและหยดน้ำ, 'lens' หน้าโคม */
  function soak(m, kind, k = 1){
    const old = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null, glow = `float g=0.; for(int i=0;i<12;i++) if(pL[i].w>0.){ vec3 d=pL[i].xyz-vPw; float q=dot(d,d);`;
    const add = { body: `${glow} g+=(.45+.55*max(0.,dot(wn,normalize(d))))*exp(-q*.75)/(1.+q*5.); } e=diffuseColor.rgb*g*3.2;`, jet: `e=vec3(.2+.95*exp(-max(0.,vPw.y-.33)*1.3));`, lens: `e=vec3(3.);`,
      water: `float ca=pow(.5+.5*sin(vPw.x*13.+sin(vPw.z*9.+pT*1.7)*1.6+pT)*sin(vPw.z*12.-pT*1.3+sin(vPw.x*8.-pT)*1.5),2.), g=0.; vec3 vd=normalize(vPw-cameraPosition); vec2 sl=vd.xz/min(vd.y,-.06);
        for(int i=0;i<12;i++) if(pL[i].w>0.){ vec2 d=vPw.xz+sl*(pL[i].y-vPw.y)-pL[i].xz; float q=dot(d,d); if(q<4.) g+=exp(-q*1.5)*(.17+.3*ca)+.75*exp(-q*42.); } e=vec3(g); pA=clamp(g*.7,0.,.7)*pN;` }[kind];
    const f = (s) => { old?.(s); s.uniforms.pN = N; s.uniforms.pL = L; s.uniforms.pT = T; s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec3 vPw;\n#include <common>').replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          w=instanceMatrix*w;
        #endif
          vPw=(modelMatrix*w).xyz; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying vec3 vPw; uniform float pN, pT; uniform vec4 pL[12];\n#include <common>').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float pA=0.; if(pN>0.){ vec3 e=vec3(0.), wn=(vec4(normal,0.)*viewMatrix).xyz; ${add} totalEmissiveRadiance+=e*vec3(.5,.88,1.)*pN*${k.toFixed(2)}; }`).replace('#include <opaque_fragment>', 'diffuseColor.a=min(1.,diffuseColor.a+pA);\n#include <opaque_fragment>'); };
    f.key = kind + k + (old ? old.key || old : ''); m.onBeforeCompile = f; return m;
  }
  /** เงาสะท้อนตึกกระจก: ยิงแนวสะท้อนจากผิวน้ำไปชนทรงกระบอก แล้ววาดกระจก กรอบตั้ง และแนวพื้นแต่ละชั้น */
  const mirror = ([x, z, R, H]) => `vec3 wR=reflect(normalize(vWt-cameraPosition),wNn); vec2 o=vWt.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}); float a=dot(wR.xz,wR.xz), b=dot(o,wR.xz), ds=b*b-a*(dot(o,o)-${(R * R).toFixed(2)});
        if(ds>0.&&b<0.){ float s=(-b-sqrt(ds))/a, y=vWt.y+max(wR.y,.02)*s; vec2 h=o+wR.xz*s; float u=atan(h.x,h.y)*${(14 / Math.PI).toFixed(3)}, e=smoothstep(.0,.04,ds/(a*${(R * R).toFixed(2)})), wd=.03+.02*s, v=smoothstep(wd+.05,wd,abs(fract(u+.5)-.5)), fl=smoothstep(.34,.24,abs(fract(y/4.2+.5)-.5)*4.2);
          vec3 day=mix(vec3(.07,.2,.36),vec3(.3,.5,.68),clamp(y/${H.toFixed(1)},0.,1.)*.7+.2*sin(floor(u+.5)*2.3)*.5+.1), nite=vec3(.16,.24,.32); day=mix(day,vec3(.68,.72,.75),max(v,fl)*.85); nite=mix(nite,vec3(.1,.11,.13),max(v,fl)*.8);
          float k=e*step(y,${H.toFixed(1)})*(.12+.75*f*f); outgoingLight=mix(outgoingLight,mix(day,nite,pN)*.8,k); diffuseColor.a=max(diffuseColor.a,k); }`;
  /** ผิวน้ำ: ใสเมื่อมองตรงลง สะท้อนฟ้าเมื่อมองเฉียง มีระลอกลม และวงน้ำรอบจุดที่น้ำพุตก (jets = [x, z] พิกัดโลก)  tower = [x, z, รัศมี, สูง] ตึกกระจกทรงกระบอกที่สะท้อนในน้ำ */
  function water(color, jets = [], tower){
    const m = std(color, .07, .12); m.transparent = true; m.opacity = 1; m.depthWrite = false; m.userData.noCast = true; const J = { value: Array.from({ length: 6 }, (_, i) => new THREE.Vector3(...(jets[i] || [0, 0]), jets[i] ? 1 : 0)) };
    m.onBeforeCompile = (s) => { s.uniforms.wT = T; s.uniforms.wJ = J; s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec3 vWt;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWt=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying vec3 vWt; uniform float wT; uniform vec3 wJ[6]; vec3 wNn;\n#include <common>').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 p=vWt.xz, g=vec2(0.); float t=wT;
          g+=vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*5.3+t*1.7+sin(p.y*1.9+t*.4)*1.3)*.016; g+=vec2(-.5,.87)*cos(dot(p,vec2(-.5,.87))*8.1+t*2.3+sin(p.x*2.3-t*.5)*1.2)*.013; g+=vec2(.96,-.28)*cos(dot(p,vec2(.96,-.28))*14.7-t*3.1+sin(p.y*3.7)*1.1)*.008;
          for(int i=0;i<6;i++){ vec2 d=p-wJ[i].xy; float r=length(d)+.001; g+=wJ[i].z*d/r*cos(r*21.-t*9.)*.2*exp(-r*1.9)*smoothstep(.02,.2,r); }
          g*=1./(1.+max(0.,distance(cameraPosition,vWt)-8.)*.06); wNn=normalize(vec3(-g.x,1.,-g.y)); normal=normalize((viewMatrix*vec4(wNn,0.)).xyz); }`)
        .replace('#include <opaque_fragment>', `{ float f=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.); diffuseColor.a=mix(.2,.9,f*f*f); ${tower ? mirror(tower) : ''} }\n#include <opaque_fragment>`); };
    if(tower) m.onBeforeCompile.key = 'tower' + tower; return soak(m, 'water');
  }
  /** กอบัว: spots = [x, z, จำนวนใบ, ดอก, โทน], clear(x, z) = ระยะจากจุดนั้นถึงขอบบ่อหรือสิ่งกีดขวาง */
  function lilies(spots, y, floor, clear, sd){
    lilyMat ||= (() => { const m = std(0xffffff, .62, 0, lilySkin(), 0, { vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.lT = T; s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute float flap; uniform float lT;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed+=flap*vec3(.006*sin(lT*.9+position.x*1.3),.004*sin(lT*1.5+position.x*2.1+position.z*1.7),.006*cos(lT*.8+position.z*1.3));'); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.45; material.specularF90*=.35;'); }; return soak(m, 'body'); })();
    const m = new Mesh(), r = random(sd), P = []; for(const [x, z, n, fl, tone] of spots){ const F = [];
      const fit = (R, far) => { for(let k = 0; k < 60; k++){ const a = r(0, TAU), q = far * Math.sqrt(r()), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; if(clear(px, pz) > R + .06 && P.every((o) => Math.hypot(o[0] - px, o[1] - pz) > (o[2] + R) * .97)) return [px, pz, R]; } };
      for(let i = 0; i < fl; i++){ const o = fit(.1, .4); if(o){ P.push(o); F.push(o); } }
      for(let i = 0; i < n; i++){ const o = fit(i < 3 ? r(.25, .34) : r(.13, .25), .45 + n * .07); if(!o) continue; P.push(o); const f0 = m.F.length; pad(m, r, o[0], y + .008, o[1], o[2], Math.atan2(o[1] - z, o[0] - x) + Math.PI + r(-.5, .5)); m.F.fill(1, f0); stem(m, [x, floor, z], [o[0], y, o[1]], .0045, STEM); }
      F.forEach((o, i) => { const open = i === 0 ? r(.85, 1) : i === 1 ? r(.5, .8) : 0, h = open ? r(.07, .13) : r(.05, .12), R = open ? r(.14, .165) : .12, f0 = m.F.length; stem(m, [x, floor, z], [o[0], y + h + .004, o[1]], .007, STEM); flower(m, r, o[0], y + h, o[1], R, open, tone); m.F.fill(1.4, f0 + 42); }); }
    const o = new THREE.Mesh(m.geometry(), lilyMat); o.castShadow = o.receiveShadow = true; o.userData.noHit = true; o.name = 'lilies'; return o;
  }
  /** ฝูงปลา: list = [เส้นทาง f(0..1), ลาย, ความยาว ม., ความเร็ว ม./วิ., ความลึก y], floor = ก้นบ่อ (วางเงา) */
  function koi(list, floor){
    skin ||= koiSkin(); fins ||= finSkin(); bodyG ||= koiBody(); finG ||= koiFins();
    blob ||= canvas(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.75)'); q.addColorStop(.5, 'rgba(0,0,0,.4)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
    const n = list.length, at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), G = new THREE.Group(), bm = std(0xffffff, .4, 0, skin, 0, { vertexColors: true }), fm = std(0xffffff, .45, 0, fins, 0, { vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false }); at.setUsage(THREE.DynamicDrawUsage);
    bm.onBeforeCompile = (s) => { swimGL(s, swim); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv+=kFish.xy;'); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.4; material.specularF90*=.3;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.18));'); }; fm.onBeforeCompile = (s) => { swimGL(s, swim); };
    soak(bm, 'body'); soak(fm, 'body');
    const mk = (g, m, ord) => { g = g.clone(); g.setAttribute('kFish', at); const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.userData.noHit = true; o.renderOrder = ord; G.add(o); return o; };
    const body = mk(bodyG, bm, 0), fin = mk(finG, fm, -1), shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.05, .3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blob, transparent: true, opacity: .7, depthWrite: false }), n); shade.renderOrder = -2; shade.frustumCulled = false; shade.userData.noHit = true; G.add(shade);
    const F = list.map(([f, k, L, v, y], i) => { at.setXYZW(i, k % 2 / 2, (3 - (k >> 1)) / 4, 0, 0); fin.setColorAt(i, new THREE.Color(...lin(KOI[k].fin))); return { p: route(f), L, v, y, d: i * 3.71, ph: i * 1.9 }; });
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), a = [0, 0], b = [0, 0], c = [0, 0], e = [0, 0];
    function step(t){ F.forEach((f, i) => { const h = f.L * .3, dir = Math.sign(f.v), d = f.d + f.v * (t + 1.6 * Math.sin(t * .31 + f.ph)), hd = (P, q) => Math.atan2(-(q[1] - P[1]), q[0] - P[0]); f.p.at(d - dir * h * 2, a); f.p.at(d - dir * h * .4, b); f.p.at(d + dir * h * .4, c); f.p.at(d + dir * h * 2, e);
      const yaw = hd(b, c), dy = hd(c, e) - hd(a, b), bend = clamp(Math.atan2(Math.sin(dy), Math.cos(dy)) * .42, -.5, .5), y = f.y + .014 * Math.sin(t * .6 + f.ph * 2); Q.setFromAxisAngle(UP, yaw); p.set((b[0] + c[0]) / 2, y, (b[1] + c[1]) / 2); M.compose(p, Q, s.setScalar(f.L)); body.setMatrixAt(i, M); fin.setMatrixAt(i, M); p.y = floor + .008 + i * .0004; M.compose(p, Q, s); shade.setMatrixAt(i, M);
      at.setZ(i, f.ph + (t + 1.2 * Math.sin(t * .31 + f.ph)) * (3.2 + Math.abs(f.v) * 9) / (f.L + .4)); at.setW(i, bend); });
      at.needsUpdate = body.instanceMatrix.needsUpdate = fin.instanceMatrix.needsUpdate = shade.instanceMatrix.needsUpdate = true; }
    step(0); G.name = 'koi'; kits.push(step); return { g: G, step };
  }
  /** น้ำพุ: list = [[x, z] หัวพ่น, [x, z] จุดตก] พิกัดโลก, y0 = ปากหัวพ่น, top = ยอดโค้ง, y1 = ผิวน้ำ
   *  สายน้ำ = จุดน้ำที่ออกจากหัวพ่นคนละเวลาแล้วลอยตามแรงโน้มถ่วง จึงส่ายและขาดเป็นท่อนเองเมื่อไกลหัว, หยดน้ำและน้ำกระเซ็นคำนวณใน GPU */
  function fountain(list, y0, top, y1, floor){
    const G = new THREE.Group(), r = random(77), g = 9.8, vy = Math.sqrt(2 * g * (top - y0)), dur = vy / g + Math.sqrt(2 * (top - y1) / g); G.name = 'fountain';
    const add = (geo, m, ord) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.userData.noHit = true; o.renderOrder = ord; G.add(o); return o; }, wet = (op, more) => { const m = std(0xe6f3f8, .12, 0, null, 0, { transparent: true, opacity: op, depthWrite: false, emissive: 0x9fc4d2, emissiveIntensity: .1, ...more }); m.userData.noCast = true; return m; };
    const J = list.map(([a, b]) => ({ a, b, v: [(b[0] - a[0]) / dur, vy, (b[1] - a[1]) / dur] })), buf = (geo, o) => { for(const k in o) geo.setAttribute(k, new THREE.Float32BufferAttribute(o[k][0], o[k][1])); return geo; };
    // สายน้ำ: แกนหลัก 1 เส้น + เส้นฝอย 3 เส้นต่อหัว (P = จุดบนแนวโค้ง, N = ทิศออกจากแกน, sj = เวลาที่ลอยมา รัศมี เลขสุ่ม)
    { const P = [], N = [], S = [], I = [], V3 = THREE.Vector3; for(const j of J) for(const [R, n] of [[.0135, 7], [.0065, 4], [.0055, 4], [.005, 4]]){ const b = P.length / 3, seg = 110, sd = r(0, 50), side = new V3(-j.v[2], 0, j.v[0]).normalize();
        for(let i = 0; i <= seg; i++){ const t = i / seg * dur, up = new V3().crossVectors(side, new V3(j.v[0], vy - g * t, j.v[2]).normalize()); for(let k = 0; k <= n; k++){ const q = k / n * TAU, c = Math.cos(q), s = Math.sin(q); P.push(j.a[0] + j.v[0] * t, y0 + vy * t - g * t * t / 2, j.a[1] + j.v[2] * t); N.push(side.x * c + up.x * s, up.y * s, side.z * c + up.z * s); S.push(t, R, sd); } }
        for(let i = 0; i < seg; i++) for(let k = 0; k < n; k++){ const q = b + i * (n + 1) + k; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } }
      const geo = buf(new THREE.BufferGeometry(), { position: [P, 3], normal: [N, 3], sj: [S, 3] }); geo.setIndex(I); const m = wet(1);
      m.onBeforeCompile = (s) => { s.uniforms.fT = T; s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec3 sj; uniform float fT; varying vec3 vSj;\n#include <common>').replace('#include <begin_vertex>', `#include <begin_vertex>
          { float e=sj.x-fT, k=sj.z, a=sj.x, far=smoothstep(.15,.95,a), thin=step(sj.y,.01);
            vec3 jit=vec3(sin(e*17.+k)+.6*sin(e*41.+k*2.3),sin(e*23.+k*1.7)+.5*sin(e*53.+k),sin(e*19.+k*3.1)+.6*sin(e*37.+k*1.3))*(.011+.03*thin)*a;
            float bead=sin(e*88.+k)*.55+sin(e*147.+k*2.1)*.45, r=sj.y*(1.+.5*far)*(1.+bead*mix(.12,.85,far));
            r*=mix(1.,smoothstep(-.75,-.1,sin(e*61.+k*1.9)+.6*sin(e*29.+k)+.5*(1.-far)),max(far,thin*.6));
            transformed+=normal*max(r,0.)+jit; vSj=vec3(e,a,k); }`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying vec3 vSj;\n#include <common>').replace('#include <opaque_fragment>', `{ float f=1.-abs(dot(normal,normalize(vViewPosition))), st=.5+.5*sin(vSj.x*210.+vSj.z+f*5.); diffuseColor.a=clamp(mix(.3,.78,f*f)+st*.2*smoothstep(.1,.7,vSj.y),0.,.95); }\n#include <opaque_fragment>`); };
      add(geo, soak(m, 'jet'), 3); }
    // หยดน้ำ: กระเด็นออกข้างสายน้ำ และกระเซ็นขึ้นจากจุดตก (p0 จุดเริ่ม, v0 ความเร็ว, pk = อายุ เฟส ขนาด)
    { const P0 = [], V0 = [], K = []; for(const j of J){ for(let i = 0; i < 95; i++){ const s = r(.004, .0105) * (r() < .12 ? 1.4 : 1), w = .055 + .1 * r() * r(); P0.push(j.a[0], y0, j.a[1]); V0.push(j.v[0] * r(.94, 1.06) + r(-w, w), vy * r(.955, 1.012), j.v[2] * r(.94, 1.06) + r(-w, w)); K.push(dur * .985, r(), s); }
          for(let i = 0; i < 60; i++){ const a = r(0, TAU), o = r(.12, .75), u = r(.7, 2.1) * (r() < .15 ? 1.25 : 1), q = r(0, .07); P0.push(j.b[0] + Math.cos(a) * q, y1, j.b[1] + Math.sin(a) * q); V0.push(Math.cos(a) * o + j.v[0] * .12, u, Math.sin(a) * o + j.v[2] * .12); K.push(2 * u / g, r(), r(.003, .0085)); } }
      const src = new THREE.IcosahedronGeometry(1, 1), geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', src.attributes.position); geo.setAttribute('normal', src.attributes.normal); for(const [k, a] of [['p0', P0], ['v0', V0], ['pk', K]]) geo.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), 3)); geo.instanceCount = K.length / 3;
      const m = wet(.72); m.onBeforeCompile = (s) => { s.uniforms.dT = T; s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec3 p0, v0, pk; uniform float dT;\n#include <common>').replace('#include <begin_vertex>', `vec3 transformed;
          { float c=dT/pk.x+pk.y, a=fract(c)*pk.x, h=fract(sin(floor(c)*12.9898+pk.y*78.233)*43758.5453)-.5; vec3 v=v0*vec3(1.+h*.05,1.+h*.02,1.-h*.05), w=v-vec3(0.,9.8*a,0.); float sp=length(w); vec3 d=w/sp;
            float s=pk.z*(1.+.35*h)*smoothstep(0.,.12,a/pk.x+.02); transformed=p0+v*a-vec3(0.,4.9*a*a,0.)+position*s+d*dot(position,d)*s*min(1.6,sp*.32); }`); };
      add(geo, soak(m, 'jet', 1.25), 4); }
    // ฟองและผิวน้ำปั่นป่วนตรงจุดตก
    { const P = [], N = [], U = [], I = []; J.forEach((j, i) => { for(const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]){ P.push(j.b[0] + a * .62, y1 + .004, j.b[1] + b * .62); N.push(0, 1, 0); U.push(a, b); } const q = i * 4; I.push(q, q + 2, q + 1, q, q + 3, q + 2); });
      const geo = buf(new THREE.BufferGeometry(), { position: [P, 3], normal: [N, 3], fuv: [U, 2] }); geo.setIndex(I); const m = wet(1, { roughness: .8 });
      m.onBeforeCompile = (s) => { s.uniforms.oT = T; s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec2 fuv; varying vec2 vF; varying vec2 vO;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fuv; vO=position.xz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying vec2 vF; varying vec2 vO; uniform float oT;
          vec2 fh(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
          float bub(vec2 p){ vec2 i=floor(p), f=fract(p); float o=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=vec2(float(x),float(y)), h=fh(i+c); float l=fract(oT*(.5+h.x*.6)+h.y), R=(.16+.3*h.x)*sin(l*3.1416), d=length(c+.2+.6*h-f); o=max(o,(smoothstep(R,R-.08,d)*.35+smoothstep(.07,0.,abs(d-R+.05))*.8)*step(.04,R)); } return o; }\n#include <common>`)
          .replace('#include <opaque_fragment>', `{ float r=length(vF), a=atan(vF.y,vF.x), n=.5+.25*sin(a*3.+oT*2.1+vO.x*5.)+.25*sin(a*5.-oT*2.7+vO.y*7.); vec2 q=vF/max(r,.001)*(r-oT*.09);
            float b=max(bub(vF*9.+vO),bub(vF*17.+vO*3.)*.8), core=smoothstep(.2+.07*n,.02,r)*(.5+.35*n), ring=smoothstep(.62+.2*n,.12,r)*b*.75; diffuseColor.a=clamp(core+ring,0.,.88); }\n#include <opaque_fragment>`); };
      add(geo, soak(m, 'jet', .8), 2); }
    // หัวพ่นทองเหลือง: ท่อตั้งจากก้นบ่อ ข้อต่อ และหัวเรียวเอียงตามทิศน้ำ
    { const m = new Mesh(), lathe = (o, d, prof) => { const D = new THREE.Vector3(...d).normalize(), A = new THREE.Vector3(1, 0, 0).cross(D).normalize(), B = D.clone().cross(A); m.grid(prof.length - 1, 14, (u, v) => { const [h, R] = prof[Math.round(u * (prof.length - 1))], a = v * TAU, c = Math.cos(a) * R, s = Math.sin(a) * R; return [o[0] + D.x * h + A.x * c + B.x * s, o[1] + D.y * h + A.y * c + B.y * s, o[2] + D.z * h + A.z * c + B.z * s]; }, () => [0, 0], [1, 1, 1]); };
      for(const j of J){ const l = Math.hypot(...j.v), d = j.v.map((q) => q / l), k = .15, o = [j.a[0] - d[0] * k, y0 - d[1] * k, j.a[1] - d[2] * k]; lathe([o[0], floor, o[2]], [0, 1, 1e-4], [[0, .022], [o[1] - floor, .022]]); lathe(o, d, [[-.03, .001], [-.028, .02], [-.012, .033], [.01, .036], [.022, .033], [.024, .04], [.05, .04], [.052, .03], [.075, .029], [.14, .0165], [.15, .0165], [.15, .011], [.12, .009]]); }
      const o = new THREE.Mesh(m.geometry(), soak(std(0xb08d4c, .32, .8, null, 0, { side: THREE.DoubleSide }), 'body')); o.castShadow = true; o.userData.noHit = true; G.add(o); }
    // โคมไฟใต้น้ำ: ข้างหัวพ่นและใต้จุดน้ำตก หัวละ 2 ดวง ตัวโคมสเตนเลส หน้าโคมกระจก
    { const ring = new Mesh(), lens = new Mesh(); J.forEach((j, i) => { const l = Math.hypot(j.v[0], j.v[2]) || 1, dx = j.v[0] / l, dz = j.v[2] / l; [[j.a, .24, 0], [j.b, .1, .24]].forEach(([p, f, w], q) => { const x = p[0] + dx * f - dz * w, z = p[1] + dz * f + dx * w; L.value[i * 2 + q]?.set(x, floor + .07, z, 1);
        const prof = [[0, .1], [.012, .1], [.014, .078], [.06, .078], [.064, .074], [.064, .056], [.056, .054]]; ring.grid(6, 18, (u, v) => { const [h, R] = prof[Math.round(u * 6)]; return [x + Math.cos(v * TAU) * R, floor + h, z + Math.sin(v * TAU) * R]; }, () => [0, 0], [1, 1, 1]); lens.grid(1, 18, (u, v) => [x + Math.sin(v * TAU) * u * .055, floor + .058, z + Math.cos(v * TAU) * u * .055], () => [0, 0], [1, 1, 1]); }); });
      for(const [q, m] of [[ring, std(0xb9c0c4, .3, .85, null, 0, { side: THREE.DoubleSide })], [lens, soak(std(0xcfe0e4, .1, .1, null, 0, { side: THREE.DoubleSide }), 'lens')]]){ const o = new THREE.Mesh(q.geometry(), m); o.userData.noHit = true; G.add(o); } }
    return G;
  }
  return { water, lilies, koi, fountain, soak, tick(t, night = 0){ T.value = t % 1000; N.value = night; } };
}
/** ระยะจากจุดถึงขอบรูปหลายเหลี่ยม (ลบ = อยู่นอก) */
export function insideBy(pts, x, z){ let d = 1e9, odd = false; for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [ax, az] = pts[j], [bx, bz] = pts[i], ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); if((az > z) !== (bz > z) && x < ax + ex * (z - az) / (ez || 1e-9)) odd = !odd; } return odd ? d : -d; }
export const _preview = { koiSkin, lilySkin };
