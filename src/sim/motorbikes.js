// มอเตอร์ไซค์จอด: 6 ทรง (แม็กซี่สกู๊ตเตอร์ สกู๊ตเตอร์สปอร์ต สกู๊ตเตอร์คลาสสิก รถครอบครัว ทรงคับ เน็กเก็ดคันเล็ก) ไม่มีโลโก้ยี่ห้อ
//   แต่ละทรงมีแบบละเอียด (ใกล้กล้อง) และแบบเบา (ไกล) วางซ้ำด้วย InstancedMesh
//   แกนของรถ: +x = หน้ารถ, +y = บน, +z = ขวาของรถ จุดศูนย์กลางอยู่กลางฐานล้อที่พื้น
import * as THREE from 'three';
import { carve, rpoly, sdf, shift } from './vwTools';

const BLK = 0x08090a, DRK = 0x131416, GRY = 0x565b5f, ALU = 0xb4b9bd, CHR = 0xdfe3e6, TYR = 0x0d0d0e, LENS = 0xf4f7fa, RED = 0x8a0a10, ORG = 0xf08a1c, CRM = 0xe9e2cf, BRN = 0x5a3a28;
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = new THREE.Color();

// รวมชิ้นส่วนเป็นก้อนเดียว สีอยู่ที่จุด (vertex color)
class Bag {
  constructor(){ this.p = []; this.n = []; this.c = []; this.i = []; }
  add(g, col = 0xffffff){
    const o = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal; C.set(col);
    for(let k = 0; k < P.count; k++){ this.p.push(P.getX(k), P.getY(k), P.getZ(k)); this.n.push(N.getX(k), N.getY(k), N.getZ(k)); this.c.push(C.r, C.g, C.b); }
    if(g.index) for(let k = 0; k < g.index.count; k++) this.i.push(o + g.index.getX(k)); else for(let k = 0; k < P.count; k++) this.i.push(o + k);
    g.dispose();
  }
  geometry(){
    const g = new THREE.BufferGeometry(), f = (n, a) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
    f('position', this.p); f('normal', this.n); f('color', this.c); g.setIndex(this.i); return g;
  }
}

