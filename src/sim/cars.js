// รถยนต์: เก๋ง (sedan) SUV (suv) แฮตช์แบ็ก (hatch) SUV ทรงกล่อง (jeep) กระบะตอนครึ่ง (pickup) และกระบะมีหลังคาคลุม + แร็ค (canopy)  ไม่มีโลโก้ยี่ห้อ
//   ตัวถังเป็นผิวโค้งต่อเนื่อง (Skin) ไฟ กระจก กระจัง ร่องประตู แปะตามผิวเดียวกันจึงโค้งตามมุมรถ
//   แต่ละแบบมีรุ่นละเอียด (ใกล้กล้อง) และรุ่นเบา (ไกล)  รถจอดวางซ้ำด้วย InstancedMesh, รถวิ่งใช้ body()
//   แกนของรถ: +x = หน้ารถ, +y = บน, +z = ขวาของรถ  จุดศูนย์กลางอยู่กลางคันที่พื้น
import * as THREE from 'three';
import { VW, vwKit } from './vw';   // รถโฟล์คคลาสสิก

const BLK = 0x101113, DRK = 0x1d1f22, GRY = 0x55595d, ALU = 0xc3c8cc, CHR = 0xe6eaed, LENS = 0xf2f6fa, RED = 0xa80d14, ORG = 0xe07a14, C = new THREE.Color();
export const mix = (a, b, t) => a + (b - a) * t, sat = (t) => Math.min(1, Math.max(0, t)), PI = Math.PI;
export const uniq = (l, d) => l.sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > d);   // เรียงและตัดค่าที่ชิดกันเกิน d

// เส้นโค้งผ่านจุด ไม่แกว่งเกินจุด (monotone cubic)
export function curve(P){
  if(typeof P === 'number') return () => P;
  const n = P.length, d = [], m = []; for(let i = 0; i < n - 1; i++) d[i] = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
  for(let i = 0; i < n; i++) m[i] = !i ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return (x) => { if(x <= P[0][0]) return P[0][1]; if(x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while(x > P[i + 1][0]) i++;
    const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, u = t * t, w = u * t; return (2 * w - 3 * u + 1) * P[i][1] + (w - 2 * u + t) * h * m[i] + (3 * u - 2 * w) * P[i + 1][1] + (w - u) * h * m[i + 1]; };
}

// รวมชิ้นส่วนเป็นก้อนเดียว สีอยู่ที่จุด
export class Bag {
  constructor(){ this.p = []; this.n = []; this.c = []; this.i = []; }
  add(g, col = 0xffffff){
    const o = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal; C.set(col).convertSRGBToLinear();
    for(let k = 0; k < P.count; k++){ this.p.push(P.getX(k), P.getY(k), P.getZ(k)); this.n.push(N.getX(k), N.getY(k), N.getZ(k)); this.c.push(C.r, C.g, C.b); }
    if(g.index) for(let k = 0; k < g.index.count; k++) this.i.push(o + g.index.getX(k)); else for(let k = 0; k < P.count; k++) this.i.push(o + k);
    g.dispose();
  }
  geometry(){ const g = new THREE.BufferGeometry(), f = (n, a) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); f('position', this.p); f('normal', this.n); f('color', this.c); g.setIndex(this.i); return g; }
}
const geo = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
export const grid = (rows, flip) => { const P = [], I = [], m = rows[0].length; for(const r of rows) for(const q of r) P.push(...q); for(let i = 0; i < rows.length - 1; i++) for(let j = 0; j < m - 1; j++){ const a = i * m + j, b = a + 1, c = a + m, d = c + 1; flip ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); } return geo(P, I); };

/** ผิวตัวถัง: เส้นรอบคันมองจากบน (มุมโค้ง) กับรูปตัดแนวตั้ง
 *  a = ระยะตามเส้นรอบคันจากกลางหน้ารถไปทางขวาจนถึงกลางท้ายรถ, y = ความสูงจริง
 *  s: F,R ปลายหน้า/หลัง  w ครึ่งความกว้าง  Lf,nf,Lr,nr ความยาวและความเหลี่ยมของมุม  lo(x),hi(x) ขอบล่าง/บน
 *     sec = [v, เพิ่มกว้าง, เลื่อนหน้า, เลื่อนหลัง]  mf,mr = จุดเริ่มเลื่อนตามแนวยาว  arch = [[x,y,r]] ซุ้มล้อ */
