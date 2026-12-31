// เครื่องมือปั้นตัวถังรถที่ใช้ร่วมกัน (cars.js, vw.js, beetle.js)
import * as THREE from 'three';

const C = new THREE.Color();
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
export const geo = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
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
