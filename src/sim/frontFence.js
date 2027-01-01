// แนวหน้าโครงการริมถนนเลียบคลอง แบบรูปถ่าย: รั้วราวเหล็กบนขอบปูน ผ้าดำขาว กำแพงปูนเทา ประตูเหล็กสองบาน เสาไฟฟ้าริมถนนกับสายไฟและสายสื่อสารหนาแน่น
//   หน่วยเมตร ในกลุ่มตามแนวคลอง: x = ไปทางตะวันตกตามถนน, z = ไปทางคลอง (ขอบถนน z = -19.5)   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น ff)
import * as THREE from 'three';
import { buildPole, buildArm, buildSpan } from './utilityPole';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = 2 * PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => { const f = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; f(); return f; };
/** F แนวรั้ว, E ขอบถนน, P แนวเสาไฟฟ้า, GH ความสูงประตูเหล็ก, GT มุมเปิดประตู */
export const FF = { F: -21.6, E: -19.5, P: -20.45, GH: 1.72, GT: 1.42 };
const FONT = '"Noto Sans Thai",Tahoma,sans-serif';

/* ── ผิววัสดุ ── */
const speck = (c, w, h, r, n, cols, s = 2) => { for(let i = 0; i < n; i++){ c.fillStyle = cols[r() * cols.length | 0]; c.fillRect(r() * w, r() * h, 1 + r() * s, 1 + r() * s); } };
const blot = (c, x, y, R, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); };
/** เหล็กทาสีเก่า สีลอกเป็นสนิม  k = ปริมาณสนิม */
const paintRust = (cv, base, k, sd) => cv(512, 512, (c, w, h) => { const r = seq(sd); c.fillStyle = base; c.fillRect(0, 0, w, h); speck(c, w, h, r, 5000, ['rgba(60,60,58,.1)', 'rgba(255,255,255,.12)']);
  for(let i = 0; i < 90 * k; i++){ const x = r() * w, y = r() * h, R = 6 + r() * r() * 46; blot(c, x, y, R * 1.5, '138,92,58', .35); for(let j = 0; j < 14; j++){ c.fillStyle = ['#7a4426', '#8d5330', '#5e351f', '#9a6a44'][r() * 4 | 0]; c.globalAlpha = .75; c.beginPath(); c.ellipse(x + r(-R, R) * .6, y + r(-R, R) * .6, 1 + r() * R * .3, 1 + r() * R * .22, r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; } });
/** ปูนทาสีขาวเก่า มีราดำ */
const oldWhite = (cv) => cv(512, 512, (c, w, h) => { const r = seq(811); c.fillStyle = '#c9c8c1'; c.fillRect(0, 0, w, h); for(let i = 0; i < 90; i++) blot(c, r() * w, r() * h, 20 + r() * 70, r() < .6 ? '92,90,80' : '236,235,228', .1 + r() * .2); for(let i = 0; i < 60; i++){ const x = r() * w; c.fillStyle = `rgba(52,50,44,${.05 + r() * .12})`; c.fillRect(x, r() * h * .5, 2 + r() * 7, 60 + r() * 260); } speck(c, w, h, r, 9000, ['rgba(50,48,42,.2)', 'rgba(240,238,230,.2)']); });
/** หน้ากำแพงปูนฉาบทาสีเทา 1 ภาพ = 1 ช่วง: คราบน้ำจากทับหลัง ตะไคร่โคน รอยแตก */
const plaster = (cv, sd) => cv(1024, 400, (c, w, h) => { const r = seq(sd); c.fillStyle = '#9a9ea0'; c.fillRect(0, 0, w, h); for(let i = 0; i < 70; i++) blot(c, r() * w, r() * h, 40 + r() * 150, r() < .5 ? '120,124,126' : '172,176,177', .16);
  for(let i = 0; i < 70; i++){ const x = r() * w, L = 30 + r() * r() * 330, g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(52,54,52,${.12 + r() * .25})`); g.addColorStop(1, 'rgba(52,54,52,0)'); c.fillStyle = g; c.fillRect(x, 0, 2 + r() * 12, L); }
  const b = c.createLinearGradient(0, h - 130, 0, h); b.addColorStop(0, 'rgba(66,66,50,0)'); b.addColorStop(1, 'rgba(52,52,38,.62)'); c.fillStyle = b; c.fillRect(0, h - 130, w, 130); speck(c, w, h, r, 15000, ['rgba(40,42,42,.1)', 'rgba(235,238,238,.1)']);
  c.strokeStyle = 'rgba(38,38,36,.75)'; for(let n = 0; n < 3; n++){ let x = r(.1, .9) * w, y = r() < .5 ? 0 : h; const s = y ? -1 : 1; c.lineWidth = 1 + r() * 1.4; c.beginPath(); c.moveTo(x, y); for(let i = 0; i < 9 + r() * 12; i++){ x += r(-22, 26); y += s * r(6, 26); c.lineTo(x, y); } c.stroke(); } });
/** ดินแห้งปนหญ้าตาย ขอบจางหาย (พื้นใส) */
const dryDirt = (cv) => cv(1024, 256, (c, w, h) => { const r = seq(907); c.clearRect(0, 0, w, h); for(let i = 0; i < 260; i++){ const y = h * (.5 + r(-.34, .34)), x = r() * w, R = 20 + r() * 60; for(const X of [x, x - w, x + w]) blot(c, X, y, R, ['150,126,92', '126,104,74', '168,146,108'][i % 3], .2); } for(let i = 0; i < 3800; i++){ const x = r() * w, y = h * (.5 + r(-.44, .44)), a = r() * 7, L = 5 + r() * 16; c.strokeStyle = ['#a88f60', '#8d744a', '#c0a878', '#6f5c3c'][r() * 4 | 0]; c.globalAlpha = .55; c.lineWidth = 1 + r(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke(); } c.globalAlpha = 1; });
/** ใบประกาศติดเสา */
const sheet = (cv, bg, L, sd) => cv(256, 360, (c, w, h) => { const r = seq(sd); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; for(const [t, y, s, col, band] of L){ if(band){ c.fillStyle = band; c.fillRect(0, y - s * .72, w, s * 1.4); } c.fillStyle = col; c.font = `900 ${s}px ${FONT}`; c.fillText(t, w / 2, y, w - 18); } for(let i = 0; i < 9; i++) blot(c, r() * w, r() * h, 20 + r() * 60, '96,84,60', .2); c.strokeStyle = 'rgba(70,64,52,.3)'; for(const y of [h * .33, h * .66]){ c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + r(-4, 4)); c.stroke(); } });
const SHEETS = [['#f4f3ee', [['ขาย', 62, 76, '#fff', '#c81e24'], ['ที่ดินเปล่า', 148, 46, '#1b2d78'], ['ติดถนนเลียบคลอง', 206, 32, '#222'], ['สนใจติดต่อ', 258, 34, '#222'], ['เจ้าของขายเอง', 314, 34, '#c81e24']], 21], ['#f6c531', [['ให้เช่า', 64, 72, '#b3151b'], ['ห้องพักรายเดือน', 142, 36, '#1a1a1a'], ['แอร์ · เฟอร์ครบ', 200, 34, '#1a1a1a'], ['เข้าอยู่ได้ทันที', 258, 36, '#b3151b'], ['โทรสอบถาม', 318, 36, '#1a1a1a']], 22], ['#f2f4f8', [['รับซื้อบ้าน', 58, 50, '#fff', '#1f3f93'], ['บ้าน ที่ดิน คอนโด', 136, 34, '#1f3f93'], ['ประเมินฟรี', 196, 46, '#c81e24'], ['จ่ายสด', 262, 54, '#1f3f93'], ['ไม่ผ่านนายหน้า', 322, 30, '#333']], 23], ['#ef7d22', [['บ้านมือสอง', 60, 48, '#fff'], ['ผ่อนตรง', 138, 62, '#ffe94a'], ['ไม่เช็คบูโร', 214, 48, '#fff'], ['ดาวน์น้อย', 284, 48, '#ffe94a']], 24], ['#f7f6f2', [['เงินด่วน', 60, 62, '#c81e24'], ['ถูกกฎหมาย', 130, 36, '#222'], ['รถแลกเงิน', 190, 46, '#1d6b34'], ['อนุมัติไว', 250, 44, '#c81e24'], ['สอบถามได้ทุกวัน', 314, 28, '#333']], 25]];
/** ป้ายโครงการบ้านบนเสา (ตามรูป) */
const board = (cv) => cv(640, 440, (c, w, h) => { c.fillStyle = '#e9eef0'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#a9c0c9'); g.addColorStop(1, '#e4ecee'); c.fillStyle = g; c.fillRect(0, 0, w, 320); c.fillStyle = '#6a2434'; c.fillRect(0, 318, w, 122); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1e3a4a'; c.font = `900 96px ${FONT}`; c.fillText('บารานี บลิซ', w / 2, 84, w - 40); c.font = `700 42px ${FONT}`; c.fillText('รังสิต - คลอง 1', w / 2, 168); c.font = `800 46px ${FONT}`; c.fillText('บ้านเดี่ยว British Village', w / 2, 248, w - 40); c.fillStyle = '#fff'; c.font = `800 44px ${FONT}`; c.fillText('เริ่ม', 110, 382); c.font = `900 100px ${FONT}`; c.fillText('6.99', 300, 384); c.font = `800 48px ${FONT}`; c.fillText('ล้าน', 500, 382); });
/** ไวนิลโฆษณาบ้านพิงเสา */
const vinyl = (cv) => cv(480, 860, (c, w, h) => { c.fillStyle = '#1f6a4b'; c.fillRect(0, 0, w, 190); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 70px ${FONT}`; c.fillText('บ้านใหม่', w / 2 - 40, 66); c.font = `700 36px ${FONT}`; c.fillText('รังสิต - นครนายก', w / 2 - 40, 138); c.beginPath(); c.moveTo(420, 30); c.lineTo(462, 84); c.lineTo(434, 84); c.lineTo(434, 150); c.lineTo(406, 150); c.lineTo(406, 84); c.lineTo(378, 84); c.fill();
  const g = c.createLinearGradient(0, 190, 0, 520); g.addColorStop(0, '#7fb2da'); g.addColorStop(1, '#dfeaf0'); c.fillStyle = g; c.fillRect(0, 190, w, 330); c.fillStyle = '#5f8a45'; c.fillRect(0, 470, w, 60); c.fillStyle = '#ece8df'; c.fillRect(70, 320, 340, 170); c.fillStyle = '#4a4f58'; c.beginPath(); c.moveTo(44, 324); c.lineTo(170, 236); c.lineTo(330, 250); c.lineTo(440, 324); c.fill(); c.fillStyle = '#35505f'; for(const [x, y, a, b] of [[100, 346, 70, 46], [200, 346, 50, 46], [290, 340, 90, 54], [104, 420, 60, 70], [200, 416, 46, 74]]) c.fillRect(x, y, a, b); c.fillStyle = '#8b8f94'; c.fillRect(280, 418, 112, 72);
  c.fillStyle = '#2b2f86'; c.fillRect(0, 520, w, 240); c.fillStyle = '#ffe23c'; c.font = `900 78px ${FONT}`; c.fillText('ใหญ่ทุกฟังก์ชัน', w / 2, 590, w - 30); c.fillStyle = '#fff'; c.font = `800 54px ${FONT}`; c.fillText('4 นอน 3 น้ำ', w / 2, 694); c.fillStyle = '#efe9f2'; c.fillRect(0, 760, w, 100); c.fillStyle = '#2b2f86'; c.font = `900 72px ${FONT}`; c.fillText('เริ่ม 3 ลบ.', w / 2, 812); });
const wallTag = (cv) => cv(128, 160, (c, w, h) => { c.fillStyle = '#25408f'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9e9ee'; c.fillRect(10, 52, 108, 50); c.fillStyle = '#c8242c'; c.fillRect(0, 112, w, 48); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `900 30px ${FONT}`; c.fillText('ห้ามทิ้ง', 64, 38); c.fillText('ขยะ', 64, 147); c.fillStyle = '#25408f'; c.fillText('24 ชม.', 64, 88); });

/** วัสดุทั้งหมดของแนวหน้าโครงการ */
export function frontMats({ cv, tex, std }){
  const two = { side: THREE.DoubleSide }, clear = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }, dirt = std(0xffffff, 1, 0, tex(dryDirt(cv), true), 0, clear); dirt.userData.noCast = true;
  const o = { ffR: std(0xffffff, .72, .15, tex(paintRust(cv, '#a9aba6', 1.5, 31), true), .6), ffG: std(0xffffff, .62, .15, tex(paintRust(cv, '#b4b9ba', .7, 32), true), .8), ffW: std(0xffffff, .55, .08, tex(paintRust(cv, '#e3e4e0', .22, 33), true), .9), ffO: std(0xffffff, .95, 0, tex(oldWhite(cv), true), 1.1), ffC: std(0xc4c1b6, .97, 0, tex(oldWhite(cv), true), 1.7), ffT: std(0xbcc0c2, .95, 0, tex(oldWhite(cv), true), 2.2),
    ffK: std(0x17171a, .88, 0, null, 0, two), ffL: std(0xdcd9e2, .88, 0, null, 0, two), ffD: dirt, ffM: std(0xe6eef2, .03, 1), ffE: std(0xc4261d, .45, .1), ffX: std(0xd9dcda, .55, .1), ffY: std(0xf0c419, .6, 0, null, 0, two), ffB: std(0xffffff, .7, 0, tex(board(cv)), 0), ffV: std(0xffffff, .55, 0, tex(vinyl(cv)), 0, two), ffS: std(0xffffff, .6, 0, tex(wallTag(cv)), 0) };
  for(let i = 0; i < 3; i++) o['ffP' + i] = std(0xffffff, .95, 0, tex(plaster(cv, 41 + i)), 0); SHEETS.forEach((s, i) => { o['ffA' + i] = std(0xffffff, .85, 0, tex(sheet(cv, ...s)), 0, two); }); return o;
}

/* ── ใบไม้ (สีในจุดยอด) ── */
export class Leaves { constructor(){ this.P = []; this.N = []; this.C = []; }
  /** ใบเดี่ยวพับกลาง: จุดโคน p ทิศปลาย d ทิศหน้าใบ n ยาว L กว้าง w */
  add(p, d, n, L, w, c){ const s = d.clone().cross(n).normalize(), up = n.clone().multiplyScalar(w * .22), t = p.clone().addScaledVector(d, L), m = p.clone().addScaledVector(d, L * .45), a = m.clone().addScaledVector(s, w / 2).add(up), b = m.clone().addScaledVector(s, -w / 2).add(up); for(const [x, y, z, k] of [[p, a, t, 1], [p, t, b, .84]]) for(const q of [x, y, z]){ this.P.push(q.x, q.y, q.z); this.N.push(n.x, n.y, n.z); this.C.push(c[0] * k, c[1] * k, c[2] * k); } }
  mesh(mat){ const g = new THREE.BufferGeometry(); for(const [k, a] of [['position', this.P], ['normal', this.N], ['color', this.C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); const o = new THREE.Mesh(g, mat); o.receiveShadow = true; o.castShadow = true; o.userData.noHit = true; return o; } }
const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, GREEN = [0x4f7a2a, 0x3f6a24, 0x6a9236, 0x34591f, 0x7f9c42].map(lin), DRY = [0xa4824e, 0x8a6638, 0xc0a06a, 0x6f4f2e, 0x9a7a52].map(lin);

/* ── รั้ว ── */
/** ราวเหล็กนอน n เส้น ระหว่างเสา บนขอบปูนสูง K */
function bars(q, a, b, { m = 'ffR', H = 1.12, K = .28, n = 6, bay = 3, mid = 2, post = 'ffC', pw = .13, z = FF.F, r = .019, skipEnd = 0 } = {}){
  const L = b - a, N = Math.max(1, Math.round(L / bay)), w = L / N; if(K) q.span('ffC', a, b, -.1, K, z - .09, z + .09);
  for(let i = 0; i <= N; i++) if(!(skipEnd & 1 && !i) && !(skipEnd & 2 && i === N)) q.rbox(post, a + i * w - pw / 2, a + i * w + pw / 2, -.1, H + .07, z - pw / 2, z + pw / 2, .012);
  for(let i = 0; i < N; i++) for(let k = 1; k <= mid; k++){ const x = a + (i + k / (mid + 1)) * w; q.span(m, x - .025, x + .025, K, H + .02, z - .016, z - .008); q.span(m, x - .003, x + .003, K, H + .02, z - .04, z - .01); }
  for(let k = 0; k < n; k++){ const y = K + .1 + (H - K - .1) * k / (n - 1); q.rod(m, V(a, y, z + .006), V(b, y, z + .006), k === n - 1 ? r * 1.25 : r, 8); }
  q.put('mpH', new THREE.BoxGeometry(L, 1.9, .1), V((a + b) / 2, .95, z));
}
/** แผ่นผ้าจากฟังก์ชัน f(u,v) */
const cloth = (q, m, nu, nv, f) => { const P = [], T = [], I = []; for(let j = 0; j <= nv; j++) for(let i = 0; i <= nu; i++){ P.push(...f(i / nu, j / nv)); T.push(i / nu, j / nv); if(i < nu && j < nv){ const k = j * (nu + 1) + i; I.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); q.put(m, g, V(0, 0, 0)); };
/** ผ้าดำขาวจับจีบตกท้องช้างบนราวบน มีโบว์ขาวที่หัวช่วง */
function drape(q, a, b, r, { y = 1.16, z = FF.F + .07, w = 1.9 } = {}){
  const N = Math.max(1, Math.round((b - a) / w)), W = (b - a) / N;
  for(let i = 0; i < N; i++){ const x0 = a + i * W, d = r(.34, .44), ph = r(0, 6), sag = (u) => 4 * u * (1 - u), top = (u) => y - .07 * sag(u) * 1.3;
    const fold = (u, v) => .018 * Math.sin(v * 21 + ph + 2 * u) * (.35 + sag(u)) + .05 * sag(u) * Math.sin(v * PI);
    cloth(q, 'ffK', 26, 12, (u, v) => [x0 + u * W, top(u) - v * (.1 + d * .78 * sag(u)), z + fold(u, v)]);
    cloth(q, 'ffL', 26, 6, (u, v) => [x0 + u * W, top(u) - (.1 + d * .78 * sag(u)) - v * (.05 + .16 * sag(u)) + .025, z + .012 + fold(u, 1 + v * .5)]); }
  for(let i = 0; i <= N; i++){ const x = a + i * W, c = V(x, y - .03, z + .05);
    for(let k = 0; k < 3; k++) cloth(q, 'ffL', 40, 2, (u, v) => { const e = u * TAU, R = (.02 + .1 * v) * (1 - k * .26); return [c.x + Math.cos(e) * R, c.y + Math.sin(e) * R, c.z + .02 + k * .018 + .018 * Math.sin(e * 9 + k) * v]; });
    for(const [m, dx, L] of [['ffK', .07, .5], ['ffL', -.03, .44]]) cloth(q, m, 10, 8, (u, v) => [x + dx + (u - .5) * (.07 + .1 * v), c.y - .03 - v * L, z + .025 + .016 * Math.sin(u * 15 + i)]); }
}
/** กำแพงปูนฉาบ ทับหลังยื่น เสาทุกช่วง */
function plasterWall(q, a, b, { z = FF.F, H = 1.5 } = {}){
  const N = Math.max(1, Math.round((b - a) / 4)), w = (b - a) / N; q.span('ffT', a, b, -.1, H, z - .07, z + .07); q.rbox('ffT', a - .05, b + .05, H, H + .11, z - .13, z + .13, .012); q.put('mpH', new THREE.BoxGeometry(b - a, 2, .1), V((a + b) / 2, 1, z));
  for(let i = 0; i < N; i++) for(const s of [1, -1]) q.put('ffP' + (i % 3), new THREE.PlaneGeometry(w, H), V(a + (i + .5) * w, H / 2, z + s * .0725), Q(0, s > 0 ? 0 : PI, 0));
  for(let i = 0; i <= N; i++){ const x = a + i * w; q.rbox('ffT', x - .12, x + .12, -.1, H + .002, z - .11, z + .11, .01); q.rbox('ffT', x - .16, x + .16, H, H + .125, z - .15, z + .15, .012); }
  q.put('ffS', new THREE.PlaneGeometry(.3, .38), V(b - .62, H - .32, z + .075));
}
/** บานประตูเหล็กยาว W จากบานพับไปทาง s (±1): ราวนอน ตะแกรงถักครึ่งล่าง */
function gateLeaf({ TF }, W, s){ const q = TF.begin(), g = new THREE.Group(), H = FF.GH, y0 = .14, X = (x) => s * x, tube = (x0, y0, x1, y1, r = .024) => q.rod('ffG', V(X(x0), y0, 0), V(X(x1), y1, 0), r, 10);
  for(const x of [.05, W - .03]) tube(x, y0, x, H, .03); for(let k = 0; k < 7; k++){ const y = y0 + (H - y0) * k / 6; tube(.05, y, W - .03, y, k % 6 ? .017 : .027); } for(const f of [1 / 3, 2 / 3]) tube(W * f, y0, W * f, H, .021);
  q.put('coM', new THREE.PlaneGeometry(W - .1, (H - y0) / 2), V(X(W / 2), y0 + (H - y0) / 4, 0)); for(const y of [.38, 1.45]) q.rod('rust', V(0, y - .06, 0), V(0, y + .06, 0), .022, 10); q.put('mpH', new THREE.BoxGeometry(W - .1, 1.8, .06), V(X(W / 2), .95, 0));
  if(s > 0){ const C = V(W - .02, 1.0, 0); for(let i = 0; i < 9; i++) q.put('rust', new THREE.TorusGeometry(.024, .005, 5, 10), V(C.x + .05 * Math.cos(i * .7), C.y + .06 * Math.sin(i * .7), .0), Q(i * .9, i * .7, 0)); q.rbox('dark', C.x - .03, C.x + .03, C.y - .13, C.y - .07, .02, .045, .006); }
  q.end(g); return g; }

/* ── เสาไฟฟ้า ── */
/** เสา 22 kV ริมถนน เอียงได้  lean = [ตามถนน, ขวางถนน] เรเดียน → จุดยึดสาย */
function roadPole({ TF, INS }, G, p){
  const g = new THREE.Group(), h = p.h || 12; g.position.set(p.u, 0, p.v); g.rotation.set(p.lean?.[1] || 0, 0, -(p.lean?.[0] || 0)); G.add(g); g.updateMatrix(); const at = (x, y, z) => V(x, y, z).applyMatrix4(g.matrix), top = p.top ?? h - .3;
  if(!p.old) buildPole({ TF }, g, 0, 0, h, .215, .135, { sign: [p.u > 0 ? -PI / 2 : PI / 2, 2.75], gnd: PI });
  const z0 = p.old ? 0 : .32, Z = p.old ? [-.95, .42, .95] : [-.66, .5, 1.34]; buildArm({ TF }, g, 0, top - .06, z0, p.old ? 2.3 : 2.24, { brace: !!p.old, bolt: !!p.old }); const q = TF.begin();
  if(!p.old){ for(const [z, s] of [[1.0, 1], [-.5, -1]]) q.rod('galv', V(.07, top - .1, z), V(.1, top - .95, s * .1), .017, 8); q.box('galv', .3, .08, .34, 0, top - .97, 0); }
  for(const z of Z) INS.pin(g, 0, top, z); const T = { hv: Z.map((z) => at(0, top + .25, z)), g, at };
  if(p.two){ buildArm({ TF }, g, 0, top - 1.25, .5, 1.5, { brace: false, bolt: false }); for(const z of [.25, 1.1]){ INS.pin(g, 0, top - 1.19, z); q.wire('wireC', [V(0, top + .25, z > 1 ? 1.34 : .5), V(.14, top - .3, z + .12), V(0, top - .94, z)], .008, 14); } }
  // แร็คลูกรอกแรงต่ำ 4 เส้น ฝั่งถนน
  const LY = [9.0, 8.76, 8.52, 8.28]; q.box('zinc', .05, 1, .008, 0, 8.64, .15); T.lv = LY.map((y) => { for(const s of [-.05, .05]) q.box('zinc', .045, .006, .1, 0, y + s, .195); q.rod('ivory', V(0, y - .036, .205), V(0, y, .205), .036, 12, .026); q.rod('ivory', V(0, y, .205), V(0, y + .036, .205), .026, 12, .036); return at(0, y, .24); });
  // เหล็กรัดและตะขอสายสื่อสารหลายระดับ
  T.tc = (y, d) => at(0, y, d); for(const y of [5.95, 6.5, 7.05]){ q.box('zinc', .33, .035, .33, 0, y, 0); q.box('zinc', .05, .05, .2, 0, y, .24); } q.end(g); return T;
}
/** ขดสายสำรองพันกันแขวนเสา */
function coil(q, c, R, n, r, tilt = 0){ for(let i = 0; i < n; i++){ const a = r(.82, 1.14) * R, b = a * r(.85, 1.2), ox = r(-.05, .05), oz = r(-.07, .07), ph = r(0, 6), tw = r(-.35, .35); q.put(i % 4 ? 'wireC' : 'dark', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 16 }, (_, k) => { const e = ph + k / 16 * TAU; return V(c.x + ox + Math.cos(e) * a * Math.cos(tilt + tw), c.y - b + Math.sin(e) * b + .02 * Math.sin(e * 3 + i), c.z + oz + Math.cos(e) * a * Math.sin(tilt + tw)); }), true), 34, r(.005, .011), 4, true)); } }
/** สายทั้งหมดของช่วงเสา A→B */
function spanLines(q, A, B, r){ A.hv.forEach((a, i) => buildSpan(q, a, B.hv[i], .5, .0125, { arm: .4, seg: 18 })); A.lv.forEach((a, i) => buildSpan(q, a, B.lv[i], .55 + r(0, .1), .0095, { arm: .15, seg: 16 }));
  for(let i = 0; i < 26; i++){ const y = [7.05, 6.5, 5.95][i % 3] + r(-.07, .07), d = r(.24, .4), big = i % 6 === 0; buildSpan(q, A.tc(y, d), B.tc(y + r(-.05, .05), r(.24, .4)), .4 + (r() < .3 ? r(.3, 1.1) : r(0, .28)), big ? r(.015, .022) : r(.0045, .0095), { m: i % 5 === 2 ? 'dark' : 'wireC', arm: 0, seg: 14 }); }
  const y = 6.5, f = (t) => { const v = A.tc(y, .34).lerp(B.tc(y, .34), t); v.y -= .5 * 4 * t * (1 - t); return v; }; for(const t of [.06, .93]){ q.rod('dark', f(t), f(t + .02), .085, 12); q.rod('dark', f(t + .02), f(t + .025), .085, 12, .03); q.rod('dark', f(t - .005), f(t), .03, 12, .085); } }
/** ใบประกาศพันรอบเสา  L = [[แบบ, ความสูง, ด้าน(0 ตะวันออก,1 ถนน,2 ตะวันตก), ขนาด]] */
function ads(q, L, r){ for(const [k, y, f, s = 1] of L){ const a = [-PI / 2, 0, PI / 2][f], w = .155 - .0045 * y + r(.004, .012), n = V(Math.sin(a), 0, Math.cos(a)), g = new THREE.PlaneGeometry(.3 * s, .42 * s, 6, 1), P = g.attributes.position; for(let i = 0; i < P.count; i++){ const e = Math.abs(P.getX(i)) / (.15 * s); P.setZ(i, -.035 * e * e * e + .012 * (P.getY(i) < 0 ? 1 : 0)); } g.computeVertexNormals(); q.put('ffA' + k, g, n.multiplyScalar(w).add(V(0, y, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, r(-.07, .07), 'YXZ'))); } }

/** สร้างทั้งแนวในกลุ่ม G   o = {u0 กำแพงหมู่บ้าน, uE ปลายรั้วก่อนทางเข้า, uW ต้นรั้วหลังทางเข้า, g0,g1 ช่องประตู, u1 กำแพงตะวันตก, old:{u,v} เสาเดิมริมกำแพง, hook จุดปลายสายเดิม}
 *  คืน { leaf: ใบไม้ทั้งหมด, leaves: [[กลุ่มบานประตู, ตำแหน่ง, ทิศเปิด]] } */
export function buildFrontFence(ctx, G, o){
  const { TF, std } = ctx, r = seq(9091), q = TF.begin(), Z = FF.F, lf = new Leaves(), { u0, uE, uW, g0, g1, u1 } = o;
  // ── รั้วฝั่งตะวันออก: ราวเหล็กสีขาว แล้วต่อด้วยรั้วผูกผ้า ──
  const um = u0 + Math.min(7.5, (uE - u0) * .45); bars(q, u0, um, { m: 'ffW', H: 1.18, K: .1, n: 5, bay: 1.9, mid: 0, post: 'ffW', pw: .075, r: .024 }); bars(q, um + .1, uE, { H: 1.06, K: .2, bay: 2.6 }); drape(q, um + .12, uE - .05, r, { y: 1.1, w: 1.75 });
  // ── ฝั่งตะวันตก: รั้วผูกผ้า กำแพงปูน รั้วราว ประตู รั้วราว ──
  const wa = uW + 9.2, wb = wa + 15.6, pg = .34; bars(q, uW, wa - .1, { H: 1.12, bay: 3, skipEnd: 2 }); drape(q, uW + .1, wa - .16, r); plasterWall(q, wa, wb); bars(q, wb + .14, g0 - pg, { H: 1.2, K: .12, bay: 2.9, mid: 1, skipEnd: 3 }); bars(q, g1 + pg, u1, { H: 1.2, K: .1, bay: 2.7, mid: 2, skipEnd: 1 });
  for(const u of [g0 - pg / 2 - .02, g1 + pg / 2 + .02]){ q.rbox('ffO', u - .16, u + .16, -.1, 2.0, Z - .16, Z + .16, .02); for(const y of [.38, 1.45]) q.box('rust', .36, .05, .05, u, y, Z); }
  { const a = V(g0 - pg / 2 - .02, 1.66, Z + .168); q.put('ffA0', new THREE.PlaneGeometry(.36, .5), a, Q(0, 0, -.06)); }
  // พื้นปูนทางเข้าประตู ขอบปูนริมถนนเป็นแผ่น ๆ แตกร้าว และดินแห้งบนไหล่ทาง
  q.span('ffC', g0 - .5, g1 + .5, -.1, .065, Z - 7, FF.E + .03); for(const z of [Z - 3.4, Z + .25]) q.span('dark', g0 - .5, g1 + .5, .06, .0665, z - .008, z + .008);
  const edge = (a, b) => { for(let u = a; u < b;){ const e = Math.min(b, u + r(2.2, 3.4)); q.put('ffC', new THREE.BoxGeometry(e - u - .022, .12, .46 + r(-.03, .03)), V((u + e) / 2, -.025 + r(-.008, .008), FF.E - .21), Q(r(-.012, .012), 0, r(-.003, .003))); u = e; }
    for(let u = a; u < b - 1; u += 7){ const L = Math.min(8, b - u); q.put('ffD', new THREE.PlaneGeometry(L, 1.7), V(u + L / 2, .055, (FF.E + Z) / 2), Q(-PI / 2, 0, 0)); } };
  edge(u0 - .4, uE); edge(uW, g0 - .6); edge(g1 + .6, u1);
  // ── ใบไม้: ไม้เลื้อยโคนกำแพงและบนรั้ว พงหญ้ารก ใบไม้แห้ง ──
  const leaf = (p, n, L, c, k = 1) => { const d = V(r(-1, 1), r(-1, 1), r(-1, 1)); d.addScaledVector(n, -d.dot(n)).normalize(); lf.add(p, d, n, L, L * r(.55, .8), c.map((x) => x * k)); };
  const mound = (u, z, R, H, n) => { for(let i = 0; i < n; i++){ const a = r(0, TAU), t = Math.sqrt(r()), e = Math.sqrt(Math.max(0, 1 - t * t)), y = H * e * r(.55, 1.05) + .02, nn = V(Math.cos(a) * t + r(-.4, .4), .55 + e * .6, Math.sin(a) * t + r(-.4, .4)).normalize(); leaf(V(u + Math.cos(a) * t * R, y, z + Math.sin(a) * t * R * .7), nn, r(.045, .1), GREEN[r() * 5 | 0], .45 + .6 * y / H); } };
  const climb = (u, z, H, w, n) => { const f = (y) => u + w * .5 * Math.sin(y * 3 + u * 5); for(let i = 0; i < n; i++){ const y = H * r() * r(.6, 1), s = w * (1 - .7 * y / H); leaf(V(f(y) + r(-s, s), y + .03, z + r(.004, .05)), V(r(-.4, .4), r(0, .6), 1).normalize(), r(.045, .085), GREEN[r() * 5 | 0], r(.65, 1.1)); } };
  for(let u = wa + .2; u < wb - .2; u += .42) mound(u + r(-.2, .2), Z + r(.28, .55), r(.3, .6), r(.1, .32), 70); for(let i = 0; i < 9; i++) climb(wa + .5 + (wb - wa - 1) * (i + r(.1, .9)) / 9, Z + .08, r(.5, 1.35), r(.1, .28), 130);
  for(const [a, b, d] of [[uW, wa, .9], [wb, g0 - .4, .6], [g1 + .4, u1, .45], [um, uE, .7], [u0, um, 1.2]]) for(let u = a + .2; u < b - .1; u += d){ mound(u + r(-.2, .2), Z + r(-.3, .32), r(.22, .5), r(.12, .34), 46); if(r() < (a >= wb ? .7 : .25)) climb(u, Z + .03, r(.6, 1.25), r(.15, .4), 110); }
  for(let i = 0; i < 1500; i++){ const t = r(), [a, b] = t < .2 ? [u0, uE] : t < .88 ? [uW, g0] : [g1, u1], u = r(a, b), z = r(Z + .15, FF.E - .1); leaf(V(u, .07 + r(0, .05), z), V(r(-.5, .5), 1, r(-.5, .5)).normalize(), r(.05, .13), DRY[r() * 5 | 0], r(.7, 1.15)); }
  // ── เสาไฟฟ้าริมถนน ──
  const L = o.poles.map((p) => ({ ...p, T: roadPole(ctx, G, p) })); for(let i = 1; i < L.length; i++) spanLines(q, L[i - 1].T, L[i].T, r);
  for(const [i, s] of [[0, 1], [L.length - 1, -1]]){ const p = L[i], a = p.T.at(0, 9.6, 0), b = V(p.u - s * 4.2, 0, p.v); q.rod('wireA', a, b, .008, 6); q.rod('galv', b.clone().lerp(a, .02), b, .02, 8); }   // สายยึดโยงปลายแนว
  L.forEach((p, i) => { const k = TF.begin(), g = p.T.g; if(p.ads) ads(k, p.ads, r);
    for(let n = 0; n < (p.coil ?? (i % 2 ? 1 : 0)); n++) coil(q, p.T.at((n % 2 ? .75 : -.5) * (1 + n * .2), [6.45, 6.95, 5.9][n % 3], .36), r(.24, .38), 11 + n * 3, r, n * .5);
    if(p.box) for(const [y, f, w, h, m] of p.box){ const x = f * .25; k.rbox(m, x - .09, x + .09, y, y + h, -w / 2, w / 2, .012); k.box('dark', .004, h * .86, .004, x + f * .0915, y + h / 2, w * .32); k.wire('wireC', [V(x, y, .05), V(x * .9, y - .25, .07), V(f * .16, y - .7, .1), V(f * .16, y - 1.5, .1)], .011, 16); k.wire('wireC', [V(x, y + h, -.04), V(x, y + h + .3, 0), V(f * .15, y + h + .9, .1)], .009, 12); }
    if(p.board){ for(const y of [3.15, 3.6]) k.box('galv', .36, .03, .36, 0, y, 0); k.rbox('ffX', -.235, -.215, 2.98, 3.76, -.57, .57, .004); k.put('ffB', new THREE.PlaneGeometry(1.12, .76), V(-.237, 3.37, 0), Q(0, -PI / 2, 0)); }
    if(p.vinyl) k.put('ffV', new THREE.PlaneGeometry(.95, 1.68), V(-.42, .86, .18), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.2, -PI / 2, .05, 'YXZ')));
    k.end(g); });
  // ต่อสายจากเสาเดิมริมกำแพงลงแนวถนน
  if(o.hook){ const p = L.find((p) => p.old); o.hook.forEach((a, i) => { const b = p.T.hv[i]; q.wire('wireC', [a, V(a.x * .6 + b.x * .4, (a.y + b.y) / 2 + .05, a.z * .6 + b.z * .4 + .18), b], .0125, 20); }); }
  // ── เสาบริการเตี้ย กระจกโค้ง และหลักกั้น ──
  for(const [u, v, h, lean] of o.posts || []){ const g = new THREE.Group(); g.position.set(u, 0, v); g.rotation.z = lean; G.add(g); buildPole({ TF }, g, 0, 0, h, .14, .1, { plain: true }); const k = TF.begin(); ads(k, [[3, 1.5, 0], [1, 2.05, 0, 1.05], [0, 1.6, 1]].map((a) => a), r); k.rbox('ffX', -.3, -.11, 3.1, 3.62, -.2, .2, .014); k.rbox('ffT', .1, .24, 2.5, 2.85, -.13, .13, .012); k.wire('wireC', [V(-.2, 3.62, 0), V(-.12, 4.2, .1), V(0, h - .3, .12)], .012, 14); k.end(g); }
  if(o.mirror){ const [u, v] = o.mirror, k = TF.begin(), g = new THREE.Group(), y = 2.25, f = V(-.93, -.08, .36).normalize(), R = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), f), c = V(0, y, 0).addScaledVector(f, .09); g.position.set(u, 0, v); g.rotation.z = -.05; G.add(g);
    for(let i = 0; i < 8; i++) k.rod(i % 2 ? 'ffL' : 'ffK', V(0, i * .3, 0), V(0, i * .3 + .3, 0), .038, 14); const s = 1.1, rr = .42; k.put('ffM', new THREE.SphereGeometry(s, 40, 14, 0, TAU, 0, Math.asin(rr / s)).rotateX(PI / 2).translate(0, 0, -Math.sqrt(s * s - rr * rr)), c, R); k.put('ffE', new THREE.TorusGeometry(rr + .012, .026, 10, 48), c, R); k.put('ffE', new THREE.CircleGeometry(rr, 32).rotateY(PI), c.clone().addScaledVector(f, -.012), R); k.rbox('ffX', -.05, -.04, 1.5, 1.66, -.2, .2, .004); k.end(g); }
  { const a = V(u1 - 4.4, .62, Z + .75), b = V(u1 - 2.2, .05, Z + 1.55); q.rod('ffO', a, b, .024, 10); q.rod('dark', V(a.x, 0, a.z), V(a.x + .04, .8, a.z), .03, 8); q.rod('ffC', V(a.x - .5, 0, a.z - .1), V(a.x - .46, .55, a.z - .1), .05, 8); cloth(q, 'ffY', 12, 1, (u, v) => [a.x + .05 + .05 * Math.sin(u * 9), .72 - u * .55, a.z + .03 + (v - .5) * .06 + .04 * Math.cos(u * 7)]); }
  q.end(G);
  const W = (g1 - g0) / 2 - .02; return { leaf: lf.mesh(std(0xffffff, .85, 0, null, 0, { vertexColors: true, side: THREE.DoubleSide })), leaves: [[gateLeaf(ctx, W, 1), g0, 1], [gateLeaf(ctx, W, -1), g1, -1]] };
}