export class Skin {
  constructor(s){
    Object.assign(this, s); this.lo = curve(s.lo); this.hi = curve(s.hi); const col = (k) => curve(s.sec.map((q) => [q[0], q[k]])); this.dw = col(1); this.df = col(2); this.dr = col(3); this.arch = s.arch || [];
    const T = [], q = (L, n, x1, sg, th) => [x1 + sg * L * Math.max(0, Math.cos(th)) ** (2 / n), this.w * Math.max(0, Math.sin(th)) ** (2 / n)], N = 90;
    for(let k = 0; k <= N; k++) T.push(q(s.Lf, s.nf, s.F - s.Lf, 1, k / N * PI / 2)); for(let k = N; k >= 0; k--) T.push(q(s.Lr, s.nr, s.R + s.Lr, -1, k / N * PI / 2));
    let L = 0; this.T = T.map((p, i) => { if(i) L += Math.hypot(p[0] - T[i - 1][0], p[1] - T[i - 1][1]); return [L, ...p]; }); this.A = L;
  }
  ref(a){ const T = this.T; a = Math.min(this.A, Math.max(0, a)); let i = 0, j = T.length - 1; while(j - i > 1){ const m = i + j >> 1; T[m][0] <= a ? i = m : j = m; } const t = (a - T[i][0]) / (T[j][0] - T[i][0] || 1); return [mix(T[i][1], T[j][1], t), mix(T[i][2], T[j][2], t)]; }
  at(x){ const T = this.T; let i = 0; while(i < T.length - 2 && T[i + 1][1] > x) i++; return mix(T[i][0], T[i + 1][0], sat((T[i][1] - x) / (T[i][1] - T[i + 1][1] || 1))); }   // x → a
  bottom(x){ let b = this.lo(x); for(const [cx, cy, r] of this.arch){ const d = r * r - (x - cx) ** 2; if(d > 0) b = Math.max(b, cy + Math.sqrt(d)); } return b; }
  raw(a, y){ const [x, z] = this.ref(a), l = this.lo(x), v = sat((y - l) / (this.hi(x) - l)), f = sat((x - this.mf) / (this.F - this.mf)), r = sat((this.mr - x) / (this.mr - this.R));
    return [x + this.df(v) * (this.lin ? f : f * f) + this.dr(v) * (this.lin ? r : r * r), y, z * (1 + this.dw(v) / this.w) * (1 - .035 * (x / Math.max(Math.abs(this.F), Math.abs(this.R))) ** 2)]; }
  p(a, y, off = 0, s = 1){ const e = .004, q = this.raw(a, y); if(off){ const A = this.raw(Math.max(0, a - e), y), B = this.raw(Math.min(this.A, a + e), y), D = this.raw(a, y - e), U = this.raw(a, y + e); if(a < e) A[2] = -B[2]; if(a > this.A - e) B[2] = -A[2];
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [U[0] - D[0], U[1] - D[1], U[2] - D[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], L = -Math.hypot(...n) || 1; for(let k = 0; k < 3; k++) q[k] += n[k] / L * off; } q[2] *= s; return q; }
  y(a, v){ const x = this.ref(a)[0]; return mix(this.lo(x), this.hi(x), v); }
  // เปลือกปิดรอบคันพร้อมฝาบน: st = ตำแหน่ง a, lv = ระดับ v, crown = ความโค้งของฝา, hole(x,z) = เว้นช่อง
  shell(st, lv, nq, crown, hole){
    const P = [], I = [], n = st.length, m = lv.length, ring = [...st.map((a) => [a, 1]), ...st.slice(1, -1).reverse().map((a) => [a, -1])], N = ring.length;
    for(const [a, s] of ring){ const x = this.ref(a)[0], b = this.bottom(x), l = this.lo(x), h = this.hi(x); for(const v of lv) P.push(...this.p(a, Math.max(b, mix(l, h, v)), 0, s)); }
    for(let i = 0; i < N; i++) for(let j = 0; j < m - 1; j++){ const a = i * m + j, c = (i + 1) % N * m + j; I.push(a, a + 1, c, a + 1, c + 1, c); }
    const cap = []; for(let i = 0; i < n; i++){ const R = [], y = this.hi(this.ref(st[i])[0]), e = this.p(st[i], y), u = sat(e[2] / (this.w * .7)), cr = u * u * (3 - 2 * u); for(let k = 0; k <= nq; k++){ const q = Math.sin((1 - 2 * k / nq) * PI / 2); if(!k) R.push(i * m + m - 1); else if(k === nq) R.push((i ? i === n - 1 ? i : N - i : 0) * m + m - 1); else { R.push(P.length / 3); P.push(e[0], y + cr * crown(e[0], q * e[2], q), q * e[2]); } } cap.push(R); }
    for(let i = 0; i < n - 1; i++) for(let k = 0; k < nq; k++){ const a = cap[i][k], b = cap[i][k + 1], c = cap[i + 1][k], d = cap[i + 1][k + 1]; if(hole){ const x = (P[a * 3] + P[d * 3]) / 2, z = (P[a * 3 + 2] + P[d * 3 + 2]) / 2; if(hole(x, z)) continue; } I.push(a, b, c, b, d, c); }
    return geo(P, I);
  }
  // แผ่นแปะตามผิว: rows = [[a, ล่าง, บน], ...]  o.v = ล่าง/บนเป็นสัดส่วน v, o.off ลอยจากผิว, o.mid = คร่อมกลางรถ, o.sm = ขอบโค้ง
  patch(rows, o = {}){
    const nu = o.nu || 8, nv = o.nv || 3, off = o.off ?? .004, lin = (k) => (a) => { let i = 0; while(i < rows.length - 2 && a > rows[i + 1][0]) i++; return mix(rows[i][k], rows[i + 1][k], sat((a - rows[i][0]) / (rows[i + 1][0] - rows[i][0]))); }, f0 = o.sm ? curve(rows.map((r) => [r[0], r[1]])) : lin(1), f1 = o.sm ? curve(rows.map((r) => [r[0], r[2]])) : lin(2), a0 = rows[0][0], a1 = rows[rows.length - 1][0];
    const as = [...new Set([...Array(nu + 1).keys()].map((k) => mix(a0, a1, k / nu)).concat(o.sm ? [] : rows.map((r) => r[0])))].sort((a, b) => a - b);
    const mk = (s) => grid(as.map((a) => { const l = f0(a), h = f1(a); return [...Array(nv + 1).keys()].map((j) => { const t = mix(l, h, j / nv); return this.p(a, o.v ? this.y(a, t) : t, off, s); }); }), s > 0); return [mk(1), mk(-1)];
  }
}

const SEC = [[0, -.07, -.05, .05], [.1, -.03, 0, 0], [.3, -.012, 0, 0], [.55, 0, -.015, .015], [.72, -.004, -.05, .04], [.86, -.022, -.1, .07], [.95, -.05, -.15, .1], [1, -.085, -.2, .13]];
// ขนาดและเส้นของแต่ละแบบ (เมตร)
const SPEC = {
  sedan: { h: 2.3, w: .91, r: .33, ax: [1.4, -1.36], lo: .2, hi: [[-2.3, .97], [-2.05, 1.02], [-1.5, 1.03], [-.4, .97], [.8, .94], [1.2, .91], [1.7, .83], [2.1, .74], [2.3, .68]], Lf: .8, nf: 2.7, Lr: .55, nr: 3,
    g: { F: 1.16, R: -1.86, w: .8, hi: [[-1.86, 1.34], [-.7, 1.45], [.1, 1.46], [1.16, 1.4]], sec: [[0, .02, 0, 0], [.5, -.07, -.4, .45], [.85, -.17, -.74, .8], [1, -.25, -.95, 1.0]], mf: .0, mr: -.35 }, win: [.72, -1.12], bp: -.14, face: 'sedan' },
  suv: { h: 2.375, w: .915, r: .365, ax: [1.45, -1.4], lo: .27, hi: [[-2.375, 1.06], [-1.6, 1.08], [-.4, 1.04], [.9, 1.02], [1.5, .98], [2.0, .91], [2.375, .82]], Lf: .6, nf: 3, Lr: .42, nr: 3.2, clad: 1,
    g: { F: 1.2, R: -2.24, w: .81, hi: [[-2.24, 1.6], [-1.2, 1.69], [.1, 1.71], [1.2, 1.66]], sec: [[0, .02, 0, 0], [.5, -.05, -.4, .16], [.85, -.13, -.72, .34], [1, -.2, -.9, .46]], mf: .0, mr: -1.3 }, win: [.74, -1.86], bp: -.12, face: 'suv' },
  hatch: { h: 2.0, w: .86, r: .31, ax: [1.22, -1.24], lo: .2, hi: [[-2, .98], [-1.4, 1.0], [-.3, .95], [.8, .92], [1.2, .89], [1.65, .8], [2, .69]], Lf: .68, nf: 2.7, Lr: .45, nr: 3,
    g: { F: 1.12, R: -1.88, w: .76, hi: [[-1.88, 1.4], [-1, 1.48], [.1, 1.5], [1.12, 1.44]], sec: [[0, .02, 0, 0], [.5, -.05, -.42, .16], [.85, -.13, -.76, .34], [1, -.2, -.95, .46]], mf: -.05, mr: -1.0 }, win: [.7, -1.5], bp: -.2, face: 'hatch' },
  jeep: { h: 2.375, w: .92, r: .39, ax: [1.5, -1.42], lo: .36, hi: [[-2.375, 1.13], [1.0, 1.12], [1.8, 1.1], [2.2, 1.07], [2.375, 1.02]], Lf: .3, nf: 3.4, Lr: .22, nr: 3.6, clad: 1, sec: [[0, -.05, -.04, .04], [.12, 0, 0, 0], [.6, 0, 0, 0], [.85, -.008, -.02, .015], [.95, -.022, -.05, .03], [1, -.045, -.09, .055]],
    g: { F: 1.12, R: -2.24, w: .83, hi: [[-2.24, 1.79], [0, 1.82], [1.12, 1.78]], sec: [[0, .02, 0, 0], [.5, -.02, -.17, .04], [.88, -.06, -.33, .08], [1, -.12, -.42, .16]], mf: .1, mr: -1.6, Lf: .3, nf: 3.4, Lr: .2, nr: 3.6 }, win: [.86, -2.0], bp: -.1, face: 'jeep' },
  pickup: { h: 2.65, w: .925, r: .38, ax: [1.72, -1.5], lo: .42, hi: [[-2.65, 1.1], [-.6, 1.1], [-.3, 1.06], [.9, 1.05], [1.5, 1.03], [2.1, .98], [2.45, .92], [2.65, .85]], Lf: .5, nf: 3, Lr: .12, nr: 4, clad: 1, bed: [-2.57, -.5], sec: [[0, -.06, -.05, .02], [.12, -.02, 0, 0], [.35, -.005, 0, 0], [.6, 0, -.015, 0], [.78, -.006, -.05, .005], [.9, -.024, -.1, .01], [.96, -.04, -.14, .015], [1, -.065, -.18, .025]],
    g: { F: 1.46, R: -.42, w: .81, hi: [[-.42, 1.74], [.3, 1.79], [1.46, 1.74]], sec: [[0, .02, 0, 0], [.5, -.04, -.4, .03], [.85, -.1, -.74, .07], [1, -.17, -.92, .16]], mf: .1, mr: .0, Lr: .16, nr: 3.4 }, win: [1.02, -.27], bp: .34, face: 'pickup' },
};
const make = {};
const skins = (type) => make[type] ||= (() => { const s = SPEC[type], body = new Skin({ F: s.h, R: -s.h, w: s.w, lo: s.lo, hi: s.hi, sec: s.sec || SEC, Lf: s.Lf, nf: s.nf, Lr: s.Lr, nr: s.nr, mf: s.ax[0] + .1, mr: s.ax[1] - .1, arch: s.ax.map((x) => [x, s.r, s.r + (s.clad ? .065 : .045)]) });
  const top = new Skin({ Lf: .55, nf: 2.5, Lr: .5, nr: 2.7, lin: 1, ...s.g, lo: Array.isArray(s.hi) ? s.hi.map(([x, y]) => [x, y - .035]) : s.hi }); return { s, body, top }; })();

// ไฟหน้า/ไฟท้าย: พื้นที่บนผิวรถ ใช้ทั้งตัวโคมและแผ่นเรืองแสงตอนกลางคืน   F = จากกลางหน้า, T = จากกลางท้าย (ระยะตามเส้นรอบคัน)
const LAMP = {
  sedan: { F: [[.5, .625, .665], [.75, .62, .715], [1.0, .655, .755], [1.2, .72, .775]], T: [[.42, .8, .87], [.7, .77, .9], [.92, .79, .925], [1.12, .87, .935]] },
  suv: { F: [[.42, .82, .865], [.7, .78, .885], [.95, .79, .905], [1.1, .85, .91]], T: [[.4, .9, .965], [.68, .84, .985], [.9, .85, 1.0], [1.08, .93, 1.0]] },
  hatch: { F: [[.48, .63, .68], [.7, .61, .735], [.92, .66, .785], [1.12, .74, .81]], T: [[.52, .76, .88], [.72, .7, .92], [.9, .73, .94], [1.0, .84, .94]] },
  jeep: { F: [[.56, .8, 1.0], [.82, .8, 1.0]], T: [[.68, .74, 1.04], [.83, .74, 1.04]] },
  pickup: { F: [[.5, .84, .905], [.74, .8, .92], [.95, .82, .935], [1.1, .88, .94]], T: [[.74, .72, 1.07], [.9, .72, 1.07], [1.0, .75, 1.05]] },
};
const lampRows = (type, k) => { const { body } = skins(type), L = LAMP[type][k]; return k === 'F' ? L : L.map(([a, l, h]) => [body.A - a, l, h]).reverse(); };
const kind = (t) => t === 'canopy' ? 'pickup' : t;

function kit(type, hi){
  const T = kind(type), { s, body: B, top: G } = skins(T), paint = new Bag(), glass = new Bag(), trim = new Bag(), shine = new Bag(), to = { paint, glass, trim, shine }, h = s.h, A = B.A, r = s.r;
  const put = (bag, col, gs) => gs.forEach((g) => to[bag].add(g, col)), P = (bag, col, rows, o = {}) => put(bag, col, B.patch(rows, hi ? o : { ...o, nu: Math.min(o.nu || 4, 4), nv: 1, off: Math.max(o.off ?? .004, .008) })), Q = (bag, col, rows, o = {}) => put(bag, col, G.patch(rows, hi ? { v: 1, ...o } : { v: 1, ...o, nu: 5, nv: Math.min(o.nv || 3, 4), off: Math.max(o.off ?? .004, .012) }));
  const both = (f) => { f(1); f(-1); }, box = (bag, col, x, y, z, a, b, c, rz, ry) => { const g = new THREE.BoxGeometry(a, b, c); if(rz) g.rotateZ(rz); if(ry) g.rotateY(ry); g.translate(x, y, z); to[bag].add(g, col); };
  const ell = (bag, col, x, y, z, a, b, c, ry) => { const g = new THREE.SphereGeometry(1, hi ? 14 : 7, hi ? 10 : 5); g.scale(a, b, c); if(ry) g.rotateY(ry); g.translate(x, y, z); to[bag].add(g, col); };
  const tube = (bag, col, pts, rad, seg) => to[bag].add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), hi ? seg || pts.length * 4 : pts.length, rad, hi ? 7 : 4), col);
  const lathe = (bag, col, x, z, sd, prof, seg) => { const g = new THREE.LatheGeometry(prof.map((q) => new THREE.Vector2(...q)), seg); g.rotateX(PI / 2); if(sd < 0) g.rotateY(PI); g.translate(x, r, z); to[bag].add(g, col); };
  const X = (x) => B.at(x), rear = (d) => A - d, lampF = lampRows(T, 'F'), lampT = lampRows(T, 'T');

  // ── ตัวถังและห้องโดยสาร ──
  const sp = (n, a, b) => [...Array(n + 1).keys()].map((k) => mix(a, b, k / n)), arcs = B.arch.flatMap(([x, y, R]) => { const e = Math.sqrt(R * R - (y - B.lo(x)) ** 2), n = hi ? 12 : 7; return [...Array(n + 1).keys()].map((k) => X(x + e * Math.cos(k / n * PI))); });
  const aF = X(h - s.Lf * .35), aR = X(-h + s.Lr * .35), gap = hi ? .012 : .02;
  const st = uniq([...sp(hi ? 10 : 4, 0, aF), ...sp(hi ? 7 : 3, aF, X(h - s.Lf)), ...sp(hi ? 10 : 4, X(h - s.Lf), X(-h + s.Lr)), ...sp(hi ? 7 : 3, X(-h + s.Lr), aR), ...sp(hi ? 8 : 3, aR, A), ...arcs], gap); st[0] = 0; st[st.length - 1] = A;
  if(s.bed) st.push(X(s.bed[1]), X(s.bed[1] - .012)), st.sort((a, b) => a - b);
  const zb = s.w - .11, hole = s.bed && ((x, z) => x > s.bed[0] && x < s.bed[1] && Math.abs(z) < zb + .03);
  const cx = s.g.F, crown = (x, z, q) => { const f = sat((x - cx + .3) / .4), n = sat((h - x) / .5), e = 1 - Math.abs(q) ** 5; return s.bed && x < -.4 ? 0 : (.022 * e + (f ? .018 * f * n * Math.exp(-(((Math.abs(z) - s.w * .56) / .1) ** 2)) + .014 * f * n * (1 - q * q) : 0)); };
  paint.add(B.shell(st, hi ? [0, .06, .14, .26, .4, .52, .62, .72, .8, .87, .92, .96, .985, 1] : [0, .14, .5, .8, .93, 1], hi ? 14 : 6, crown, hole));
  const gF = G.at(s.g.F - .3), gR = G.at(s.g.R + .28), gs = uniq([...sp(hi ? 9 : 4, 0, gF), ...sp(hi ? 12 : 4, gF, gR), ...sp(hi ? 8 : 4, gR, G.A)], gap); gs[0] = 0; gs[gs.length - 1] = G.A;
  paint.add(G.shell(gs, hi ? [0, .1, .2, .3, .4, .5, .6, .7, .78, .84, .89, .93, .965, 1] : [0, .25, .5, .75, .88, 1], hi ? 10 : 4, (x, z, q) => (T === 'jeep' ? .02 : .035) * (1 - q * q)));
  // ใต้ท้องรถ และซุ้มล้อด้านใน
  box('trim', BLK, 0, s.lo + .06, 0, 2 * h - .5, .16, 2 * s.w - .62);
  for(const [x, y, R] of B.arch){ const e = Math.asin(Math.min(1, (y - B.lo(x)) / R)), n = hi ? 14 : 7, zi = s.w - .34;
    both((sd) => { trim.add(grid([...Array(n + 1).keys()].map((k) => { const t = mix(-e, PI + e, k / n), px = x + Math.cos(t) * R, py = y + Math.sin(t) * R; return [[px, py, sd * zi], [px, py, B.p(X(px), py)[2] * sd]]; }), sd > 0), BLK); trim.add(grid([...Array(n + 1).keys()].map((k) => { const t = mix(-e, PI + e, k / n), px = x + Math.cos(t) * R; return [[px, y + Math.sin(t) * R, sd * zi], [px, B.lo(x) - .02, sd * zi]]; }), sd < 0), BLK); });
    if(s.clad){ const w = T === 'jeep' ? .085 : .06; both((sd) => trim.add(grid([...Array(n + 1).keys()].map((k) => { const t = mix(-e, PI + e, k / n), f = (q, o) => B.p(X(x + Math.cos(t) * q), y + Math.sin(t) * q, o, sd); return hi ? [f(R - .004, -.03), f(R, .016), f(R + w * .6, .018), f(R + w, .012), f(R + w + .004, -.002)] : [f(R, .012), f(R + w, .012)]; }), sd > 0), DRK)); }
  }
  // ── ล้อ: ยาง ขอบอัลลอยก้านคู่ จานเบรก ──
  const seg = hi ? 32 : 14, tw = .115, rr = r * (T === 'jeep' || s.bed ? .67 : .74), rim = { sedan: 0x9ea3a8, suv: 0x3a3d41, hatch: 0xaab0b4, jeep: 0x2a2c2f, pickup: 0xb2b7bb }[T], NS = T === 'suv' ? 5 : T === 'jeep' || s.bed ? 6 : 5;
  for(const x of s.ax) both((sd) => { const z = sd * (B.p(X(x), r + B.arch[0][2] + .02)[2] - tw - .012);
    lathe('trim', BLK, x, z, sd, hi ? [[rr, -tw], [r - .03, -tw * 1.02], [r - .006, -tw * .8], [r, -tw * .4], [r, tw * .4], [r - .006, tw * .8], [r - .03, tw * 1.02], [rr + .035, tw * 1.03], [rr, tw * .94]] : [[rr, -tw], [r, -tw * .8], [r, tw * .8], [rr, tw]], seg);
    lathe('shine', rim, x, z, sd, [[rr + .003, tw * .97], [rr - .012, tw * .98], [rr - .02, tw * .8], [rr - .03, -tw * .6]], seg);
    const d = new THREE.CircleGeometry(rr - .02, seg); if(sd < 0) d.rotateY(PI); d.translate(x, r, z - sd * .02); trim.add(d, 0x0b0c0d);
    if(hi){ const g = new THREE.RingGeometry(.07, rr * .72, 28); if(sd < 0) g.rotateY(PI); g.translate(x, r, z + sd * .005); shine.add(g, 0x777c80); }
    for(let k = 0; k < NS; k++) for(const o of hi ? [-1, 1] : [0]){ const t = k / NS * PI * 2 + .3 * x, g = new THREE.BoxGeometry(rr - .045, hi ? .026 : .06, .03, hi ? 2 : 1, 1, 1), p = g.attributes.position; for(let i = 0; i < p.count; i++){ const u = (p.getX(i) + (rr - .045) / 2) / (rr - .045); p.setZ(i, p.getZ(i) + .016 * (1 - u) * -1 + .05); p.setX(i, p.getX(i) + rr / 2 + .018); p.setY(i, p.getY(i) * (1.25 - .4 * u) + o * mix(.016, rr * .17, u)); } g.computeVertexNormals(); g.rotateZ(t); if(sd < 0) g.rotateY(PI); g.translate(x, r, z + sd * .022); shine.add(g, rim); }
    lathe('shine', rim, x, z, sd, [[.058, tw * .35], [.055, tw * .72], [.036, tw * .8], [.0, tw * .8]], hi ? 16 : 7); });
  // ── กระจก ──
  const c0 = G.at(s.win[0]), c1 = G.at(s.win[1]), cb = G.at(s.bp), W0 = G.at(s.g.F - (T === 'jeep' ? .1 : .23)), W1 = G.A - G.at(s.g.R + .07), noR = 0;
  Q('glass', 0xffffff, [[0, .06, .93], [W0 * .7, .06, .93], [W0, .07, .9]], { nu: 14, nv: 12, off: .007 });
  Q('glass', 0xffffff, [[G.A - W1, .13, .88], [G.A - W1 * .7, .1, .92], [G.A, .1, .92]], { nu: 14, nv: 10, off: .007 });
  Q('glass', 0xffffff, [[c0, .1, .2], [c0 + .1, .1, .83], [c0 + .3, .1, .87], [c1 - .28, .1, .87], [c1 - .08, .12, T === 'sedan' ? .74 : .84], [c1, .2, T === 'sedan' ? .4 : .78]], { nu: 18, nv: 10, off: .006 });
  Q('trim', BLK, [[cb - .045, .1, .875], [cb + .045, .1, .875]], { nu: 1, nv: 10, off: .0085 }); if(T !== 'pickup'){ const q = c1 - (T === 'sedan' ? .3 : .52); Q('trim', BLK, [[q, .1, .87], [q + .035, .1, .87]], { nu: 1, nv: 10, off: .0085 }); }
  Q(T === 'sedan' ? 'shine' : 'trim', T === 'sedan' ? CHR : BLK, [[c0 - .02, .07, .1], [c1 + .01, .07, .1]], { nu: 14, nv: 1, off: .008 });
  Q('trim', BLK, [[0, .02, .06], [W0, .02, .07]], { nu: 6, nv: 1, off: .006 });
  if(hi) both((sd) => { const a = sd > 0 ? .1 : W0 * .75, b = sd > 0 ? W0 * .72 : .02, f = (u, v) => G.p(Math.abs(u), G.y(Math.abs(u), v), .016, u < 0 ? -1 : 1); tube('trim', BLK, [f(-sd * a * (sd > 0 ? 1 : -1) * -1, .05), f(mix(a, b, .5), .09), f(b, .13)], .006, 8); });
  // ── ร่องประตู มือจับ ชายล่าง กระจกข้าง ──
  const line = (x, y0, y1, w = .0045) => P('trim', BLK, [[X(x) - w, y0, y1], [X(x) + w, y0, y1]], { nu: 1, nv: hi ? 8 : 1, off: .0025 }), dF = s.ax[0] - s.r - .17, dR = s.bed ? s.bp - .0 : s.ax[1] + s.r + .1, yb = (x) => B.hi(x) - .01, ys = s.lo + .13;
  if(hi){ line(dF, ys, yb(dF)); line(s.bp, ys, yb(s.bp)); line(s.bed ? -.45 : dR, s.bed ? ys : s.r * 2 + .12, yb(dR)); P('trim', BLK, [[X(dF), ys - .004, ys + .004], [X(s.bed ? -.45 : dR + .12), ys - .004, ys + .004]], { nu: 14, nv: 1, off: .0025 });
    // ขอบฝากระโปรง
    for(const x of s.bed ? [s.bp + .13] : [s.bp + .13, dR + .2]) both((sd) => { const y = B.hi(x) - (T === 'jeep' ? .15 : .115), p = B.p(X(x), y, .014, sd); ell(T === 'jeep' || s.bed ? 'trim' : 'paint', T === 'jeep' || s.bed ? DRK : 0xffffff, p[0], p[1], p[2], .085, .013, .013); const q = B.p(X(x), y, .001, sd); ell('trim', BLK, q[0], q[1] - .002, q[2], .055, .024, .004); }); }
  if(s.clad) P('trim', DRK, [[X(s.ax[0] - s.r - .06), s.lo + .015, s.lo + .13], [X(s.ax[1] + s.r + .06), s.lo + .015, s.lo + .13]], { nu: 10, nv: 2, off: .012 });
  else P('trim', DRK, [[X(s.ax[0] - s.r - .05), s.lo, s.lo + .04], [X(s.ax[1] + s.r + .05), s.lo, s.lo + .04]], { nu: 10, nv: 1, off: .006 });
  if(s.bed && hi) box('trim', BLK, .45, s.lo - .03, s.w - .02, 1.5, .035, .13), box('trim', BLK, .45, s.lo - .03, -s.w + .02, 1.5, .035, .13);   // บันไดข้าง
  both((sd) => { const mx = s.win[0] - .02, my = B.hi(mx) + (T === 'jeep' || s.bed ? .14 : .1), mz = sd * (s.w + .08), big = T === 'jeep' || s.bed ? 1.25 : 1; ell('paint', 0xffffff, mx, my, mz, .062, .066 * big, .105, sd * -.15); ell('trim', BLK, mx - .004, my - .035, mz, .058, .042 * big, .1, sd * -.15); tube('trim', BLK, [[mx + .02, B.hi(mx) + .02, sd * (s.w - .1)], [mx + .01, my - .04, mz - sd * .05]], .017);
    if(hi){ const g = new THREE.SphereGeometry(1, 16, 8); g.scale(.004, .052 * big, .088); g.rotateY(sd * -.15); g.translate(mx - .06, my, mz); shine.add(g, 0xaebbc6); } });
  // ── โคมไฟหน้า: เลนส์มืด โปรเจกเตอร์ เส้นไฟ DRL  /  ไฟท้ายแดง ──
  const grow = (rows, d) => rows.map(([a, l, t], i) => [a + (i ? i === rows.length - 1 ? d : 0 : -d), l - d, t + d]);
  P('shine', 0x2a2e32, grow(lampF, .006), { sm: 1, nu: 12, nv: 3, off: .004 }); { const L = lampF, f = curve(L.map((q) => [q[0], q[2]])), g = curve(L.map((q) => [q[0], q[1]])), a0 = L[0][0], a1 = L[L.length - 1][0], N = 8, R = [...Array(N + 1).keys()].map((k) => { const a = mix(a0 + .01, a1 - .01, k / N); return [a, mix(g(a), f(a), .8), mix(g(a), f(a), 1)]; });
    if(T === 'jeep'){ both((sd) => { const p = B.p(.69, .9, .0, sd); const c = new THREE.CylinderGeometry(.088, .088, .03, hi ? 26 : 12); c.rotateZ(PI / 2); c.translate(p[0] + .004, p[1], p[2]); shine.add(c, LENS); const t = new THREE.TorusGeometry(.088, .009, 6, hi ? 28 : 12); t.rotateY(PI / 2); t.translate(p[0] + .02, p[1], p[2]); shine.add(t, 0xffffff); }); }
    else { P('shine', 0xffffff, R, { nu: 10, nv: 1, off: .009 }); P('shine', LENS, [[mix(a0, a1, .12), mix(g(mix(a0, a1, .12)), f(mix(a0, a1, .12)), .2), mix(g(mix(a0, a1, .12)), f(mix(a0, a1, .12)), .66)], [mix(a0, a1, .72), mix(g(mix(a0, a1, .72)), f(mix(a0, a1, .72)), .18), mix(g(mix(a0, a1, .72)), f(mix(a0, a1, .72)), .66)]], { nu: 6, nv: 2, off: .007 });
      if(hi) for(const u of [.24, .42, .6]){ const a = mix(a0, a1, u), y = mix(g(a), f(a), .43), k = (f(a) - g(a)) * .27; both((sd) => { const p = B.p(a, y, .004, sd); ell('shine', 0x9fb0bd, p[0], p[1], p[2], k, k, k); }); } } }
  P('shine', RED, lampT, { sm: 1, nu: 12, nv: 3, off: .009 }); if(hi){ const L = lampT, f = curve(L.map((q) => [q[0], q[2]])), g = curve(L.map((q) => [q[0], q[1]])), a0 = L[0][0], a1 = L[L.length - 1][0]; const m = (u0, u1, v0, v1, col) => P('shine', col, [u0, u1].map((u) => { const a = mix(a0, a1, u); return [a, mix(g(a), f(a), v0), mix(g(a), f(a), v1)]; }), { nu: 6, nv: 1, off: .012 }); if(T === 'jeep' || s.bed){ m(.15, .85, .1, .26, 0xe8ecee); m(.15, .85, .3, .44, ORG); } else { m(.25, .92, .16, .34, 0xdfe4e6); m(.2, .95, .72, .82, 0xff3a34); } }
  // ── หน้าและท้ายรถตามแบบ ──
  const bars = (col, bag, a, ys2, t = .012, off = .012) => ys2.forEach((y) => P(bag, col, [[0, y, y + t], [a * .8, y, y + t], [a, y + .004, y + t]], { nu: 6, nv: 1, off })), strip = (d, y0, y1, bag, col, off = .006, d0 = 0) => P(bag, col, [[rear(d), y0, y1], [rear(d0), y0, y1]], { nu: 8, nv: 2, off });
  const fog = (a, y) => hi && both((sd) => { const p = B.p(a, y, .008, sd); ell('shine', LENS, p[0], p[1], p[2], .014, .03, .045, sd * -.3); });
  if(s.face === 'sedan'){ P('trim', BLK, [[0, .6, .665], [.36, .6, .665], [.5, .632, .665]], { nu: 8, off: .005 }); bars(CHR, 'shine', .5, [.652], .012); P('trim', BLK, [[0, .27, .47], [.5, .27, .47], [.66, .3, .42]], { nu: 8, off: .005 }); bars(GRY, 'trim', .56, [.31, .345, .38], .008); P('trim', BLK, [[.76, .3, .44], [.95, .33, .5]], { nu: 4, off: .005 }); fog(.84, .375);
    strip(.42, .865, .885, 'shine', RED); strip(.72, .2, .36, 'trim', DRK, .008); strip(.62, .5, .505, 'trim', BLK, .003); both((sd) => box('shine', CHR, -h + .07, .27, sd * .5, .08, .045, .12)); }
  if(s.face === 'hatch'){ P('trim', BLK, [[0, .62, .675], [.34, .62, .675], [.48, .645, .675]], { nu: 8, off: .005 }); P('trim', BLK, [[0, .26, .5], [.4, .26, .5], [.58, .3, .4]], { nu: 8, off: .005 }); bars(GRY, 'trim', .46, [.31, .36, .41, .46], .009); P('trim', BLK, [[.68, .28, .42], [.84, .32, .5]], { nu: 4, off: .005 }); fog(.75, .36);
    strip(.7, .2, .4, 'trim', DRK, .008); strip(.5, .84, .855, 'shine', CHR); }
  if(s.face === 'suv'){ P('trim', BLK, [[0, .58, .85], [.36, .58, .85], [.52, .7, .84]], { nu: 14, nv: 12, off: .012 }); bars(0x6a6f74, 'shine', .42, [.63, .68, .73, .78], .012, .022); bars(CHR, 'shine', .5, [.845], .014, .018); P('trim', DRK, [[0, .28, .46], [.55, .28, .46], [.72, .3, .55], [.95, .34, .58]], { nu: 10, off: .01 }); bars(ALU, 'shine', .44, [.31], .035, .018); fog(.8, .47);
    strip(.42, .93, .95, 'shine', RED); strip(.9, .29, .5, 'trim', DRK, .012); strip(.45, .31, .36, 'shine', ALU, .02); both((sd) => { const p = B.p(rear(.75), .56, .012, sd); ell('shine', RED, p[0], p[1], p[2], .012, .02, .08, sd * .3); }); }
  if(s.face === 'jeep'){ P('trim', BLK, [[0, .78, 1.02], [.86, .78, 1.02]], { nu: 10, off: .0035 }); bars(0x74797e, 'shine', .5, [.83, .9, .97], .018, .014); P('trim', DRK, [[0, .4, .68], [.9, .4, .68], [1.02, .42, .68]], { nu: 12, off: .03 }); P('trim', BLK, [[0, .46, .58], [.42, .46, .58]], { nu: 5, off: .034 }); bars(ALU, 'shine', .4, [.41], .045, .036); fog(.72, .56);
    strip(1.0, .4, .66, 'trim', DRK, .03); strip(.62, .78, .784, 'trim', BLK, .003);
    { const g = new THREE.CylinderGeometry(.33, .33, .2, seg); g.rotateZ(PI / 2); g.translate(-h - .1, 1.03, -.08); trim.add(g, BLK); const c = new THREE.CylinderGeometry(.25, .28, .03, seg); c.rotateZ(PI / 2); c.translate(-h - .21, 1.03, -.08); trim.add(c, DRK); } }
  if(s.face === 'pickup'){ P('trim', BLK, [[0, .58, .905], [.3, .58, .905], [.42, .66, .9], [.5, .74, .89]], { nu: 14, nv: 12, off: .013 }); bars(0x7a8085, 'shine', .4, [.7, .75, .8, .85], .014, .024); P('shine', CHR, [[0, .9, .92], [.42, .9, .92], [.5, .885, .9]], { nu: 10, nv: 2, off: .02 }); P('shine', CHR, [[0, .57, .586], [.3, .57, .586]], { nu: 6, nv: 2, off: .02 }); P('shine', CHR, [[.3, .57, .59], [.4, .655, .68], [.51, .77, .8]], { nu: 8, nv: 3, off: .02 }); P('trim', DRK, [[0, .43, .55], [.5, .43, .55], [.66, .45, .62], [.9, .48, .66]], { nu: 10, off: .01 }); fog(.76, .555);
    const z = s.w; box('paint', 0xffffff, -h - .035, .54, 0, .15, .14, 1.56); both((sd) => { const g = new THREE.CylinderGeometry(.075, .075, .14, hi ? 18 : 8); g.scale(1, 1, 1.3); g.translate(-h - .035, .54, sd * .78); paint.add(g); }); box('trim', BLK, -h - .05, .613, 0, .1, .01, 1.0);
    if(hi){ strip(.72, .69, .694, 'trim', BLK, .003); both((sd) => line(0, 0, 0) || 0); box('trim', BLK, -h - .012, 1.0, 0, .02, .05, .2); tube('trim', GRY, [[-1.0, .36, -.45], [-2.4, .35, -.55]], .03); } }
  // หลังคา: ครีบฉลาม ราว SUV สปอยเลอร์
  const yr = (x) => G.hi(x); if(hi && !s.bed){ const x = s.g.R + (T === 'sedan' ? 1.15 : .75); ell('trim', BLK, x, yr(x) + (T === 'jeep' ? .02 : .035), 0, .075, .045, .017); }
  if(T === 'suv' || T === 'jeep') both((sd) => { const z = sd * (s.w - (T === 'jeep' ? .27 : .33)), x0 = s.g.R + .62, x1 = s.g.F - (T === 'jeep' ? .6 : 1.05); const yz = (x) => yr(x) + (T === 'jeep' ? .012 : .02); tube('trim', DRK, [[x0, yz(x0) - .02, z], ...[.06, .2, .4, .6, .8, .94].map((t) => { const x = mix(x0, x1, t); return [x, yz(x) + .042, z]; }), [x1, yz(x1) - .02, z]], .014, 20); });
  if(T === 'suv' || T === 'hatch') { const x = s.g.R + .4, y = yr(x); for(const [q, w] of [[0, .96], [.05, .99], [.1, 1.0]]) box('paint', 0xffffff, x - .1 + q, y - .004, 0, .12, .03, w, .1); box('shine', RED, x - .163, y - .012, 0, .006, .014, .3); }
  if(s.bed){ // พื้นกระบะ
    const [x0, x1] = s.bed, y0 = .72, yt = 1.1, q = (a, b, c, d) => { const g = grid([[a, b], [c, d]]); trim.add(g, 0x2b2d30); }; q([x0, y0, -zb], [x0, y0, zb], [x1, y0, -zb], [x1, y0, zb]); both((sd) => q([x0, y0, sd * zb], [x0, yt, sd * zb], [x1, y0, sd * zb], [x1, yt, sd * zb])); for(const x of [x0, x1]) q([x, y0, -zb], [x, yt, -zb], [x, y0, zb], [x, yt, zb]);
    both((sd) => box('trim', BLK, (x0 + x1) / 2, yt + .008, sd * (s.w - .075), x1 - x0, .018, .075)); box('trim', BLK, x0 - .03, yt + .008, 0, .06, .018, 1.6); }
  if(type === 'canopy'){ // หลังคาไฟเบอร์คลุมกระบะ + แร็คหลังคา
    const K = new Skin({ F: -.47, R: -h + .01, w: .885, Lf: .12, nf: 3.6, Lr: .14, nr: 3.6, lin: 1, mf: -.9, mr: -1.9, lo: 1.1, hi: [[-2.65, 1.8], [-1.5, 1.86], [-.47, 1.85]], sec: [[0, .015, 0, 0], [.4, 0, -.005, .13], [.75, -.05, -.015, .27], [.92, -.13, -.04, .37], [1, -.24, -.08, .44]] }), ks = [...sp(hi ? 7 : 3, 0, K.at(-.55)), ...sp(hi ? 9 : 3, K.at(-.62), K.at(-h + .16)), ...sp(hi ? 9 : 4, K.at(-h + .06), K.A)];
    paint.add(K.shell(uniq(ks, gap), hi ? [0, .15, .35, .55, .72, .82, .9, .96, 1] : [0, .4, .8, 1], hi ? 10 : 4, (x, z, q) => .035 * (1 - q * q))); const k = (bag, col, rows, o) => put(bag, col, K.patch(rows, { v: 1, off: .006, ...o }));
    k('trim', BLK, [[0, .0, .035], [K.A, .0, .035]], { nu: hi ? 40 : 14, nv: 1, off: .01 }); const e = K.A;
    if(hi){ for(const [a, b] of [[e - .74, e - .728]]) k('trim', BLK, [[a, .05, .9], [b, .05, .9]], { nu: 1, nv: 6 }); k('trim', BLK, [[e - .74, .885, .9], [e, .885, .9]], { nu: 8, nv: 1 }); k('trim', BLK, [[e - .08, .16, .23], [e, .16, .23]], { nu: 2, nv: 1, off: .025 }); both((sd) => { const p = K.p(e - .5, K.y(e - .5, .93), .01, sd); box('trim', BLK, p[0], p[1], p[2], .07, .05, .035); });
      k('glass', 0xffffff, [[e - .6, .3, .82], [e - .5, .28, .84], [e, .28, .84]], { nu: 8, nv: 3 }); }
    for(const x of [-h + .78, -.95, .32]){ const y = (x > 0 ? yr(x) + .012 : K.hi(x) + .012); both((sd) => { box('paint', 0xffffff, x, y + .06, sd * .6, .14, .13, .06); box('trim', BLK, x, y + .004, sd * .57, .2, .03, .09); }); box('paint', 0xffffff, x, y + .135, 0, .07, .035, 1.42); if(hi) for(const z of [-.7, .7]) box('trim', BLK, x, y + .135, z, .075, .04, .03); } }
  return { hi, paint, glass, trim, shine, h };
}