function kit(hi){
  const paint = new Bag(), trim = new Bag(), shine = new Bag(), chrome = new Bag(), coat = new Bag(), clear = new Bag(), RN = hi ? 22 : 7, SUB = hi ? 6 : 1, tag = [];
  const to = { paint, trim, shine, chrome, coat, clear };
  // เลือกผิวตามสี (แบบละเอียด): โครเมียม = เงากระจก, ไฟท้าย/ไฟเลี้ยว/ชิลด์ = พลาสติกเงา, ไฟหน้า = จานสะท้อนใต้ฝาใส   แบบเบาใช้แค่ 3 วัสดุเดิม
  const put = (bag, g, col) => { if(!hi){ if(bag === 'clear') return; to[bag === 'chrome' ? 'shine' : bag === 'coat' ? 'trim' : bag].add(g, col); return; }
    if(bag === 'shine' && col === LENS){ clear.add(shift(g, .005), 0xffffff); chrome.add(g, 0xaeb4b8); return; } if(bag === 'shine' && (col === RED || col === ORG)) clear.add(shift(g, .0025), col);
    to[bag !== 'shine' ? bag : col === CHR ? 'chrome' : col === RED || col === ORG || col === 0x16191c ? 'coat' : bag].add(g, col); };
  // แผงตัวถังขอบคม: pts = เส้นขอบมองข้าง [x, y, รัศมีมุม], f(x,y) = ระยะจากกลางรถ, d = ความหนา  ทำทั้งสองข้าง
  function panel(bag, col, pts, f, d = .012){
    const L = rpoly(pts, hi ? 6 : 2), D = sdf(L), xs = L.map((q) => q[0]), ys = L.map((q) => q[1]), x0 = Math.min(...xs) - .004, x1 = Math.max(...xs) + .004, y0 = Math.min(...ys) - .004, y1 = Math.max(...ys) + .004, st = hi ? .022 : .08, nu = Math.max(3, Math.ceil((x1 - x0) / st)), nv = Math.max(3, Math.ceil((y1 - y0) / st)), e = .002;
    for(const s of [1, -1]){ const P = [], N = [], I = []; for(let i = 0; i <= nu; i++) for(let j = 0; j <= nv; j++){ const x = x0 + (x1 - x0) * i / nu, y = y0 + (y1 - y0) * j / nv, n = V(-(f(x + e, y) - f(x - e, y)) / (2 * e), -(f(x, y + e) - f(x, y - e)) / (2 * e), 1).normalize(); P.push(x, y, s * f(x, y)); N.push(n.x, n.y, s * n.z); if(i < nu && j < nv){ const a = i * (nv + 1) + j, b = a + nv + 1; s > 0 ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); put(bag, carve(g, (x, y) => D(x, y))[1], col);
      const E = [], J = []; L.forEach(([x, y]) => { const z = f(x, y); E.push(x, y, s * z, x, y, s * (z - d)); }); let ar = 0; L.forEach((q, i) => { const o = L[(i + 1) % L.length]; ar += q[0] * o[1] - o[0] * q[1]; }); const fl = (ar > 0) === (s > 0); L.forEach((_, i) => { const a = i * 2, b = (i + 1) % L.length * 2; fl ? J.push(a, a + 1, b, b, a + 1, b + 1) : J.push(a, b, a + 1, b, b + 1, a + 1); });
      const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(E, 3)); w.setIndex(J); w.computeVertexNormals(); put(bag, w, col); }
  }
  // ตัวถังผิวโค้ง: rows = [x, y, ครึ่งความกว้าง, ครึ่งความหนา] ไล่ตามแนวมองข้าง, o.z = เยื้องข้าง (o.m = ทำทั้งสองข้าง), o.p = ความเหลี่ยม
  function loft(bag, col, rows, o = {}){
    if(o.m){ loft(bag, col, rows, { ...o, m: 0 }); loft(bag, col, rows, { ...o, m: 0, z: -o.z, lean: -(o.lean || 0) }); return; }
    const R = rows.map((r) => new THREE.Vector4(...r)), rs = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for(let k = 0; k < R.length - 1; k++) for(let j = 0; j < SUB; j++){ const t = j / SUB, a = R[Math.max(0, k - 1)], b = R[k], c = R[k + 1], d = R[Math.min(R.length - 1, k + 2)];
      rs.push(['x', 'y', 'z', 'w'].map((q, m) => m < 2 ? cr(a[q], b[q], c[q], d[q], t) : Math.max(.002, cr(a[q], b[q], c[q], d[q], t)))); }
    rs.push(R[R.length - 1].toArray());
    const n = o.n || RN, P = [], I = [], e = 2 / (o.p || 2.4), pw = (v) => Math.sign(v) * Math.abs(v) ** e;
    rs.forEach((r, k) => { const a = rs[Math.max(0, k - 1)], b = rs[Math.min(rs.length - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      for(let j = 0; j < n; j++){ const t = j / n * Math.PI * 2, s = pw(Math.sin(t)) * r[3], z = pw(Math.cos(t)) * r[2]; P.push(r[0] + nx * s, r[1] + ny * s, (o.z || 0) + z + (o.lean || 0) * (k / (rs.length - 1))); } });
    for(let k = 0; k < rs.length - 1; k++) for(let j = 0; j < n; j++){ const a = k * n + j, b = k * n + (j + 1) % n; I.push(a, a + n, b, b, a + n, b + n); }
    for(const k of [0, rs.length - 1]){ const m = P.length / 3; P.push(rs[k][0], rs[k][1], (o.z || 0) + (k ? o.lean || 0 : 0)); for(let j = 0; j < n; j++) k ? I.push(m, k * n + (j + 1) % n, k * n + j) : I.push(m, j, (j + 1) % n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const at = (u, a) => { const k = u * (rs.length - 1), i = Math.min(rs.length - 2, k | 0), j = ((a / 2 / Math.PI * n) % n + n) % n, j0 = j | 0, q = (r, c) => V(...[0, 1, 2].map((m) => P[(r * n + c % n) * 3 + m])); return q(i, j0).lerp(q(i, j0 + 1), j - j0).lerp(q(i + 1, j0).lerp(q(i + 1, j0 + 1), j - j0), k - i); };   // จุดบนผิว: u = ตามแนวยาว, a = มุมรอบตัว
    put(bag, g, col); return at;
  }
  // ตะเข็บประสีขาวตามเส้นบนผิว
  const stitch = (pts, col = 0xf2f2ee) => { if(!hi) return; const c = new THREE.CatmullRomCurve3(pts), L = c.getLength(), n = Math.round(L / .017); for(let i = 0; i < n; i++){ const a = c.getPointAt(i / n), b = c.getPointAt(Math.min(1, (i + .55) / n)); coat.add(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, .0022, 5), col); } };
  const tube = (bag, col, pts, r, seg) => put(bag, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), pts.length === 2 ? 1 : (seg || pts.length * 4) >> (hi ? 0 : 1), r, hi ? (r < .004 ? 4 : r > .012 ? 12 : 8) : 4), col);
  const both = (f) => { f(1); f(-1); };
  const ell = (bag, col, x, y, z, a, b, c, rot) => { const g = new THREE.SphereGeometry(1, hi ? 20 : 7, hi ? 14 : 5); g.scale(a, b, c); if(rot) g.rotateZ(rot); g.translate(x, y, z); put(bag, g, col); };
  const drum = (bag, col, x, y, z, r, h, r2 = r, seg = hi ? 28 : 9) => { const g = new THREE.CylinderGeometry(r2, r, h, seg); g.rotateX(Math.PI / 2); g.translate(x, y, z); put(bag, g, col); };
  const box = (bag, col, x, y, z, a, b, c, rot) => { const g = new THREE.BoxGeometry(a, b, c); if(rot) g.rotateZ(rot); g.translate(x, y, z); put(bag, g, col); };
  const lathe = (bag, col, x, y, prof, seg) => { const g = new THREE.LatheGeometry(prof.map((q) => new THREE.Vector2(...q)), seg); g.rotateX(Math.PI / 2); g.translate(x, y, 0); put(bag, g, col); };

  // ล้อ: ยางหน้าโค้ง ขอบล้อ ก้าน (5 ก้านคู่ หรือซี่ลวด) ดุม จานเบรก
  function wheel(x, R, w, style, rim, disc){
    const h = w / 2, r = R - (style === 'wire' ? .052 : .07), seg = hi ? 56 : 14, TAU = Math.PI * 2;
    const crown = (u) => R - .026 * Math.abs(u) ** 2.6, prof = []; for(let k = 0; k <= (hi ? 10 : 4); k++){ const u = -1 + 2 * k / (hi ? 10 : 4); prof.push([crown(u), h * .94 * u]); }   // หน้ายางโค้ง
    lathe('trim', TYR, x, R, hi ? [[r, -h * .76], [r + .006, -h * .9], [r + .02, -h], [R - .034, -h * 1.0], ...prof, [R - .034, h * 1.0], [r + .02, h], [r + .006, h * .9], [r, h * .76]] : [[r, -h * .8], [R - .02, -h], [R, 0], [R - .02, h], [r, h * .8]], seg);
    if(hi){ const P = [], I = []; for(let k = 0; k < 26; k++) for(const s of [-1, 1]){ const a0 = (k + (s > 0 ? .5 : 0)) / 26 * TAU, o = P.length / 3; for(let j = 0; j <= 5; j++){ const u = .1 + j * .168, a = a0 - u * .3 - (j > 3 ? .03 : 0), q = crown(u) + .0007, b = .0032 / R * (1.25 - u * .5); for(const e of [-b, b]) P.push(x + Math.cos(a + e) * q, R + Math.sin(a + e) * q, s * u * h * .94); if(j < 5){ const m = o + j * 2; s > 0 ? I.push(m, m + 1, m + 2, m + 1, m + 3, m + 2) : I.push(m, m + 2, m + 1, m + 1, m + 2, m + 3); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); trim.add(g, 0x030303); for(const s of [-1, 1]) lathe('trim', 0x141415, x, R, [[R - .038, s * h * 1.0], [R - .036, s * h * 1.025], [R - .034, s * h * 1.0]].sort((a, b) => s * (a[0] - b[0])), seg); }   // ร่องดอกยาง + ขอบแก้มยาง
    const rb = rim === CHR ? 'chrome' : 'shine'; lathe(rb, rim, x, R, [[r + .005, -h * .8], [r - .004, -h * .82], [r - .012, -h * .7], [r - .022, -h * .3], [r - .022, h * .3], [r - .012, h * .7], [r - .004, h * .82], [r + .005, h * .8]], seg);
    drum('shine', style === 'wire' ? ALU : rim, x, R, 0, hi ? .034 : .042, w * 1.05); if(hi){ for(const s of [-1, 1]){ drum('shine', style === 'wire' ? ALU : rim, x, R, s * w * .36, .05, w * .14); drum('trim', GRY, x, R, s * w * .56, .018, .02, .018, 6); drum('shine', ALU, x, R, s * w * .66, .01, .03, .01, 12); } }
    if(style === 'wire'){ if(hi) for(let k = 0; k < 36; k++){ const a = k / 36 * TAU, b = a + (k % 4 < 2 ? .62 : -.62), s = k % 2 ? 1 : -1; tube('chrome', CHR, [[x + Math.cos(b) * .047, R + Math.sin(b) * .047, s * w * .38], [x + Math.cos(a) * (r - .018), R + Math.sin(a) * (r - .018), s * .005]], .0019); tube('shine', ALU, [[x + Math.cos(a) * (r - .034), R + Math.sin(a) * (r - .034), s * .0065], [x + Math.cos(a) * (r - .016), R + Math.sin(a) * (r - .016), s * .005]], .0032); } }
    else for(let k = 0; k < 5; k++) for(const d of hi ? [-.17, .17] : [0]){ const a = k / 5 * TAU + .3; if(!hi){ const p = (q, t) => [x + Math.cos(t) * q, R + Math.sin(t) * q, 0]; tube('shine', rim, [p(.03, a), p(r - .012, a + d)], .018); continue; }
      const A = V(Math.cos(a + d * .6) * .034, Math.sin(a + d * .6) * .034, 0), B = V(Math.cos(a + d) * (r - .012), Math.sin(a + d) * (r - .012), 0), n = V(-(B.y - A.y), B.x - A.x, 0).normalize(), C4 = (p, t, z) => [[-t, -z], [t, -z], [t * 1.0, -z * .6], [t, z * .6], [t, z], [-t, z]].map(([u, v]) => [x + p.x + n.x * u, R + p.y + n.y * u, v]), rows = [C4(A, .0135, w * .34), C4(A.clone().lerp(B, .5), .0085, w * .27), C4(B, .0115, w * .36)], P = [];
      for(let i = 0; i < 2; i++) for(let j = 0; j < 6; j++){ const m = (j + 1) % 6; for(const q of [rows[i][j], rows[i][m], rows[i + 1][j], rows[i][m], rows[i + 1][m], rows[i + 1][j]]) P.push(...q); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); shine.add(g, rim); }   // ก้านแม็กหน้าตัดเหลี่ยม
    if(disc && hi){ const z = -w * .66, S = new THREE.Shape(); S.absarc(0, 0, .104, 0, TAU); const hole = (cx, cy, q) => { const H = new THREE.Path(); H.absarc(cx, cy, q, 0, TAU, true); S.holes.push(H); }; hole(0, 0, .068); for(let k = 0; k < 24; k++){ const a = k / 24 * TAU, q = [.078, .087, .096][k % 3]; hole(Math.cos(a) * q, Math.sin(a) * q, .0036); }
      const g = new THREE.ExtrudeGeometry(S, { depth: .004, bevelEnabled: false, curveSegments: 8 }); g.translate(x, R, z - .002); shine.add(g, 0xa8adb1); for(let k = 0; k < 5; k++){ const a = k / 5 * TAU; tube('trim', DRK, [[x + Math.cos(a) * .04, R + Math.sin(a) * .04, z + .004], [x + Math.cos(a + .25) * .074, R + Math.sin(a + .25) * .074, z + .002]], .006); }
      loft('trim', 0x1d1f21, [[x - .118, R + .022, .02, .02], [x - .1, R + .058, .024, .026], [x - .072, R + .096, .02, .022]], { z, p: 3.4 }); for(const q of [.035, .08]) drum('shine', ALU, x - .122 + q * .5, R + q, z - .024, .006, .006, .006, 6); tube('trim', BLK, [[x - .08, R + .09, z], [x - .1, R + .2, z - .01], [x - .15, R + .38, z * .8], [x - .24, R + .58, z * .3]], .0045, 14); }
  }
  // บังโคลนโค้งตามล้อ มุมเป็นองศา (0 = หน้า, 90 = บน)
  const fender = (bag, col, x, R, a0, a1, w, gap = .03, th = .011) => { const q = [], n = 5; for(let k = 0; k <= n; k++){ const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180, e = Math.sin(k / n * Math.PI); q.push([x + Math.cos(a) * (R + gap), R + Math.sin(a) * (R + gap), w * (.72 + .28 * e), th * (.7 + .3 * e)]); } loft(bag, col, q, { p: 3 }); };
  const shock = (z, a, b, col) => { tube('shine', CHR, [[...a, z], [...b, z]], .011); if(!hi){ tube('shine', col, [[...a, z], [...b, z]], .024); return; } const q = [], A = V(...a, z), B = V(...b, z), D = B.clone().sub(A), u = V(-D.y, D.x, 0).normalize(); for(let k = 0; k <= 56; k++){ const t = k / 8 * Math.PI * 2, c = A.clone().addScaledVector(D, .14 + .72 * k / 56).addScaledVector(u, Math.cos(t) * .024); q.push([c.x, c.y, c.z + Math.sin(t) * .024]); } shine.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((e) => V(...e))), 84, .0052, 5), col); };
  // แฮนด์ ปลอกแฮนด์ คันเบรก กระจกมองข้าง
  function bars(x, y, w, o = {}){
    const up = o.up ?? .03, bk = o.back ?? .09, mc = o.mirror ?? BLK, mh = o.mh ?? .2;
    tube('shine', o.chrome ? CHR : DRK, [[x, y, -w + .02], [x + .02, y + up * .6, -w * .6], [x + bk * .9, y - .01, 0], [x + .02, y + up * .6, w * .6], [x, y, w - .02]], .011, 14);
    both((s) => { tube('trim', BLK, [[x, y, s * (w - .13)], [x - .008, y - .002, s * w]], .0175); if(hi){ drum('trim', BLK, x - .008, y - .002, s * w, .021, .012); ell('trim', DRK, x + .012, y, s * (w - .16), .026, .024, .03); loft('shine', ALU, [[x + .03, y, .008, .006], [x + .062, y - .006, .006, .005], [x + .066, y - .012, .006, .004]], { z: s * (w - .15), lean: s * .04 }); tube('shine', ALU, [[x + .05, y - .003, s * (w - .135)], [x + .066, y - .01, s * (w - .07)], [x + .06, y - .014, s * (w + .004)]], .0048); ell('shine', ALU, x + .06, y - .014, s * (w + .006), .008, .008, .008);
        for(let q = 0; q < 9; q++) drum('trim', BLK, x - .004, y - .001, s * (w - .115 + q * .012), .0195, .004, .0195, 14); loft('trim', BLK, [[x - .028, y - .004, .022, .018], [x, y + .004, .025, .023], [x + .024, y, .02, .018]], { z: s * (w - .165), p: 3.4 }); box('coat', s > 0 ? 0xa01218 : 0xc8ccce, x - .03, y + .006, s * (w - .165), .006, .007, .012); box('coat', 0xd2d5d7, x - .03, y - .008, s * (w - .158), .006, .006, .01);
        tube('trim', BLK, [[x + .03, y - .004, s * (w - .18)], [x + .1, y - .02, s * (w * .5)], [x + .11, y - .1, s * .07], [x + .1, y - .24, s * .03]], .0042, 16); if(s > 0){ loft('trim', BLK, [[x + .008, y + .022, .026, .014], [x + .036, y + .026, .026, .014]], { z: w - .2, p: 4 }); box('coat', 0xdfe1e0, x + .022, y + .0405, w - .2, .034, .002, .044); } }
      const mx = x - .015, mz = s * (w - .06), my = y + mh; tube('shine', o.chrome ? CHR : DRK, [[x + .02, y + .012, s * (w - .17)], [x + .03, y + mh * .55, s * (w - .13)], [mx, my - .02, mz]], .0058);
      if(o.round){ const g = new THREE.CylinderGeometry(.052, .046, .02, hi ? 22 : 10); g.rotateZ(Math.PI / 2); g.translate(mx, my + .025, mz); put(o.chrome ? 'shine' : 'trim', g, o.chrome ? CHR : mc); if(hi){ const f = new THREE.CircleGeometry(.046, 22); f.rotateY(-Math.PI / 2); f.translate(mx - .0106, my + .025, mz); chrome.add(f, 0xd6dee4); } }
      else { ell('trim', mc, mx, my + .02, mz, .017, .037, .066); if(hi){ const f = new THREE.SphereGeometry(1, 16, 8); f.scale(.004, .029, .057); f.translate(mx - .0155, my + .02, mz); chrome.add(f, 0xd6dee4); } } });
  }
  const signals = (x, y, z, r = .02) => both((s) => { ell('shine', ORG, x, y, s * z, r * 1.5, r, r); if(hi) tube('trim', BLK, [[x, y, s * z], [x + (x > 0 ? -.03 : .03), y + .004, s * z * .3]], .0065); });
  // ป้ายทะเบียนขาว ตัวอักษรเป็นขีดเข้ม ไฟท้าย บังโคลนท้าย
  function plate(x, y, a = -.32){
    const g = new THREE.BoxGeometry(.006, .15, .19); g.rotateZ(a); g.translate(x, y, 0); trim.add(g, 0xeeeeea);
    if(!hi) return; tag.push(x, y, a); for(const s of [-1, 1]){ const q = new THREE.CylinderGeometry(.005, .005, .004, 8); q.rotateZ(Math.PI / 2); q.translate(-.006, .06, s * .055); q.rotateZ(a); q.translate(x, y, 0); chrome.add(q, 0xffffff); }
    loft('trim', BLK, [[x + .03, y + .1, .035, .012], [x - .005, y + .108, .032, .012], [x - .022, y + .1, .03, .008]], { p: 3.4 });   // โคมส่องป้าย
  }
  const stand = (x = -.02) => { if(hi){ tube('trim', DRK, [[x, .27, -.1], [x - .07, .035, -.235]], .0095); box('trim', DRK, x - .075, .03, -.24, .05, .008, .035); } };
  const swingUnit = (xr, R, col = DRK) => {   // เครื่องสกู๊ตเตอร์อยู่ข้างล้อหลังด้านซ้าย
    loft('trim', col, [[xr - .1, R + .0, .035, .06], [xr, R + .01, .045, .085], [xr + .25, R - .01, .05, .075], [xr + .43, R + .0, .055, .09], [xr + .5, R + .0, .04, .06]], { z: -.115, p: 3.2 });
    if(hi){ loft('trim', 0x35383b, [[xr - .02, R + .1, .04, .03], [xr + .16, R + .13, .05, .045], [xr + .3, R + .11, .035, .03]], { z: -.12, p: 3 }); for(let k = 0; k < 5; k++) box('trim', BLK, xr + .08 + k * .05, R, -.166, .012, .07, .006); }
    loft('trim', GRY, [[xr + .3, R - .03, .1, .06], [xr + .46, R + .0, .11, .1], [xr + .58, R + .0, .07, .07]], { p: 3 }); };
  const muffler = (x0, y0, x1, y1, r, col, z = .15, cap = ALU) => { const f = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; loft('shine', col, [[...f(0), r * .55, r * .55], [...f(.14), r * .9, r * .95], [...f(.5), r, r * 1.08], [...f(.9), r * .92, r], [...f(1), r * .62, r * .7]], { z, p: 2.5 });
    if(hi){ loft('shine', cap, [[...f(.22), r * 1.05, r * 1.02], [...f(.5), r * 1.12, r * 1.02], [...f(.76), r * 1.02, r * .96]], { z: z + .008, p: 3 }); drum('trim', BLK, ...f(1.0), z, .012, .02); }
    tube('shine', GRY, [[x0 + .34, y0 + .02, z * .35], [x0 + .18, y0 - .03, z * .8], [x0, y0, z]], .016); };
  const rail = (col, x, y, w, L, h = .012) => tube('shine', col, [[x + L, y - .02, -w], [x + L * .4, y + h, -w * 1.05], [x + .02, y + h * 2, -w * .72], [x, y + h * 2, 0], [x + .02, y + h * 2, w * .72], [x + L * .4, y + h, w * 1.05], [x + L, y - .02, w]], .0095, 22);
  return { hi, paint, trim, shine, chrome, coat, clear, tag, put, panel, stitch, loft, tube, both, ell, drum, box, wheel, fender, shock, bars, signals, plate, stand, swingUnit, muffler, rail };
}

