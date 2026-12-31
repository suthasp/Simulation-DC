// รถโฟล์คคลาสสิก: โฟล์คเต่า (beetle) ตู้หน้าวี (T1 กระจกหน้าแยกสองบาน) ตู้แตงโม (T2 กระจกหน้าโค้งบานเดียว)  ตามรูปถ่าย
//   แกนเดียวกับ cars.js: +x = หน้ารถ, +y = บน, +z = ขวาของรถ  สีทุกส่วนอยู่ที่จุด (วัสดุ paint ใช้สีขาว)
import * as THREE from 'three';
import { Bag, Skin, curve, grid, mix, sat, uniq, PI } from './carShape';
import { beetle } from './beetle';

const BLK = 0x121315, DRK = 0x24262a, CHR = 0xe6eaed, ALU = 0xb9bec2, LENS = 0xc3ccd2, RED = 0xa01218, ORG = 0xe0831c, WOOD = 0x9a6a3c, CRM = 0xe9e6da;
/** รุ่นที่ใช้จอด: h/w = ครึ่งยาว/ครึ่งกว้าง, g = ช่วงห้องโดยสาร (กล่องกันชน), front/rear = [x, y] ป้ายทะเบียน */
export const VW = {
  'vw-beetle': { base: 'beetle', c1: 0xe89c00, rim: 0x1b1c1e, seat: 0x3a2c22, h: 2.03, w: .78, g: { R: -1.1, F: 1.1 }, front: [2.03, .42], rear: [-1.7, .6], pl: [.35, .16] },
  'vw-beetle-rack': { base: 'beetle', c1: 0xdcd5bd, rim: 0xdcd5bd, seat: 0x7a2f22, rack: 1, h: 2.03, w: .78, g: { R: -1.1, F: 1.1 }, front: [2.03, .42], rear: [-1.7, .6], pl: [.35, .16] },
  'vw-t1': { base: 't1', c1: 0x2c587e, c2: 0xdedbd0, rust: 1, rack: 1, wheel: 'five', h: 2.2, w: .875, g: { R: -2.1, F: 2.3 }, front: [2.285, .45], rear: [-2.17, .78] },
  'vw-t2': { base: 't2', c1: 0xe8a800, c2: 0xf0eee6, rack: 1, spare: 1, wheel: 'five', h: 2.27, w: .87, g: { R: -2.2, F: 2.4 }, front: [2.345, .44], rear: [-2.25, .8] },
  'vw-t2-green': { base: 't2', c1: 0x2f7349, c2: 0xf0eee6, wheel: 'cap', h: 2.27, w: .87, g: { R: -2.2, F: 2.4 }, front: [2.345, .44], rear: [-2.25, .8] },
};
const C = new THREE.Color(), lin = (c) => { C.set(c).convertSRGBToLinear(); return [C.r, C.g, C.b]; };
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, sp = (n, a, b) => [...Array(n + 1).keys()].map((k) => mix(a, b, k / n)), both = (f) => { f(1); f(-1); }, V = (p) => new THREE.Vector3(...p);