const NEAR = 24, TYPES = Object.keys(SPEC);
/** ตำแหน่งบนผิวรถ [x, y, z] เช่น ป้ายทะเบียนหน้า/ท้าย โลโก้ข้างประตู */
export const carInfo = (type) => { if(VW[type]) return VW[type]; const T = kind(type), { s, body: B } = skins(T), py = { sedan: [.38, .66], hatch: [.38, .62], suv: [.48, .7], jeep: [.52, .54], pickup: [.5, .8] }[T]; return { h: s.h, w: s.w, front: [B.p(0, py[0], T === 'jeep' ? .045 : .024)[0], py[0]], rear: [B.p(B.A, py[1], T === 'jeep' ? .045 : .02)[0], py[1]], side: (x, y) => B.p(B.at(x), y, .008) }; };
/** โคมไฟตอนกลางคืน: แผ่นเรืองแสงโค้งตามโคมจริง + จุดเรืองแสง [x,y,z, ขนาด, ทิศx, ทิศz, 0=ขาว 1=แดง] */
export function carLamps(type, group, white, red){
  const T = kind(type), { body: B } = skins(T), pts = [];
  for(const [k, m, big, red01] of [['F', white, 2.4, 0], ['T', red, .9, 1]]){ const L = lampRows(T, k); for(const g of B.patch(L, { sm: 1, nu: 8, nv: 1, off: .016 })) group.add(new THREE.Mesh(g, m)); const a = mix(L[0][0], L[L.length - 1][0], k === 'F' ? .35 : .65), i = L.length >> 1, y = (L[i][1] + L[i][2]) / 2; for(const s of [1, -1]){ const p = B.p(a, y, .05, s); pts.push([...p, big, red01 ? -1 : 1, 0, red01]); } }
  return pts;
}
/** ประตูคนขับด้านขวา: จุดหมุนอยู่ที่ x = hx  คืนค่า {geo:{paint,glass,trim}, hinge} */
function doorOf(type, x0, x1){
  const { s, body: B, top: G } = skins(kind(type)), bags = { paint: new Bag(), glass: new Bag(), trim: new Bag() }, a0 = B.at(x1), a1 = B.at(x0), hz = B.p(a0, .8)[2], one = (S, rows, o) => S.patch(rows, o)[0];
  bags.paint.add(one(B, [[a0, s.lo + .13, B.hi(x1) - .005], [a1, s.lo + .13, B.hi(x0) - .005]], { nu: 8, nv: 8, off: .006 })); bags.trim.add(one(B, [[a0, s.lo + .13, B.hi(x1) - .005], [a1, s.lo + .13, B.hi(x0) - .005]], { nu: 8, nv: 8, off: -.03 }), DRK);
  const g0 = G.at(s.win[0]), g1 = G.at(x0); bags.paint.add(one(G, [[g0 - .03, .02, .1], [g0 + .1, .02, .9], [g1, .02, .92]], { v: 1, nu: 8, nv: 4, off: .009 })); bags.glass.add(one(G, [[g0, .1, .2], [g0 + .1, .1, .83], [g1 - .05, .1, .87]], { v: 1, nu: 8, nv: 4, off: .013 }));
  const p = B.p(B.at(x0 + .13), B.hi(x0) - .115, .02); const h = new THREE.SphereGeometry(1, 12, 8); h.scale(.085, .013, .013); h.translate(...p); bags.trim.add(h, BLK);
  const o = {}; for(const k in bags){ o[k] = bags[k].geometry().translate(-x1, 0, -hz); } return { geo: o, hinge: [x1, hz] };
}