// ── ทรงรถ ──
const forks = (k, xf, R, x1, y1, z, col, r = .017) => k.both((s) => { const up = col === 0xb98f3c, P = (t) => [xf + (x1 - xf) * t, R + (y1 - R) * t, s * z]; k.tube('shine', col, up ? [P(.3), P(1)] : [P(0), P(.45)], r * 1.25); k.tube('shine', CHR, [P(0), P(1)], r * .82); if(k.hi){ k.tube('trim', BLK, up ? [P(.27), P(.31)] : [P(.44), P(.48)], r * 1.4); k.loft('shine', up ? DRK : col, [[xf - .03, R - .012, .012, .02], [xf, R, .014, .028], [xf + (x1 - xf) * .16, R + (y1 - R) * .16, .013, r * 1.3]], { z: s * z, p: 3 }); k.drum('shine', ALU, xf, R, s * (z + .014), .012, .012, .012, 6); } });
const MODELS = {
  // แม็กซี่สกู๊ตเตอร์: หน้ากว้าง ชิลด์ดำ อุโมงค์กลาง เบาะสองระดับ ท้ายเชิด
  maxi(k, seat = BLK){
    const xf = .66, xr = -.655, R = .285; k.wheel(xf, R, .11, 'alloy', 0x8a7350, 1); k.wheel(xr, R, .13, 'alloy', 0x8a7350, 0);
    forks(k, xf, R, .47, .74, .078, DRK); k.fender('paint', 0xffffff, xf, R, 28, 150, .073); k.fender('trim', BLK, xr, R, 60, 190, .07, .035);
    k.loft('paint', 0xffffff, [[-1.0, .815, .035, .022], [-.86, .775, .11, .06], [-.6, .7, .165, .105], [-.3, .61, .175, .115], [-.08, .5, .15, .1], [.02, .42, .12, .05]], { p: 2.7 });
    k.loft('paint', 0xffffff, [[-.42, .42, .03, .03], [-.18, .38, .04, .06], [.12, .335, .042, .055], [.36, .38, .04, .08], [.5, .5, .03, .09]], { z: .165, m: 1, p: 2.6 });
    k.loft('trim', DRK, [[-.35, .4, .16, .09], [0, .33, .185, .07], [.34, .36, .16, .08], [.46, .42, .1, .06]], { p: 3 });
    k.loft('trim', BLK, [[-.12, .56, .085, .08], [.08, .55, .08, .1], [.28, .6, .085, .1], [.4, .72, .1, .08]], { p: 2.6 });
    k.loft('paint', 0xffffff, [[.46, .36, .1, .05], [.545, .5, .17, .09], [.565, .66, .205, .12], [.53, .82, .2, .12], [.43, .96, .15, .07], [.36, 1.02, .1, .03]], { p: 2.5 });
    k.loft('paint', 0xffffff, [[.46, .8, .19, .1], [.6, .77, .165, .075], [.72, .7, .115, .045], [.8, .635, .05, .016]], { p: 3 });
    k.loft('trim', BLK, [[.4, .4, .185, .03], [.415, .6, .205, .04], [.385, .82, .19, .05], [.33, .95, .13, .04]], { p: 3 });
    k.loft('shine', 0x16191c, [[.60, .86, .135, .012], [.50, 1.02, .15, .009], [.40, 1.17, .125, .007], [.355, 1.225, .06, .004]], { p: 3 });
    k.loft('shine', LENS, [[.585, .835, .02, .01], [.665, .785, .046, .02], [.745, .715, .034, .016], [.785, .672, .012, .008]], { z: .098, m: 1, lean: -.05 }); k.loft('trim', BLK, [[.6, .7, .13, .04], [.73, .64, .07, .03]], { p: 3 });
    k.loft('trim', seat, [[-.86, .85, .07, .025], [-.74, .872, .125, .038], [-.5, .855, .15, .05], [-.38, .81, .155, .055], [-.12, .775, .14, .05], [.03, .735, .09, .04], [.08, .69, .05, .02]], { p: 2.6 });
    k.rail(DRK, -.99, .86, .135, .3); k.loft('shine', RED, [[-.93, .755, .09, .02], [-1.015, .8, .055, .014]], { p: 3 });
    k.swingUnit(xr, R); k.muffler(-.42, .27, -.93, .4, .058, DRK, .165, ALU); k.both((s) => k.shock(s * .135, [-.64, .34], [-.54, .66], 0x2a2c2f));
    k.loft('trim', BLK, [[-.84, .7, .08, .02], [-.95, .56, .075, .012], [-1.0, .46, .07, .008]], { p: 3 }); k.plate(-.985, .56); k.signals(-.97, .69, .13); k.signals(.66, .62, .165, .014);
    k.bars(.31, 1.03, .35, { mh: .19 }); k.loft('trim', DRK, [[.42, 1.0, .09, .03], [.31, 1.045, .08, .025]], { p: 3 }); k.stand();
  },
  // สกู๊ตเตอร์สปอร์ต: เส้นคม พื้นวางเท้าแบน ไฟหน้าบนหน้ากาก
  sport(k){
    const xf = .635, xr = -.625, R = .28; k.wheel(xf, R, .09, 'alloy', 0x24262a, 1); k.wheel(xr, R, .105, 'alloy', 0x24262a, 0);
    forks(k, xf, R, .45, .74, .07, DRK); k.fender('paint', 0xffffff, xf, R, 25, 142, .058); k.fender('trim', BLK, xr, R, 60, 185, .058, .035);
    k.loft('paint', 0xffffff, [[-.98, .84, .025, .015], [-.82, .775, .085, .05], [-.55, .68, .13, .09], [-.28, .57, .15, .115], [-.12, .44, .14, .08]], { p: 3.2 });
    k.loft('trim', DRK, [[-.7, .62, .02, .02], [-.45, .53, .03, .05], [-.2, .42, .03, .045]], { z: .135, m: 1, p: 3 });
    k.loft('trim', BLK, [[-.3, .36, .13, .06], [-.05, .315, .155, .035], [.22, .315, .155, .03], [.38, .36, .13, .05]], { p: 4 });
    k.loft('paint', 0xffffff, [[-.2, .325, .02, .03], [.05, .30, .024, .034], [.3, .33, .024, .04], [.42, .43, .02, .05]], { z: .15, m: 1, p: 3 });
    k.loft('paint', 0xffffff, [[.41, .34, .1, .03], [.48, .48, .165, .055], [.505, .64, .195, .075], [.465, .8, .15, .07], [.4, .9, .085, .04]], { p: 3.2 });
    k.loft('paint', 0xffffff, [[.46, .7, .1, .1], [.58, .68, .08, .07], [.68, .6, .03, .025]], { p: 3 });
    k.loft('trim', BLK, [[.35, .36, .16, .025], [.375, .56, .185, .035], [.35, .78, .15, .045], [.32, .88, .09, .03]], { p: 3.4 });
    k.loft('shine', LENS, [[.545, .5, .014, .01], [.578, .6, .034, .02], [.572, .69, .04, .02], [.53, .78, .018, .012]], { z: .105, m: 1, lean: -.03 }); k.loft('shine', LENS, [[.6, .735, .05, .012], [.655, .665, .035, .012]], { p: 3 });
    k.loft('paint', 0xffffff, [[.44, .93, .1, .035], [.40, 1.0, .125, .05], [.31, 1.035, .1, .035]], { p: 2.8 }); k.loft('trim', BLK, [[.4, 1.035, .075, .012], [.3, 1.06, .06, .012]], { p: 3 });
    k.loft('trim', BLK, [[-.86, .865, .055, .018], [-.7, .845, .105, .035], [-.45, .79, .125, .045], [-.2, .745, .115, .045], [-.05, .71, .065, .03]], { p: 2.8 });
    k.rail(DRK, -.93, .87, .105, .27); k.loft('shine', RED, [[-.86, .76, .075, .02], [-.985, .825, .035, .012]], { p: 3 });
    k.swingUnit(xr, R); k.muffler(-.4, .26, -.88, .4, .054, DRK, .15, 0x8d9296); k.shock(-.125, [-.62, .33], [-.5, .62], 0xa3262a);
    k.loft('trim', BLK, [[-.8, .7, .065, .018], [-.92, .56, .06, .01], [-.97, .47, .055, .007]], { p: 3 }); k.plate(-.955, .57); k.signals(-.9, .7, .11, .017); k.signals(.45, .96, .13, .015);
    k.loft('trim', DRK, [[.4, .84, .05, .04], [.35, 1.0, .045, .04]]); k.bars(.29, 1.02, .335, { mh: .2 }); k.stand();
  },
  // สกู๊ตเตอร์คลาสสิก: ท้ายกลมมน ไฟกลม คิ้วโครเมียม
  classic(k, seat = BLK){
    const xf = .62, xr = -.6, R = .255; k.wheel(xf, R, .1, 'alloy', ALU, 1); k.wheel(xr, R, .105, 'alloy', ALU, 0);
    k.tube('shine', ALU, [[xf, R, -.075], [.5, .6, -.03], [.4, .9, 0]], .02); k.fender('paint', 0xffffff, xf, R, 5, 168, .085, .032, .02); k.fender('trim', BLK, xr, R, 60, 190, .06, .035);
    const bd = k.loft('paint', 0xffffff, [[-.98, .62, .05, .06], [-.9, .64, .125, .115], [-.7, .62, .175, .155], [-.45, .58, .185, .17], [-.24, .52, .165, .165], [-.13, .45, .12, .1]], { p: 2.2 }); for(const s of [0, 1]) k.stitch([...Array(16)].map((_, i) => bd(.12 + i * .05, s ? Math.PI - .5 : .5).add(V(0, .001, s ? -.002 : .002))));
    k.loft('trim', DRK, [[-.2, .32, .14, .045], [.0, .295, .165, .028], [.24, .295, .165, .028], [.36, .33, .14, .04]], { p: 4 }); k.loft('paint', 0xffffff, [[-.3, .34, .02, .04], [0, .285, .022, .026], [.3, .30, .022, .03], [.41, .42, .02, .04]], { z: .158, m: 1, p: 2.4 });
    const ap = k.loft('paint', 0xffffff, [[.4, .3, .13, .025], [.455, .44, .19, .036], [.46, .62, .205, .04], [.43, .78, .165, .042], [.385, .9, .09, .036]], { p: 2.4 }), H = Math.PI / 2; for(const s of [-1, 1]) k.stitch([...Array(14)].map((_, i) => ap(.06 + i * .066, -H + s * 1.02).add(V(.002, 0, s * .0015)))); k.loft('trim', DRK, [[.375, .32, .15, .02], [.405, .55, .19, .02], [.375, .78, .15, .025]], { p: 3 });
    k.loft('paint', 0xffffff, [[.47, .52, .045, .03], [.505, .68, .06, .035], [.455, .83, .045, .03]], { p: 2.2 }); if(k.hi){ const fx = (y) => .503 + .04 * Math.sin(Math.min(1, Math.max(0, (y - .5) / .38)) * Math.PI); for(const [w, r] of [[.072, .0075], [.046, .0045]]) k.tube('shine', CHR, [[.475, .87, -w * .9], [fx(.8), .8, -w], [fx(.68), .68, -w * .66], [fx(.58) + .004, .575, 0], [fx(.68), .68, w * .66], [fx(.8), .8, w], [.475, .87, w * .9]], r, 44); for(let j = 0; j < 6; j++) k.box('trim', BLK, fx(.66 + j * .03) + .001, .66 + j * .03, 0, .006, .008, .03 + j * .008); k.both((s) => k.loft('shine', LENS, [[.492, .7, .012, .01], [.478, .725, .034, .018], [.455, .745, .016, .012]], { z: s * .135, lean: s * .02 })); }
    k.loft('paint', 0xffffff, [[.47, .985, .07, .06], [.40, 1.0, .1, .075], [.3, 1.01, .085, .05]], { p: 2.2 });
    { const g = (r, x, w, c) => { const q = new THREE.CylinderGeometry(r, r, w, k.hi ? 24 : 10); if(k.hi && c === LENS){ k.ell('shine', LENS, x - .01, .985, 0, .028, r, r); return; } q.rotateZ(Math.PI / 2); q.rotateZ(-.1); q.translate(x, .985, 0); k.put('shine', q, c); }; g(.074, .472, .035, CHR); g(.063, .492, .012, LENS); }
    k.loft('trim', seat, [[-.86, .81, .07, .025], [-.74, .83, .13, .04], [-.5, .81, .15, .05], [-.28, .775, .135, .045], [-.14, .73, .075, .03]], { p: 2.5 });
    k.rail(CHR, -1.0, .79, .13, .2); k.loft('shine', RED, [[-1.0, .69, .05, .03], [-1.02, .62, .045, .026]], { p: 2.4 });
    k.both((s) => k.tube('shine', CHR, [[-.93, .52, s * .13], [-.6, .45, s * .185], [-.3, .4, s * .172]], .007)); k.swingUnit(xr, R, GRY); k.muffler(-.36, .24, -.82, .33, .052, 0x8d9296, .16, CHR);
    k.loft('trim', BLK, [[-.93, .53, .07, .015], [-.99, .4, .065, .008]], { p: 3 }); k.plate(-1.0, .48, -.2); k.signals(-.97, .6, .13, .018); k.signals(.485, .74, .13, .017);
    k.loft('trim', DRK, [[.4, .84, .05, .04], [.36, 1.0, .045, .04]]); k.bars(.29, 1.02, .33, { chrome: 1, round: 1, mh: .19 }); k.stand();
  },
  // รถครอบครัว: ล้อใหญ่ยางเล็ก บังลมข้าง เครื่องนอน ตะกร้าหน้า
  under(k){
    const xf = .63, xr = -.61, R = .29, S = (a, b, q) => { const u = Math.min(1, Math.max(0, (q - a) / (b - a))); return u * u * (3 - 2 * u); }; k.wheel(xf, R, .072, 'wire', CHR, 1); k.wheel(xr, R, .082, 'wire', CHR, 0);
    forks(k, xf, R, .44, .8, .062, ALU, .015); k.fender('paint', 0xffffff, xf, R, 44, 152, .05, .03, .012); k.loft('paint', 0xffffff, [[xf + .15, R + .27, .047, .012], [xf + .23, R + .225, .04, .011], [xf + .3, R + .165, .022, .007]], { p: 3 }); k.fender('trim', BLK, xr, R, 62, 172, .055, .04);   // บังโคลนหน้าปลายเชิด
    // แกนกลางดำ + แผงบังลมขอบคมทั้งสองข้าง
    k.loft('trim', DRK, [[-.2, .53, .07, .05], [.05, .51, .065, .05], [.25, .6, .06, .055], [.37, .76, .07, .05]], { p: 2.6 }); k.loft('trim', BLK, [[-.94, .83, .025, .02], [-.78, .75, .075, .05], [-.5, .65, .11, .08], [-.25, .56, .105, .085], [-.05, .5, .075, .06]], { p: 2.8 });
    const leg = (x, y) => .052 + .105 * S(.53, .3, x) * S(.98, .74, y) - .018 * S(.45, .28, y) + .012 * S(.62, .5, y);
    k.panel('paint', 0xffffff, [[.455, .925, .03], [.535, .745, .05], [.5, .56, .08], [.395, .4, .05], [.33, .315, .02], [.13, .265, .03], [.105, .31, .02], [.235, .43, .05], [.3, .58, .08], [.315, .77, .06], [.37, .925, .03]], leg, .016);
    k.panel('trim', BLK, [[.31, .6, .03], [.235, .45, .03], [.1, .335, .02], [.02, .33, .02], [-.05, .47, .03], [.1, .5, .05], [.25, .62, .02]], (x, y) => leg(x, y) - .012, .012); k.panel('shine', 0x8b9094, [[.3, .405, .01], [.375, .41, .01], [.33, .345, .01], [.19, .312, .01]], (x, y) => leg(x, y) + .003, .004);
    k.loft('paint', 0xffffff, [[.455, .5, .045, .02], [.52, .62, .062, .03], [.525, .75, .072, .035], [.47, .9, .066, .035]], { p: 2.8 }); k.panel('shine', LENS, [[.5, .86, .015], [.527, .765, .02], [.49, .7, .01], [.455, .8, .03]], (x, y) => leg(x, y) + .004, .006); k.panel('shine', ORG, [[.486, .832, .01], [.507, .775, .01], [.484, .755, .01], [.47, .8, .01]], (x, y) => leg(x, y) + .001, .002);
    k.loft('trim', BLK, [[.36, .42, .08, .015], [.385, .58, .088, .02], [.385, .76, .085, .022], [.37, .88, .05, .02]], { p: 3.4 });
    // แผงข้างกวาดขึ้นถึงท้าย
    const side = (x, y) => .032 + .096 * S(-1.03, -.52, x) + .014 * Math.sin(Math.min(1, Math.max(0, (y - .42) / .46)) * Math.PI) - .03 * S(-.16, .02, x);
    k.panel('paint', 0xffffff, [[.0, .6, .02], [-.16, .715, .06], [-.46, .745, .1], [-.78, .835, .1], [-1.04, .945, .012], [-.985, .855, .03], [-.78, .745, .06], [-.56, .645, .06], [-.4, .55, .05], [-.2, .5, .05], [-.04, .5, .03]], side, .016);
    k.panel('trim', BLK, [[-.05, .505, .01], [-.2, .51, .04], [-.41, .56, .04], [-.6, .665, .04], [-.53, .55, .05], [-.36, .46, .03], [-.1, .44, .02]], (x, y) => side(x, y) - .006, .012);
    // หน้ากากแฮนด์ ไฟหน้า หน้าปัด
    k.loft('paint', 0xffffff, [[.535, .925, .05, .02], [.485, .985, .125, .055], [.4, 1.03, .135, .055], [.3, 1.035, .1, .03]], { p: 2.7 }); k.loft('shine', LENS, [[.548, .915, .05, .012], [.545, .965, .098, .022], [.5, 1.02, .07, .014]], { p: 2.5 }); k.loft('trim', BLK, [[.51, 1.045, .06, .008], [.44, 1.085, .085, .01], [.38, 1.1, .06, .007]], { p: 3 }); k.loft('coat', 0x0c0e10, [[.4, 1.076, .06, .008], [.315, 1.064, .055, .008]], { p: 4 });
    k.loft('trim', BLK, [[-.9, .862, .05, .016], [-.74, .84, .105, .036], [-.46, .795, .126, .046], [-.2, .768, .112, .044], [-.02, .738, .06, .024]], { p: 2.8 }); if(k.hi) k.both((s) => k.tube('trim', 0x2b2d30, [[-.86, .857, s * .07], [-.6, .822, s * .118], [-.3, .785, s * .118], [-.06, .75, s * .075]], .004));
    // เครื่องนอน
    k.drum('trim', GRY, .02, .33, 0, .095, .25); k.loft('trim', GRY, [[-.2, .33, .1, .1], [.0, .33, .1, .11], [.1, .35, .075, .08]], { p: 3 }); k.loft('trim', ALU, [[.1, .37, .06, .06], [.24, .39, .062, .062], [.31, .4, .05, .05]], { p: 4 }); if(k.hi){ for(let j = 0; j < 8; j++) k.box('trim', GRY, .135 + j * .021, .38 + j * .003, 0, .006, .145, .145, .1); k.both((s) => { k.drum('shine', ALU, .02, .33, s * .128, .078, .012, .072); k.drum('trim', DRK, -.12, .34, s * .105, .05, .012); for(let j = 0; j < 6; j++){ const a = j / 6 * 6.283; k.drum('shine', CHR, .02 + Math.cos(a) * .084, .33 + Math.sin(a) * .084, s * .127, .006, .008, .006, 6); } }); }
    k.both((s) => k.tube('trim', DRK, [[-.12, .34, s * .06], [-.4, .32, s * .075], [xr, R, s * .08]], .018)); k.loft('trim', BLK, [[-.08, .33, .012, .05], [-.35, .31, .014, .05], [-.66, .29, .012, .05]], { z: -.085, p: 3 });
    k.tube('shine', CHR, [[.27, .33, .03], [.2, .235, .08], [-.1, .225, .11], [-.36, .245, .12]], .015); k.muffler(-.3, .25, -.86, .36, .043, 0x2c2e31, .13, CHR); k.both((s) => k.shock(s * .105, [-.6, .33], [-.5, .63], 0xc9ccce));
    k.both((s) => { k.tube('trim', DRK, [[-.02, .255, s * .09], [-.02, .25, s * .15]], .009); k.tube('trim', BLK, [[-.02, .25, s * .15], [-.02, .25, s * .25]], .016); k.tube('trim', BLK, [[-.34, .3, s * .1], [-.36, .31, s * .22]], .013); }); k.tube('shine', CHR, [[.02, .3, .1], [.12, .235, .17], [.14, .24, .23]], .007); if(k.hi) k.tube('shine', CHR, [[-.1, .34, .13], [-.19, .46, .15], [-.2, .5, .19]], .007);
    k.rail(DRK, -1.0, .885, .088, .3); k.loft('shine', RED, [[-.95, .84, .062, .026], [-1.03, .895, .042, .016]], { p: 2.6 }); k.loft('trim', BLK, [[-.84, .74, .06, .018], [-.95, .59, .055, .01], [-1.0, .47, .05, .007]], { p: 3 }); k.plate(-.985, .585); k.signals(-.97, .77, .1, .017);
    k.loft('trim', DRK, [[.42, .84, .05, .04], [.36, 1.0, .045, .04]]); k.bars(.29, 1.03, .325, { mh: .2 }); k.stand(); if(k.hi) k.both((s) => k.tube('trim', DRK, [[-.2, .25, s * .08], [-.24, .1, s * .14], [-.3, .1, s * .15]], .011));
  },
  // ทรงคับ: บังลมสีครีม ล้อซี่ลวด ไฟกลม แร็คท้าย
  cub(k){
    const xf = .625, xr = -.6, R = .3; k.wheel(xf, R, .07, 'wire', CHR, 1); k.wheel(xr, R, .075, 'wire', CHR, 0);
    k.both((s) => k.loft('paint', 0xffffff, [[.645, .29, .016, .03], [.57, .5, .018, .035], [.47, .72, .02, .045], [.4, .86, .02, .04]], { z: s * .062, p: 2.6 })); k.fender('paint', 0xffffff, xf, R, 0, 172, .052, .026, .016); k.fender('paint', 0xffffff, xr, R, 20, 200, .062, .03, .02);
    k.loft('paint', 0xffffff, [[-.62, .7, .05, .06], [-.4, .67, .1, .09], [-.2, .6, .085, .08], [-.02, .5, .055, .055], [.14, .51, .05, .05], [.3, .66, .05, .052], [.38, .86, .045, .045]], { p: 2.3 });
    k.loft('paint', 0xffffff, [[-.6, .55, .02, .05], [-.45, .52, .035, .09], [-.28, .49, .03, .08], [-.2, .47, .015, .04]], { z: .09, m: 1, p: 2.4 });
    k.loft('trim', CRM, [[.06, .33, .012, .02], [.2, .36, .018, .07], [.34, .5, .022, .1], [.42, .68, .022, .075], [.42, .82, .012, .03]], { z: .14, m: 1, lean: -.02, p: 2.5 }); k.loft('trim', CRM, [[.4, .56, .13, .014], [.445, .7, .13, .016], [.425, .84, .06, .014]], { p: 2.6 });
    k.loft('paint', 0xffffff, [[.46, .955, .065, .06], [.39, .975, .1, .07], [.29, 1.0, .07, .04]], { p: 2.2 }); { const g = (r, x, w, c) => { const q = new THREE.CylinderGeometry(r, r, w, k.hi ? 24 : 10); if(k.hi && c === LENS){ k.ell('shine', LENS, x - .01, .955, 0, .028, r, r); return; } q.rotateZ(Math.PI / 2 - .12); q.translate(x, .955, 0); k.put('shine', q, c); }; g(.078, .478, .035, CHR); g(.067, .498, .012, LENS); }
    k.loft('trim', BLK, [[-.82, .81, .07, .02], [-.7, .83, .12, .036], [-.45, .815, .135, .045], [-.24, .775, .11, .036], [-.12, .74, .055, .02]], { p: 2.5 });
    k.drum('trim', ALU, .03, .335, 0, .09, .24); k.loft('trim', ALU, [[-.18, .335, .09, .09], [.02, .335, .095, .1], [.1, .345, .07, .075]], { p: 3 }); k.loft('trim', GRY, [[.1, .355, .056, .056], [.28, .375, .056, .056]], { p: 4 }); k.loft('paint', 0xffffff, [[-.1, .33, .014, .06], [-.35, .315, .016, .06], [-.66, .3, .014, .06]], { z: -.085, p: 3 });
    k.tube('trim', DRK, [[-.12, .34, .07], [xr, R, .08]], .017); k.tube('shine', CHR, [[.25, .32, .03], [.18, .235, .09], [-.1, .225, .12], [-.35, .235, .125]], .016); k.muffler(-.28, .235, -.92, .3, .038, CHR, .135, CHR); k.both((s) => k.shock(s * .11, [-.6, .33], [-.52, .64], CHR));
    k.both((s) => { k.tube('shine', CHR, [[-.72, .84, s * .1], [-.86, .85, s * .11], [-1.04, .85, s * .1]], .007); k.tube('shine', CHR, [[-.98, .85, s * .1], [-.78, .62, s * .1]], .006); k.tube('trim', BLK, [[-.02, .255, s * .1], [-.02, .25, s * .24]], .014); }); for(let j = 0; j < (k.hi ? 5 : 2); j++) k.tube('shine', CHR, [[-.8 - j * .058, .853, -.105], [-.8 - j * .058, .853, .105]], .0055);
    k.loft('shine', RED, [[-.93, .66, .045, .035], [-.985, .64, .04, .03]], { p: 2.2 }); k.plate(-.965, .5, -.1); k.signals(-.93, .68, .12, .024); k.signals(.42, .93, .155, .022);
    k.loft('paint', 0xffffff, [[.39, .8, .05, .045], [.36, .98, .045, .04]]); k.bars(.28, 1.02, .33, { chrome: 1, round: 1, mh: .2 }); k.stand();
  },
  // เน็กเก็ดคันเล็ก: ถังน้ำมัน เครื่องเปลือย โช้คทองหัวกลับ ล้อเล็กยางอ้วน
  naked(k){
    const xf = .6, xr = -.58, R = .255; k.wheel(xf, R, .115, 'alloy', BLK, 1); k.wheel(xr, R, .125, 'alloy', BLK, 1);
    forks(k, xf, R, .4, .88, .092, 0xb98f3c, .02); k.fender('paint', 0xffffff, xf, R, 20, 140, .066, .034); k.fender('trim', BLK, xr, R, 70, 165, .06, .045);
    k.loft('paint', 0xffffff, [[.33, .8, .07, .05], [.24, .815, .13, .095], [.08, .79, .135, .1], [-.08, .72, .1, .06], [-.15, .68, .06, .03]], { p: 2.7 });
    { const S = (a, b, q) => Math.min(1, Math.max(0, (q - a) / (b - a))), f = (x, y) => .118 + .038 * S(-.1, .25, x) + .012 * Math.sin(S(.5, .86, y) * Math.PI); k.panel('paint', 0xffffff, [[.37, .84, .03], [.44, .66, .03], [.345, .47, .02], [.25, .6, .05], [.06, .655, .04], [-.1, .645, .02], [-.02, .76, .05], [.2, .85, .05]], f, .018); k.panel('trim', BLK, [[.35, .8, .015], [.395, .67, .015], [.335, .56, .01], [.28, .64, .03], [.17, .68, .01], [.27, .73, .03]], (x, y) => f(x, y) + .003, .004);
      k.panel('paint', 0xffffff, [[-.26, .72, .03], [-.5, .79, .05], [-.93, .925, .01], [-.88, .85, .03], [-.6, .71, .05], [-.34, .63, .03]], (x) => .05 + .07 * S(-.95, -.45, x), .014); } k.loft('trim', DRK, [[.22, .92, .035, .008], [.1, .905, .03, .006]], { p: 3 });
    k.loft('paint', 0xffffff, [[-.86, .845, .03, .02], [-.7, .79, .085, .04], [-.45, .71, .1, .055], [-.25, .66, .08, .045]], { p: 2.9 });
    k.loft('trim', BLK, [[-.82, .885, .06, .018], [-.66, .855, .11, .034], [-.42, .79, .125, .042], [-.2, .765, .105, .036], [-.06, .78, .06, .02]], { p: 2.7 });
    k.both((s) => { k.tube('trim', DRK, [[.36, .84, s * .03], [.1, .66, s * .09], [-.2, .48, s * .1], [-.2, .3, s * .09]], .016); k.tube('trim', DRK, [[-.16, .56, s * .09], [-.5, .7, s * .08], [-.72, .77, s * .07]], .013); k.loft('trim', GRY, [[-.18, .33, .014, .03], [-.4, .3, .016, .028], [xr - .04, R, .014, .024]], { z: s * .092, p: 3.4 }); });
    k.drum('trim', DRK, .0, .36, 0, .1, .27); k.loft('trim', DRK, [[-.2, .37, .1, .1], [0, .37, .105, .12], [.1, .39, .08, .085]], { p: 3 }); k.loft('trim', GRY, [[.06, .44, .062, .062], [.15, .53, .066, .066], [.2, .6, .05, .05]], { p: 4 }); if(k.hi) for(let j = 0; j < 5; j++) k.box('trim', DRK, .085 + j * .023, .465 + j * .026, 0, .16, .009, .16, .7 - Math.PI / 2 + Math.PI / 2);
    k.tube('shine', CHR, [[.2, .52, .03], [.3, .4, .06], [.2, .235, .1], [-.1, .225, .12], [-.3, .3, .13]], .015); k.muffler(-.28, .3, -.68, .52, .05, 0x2c2e31, .14, ALU); k.shock(0, [-.32, .36], [-.2, .62], 0xc22025);
    k.loft('trim', BLK, [[.47, .725, .075, .04], [.47, .84, .112, .07], [.42, .955, .075, .04]], { p: 2.3 }); k.loft('shine', LENS, [[.53, .755, .058, .016], [.545, .84, .088, .024], [.505, .92, .058, .014]], { p: 2.2 }); if(k.hi){ k.ell('chrome', 0xffffff, .552, .84, 0, .012, .03, .03); k.tube('trim', DRK, [[.525, .742, 0], [.522, .78, .083], [.528, .84, .098], [.5, .915, .07], [.483, .94, 0], [.5, .915, -.07], [.528, .84, -.098], [.522, .78, -.083], [.525, .742, 0]], .008, 40); } k.loft('trim', DRK, [[.42, .95, .05, .02], [.34, .985, .055, .018]], { p: 3 });
    k.loft('shine', RED, [[-.82, .82, .05, .016], [-.88, .855, .04, .01]], { p: 3 }); k.loft('trim', BLK, [[-.76, .77, .05, .016], [-.9, .6, .045, .01], [-.95, .5, .045, .007]], { p: 3 }); k.plate(-.935, .585, -.36); k.signals(-.86, .74, .11, .018); k.signals(.43, .82, .16, .018);
    k.both((s) => k.tube('trim', BLK, [[-.12, .3, s * .1], [-.12, .3, s * .22]], .013)); k.bars(.28, .99, .36, { up: .05, mh: .22, round: 1 }); k.stand(-.1);
  },
};