export function tools(hi){
  const to = { paint: new Bag(), glass: new Bag(), trim: new Bag(), shine: new Bag(), coat: new Bag(), chrome: new Bag(), clear: new Bag() };
  const add = (bag, col, g) => { const B = to[bag], o = B.c.length; B.add(g, typeof col === 'function' ? 0xffffff : col); if(typeof col === 'function') for(let k = o; k < B.c.length; k += 3){ const c = col(B.p[k], B.p[k + 1], B.p[k + 2]); B.c[k] = c[0]; B.c[k + 1] = c[1]; B.c[k + 2] = c[2]; } };
  /** ผืนผิวจากแถวจุด หันหน้าออกจากจุดอ้างอิง c เสมอ */
  const sheet = (bag, col, rows, c = [0, .8, 0]) => { let d = 0; for(let i = 0; i < rows.length - 1; i++) for(let j = 0; j < rows[0].length - 1; j++){ const a = rows[i][j], b = rows[i + 1][j], e = rows[i][j + 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], k = typeof c === 'function' ? c(a) : c; d += (u[1] * w[2] - u[2] * w[1]) * (a[0] - k[0]) + (u[2] * w[0] - u[0] * w[2]) * (a[1] - k[1]) + (u[0] * w[1] - u[1] * w[0]) * (a[2] - k[2]); } add(bag, col, grid(rows, d < 0)); };
  const box = (bag, col, x, y, z, a, b, c, rz, ry) => { const g = new THREE.BoxGeometry(a, b, c); if(rz) g.rotateZ(rz); if(ry) g.rotateY(ry); g.translate(x, y, z); add(bag, col, g); };
  const ell = (bag, col, x, y, z, a, b, c, ry, t0 = 0, t1 = PI) => { const g = new THREE.SphereGeometry(1, hi ? 20 : 8, hi ? 12 : 5, 0, PI * 2, t0, t1 - t0); g.scale(a, b, c); if(ry) g.rotateY(ry); g.translate(x, y, z); add(bag, col, g); };
  const tube = (bag, col, pts, r, seg, closed) => add(bag, col, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V), !!closed, 'centripetal'), hi ? seg || pts.length * 4 : Math.max(2, pts.length), r, hi ? r < .0065 ? 5 : 8 : 4, !!closed));
  const rod = (bag, col, a, b, r, r2 = r, seg = 12) => { const A = V(a), D = V(b).sub(A), L = D.length(), g = new THREE.CylinderGeometry(r2, r, L, hi ? seg : 6); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())); g.translate(...a); add(bag, col, g); };
  const ring = (bag, col, x, y, z, R, r) => { const g = new THREE.TorusGeometry(R, r, hi ? 8 : 4, hi ? 30 : 12); g.rotateY(PI / 2); g.translate(x, y, z); add(bag, col, g); };
  const lathe = (bag, col, x, y, z, sd, prof, seg) => { const g = new THREE.LatheGeometry(prof.map((q) => new THREE.Vector2(...q)), seg); g.rotateX(PI / 2); if(sd < 0) g.rotateY(PI); g.translate(x, y, z); add(bag, col, g); };
  /** ล้อ: five = อัลลอย 5 ก้าน, cap = กระทะเหล็กขอบโครเมียมมีฝาครอบดุม */
  function wheel(x, y, z, sd, r, tw, type){
    const seg = hi ? 32 : 14, rr = r * .66; lathe('trim', BLK, x, y, z, sd, [[rr, -tw], [r - .025, -tw], [r, -tw * .6], [r, tw * .6], [r - .025, tw], [rr + .03, tw * 1.03], [rr, tw * .94]], seg);
    lathe('shine', type === 'cap' ? CHR : ALU, x, y, z, sd, [[rr + .004, tw * .97], [rr - .014, tw], [rr - .024, tw * .7], [rr - .034, tw * .25]], seg);
    if(type === 'cap'){ lathe('shine', 0xc9cdd0, x, y, z, sd, [[rr - .03, tw * .25], [rr - .07, tw * .32], [.125, tw * .45], [.12, tw * .62], [.09, tw * .92], [.045, tw * 1.04], [0, tw * 1.07]], seg); if(hi) for(let k = 0; k < 8; k++){ const t = k / 8 * PI * 2; ell('trim', BLK, x + Math.cos(t) * (rr - .052), y + Math.sin(t) * (rr - .052), z + sd * tw * .3, .015, .015, .006); } }
    else { const d = new THREE.CircleGeometry(rr - .02, seg); if(sd < 0) d.rotateY(PI); d.translate(x, y, z); add('trim', 0x0b0c0d, d);
      for(let k = 0; k < 5; k++){ const t = k / 5 * PI * 2 + .3, L = rr - .02, g = new THREE.BoxGeometry(L, .085, .03, hi ? 3 : 1, 1, 1), p = g.attributes.position; for(let i = 0; i < p.count; i++){ const u = p.getX(i) / L + .5; p.setY(i, p.getY(i) * mix(.75, 1.25, u)); p.setX(i, p.getX(i) + L / 2 + .012); p.setZ(i, p.getZ(i) + mix(tw * .78, tw * .5, u)); } g.computeVertexNormals(); g.rotateZ(t); if(sd < 0) g.rotateY(PI); g.translate(x, y, z); add('shine', ALU, g); }
      lathe('shine', ALU, x, y, z, sd, [[.06, tw * .6], [.055, tw * .92], [0, tw * .95]], hi ? 18 : 8); } }
  /** ตราวงกลม V บน W หันหน้าไปทาง +x (dir=1) หรือ -x */
  const emblem = (bag, col, x, y, z, R, dir = 1) => { ring(bag, col, x, y, z, R, R * .085); const S = (a) => { for(let i = 1; i < a.length; i++) rod(bag, col, [x + dir * .004, y + a[i - 1][1] * R, z + a[i - 1][0] * R], [x + dir * .004, y + a[i][1] * R, z + a[i][0] * R], R * .08, R * .08, 6); }; S([[-.42, .86], [0, .14], [.42, .86]]); S([[-.84, .42], [-.44, -.8], [0, -.02], [.44, -.8], [.84, .42]]); };
  /** กันชน: เส้นกวาดตามแปลน P(t) = [x,z] ด้วยหน้าตัด prof = [ยื่นออก, สูง] */
  const bumper = (bag, col, P, y, prof, N = hi ? 36 : 12) => { const rows = sp(N, -1, 1).map((t) => { const e = 1e-3, a = P(t - e), b = P(t + e), [x, z] = P(t); let nx = b[1] - a[1], nz = a[0] - b[0]; const L = Math.hypot(nx, nz) * Math.sign(nx * x + nz * z || 1); nx /= L; nz /= L; return prof.map(([o, dy]) => [x + nx * o, y + dy, z + nz * o]); }); const x0 = P(0)[0]; sheet(bag, col, rows, (p) => [p[0] - Math.sign(x0) * .15, y, p[2] * .9]); };
  return { hi, to, add, sheet, box, ell, tube, rod, ring, lathe, wheel, emblem, bumper };
}