/** at() จดรถจอด, build() สร้างหลังจัดฉากครบ (คืน {กลุ่ม: Group}), body() ตัวรถเดี่ยวสำหรับรถวิ่ง, update() สลับละเอียด/เบาตามระยะกล้อง */
export function createCars(std){
  const vc = (m, e) => { m.vertexColors = true; m.envMapIntensity = e; return m; }, white = vc(std(0xffffff, .28, .3), .75), glass = vc(std(0x0c1013, .05, .55), 1), trim = vc(std(0xffffff, .62, .05), .5), shine = vc(std(0xffffff, .18, .55), .9); trim.side = THREE.DoubleSide;
  const mats = { paint: white, glass, trim, shine }, paints = {}, geos = {}, spots = [], live = []; let sets = [], last = new THREE.Vector3(1e9, 0, 0);
  const geoOf = (type, hi) => geos[type + hi] ||= (() => { const k = (VW[type] ? vwKit : kit)(type, !!hi), o = {}; for(const n in mats){ o[n] = k[n].geometry(); } return o; })();
  const paintOf = (col) => paints[col] ||= (() => { const m = vc(std(col, .28, .3), .75); return m; })();
  const at = (node, type, col, tag) => { spots.push({ node, type, col: VW[type] ? 0xffffff : col, tag }); };   // รถโฟล์ค: สีอยู่ในตัวโมเดลแล้ว
  function body(type, col, shadow){
    const g = new THREE.Group(), lod = [1, 0].map((hi) => { const q = new THREE.Group(), G = geoOf(type, hi); for(const n in mats){ const o = new THREE.Mesh(G[n], n === 'paint' ? paintOf(col) : mats[n]); o.castShadow = !!shadow; o.receiveShadow = true; o.userData.noHit = true; q.add(o); } q.visible = !hi; g.add(q); return q; }); live.push({ g, lod, near: false }); return g;
  }
  function build(){
    const out = {}, by = {}, solid = {}, v = new THREE.Vector3();
    for(const { node, type, col, tag } of spots){ node.updateWorldMatrix(true, false); const m = node.matrixWorld.clone(), c = new THREE.Color(col).convertSRGBToLinear(); (by[tag + '|' + type] ||= []).push({ m, c, p: v.setFromMatrixPosition(m).clone() });
      const s = VW[type] || skins(kind(type)).s, hh = s.h, bx = (x0, x1, y0, y1, w) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, w).toNonIndexed(); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); g.applyMatrix4(m); (solid[tag] ||= []).push(g); }; bx(-hh, hh, .12, .98, 2 * s.w); bx(type === 'canopy' ? -hh : s.g.R, s.g.F - .4, .9, 1.45, 1.6); }
    for(const key in by){ const [tag, type] = key.split('|'), list = by[key], G = out[tag] ||= Object.assign(new THREE.Group(), { name: 'cars-' + tag });
      sets.push({ list, key: '', lod: [1, 0].map((hi) => { const g = geoOf(type, hi); return Object.keys(mats).map((n) => { const o = new THREE.InstancedMesh(g[n], mats[n], list.length); o.castShadow = n !== 'shine'; o.receiveShadow = true; o.userData.noHit = true; if(n === 'paint') list.forEach((s, j) => o.setColorAt(j, s.c)); G.add(o); return o; }); }) }); }
    const im = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });   // กล่องมองไม่เห็น: กันคนเดินทะลุรถ (mesh เดียวในพิกัดโลก)
    for(const tag in solid){ const P = [], N = []; for(const g of solid[tag]){ P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out[tag].add(new THREE.Mesh(g, im)); }
    update(new THREE.Vector3(0, 1e4, 0)); return out;
  }
  function update(eye){
    for(const c of live){ if(!c.g.parent) continue; const e = c.g.matrixWorld.elements, d = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z), n = c.near ? d < NEAR + 4 : d < NEAR; if(n !== c.near){ c.near = n; c.lod[0].visible = n; c.lod[1].visible = !n; } }
    if(eye.distanceToSquared(last) < 1) return false; last.copy(eye); let changed = false;
    for(const s of sets){ s.list.forEach((q) => { const d = q.p.distanceTo(eye); q.near = q.near ? d < NEAR + 4 : d < NEAR; }); const key = s.list.map((q) => +q.near).join(''); if(key === s.key) continue; s.key = key; changed = true;
      s.lod.forEach((ms, l) => { const pick = s.list.filter((q) => q.near === !l); for(const o of ms){ pick.forEach((q, j) => { o.setMatrixAt(j, q.m); if(o.instanceColor) o.setColorAt(j, q.c); }); o.count = pick.length; o.visible = pick.length > 0; o.instanceMatrix.needsUpdate = true; if(o.instanceColor) o.instanceColor.needsUpdate = true; o.computeBoundingSphere(); } }); }
    return changed;
  }
  // ประตูเปิดได้ {g: บานประตู (หมุนรอบบานพับหน้า), gap: ช่องประตูสีเข้มที่ตัวรถ}
  function door(type, col, x0, x1){ const { geo: q, hinge } = doorOf(type, x0, x1), g = new THREE.Group(), two = (m) => { const c = m.clone(); c.side = THREE.DoubleSide; return c; }, { s, body: B } = skins(kind(type)), hole = new Bag(), a = B.at(x1), b = B.at(x0);
    g.add(new THREE.Mesh(q.paint, two(paintOf(col))), new THREE.Mesh(q.glass, two(glass)), new THREE.Mesh(q.trim, trim)); g.children.forEach((o) => { o.castShadow = o.receiveShadow = true; }); g.position.set(hinge[0], 0, hinge[1]);
    hole.add(B.patch([[a + .01, s.lo + .15, B.hi(x1) - .02], [b - .01, s.lo + .15, B.hi(x0) - .02]], { nu: 8, nv: 8, off: .003 })[0], 0x0b0c0d); return { g, gap: new THREE.Mesh(hole.geometry(), trim) }; }
  return { at, body, build, update, door, get count(){ return spots.length; } };
}
export const _preview = { kit, SPEC };   // ใช้ดูโมเดลแยกตอนพัฒนา