// สีตัวถังที่ใช้จริงบนถนนไทย ต่อทรง
const PAINT = {
  maxi: [0xa9aa9f, 0x050607, 0x4a0307, 0xdedfda, 0x27364f], sport: [0x9db4cc, 0x5c0306, 0x050607, 0xe6e6e2, 0x3a4046], classic: [0xe3e4e2, 0xb9796a, 0x8fa9a4, 0xd9cba8, 0x2f4a5c],
  under: [0x9a9da0, 0x560307, 0x1f3f86, 0x050607], cub: [0x5f8396, 0x5e0c09, 0x4c6b4f, 0x060708], naked: [0x640306, 0x050607, 0xe0b021, 0xe4e4e0],
};
const KINDS = Object.keys(MODELS), NEAR = 13;
/** เลขทะเบียนสมมติของคันที่ i ไม่ซ้ำกัน (เลขท้ายเดินทีละ 3517 ในช่วง 9000 จึงวนซ้ำหลัง 9000 คัน) */
export const plateNo = (i) => { const L = 'กขคงจฉชฌญณดตถทธนบผพภมยรลวศสหฬอฮ', n = L.length; return [(1 + i * 7 % 9) + L[(i * 11 + 3) % n] + L[(i * 5 + 8) % n], String(1000 + (i * 3517 + 4284) % 9000)]; };
/** แผ่นรวมป้ายทะเบียนรถจักรยานยนต์ไทย 3 บรรทัด หนึ่งช่องต่อหนึ่งคัน */
const PW = 368, PH = 288, COLS = 8;
const plateAtlas = (count) => { const c = document.createElement('canvas'), rows = Math.ceil(count / COLS); c.width = PW * COLS; c.height = PH * rows; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  for(let i = 0; i < count; i++){ const [a, b] = plateNo(i); x.setTransform(1, 0, 0, 1, i % COLS * PW, (i / COLS | 0) * PH); x.fillStyle = '#f3f3ef'; x.fillRect(0, 0, PW, PH); x.strokeStyle = '#1a1b1c'; x.lineWidth = 5; x.beginPath(); x.roundRect(9, 9, 350, 270, 18); x.stroke(); x.fillStyle = '#131415';
    for(const [s, y, z] of [[a, 66, 92], ['กรุงเทพมหานคร', 138, 40], [b, 218, 124]]){ x.font = `700 ${z}px "Leelawadee UI","Noto Sans Thai",Tahoma,sans-serif`; x.fillText(s, 184, y, 320); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, rows }; };

/** ที่เก็บรถจอด: at() จดตำแหน่ง, build() สร้างหลังจัดฉากครบ, update() สลับละเอียด/เบาตามระยะกล้อง */
export function createMotorbikes(std){
  const spots = []; let sets = [], last = new THREE.Vector3(1e9, 0, 0);
  const at = (node, look) => { spots.push({ node, look }); };   // look = { kind, color } กำหนดทรงและสีเอง
  function build(vw){   // vw = ชุดวัสดุสีเงา/โครเมียม/ฝาใสชุดเดียวกับรถยนต์ (หรี่ตอนกลางคืนพร้อมกัน)
    const mats = { paint: vw.paint(0xffffff), chrome: vw.mats.chrome, coat: vw.mats.coat, clear: vw.mats.clear, trim: std(0xffffff, .62, .04), shine: std(0xffffff, .2, .72) }, G = new THREE.Group(); G.name = 'motorbikes';
    for(const m of [mats.trim, mats.shine]) m.vertexColors = true; mats.trim.envMapIntensity = .22; mats.shine.envMapIntensity = .6;   // แสงฟ้าน้อยกว่าของอื่น สีรถไม่ซีดกลางแดด
    mats.shine.side = THREE.DoubleSide;   // เห็นขอบล้อด้านใน
    const lean = new THREE.Matrix4().makeRotationX(-.075), by = Object.fromEntries(KINDS.map((k) => [k, []])), all = [], kinds = [], tagAt = {};
    let i = -1; spots.forEach(({ node, look }) => { node.updateWorldMatrix(true, false); if(!look) i++; const kind = look?.kind || KINDS[(i * 5 + (i / 6 | 0) * 2) % KINDS.length], c = look ? [look.color] : PAINT[kind], m = node.matrixWorld.clone().multiply(lean); all.push(m); kinds.push(kind); by[kind].push({ m, p: new THREE.Vector3().setFromMatrixPosition(m), c: new THREE.Color(c[(Math.max(i, 0) * 7 + (i / 11 | 0)) % c.length]) }); });
    for(const kind of KINDS){ const list = by[kind]; if(!list.length) continue; const lod = [1, 0].map((hi) => { const k = kit(!!hi); MODELS[kind](k);
      if(hi) tagAt[kind] = k.tag;
      return Object.keys(mats).filter((n) => k[n].p.length).map((n) => { const o = new THREE.InstancedMesh(k[n].geometry(), mats[n], list.length); o.castShadow = ['paint', 'trim'].includes(n) || (n === 'shine' && !hi); o.receiveShadow = true; o.userData.noHit = true; if(n === 'paint') list.forEach((s, j) => o.setColorAt(j, s.c)); G.add(o); return o; }); }); sets.push({ list, lod }); }
    if(all.length){ // ป้ายทะเบียนทุกคันรวมเป็น mesh เดียว แต่ละคันใช้ช่องของตัวเองในแผ่นรวม
      const { t, rows } = plateAtlas(all.length), P = [], N = [], U = [], I = [];
      all.forEach((m, i) => { const [x, y, a] = tagAt[kinds[i]], g = new THREE.PlaneGeometry(.184, .144); g.rotateY(-Math.PI / 2); g.translate(-.0042, 0, 0); g.rotateZ(a); g.translate(x, y, 0); g.applyMatrix4(m); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
        const uv = g.attributes.uv; for(let k = 0; k < 4; k++) U.push((i % COLS + uv.getX(k)) / COLS, 1 - ((i / COLS | 0) + 1 - uv.getY(k)) / rows); for(const k of g.index.array) I.push(i * 4 + k); g.dispose(); });
      const g = new THREE.BufferGeometry(); for(const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); g.setIndex(I);
      const o = new THREE.Mesh(g, std(0xffffff, .4, .05, t)); o.name = 'moto-plates'; o.receiveShadow = true; o.userData.noHit = true; G.add(o); }
    if(all.length){ // กล่องมองไม่เห็น ไว้กันคนเดินทะลุรถ
      const one = new THREE.BoxGeometry(1.75, .95, .4).toNonIndexed(), P = [], N = [], v = new THREE.Vector3(); one.translate(-.05, .5, 0);   // รวมเป็น mesh เดียวในพิกัดโลก: ระบบเดินอ่าน InstancedMesh ไม่ได้
      for(const q of all) for(let i = 0; i < one.attributes.position.count; i++){ P.push(...v.fromBufferAttribute(one.attributes.position, i).applyMatrix4(q).toArray()); N.push(...v.fromBufferAttribute(one.attributes.normal, i).transformDirection(q).toArray()); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); m.userData.noCast = true; G.add(new THREE.Mesh(g, m)); }
    update(new THREE.Vector3(0, 1e4, 0)); return G;
  }
  function update(eye){
    if(eye.distanceToSquared(last) < 1) return false; last.copy(eye); let changed = false;
    for(const { list, lod } of sets){ const a = []; list.forEach((s) => { const d = s.p.distanceTo(eye); a.push(s.near = s.near ? d < NEAR + 3 : d < NEAR); });
      const key = a.join(); if(key === lod.key) continue; lod.key = key; changed = true;
      lod.forEach((ms, l) => { const pick = list.filter((s) => s.near === !l); for(const o of ms){ pick.forEach((s, j) => { o.setMatrixAt(j, s.m); if(o.instanceColor) o.setColorAt(j, s.c); }); o.count = pick.length; o.visible = pick.length > 0; o.instanceMatrix.needsUpdate = true; if(o.instanceColor) o.instanceColor.needsUpdate = true; if(pick.length) o.computeBoundingSphere(); } }); }
    return changed;
  }
  return { at, build, update, get count(){ return spots.length; } };
}
export const _preview = { kit, MODELS, PAINT };   // ใช้ดูโมเดลแยกตอนพัฒนา