// ───────── รถตู้ T1 / T2 ─────────
function bus(cfg, hi){
  const k = tools(hi), { to, add, sheet, box, ell, tube, rod, ring, wheel, bumper, emblem } = k, t1 = cfg.base === 't1', r = .325, F = t1 ? 2.12 : 2.2, R = t1 ? -2.12 : -2.2, w = t1 ? .855 : .85, lo = .36, top = t1 ? 1.74 : 1.76, AX = t1 ? [1.24, -1.16] : [1.2, -1.2], belt = t1 ? 1.13 : 1.17;
  const B = new Skin({ F, R, w, lo: lo, hi: top, Lf: t1 ? .62 : .5, nf: t1 ? 2.35 : 2.5, Lr: .34, nr: 3, mf: F - .75, mr: R + .6, arch: AX.map((x) => [x, r, r + .055]),
    sec: t1 ? [[0, -.07, -.14, .08], [.08, -.02, -.05, .03], [.25, 0, 0, 0], [.45, 0, -.015, .0], [.56, -.008, -.05, .01], [.75, -.035, -.15, .05], [.92, -.075, -.24, .1], [.97, -.1, -.26, .13], [1, -.14, -.31, .18]] : [[0, -.06, -.1, .08], [.08, -.015, -.03, .02], [.25, 0, 0, 0], [.45, 0, -.01, 0], [.58, -.008, -.05, .015], [.75, -.04, -.17, .06], [.92, -.09, -.32, .12], [.97, -.115, -.39, .16], [1, -.16, -.47, .22]] });
  const A = B.A, X = (x) => B.at(x), rear = (d) => A - d, vb = (belt - lo) / (top - lo), c1 = lin(cfg.c1), c2 = lin(cfg.c2), rust = lin(0x5c3420), prim = lin(0x8d9094), dark = lin(BLK);
  // สนิมและสีซีด (เฉพาะตู้หน้าวีคันเก่า)
  const rq = seq(4177), spots = cfg.rust ? [...Array(230)].map((_, i) => { const u = i % 4, z = (rq() < .5 ? -1 : 1) * w; return u === 0 ? [F - .05, .5 + rq() * .8, (rq() - .5) * 1.5, .008 + rq() * rq() * .05] : [R + rq() * (F - R), u === 1 ? .38 + rq() * .14 : u === 2 ? belt - .06 + rq() * .1 : .5 + rq() * 1.3, z, (u === 1 ? .015 : .008) + rq() ** 3 * .11]; }) : [];
  const pat = (base) => !cfg.rust ? () => base : (x, y, z) => { let m = 0; for(const q of spots){ const d = Math.hypot(x - q[0], (y - q[1]) * .8, (z - q[2]) * .7); if(d < q[3] * 2) m = Math.max(m, sat((q[3] * (1.35 + .55 * Math.sin(x * 61 + y * 47) * Math.sin(z * 53 - y * 71)) - d) / (q[3] * .35 + .006))); } const f = .5 + .5 * Math.sin(x * 5.1 + z * 3) * Math.sin(y * 7 + x * 2.3), g = sat((.62 - y) / .12) * .45 * f + .1 * f; return base.map((v, i) => mix(mix(v, prim[i], g), rust[i], m * .85)); };
  const pLow = pat(c1), pTop = pat(c2);
  { const arcs = B.arch.flatMap(([x, y, q]) => { const e = Math.sqrt(q * q - (y - lo) ** 2), m = hi ? 14 : 7; return sp(m, 0, PI).map((t) => X(x + e * Math.cos(t))); }), st = uniq([...sp(hi ? (cfg.rust ? 46 : 20) : 6, 0, X(F - .6)), ...sp(hi ? (cfg.rust ? 120 : 34) : 9, X(F - .6), X(R + .34)), ...sp(hi ? 16 : 5, X(R + .34), A), ...arcs], hi ? .009 : .02); st[0] = 0; st[st.length - 1] = A;
    const e = .004, lv = uniq([...(hi ? sp(cfg.rust ? 54 : 14, 0, .9) : [0, .1, .35, .75]), vb - e, vb + e, .92, .945, .97, .985, 1], .0035);
    add('paint', (x, y, z) => (y > belt ? pTop : pLow)(x, y, z), B.shell(st, lv, hi ? 14 : 6, (x, z, q) => (t1 ? .185 : .17) * (1 - Math.abs(q) ** 2.4))); }
  const P = (bag, c, rows, o = {}) => B.patch(rows, hi ? o : { ...o, nu: Math.min(o.nu || 4, 5), nv: Math.min(o.nv || 1, 2), off: Math.max(o.off ?? .004, .007) }).forEach((g) => add(bag, c, g)), line = (x, y0, y1) => hi && P('trim', BLK, [[X(x) - .004, y0, y1], [X(x) + .004, y0, y1]], { nu: 1, nv: 12, off: .0025 });
  // ซุ้มล้อ ท้องรถ ล้อ
  box('trim', BLK, 0, lo + .03, 0, F - R - .5, .14, 1.2);
  for(const [x, y, q] of B.arch){ const e = Math.asin((y - lo) / q), n = hi ? 16 : 8; both((s) => { const T = sp(n, -e, PI + e).map((t) => [x + Math.cos(t) * q, y + Math.sin(t) * q]); add('trim', BLK, grid(T.map(([a, b]) => [[a, b, s * .5], [a, b, s * B.p(X(a), b)[2]]]))); add('trim', BLK, grid(T.map(([a, b]) => [[a, b, s * .5], [a, lo - .03, s * .5]]))); if(hi) tube('paint', () => c1, T.map(([a, b]) => { const g = B.p(X(a), b, .004, s); return g; }), .011, 40); wheel(x, r, s * (w - .125), s, r, .095, cfg.wheel); }); }
  // ── คิ้วรอบคัน และรางน้ำหลังคา ──
  if(hi) P(t1 ? 'trim' : 'shine', t1 ? 0xb9b6ab : CHR, [[t1 ? .78 : 0, belt - .008, belt + .008], [A, belt - .008, belt + .008]], { nu: 60, nv: 1, off: .009 });
  const gut = (y0, y1, o) => P('trim', cfg.c2, [[0, y0, y1], [A, y0, y1]], { nu: hi ? 60 : 16, nv: 1, off: o }); gut(top - .1, top - .078, .022); gut(top - .09, top - .083, .03);
  // ── กระจก (ช่องที่คร่อมกลางรถเป็นบานเดียว ไม่มีรอยแบ่ง) ──
  const win = (a0, a1, y0, y1, c = .045, o = {}) => { const q = (d) => [...(a0 < .001 ? [[0, y0 - d, y1 + d]] : [[a0 - d, y0 + c - d, y1 - c + d], [a0 + c * .35 - d, y0 + c * .25 - d, y1 - c * .25 + d], [a0 + c - d, y0 - d, y1 + d]]), ...(a1 > A - .001 ? [[A, y0 - d, y1 + d]] : [[a1 - c + d, y0 - d, y1 + d], [a1 - c * .35 + d, y0 + c * .25 - d, y1 - c * .25 + d], [a1 + d, y0 + c - d, y1 - c + d]])]; P('trim', BLK, q(.018), { nu: 8, nv: 6, off: .006, ...o }); P('glass', 0xffffff, q(0), { nu: 8, nv: 6, off: .011, ...o }); if(hi && o.chr) P('shine', CHR, q(.026), { nu: 8, nv: 6, off: .0035 }); };
  const W2 = (x1, x0, y0, y1, c) => win(X(x1), X(x0), y0, y1, c);
  if(t1){
    { const q = [[0, .6, belt], [.1, .62, belt], [.28, .76, belt], [.48, .95, belt], [.68, 1.07, belt], [.9, belt - .012, belt]]; P('paint', pTop, q, { sm: 1, nu: hi ? 48 : 8, nv: 34, off: .004 }); if(hi) both((s) => tube('trim', 0xb9b6ab, sp(24, 0, .9).map((a) => B.p(a, curve(q.map((e) => [e[0], e[1]]))(a), .006, s)), .008, 60)); }   // หน้าสีขาวรูปตัววี
    win(.055, .66, 1.21, 1.585, .07, { nu: 12 }); W2(1.42, 1.13, 1.2, 1.57); W2(1.07, .5, 1.2, 1.57); W2(.36, -.2, 1.2, 1.57); W2(-.32, -.88, 1.2, 1.57); W2(-1.0, -1.5, 1.2, 1.57); win(rear(.5), rear(-.0) - .0, 1.2, 1.54, .06);
    for(const [y0, m] of [[1.33, 6], [.82, 8]]) for(let i = 0; i < (hi ? m : 0); i++) P('trim', BLK, [[X(-1.62), y0 + i * .038, y0 + i * .038 + .014], [X(-1.86), y0 + i * .038, y0 + i * .038 + .014]], { nu: 3, nv: 1, off: .004 });   // ช่องลมท้าย
    const p = B.p(0, .94, .012); emblem('trim', cfg.rust ? 0x4f2f20 : CHR, p[0], p[1], 0, .165); if(cfg.rust) P('paint', (x, y, z) => { const f = sat(1 - Math.abs(z) / .1) * sat((y - .6) / .15); return c2.map((v, i) => mix(v, lin(0xa8632c)[i], .55 * f)); }, [[0, .62, .82], [.09, .63, .82]], { nu: 6, nv: 8, off: .006 });
  } else {
    win(0, .8, 1.235, 1.62, .1, { nu: 20, nv: 10 }); W2(1.42, 1.16, 1.24, 1.6); W2(1.1, .5, 1.24, 1.6); W2(.34, -.5, 1.24, 1.6, .06); W2(-.66, -1.52, 1.24, 1.6, .06); win(rear(.56), rear(0), 1.24, 1.58, .07);
    P('trim', cfg.c2, [[0, 1.05, 1.13], [.36, 1.05, 1.13], [.385, 1.065, 1.115]], { nu: 10, nv: 1, off: .012 }); if(hi) for(let i = 0; i < 24; i++) P('trim', DRK, [[.012 + i * .0148, 1.06, 1.12], [.018 + i * .0148, 1.06, 1.12]], { nu: 1, nv: 1, off: .0145 });   // กระจังรับลมสีขาว
    for(let i = 0; i < (hi ? 9 : 0); i++) P('trim', BLK, [[X(-1.66), 1.28 + i * .032, 1.292 + i * .032], [X(-1.78 - .05 * Math.sin(i / 8 * PI)), 1.28 + i * .032, 1.292 + i * .032]], { nu: 2, nv: 1, off: .004 });
    if(!cfg.spare){ const p = B.p(0, .86, .012); emblem('trim', cfg.c2, p[0], p[1], 0, .145); } }
  if(hi) both((s) => { for(const q of t1 ? [.1] : [s > 0 ? .1 : .5]) tube('trim', BLK, [B.p(q, belt + .06, .02, s), B.p(q + .16, belt + .12, .026, s), B.p(q + .34, belt + .17, .022, s)], .006, 10); });
  // ── ร่องประตู มือจับ ──
  line(1.52, lo + .3, 1.62); line(.43, lo + .06, 1.62); line(-.26, lo + .06, 1.62); if(t1) line(-.94, lo + .06, belt); if(hi){ P('trim', BLK, [[X(.43), lo + .06, lo + .067], [X(t1 ? -.94 : -.26), lo + .06, lo + .067]], { nu: 6, nv: 1, off: .0025 }); if(!t1) P('trim', BLK, [[X(-.26), belt - .06, belt - .045], [X(-1.7), belt - .06, belt - .045]], { nu: 8, nv: 1, off: .004 }); both((s) => { for(const x of [.52, -.18]){ const p = B.p(X(x), belt - .14, .025, s); box('shine', CHR, ...p, .13, .02, .014); } }); }
  // ── ไฟหน้า ไฟเลี้ยว ไฟท้าย ──
  both((s) => { const a = t1 ? .66 : .62, y = t1 ? .82 : .85, p = B.p(a, y, .0, s), q = Math.min(p[2] * s, .62) * s, x = p[0]; { const g = new THREE.CylinderGeometry(.115, .125, .09, hi ? 28 : 12); g.rotateZ(-PI / 2); g.translate(x + .005, y, q); add('shine', CHR, g); } ring('shine', CHR, x + .052, y, q, .105, .012); ell('shine', LENS, x + .045, y, q, .034, .1, .1); if(hi) ell('shine', 0xa3b0b9, x + .058, y, q, .025, .032, .032);
    if(t1){ const e = B.p(.7, 1.03, .012, s); ell('shine', ORG, ...e, .025, .03, .03); } else { P('shine', CHR, [[.5, .6, .69], [.76, .6, .69]], { nu: 4, nv: 1, off: .012 }); P('shine', 0xd8703a, [[.515, .612, .678], [.745, .612, .678]], { nu: 4, nv: 1, off: .02 }); }
    const T = rear(.66), h0 = t1 ? .82 : .74, h1 = t1 ? .92 : .98; if(t1){ const e = B.p(T, .87, .006, s); ell('shine', CHR, ...e, .03, .062, .056); ell('shine', RED, e[0] - .012, e[1], e[2], .03, .052, .047); } else if(s > 0){ P('shine', CHR, [[T - .055, h0 - .012, h1 + .012], [T + .055, h0 - .012, h1 + .012]], { nu: 3, nv: 1, off: .01 }); P('shine', RED, [[T - .045, h0, h0 + .13], [T + .045, h0, h0 + .13]], { nu: 3, nv: 1, off: .018 }); P('shine', ORG, [[T - .045, h0 + .135, h1], [T + .045, h0 + .135, h1]], { nu: 3, nv: 1, off: .018 }); } });
  // ── ท้ายรถ: ฝาท้าย ฝาเครื่อง ──
  if(hi){ const f = (y) => P('trim', BLK, [[rear(.6), y, y + .007], [A, y, y + .007]], { nu: 8, nv: 1, off: .003 }); f(1.1); f(.98); f(.56); P('trim', BLK, [[rear(.6), .56, .98], [rear(.592), .56, .98]], { nu: 1, nv: 6, off: .003 }); P('trim', BLK, [[rear(.6), 1.1, 1.66], [rear(.592), 1.1, 1.66]], { nu: 1, nv: 8, off: .003 }); const p = B.p(A, 1.03, .02); box('shine', CHR, ...p, .02, .025, .14); }
  // ── กันชน ──
  { const bc = cfg.rust && pat(c2), c = cfg.rust ? (x, y, z) => { const e = sat((Math.sin(z * 17 + x * 5) * Math.sin(z * 41 + y * 60) + .55 * Math.sin(z * 83 + y * 33) - .62) * 3); return bc(x, y, z).map((v, i) => mix(v, rust[i], e * .8)); } : () => c2, m = hi ? cfg.rust ? 160 : 40 : 12; for(const d of [1, -1]){ const E = d > 0 ? F : R, L = d > 0 ? .52 : .36, Q = (t) => { const a = Math.abs(t) * 1.45; return [E - d * L * (1 - Math.cos(a) ** (2 / 2.4)) + d * .05, (w + .02) * Math.sign(t) * Math.sin(a) ** (2 / 2.4)]; }, y = t1 ? .44 : .45; bumper('paint', c, Q, y, t1 ? [[-.02, -.09], [.025, -.085], [.055, -.05], [.045, 0], [.055, .05], [.025, .08], [-.03, .085]] : [[-.03, -.1], [.03, -.095], [.05, -.03], [.05, .05], [.03, .085], [-.04, .09]], m); if(!t1 && hi) bumper('trim', BLK, Q, y + .088, [[-.05, .003], [.025, .004]], m); } }
  if(!t1) both((s) => box('trim', DRK, 1.68, .4, s * (w - .01), .24, .05, .06));
  both((s) => { const x = 1.5, z = s * (w + .15); tube(t1 ? 'trim' : 'shine', t1 ? DRK : CHR, [[x, belt - .02, s * (w - .03)], [x + .03, belt + .02, s * (w + .09)], [x + .02, belt + .13, z]], .008); { const g = new THREE.CylinderGeometry(.075, .075, .022, hi ? 24 : 10); g.rotateZ(PI / 2); g.rotateY(-s * .2); g.translate(x + .02, belt + .19, z); add('shine', CHR, g); } });
  // ── ยางอะไหล่หน้ารถ (ตู้แตงโม) ──
  if(cfg.spare){ const g = tools(hi); g.wheel(0, 0, 0, 1, .31, .075, 'cap'); const m = new THREE.Matrix4().makeRotationY(PI / 2).setPosition(F + .115, .92, -.3); for(const b of ['trim', 'shine']){ const e = g.to[b].geometry(), s = to[b], o = s.p.length / 3; e.applyMatrix4(m); s.p.push(...e.attributes.position.array); s.n.push(...e.attributes.normal.array); s.c.push(...g.to[b].c); for(const i of g.to[b].i) s.i.push(o + i); } }
  // ── แร็คหลังคา ──
  if(cfg.rack){ const c = t1 ? 0x66788c : 0xd8d6cc, y = top + .24, zz = .63, rl = (x0, x1, h, z = zz, q = .013) => tube('trim', c, [[x1, h, -z + .1], [x1, h, z - .1], [x1 - .1, h, z], [x0 + .1, h, z], [x0, h, z - .1], [x0, h, -z + .1], [x0 + .1, h, -z], [x1 - .1, h, -z]], q, 90, true), leg = (x, h) => both((s) => { tube('trim', c, [[x, h, s * zz], [x, y - .1, s * (zz + .02)], [x, top - .08, s * (w - .055)]], .012); });
    if(t1){ for(const [a, b] of [[.12, 1.42], [-1.75, .04]]){ rl(a, b, y); rl(a, b, y + .13); for(const x of sp(3, a + .12, b - .12)){ leg(x, y + .13); rod('trim', c, [x, y, -zz], [x, y, zz], .011); } } }
    else { rl(-.35, 1.2, y, zz, .012); rl(-.35, 1.2, y + .1, zz + .02, .009); rl(-.35, 1.2, y + .19, zz + .04, .011); for(const x of sp(3, -.2, 1.05)) leg(x, y + .1); for(const x of sp(hi ? 8 : 3, -.25, 1.1)) both((s) => rod('trim', c, [x, y, s * zz], [x, y + .19, s * (zz + .04)], .006)); for(const z of sp(5, -.45, .45)) for(const x of [-.35, 1.2]) rod('trim', c, [x, y, z], [x, y + .19, z], .006); for(let i = 0; i < 9; i++) box('trim', i % 2 ? WOOD : 0x86592f, .42, y + .012, -.5 + i * .125, 1.5, .016, .07); } }
  return { hi, ...to, h: cfg.h };
}
export const vwKit = (type, hi) => (VW[type].base === 'beetle' ? beetle : bus)(VW[type], hi);
