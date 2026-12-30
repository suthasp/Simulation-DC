// มอเตอร์ไซค์จอด: 6 ทรง (แม็กซี่สกู๊ตเตอร์ สกู๊ตเตอร์สปอร์ต สกู๊ตเตอร์คลาสสิก รถครอบครัว ทรงคับ เน็กเก็ดคันเล็ก) ไม่มีโลโก้ยี่ห้อ
//   แต่ละทรงมีแบบละเอียด (ใกล้กล้อง) และแบบเบา (ไกล) วางซ้ำด้วย InstancedMesh
//   แกนของรถ: +x = หน้ารถ, +y = บน, +z = ขวาของรถ จุดศูนย์กลางอยู่กลางฐานล้อที่พื้น
import * as THREE from 'three';

const BLK = 0x17181a, DRK = 0x25272a, GRY = 0x6d7276, ALU = 0xb4b9bd, CHR = 0xdfe3e6, TYR = 0x121314, LENS = 0xf4f7fa, RED = 0xb3121a, ORG = 0xf08a1c, CRM = 0xe9e2cf, BRN = 0x5a3a28;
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

function kit(hi, no = '1475284'){
  const paint = new Bag(), trim = new Bag(), shine = new Bag(), RN = hi ? 14 : 7, SUB = hi ? 4 : 1;
  const to = { paint, trim, shine };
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
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); to[bag].add(g, col);
  }
  const tube = (bag, col, pts, r, seg) => to[bag].add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), pts.length === 2 ? 1 : (seg || pts.length * 4) >> (hi ? 0 : 1), r, hi ? 7 : 4), col);
  const both = (f) => { f(1); f(-1); };
  const ell = (bag, col, x, y, z, a, b, c, rot) => { const g = new THREE.SphereGeometry(1, hi ? 14 : 7, hi ? 10 : 5); g.scale(a, b, c); if(rot) g.rotateZ(rot); g.translate(x, y, z); to[bag].add(g, col); };
  const drum = (bag, col, x, y, z, r, h, r2 = r, seg = hi ? 20 : 9) => { const g = new THREE.CylinderGeometry(r2, r, h, seg); g.rotateX(Math.PI / 2); g.translate(x, y, z); to[bag].add(g, col); };
  const box = (bag, col, x, y, z, a, b, c, rot) => { const g = new THREE.BoxGeometry(a, b, c); if(rot) g.rotateZ(rot); g.translate(x, y, z); to[bag].add(g, col); };
  const lathe = (bag, col, x, y, prof, seg) => { const g = new THREE.LatheGeometry(prof.map((q) => new THREE.Vector2(...q)), seg); g.rotateX(Math.PI / 2); g.translate(x, y, 0); to[bag].add(g, col); };

  // ล้อ: ยางหน้าโค้ง ขอบล้อ ก้าน (5 ก้านคู่ หรือซี่ลวด) ดุม จานเบรก
  function wheel(x, R, w, style, rim, disc){
    const h = w / 2, r = R - (style === 'wire' ? .052 : .07), seg = hi ? 36 : 14;
    lathe('trim', TYR, x, R, hi ? [[r, -h * .78], [r + .02, -h * .98], [R - .022, -h * .92], [R - .006, -h * .5], [R, 0], [R - .006, h * .5], [R - .022, h * .92], [r + .02, h * .98], [r, h * .78]] : [[r, -h * .8], [R - .02, -h], [R, 0], [R - .02, h], [r, h * .8]], seg);
    lathe('shine', rim, x, R, [[r + .004, -h * .8], [r - .012, -h * .74], [r - .022, -h * .3], [r - .022, h * .3], [r - .012, h * .74], [r + .004, h * .8]], seg);
    drum('shine', style === 'wire' ? ALU : rim, x, R, 0, .042, w * 1.05);
    if(style === 'wire'){ if(hi) for(let k = 0; k < 28; k++){ const a = k / 28 * Math.PI * 2, b = a + (k % 4 < 2 ? .5 : -.5), s = k % 2 ? 1 : -1; tube('shine', CHR, [[x + Math.cos(b) * .04, R + Math.sin(b) * .04, s * w * .42], [x + Math.cos(a) * (r - .015), R + Math.sin(a) * (r - .015), s * .006]], .0022); } }
    else for(let k = 0; k < 5; k++) for(const d of hi ? [-.13, .13] : [0]){ const a = k / 5 * Math.PI * 2 + .3, p = (q, t) => [x + Math.cos(t) * q, R + Math.sin(t) * q, 0]; tube('shine', rim, [p(.03, a), p(r - .012, a + d)], hi ? .0105 : .018); }
    if(disc && hi){ const g = new THREE.RingGeometry(.062, .1, 28); for(const s of [0, Math.PI]){ const q = g.clone(); q.rotateY(s); q.translate(x, R, -w * .62); shine.add(q, 0x9ea4a8); } g.dispose(); loft('trim', DRK, [[x - .10, R + .03, .02, .022], [x - .085, R + .085, .02, .026]], { z: -w * .62 }); }
  }
  // บังโคลนโค้งตามล้อ มุมเป็นองศา (0 = หน้า, 90 = บน)
  const fender = (bag, col, x, R, a0, a1, w, gap = .03, th = .011) => { const q = [], n = 5; for(let k = 0; k <= n; k++){ const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180, e = Math.sin(k / n * Math.PI); q.push([x + Math.cos(a) * (R + gap), R + Math.sin(a) * (R + gap), w * (.72 + .28 * e), th * (.7 + .3 * e)]); } loft(bag, col, q, { p: 3 }); };
  const shock = (z, a, b, col) => { tube('shine', CHR, [[...a, z], [...b, z]], .011); if(!hi){ tube('shine', col, [[...a, z], [...b, z]], .024); return; } const q = [], A = V(...a, z), B = V(...b, z), D = B.clone().sub(A), u = V(-D.y, D.x, 0).normalize(); for(let k = 0; k <= 56; k++){ const t = k / 8 * Math.PI * 2, c = A.clone().addScaledVector(D, .14 + .72 * k / 56).addScaledVector(u, Math.cos(t) * .024); q.push([c.x, c.y, c.z + Math.sin(t) * .024]); } shine.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((e) => V(...e))), 84, .0052, 5), col); };
  // แฮนด์ ปลอกแฮนด์ คันเบรก กระจกมองข้าง
  function bars(x, y, w, o = {}){
    const up = o.up ?? .03, bk = o.back ?? .09, mc = o.mirror ?? BLK, mh = o.mh ?? .2;
    tube('shine', o.chrome ? CHR : DRK, [[x, y, -w + .02], [x + .02, y + up * .6, -w * .6], [x + bk * .9, y - .01, 0], [x + .02, y + up * .6, w * .6], [x, y, w - .02]], .011, 14);
    both((s) => { tube('trim', BLK, [[x, y, s * (w - .13)], [x - .008, y - .002, s * w]], .0175); if(hi){ drum('trim', BLK, x - .008, y - .002, s * w, .021, .012); ell('trim', DRK, x + .012, y, s * (w - .16), .026, .024, .03); tube('shine', ALU, [[x + .035, y, s * (w - .16)], [x + .062, y - .008, s * (w - .09)], [x + .058, y - .014, s * (w + .002)]], .0045); }
      const mx = x - .015, mz = s * (w - .06), my = y + mh; tube('shine', o.chrome ? CHR : DRK, [[x + .02, y + .012, s * (w - .17)], [x + .03, y + mh * .55, s * (w - .13)], [mx, my - .02, mz]], .0058);
      if(o.round){ const g = new THREE.CylinderGeometry(.052, .046, .02, hi ? 22 : 10); g.rotateZ(Math.PI / 2); g.translate(mx, my + .025, mz); to[o.chrome ? 'shine' : 'trim'].add(g, o.chrome ? CHR : mc); if(hi){ const f = new THREE.CircleGeometry(.046, 22); f.rotateY(-Math.PI / 2); f.translate(mx - .0106, my + .025, mz); shine.add(f, 0xb9c6d0); } }
      else { ell('trim', mc, mx, my + .02, mz, .017, .037, .066); if(hi){ const f = new THREE.SphereGeometry(1, 16, 8); f.scale(.004, .029, .057); f.translate(mx - .0155, my + .02, mz); shine.add(f, 0xb9c6d0); } } });
  }
  const signals = (x, y, z, r = .02) => both((s) => { ell('shine', ORG, x, y, s * z, r * 1.5, r, r); if(hi) tube('trim', BLK, [[x, y, s * z], [x + (x > 0 ? -.03 : .03), y + .004, s * z * .3]], .0065); });
  // ป้ายทะเบียนขาว ตัวอักษรเป็นขีดเข้ม ไฟท้าย บังโคลนท้าย
  function plate(x, y, a = -.32){
    const g = new THREE.BoxGeometry(.006, .15, .19); g.rotateZ(a); g.translate(x, y, 0); trim.add(g, 0xeeeeea);
    if(!hi) return; const seg = { 1: 'bc', 2: 'abged', 4: 'fgbc', 5: 'afgcd', 7: 'abc', 8: 'abcdefg' }, at = { a: [0, .5, 1], b: [.5, .25, 0], c: [.5, -.25, 0], d: [0, -.5, 1], e: [-.5, -.25, 0], f: [-.5, .25, 0], g: [0, 0, 1] };   // เลขทะเบียนสมมติ
    for(const [dy, h, L] of [[.038, .036, [[no[0], -.046], [no[1], -.004], [no[2], .038]]], [-.03, .05, [[no[3], -.062], [no[4], -.021], [no[5], .021], [no[6], .062]]]]) for(const [d, z] of L) for(const c of seg[d]){ const [u, v, flat] = at[c], q = new THREE.BoxGeometry(.003, flat ? .006 : h * .52, flat ? h * .52 : .006); q.translate(-.0042, dy + v * h, z + u * h * .5); q.rotateZ(a); q.translate(x, y, 0); trim.add(q, 0x1b1c1e); }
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
  return { hi, paint, trim, shine, loft, tube, both, ell, drum, box, wheel, fender, shock, bars, signals, plate, stand, swingUnit, muffler, rail };
}

// ── ทรงรถ ──
const forks = (k, xf, R, x1, y1, z, col, r = .017) => k.both((s) => { k.tube('shine', col, [[xf, R, s * z], [xf + (x1 - xf) * .45, R + (y1 - R) * .45, s * z]], r * 1.25); k.tube('shine', CHR, [[xf, R, s * z], [x1, y1, s * z]], r * .82); });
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
  classic(k, seat = BRN){
    const xf = .62, xr = -.6, R = .255; k.wheel(xf, R, .1, 'alloy', ALU, 1); k.wheel(xr, R, .105, 'alloy', ALU, 0);
    k.tube('shine', ALU, [[xf, R, -.075], [.5, .6, -.03], [.4, .9, 0]], .02); k.fender('paint', 0xffffff, xf, R, 5, 168, .085, .032, .02); k.fender('trim', BLK, xr, R, 60, 190, .06, .035);
    k.loft('paint', 0xffffff, [[-.98, .62, .05, .06], [-.9, .64, .125, .115], [-.7, .62, .175, .155], [-.45, .58, .185, .17], [-.24, .52, .165, .165], [-.13, .45, .12, .1]], { p: 2.2 });
    k.loft('trim', DRK, [[-.2, .32, .14, .045], [.0, .295, .165, .028], [.24, .295, .165, .028], [.36, .33, .14, .04]], { p: 4 }); k.loft('paint', 0xffffff, [[-.3, .34, .02, .04], [0, .285, .022, .026], [.3, .30, .022, .03], [.41, .42, .02, .04]], { z: .158, m: 1, p: 2.4 });
    k.loft('paint', 0xffffff, [[.4, .3, .13, .025], [.455, .44, .19, .036], [.46, .62, .205, .04], [.43, .78, .165, .042], [.385, .9, .09, .036]], { p: 2.4 }); k.loft('trim', DRK, [[.375, .32, .15, .02], [.405, .55, .19, .02], [.375, .78, .15, .025]], { p: 3 });
    k.loft('paint', 0xffffff, [[.47, .52, .045, .03], [.505, .68, .06, .035], [.455, .83, .045, .03]], { p: 2.2 }); if(k.hi) for(let j = 0; j < 4; j++) k.box('shine', CHR, .528 - j * .002, .6 + j * .035, 0, .012, .009, .066);
    k.loft('paint', 0xffffff, [[.47, .985, .07, .06], [.40, 1.0, .1, .075], [.3, 1.01, .085, .05]], { p: 2.2 });
    { const g = (r, x, w, c) => { const q = new THREE.CylinderGeometry(r, r, w, k.hi ? 24 : 10); q.rotateZ(Math.PI / 2); q.rotateZ(-.1); q.translate(x, .985, 0); k.shine.add(q, c); }; g(.074, .472, .035, CHR); g(.063, .492, .012, LENS); }
    k.loft('trim', seat, [[-.86, .81, .07, .025], [-.74, .83, .13, .04], [-.5, .81, .15, .05], [-.28, .775, .135, .045], [-.14, .73, .075, .03]], { p: 2.5 });
    k.rail(CHR, -1.0, .79, .13, .2); k.loft('shine', RED, [[-1.0, .69, .05, .03], [-1.02, .62, .045, .026]], { p: 2.4 });
    k.both((s) => k.tube('shine', CHR, [[-.93, .52, s * .13], [-.6, .45, s * .185], [-.3, .4, s * .172]], .007)); k.swingUnit(xr, R, GRY); k.muffler(-.36, .24, -.82, .33, .052, 0x8d9296, .16, CHR);
    k.loft('trim', BLK, [[-.93, .53, .07, .015], [-.99, .4, .065, .008]], { p: 3 }); k.plate(-1.0, .48, -.2); k.signals(-.97, .6, .13, .018); k.signals(.485, .74, .13, .017);
    k.loft('trim', DRK, [[.4, .84, .05, .04], [.36, 1.0, .045, .04]]); k.bars(.29, 1.02, .33, { chrome: 1, round: 1, mh: .19 }); k.stand();
  },
  // รถครอบครัว: ล้อใหญ่ยางเล็ก บังลมข้าง เครื่องนอน ตะกร้าหน้า
  under(k){
    const xf = .63, xr = -.61, R = .29; k.wheel(xf, R, .075, 'alloy', 0x33363a, 1); k.wheel(xr, R, .085, 'alloy', 0x33363a, 0);
    forks(k, xf, R, .44, .78, .062, ALU, .015); k.fender('paint', 0xffffff, xf, R, 18, 158, .05, .028); k.fender('trim', BLK, xr, R, 55, 178, .055, .04);
    k.loft('paint', 0xffffff, [[-.99, .8, .03, .02], [-.82, .745, .085, .05], [-.55, .66, .125, .085], [-.28, .565, .115, .09], [-.08, .5, .075, .06]], { p: 2.8 });
    k.loft('trim', DRK, [[-.2, .52, .06, .05], [.05, .51, .05, .045], [.25, .6, .055, .05], [.37, .74, .07, .05]], { p: 2.6 });
    k.loft('paint', 0xffffff, [[-.02, .47, .012, .03], [.16, .46, .016, .09], [.34, .52, .02, .14], [.45, .66, .018, .1]], { z: .13, m: 1, lean: .035, p: 2.8 });
    k.loft('paint', 0xffffff, [[.37, .47, .05, .02], [.455, .62, .13, .04], [.46, .76, .15, .055], [.4, .89, .08, .04]], { p: 2.8 });
    k.loft('paint', 0xffffff, [[.49, .93, .06, .03], [.43, .985, .13, .06], [.31, 1.025, .115, .04]], { p: 2.6 }); k.loft('shine', LENS, [[.525, .915, .055, .014], [.5, .985, .1, .025], [.45, 1.03, .06, .012]], { p: 2.6 });
    k.loft('trim', BLK, [[-.88, .84, .06, .018], [-.72, .83, .11, .034], [-.45, .79, .125, .042], [-.2, .765, .11, .04], [-.04, .74, .06, .022]], { p: 2.8 });
    k.drum('trim', GRY, .02, .33, 0, .095, .25); k.loft('trim', GRY, [[-.2, .33, .1, .1], [.0, .33, .1, .11], [.1, .35, .075, .08]], { p: 3 }); k.loft('trim', ALU, [[.1, .37, .06, .06], [.24, .39, .062, .062], [.31, .4, .05, .05]], { p: 4 }); if(k.hi) for(let j = 0; j < 5; j++) k.box('trim', GRY, .15 + j * .032, .385 + j * .004, 0, .009, .15, .15, .1);
    k.both((s) => k.tube('trim', DRK, [[-.12, .34, s * .06], [-.4, .32, s * .075], [xr, R, s * .08]], .018)); k.loft('trim', BLK, [[-.08, .33, .012, .05], [-.35, .31, .014, .05], [-.66, .29, .012, .05]], { z: -.085, p: 3 });
    k.tube('shine', CHR, [[.27, .33, .03], [.2, .235, .08], [-.1, .225, .11], [-.36, .245, .12]], .015); k.muffler(-.3, .25, -.86, .36, .043, 0x55595d, .13, CHR); k.both((s) => k.shock(s * .105, [-.6, .33], [-.5, .63], 0xc9ccce));
    k.both((s) => { k.tube('trim', BLK, [[-.02, .255, s * .1], [-.02, .25, s * .24]], .014); }); k.tube('shine', CHR, [[.02, .3, .1], [.12, .235, .17], [.14, .24, .23]], .007);
    k.rail(DRK, -.96, .85, .1, .28); k.loft('shine', RED, [[-.9, .745, .07, .022], [-1.0, .79, .04, .015]], { p: 2.6 }); k.loft('trim', BLK, [[-.82, .69, .06, .018], [-.94, .55, .055, .01], [-.99, .45, .05, .007]], { p: 3 }); k.plate(-.975, .56); k.signals(-.92, .7, .105, .018); k.signals(.5, .8, .125, .018);
    if(k.hi){ const y0 = .72, y1 = .93; for(let j = 0; j <= 4; j++){ const y = y0 + (y1 - y0) * j / 4, e = j / 4 * .02, a = .54, b = .74 + e, w = .115 + e; k.tube('trim', BLK, [[a, y, -w], [b, y, -w]], .0035); k.tube('trim', BLK, [[a, y, w], [b, y, w]], .0035); k.tube('trim', BLK, [[b, y, -w], [b, y, w]], .0035); k.tube('trim', BLK, [[a, y, -w], [a, y, w]], .0035); }
      for(let j = 0; j <= 7; j++){ const z = -.115 + j * .0329; k.tube('trim', BLK, [[.74, y0, z], [.76, y1, z * 1.17]], .003); k.tube('trim', BLK, [[.54, y0, z], [.74, y0, z]], .003); } for(let j = 0; j <= 5; j++) for(const s of [-1, 1]) k.tube('trim', BLK, [[.54 + j * .04, y0, s * .115], [.54 + j * .044, y1, s * .135]], .003); }
    k.loft('trim', DRK, [[.41, .84, .05, .04], [.36, 1.0, .045, .04]]); k.bars(.29, 1.01, .325, { mh: .2, round: 1 }); k.stand();
  },
  // ทรงคับ: บังลมสีครีม ล้อซี่ลวด ไฟกลม แร็คท้าย
  cub(k){
    const xf = .625, xr = -.6, R = .3; k.wheel(xf, R, .07, 'wire', CHR, 1); k.wheel(xr, R, .075, 'wire', CHR, 0);
    k.both((s) => k.loft('paint', 0xffffff, [[.645, .29, .016, .03], [.57, .5, .018, .035], [.47, .72, .02, .045], [.4, .86, .02, .04]], { z: s * .062, p: 2.6 })); k.fender('paint', 0xffffff, xf, R, 0, 172, .052, .026, .016); k.fender('paint', 0xffffff, xr, R, 20, 200, .062, .03, .02);
    k.loft('paint', 0xffffff, [[-.62, .7, .05, .06], [-.4, .67, .1, .09], [-.2, .6, .085, .08], [-.02, .5, .055, .055], [.14, .51, .05, .05], [.3, .66, .05, .052], [.38, .86, .045, .045]], { p: 2.3 });
    k.loft('paint', 0xffffff, [[-.6, .55, .02, .05], [-.45, .52, .035, .09], [-.28, .49, .03, .08], [-.2, .47, .015, .04]], { z: .09, m: 1, p: 2.4 });
    k.loft('trim', CRM, [[.06, .33, .012, .02], [.2, .36, .018, .07], [.34, .5, .022, .1], [.42, .68, .022, .075], [.42, .82, .012, .03]], { z: .14, m: 1, lean: -.02, p: 2.5 }); k.loft('trim', CRM, [[.4, .56, .13, .014], [.445, .7, .13, .016], [.425, .84, .06, .014]], { p: 2.6 });
    k.loft('paint', 0xffffff, [[.46, .955, .065, .06], [.39, .975, .1, .07], [.29, 1.0, .07, .04]], { p: 2.2 }); { const g = (r, x, w, c) => { const q = new THREE.CylinderGeometry(r, r, w, k.hi ? 24 : 10); q.rotateZ(Math.PI / 2 - .12); q.translate(x, .955, 0); k.shine.add(q, c); }; g(.078, .478, .035, CHR); g(.067, .498, .012, LENS); }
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
    k.loft('paint', 0xffffff, [[.4, .56, .014, .03], [.33, .68, .024, .09], [.14, .69, .024, .075], [-.02, .62, .012, .025]], { z: .135, m: 1, p: 3 }); k.loft('trim', DRK, [[.22, .92, .035, .008], [.1, .905, .03, .006]], { p: 3 });
    k.loft('paint', 0xffffff, [[-.86, .845, .03, .02], [-.7, .79, .085, .04], [-.45, .71, .1, .055], [-.25, .66, .08, .045]], { p: 2.9 });
    k.loft('trim', BLK, [[-.82, .885, .06, .018], [-.66, .855, .11, .034], [-.42, .79, .125, .042], [-.2, .765, .105, .036], [-.06, .78, .06, .02]], { p: 2.7 });
    k.both((s) => { k.tube('trim', DRK, [[.36, .84, s * .03], [.1, .66, s * .09], [-.2, .48, s * .1], [-.2, .3, s * .09]], .016); k.tube('trim', DRK, [[-.16, .56, s * .09], [-.5, .7, s * .08], [-.72, .77, s * .07]], .013); k.loft('trim', GRY, [[-.18, .33, .014, .03], [-.4, .3, .016, .028], [xr - .04, R, .014, .024]], { z: s * .092, p: 3.4 }); });
    k.drum('trim', DRK, .0, .36, 0, .1, .27); k.loft('trim', DRK, [[-.2, .37, .1, .1], [0, .37, .105, .12], [.1, .39, .08, .085]], { p: 3 }); k.loft('trim', GRY, [[.06, .44, .062, .062], [.15, .53, .066, .066], [.2, .6, .05, .05]], { p: 4 }); if(k.hi) for(let j = 0; j < 5; j++) k.box('trim', DRK, .085 + j * .023, .465 + j * .026, 0, .16, .009, .16, .7 - Math.PI / 2 + Math.PI / 2);
    k.tube('shine', CHR, [[.2, .52, .03], [.3, .4, .06], [.2, .235, .1], [-.1, .225, .12], [-.3, .3, .13]], .015); k.muffler(-.28, .3, -.68, .52, .05, 0x2c2e31, .14, ALU); k.shock(0, [-.32, .36], [-.2, .62], 0xc22025);
    k.loft('trim', BLK, [[.5, .74, .07, .03], [.49, .84, .1, .05], [.43, .93, .07, .03]], { p: 2.6 }); k.loft('shine', LENS, [[.535, .77, .06, .012], [.54, .84, .085, .018], [.505, .9, .06, .012]], { p: 2.5 }); k.loft('trim', DRK, [[.42, .95, .05, .02], [.34, .985, .055, .018]], { p: 3 });
    k.loft('shine', RED, [[-.82, .82, .05, .016], [-.88, .855, .04, .01]], { p: 3 }); k.loft('trim', BLK, [[-.76, .77, .05, .016], [-.9, .6, .045, .01], [-.95, .5, .045, .007]], { p: 3 }); k.plate(-.935, .585, -.36); k.signals(-.86, .74, .11, .018); k.signals(.43, .82, .16, .018);
    k.both((s) => k.tube('trim', BLK, [[-.12, .3, s * .1], [-.12, .3, s * .22]], .013)); k.bars(.28, .99, .36, { up: .05, mh: .22, round: 1 }); k.stand(-.1);
  },
};

// สีตัวถังที่ใช้จริงบนถนนไทย ต่อทรง
const PAINT = {
  maxi: [0xa9aa9f, 0x0d0e10, 0x5e060a, 0xdedfda, 0x27364f], sport: [0x9db4cc, 0x7a0408, 0x0e0f11, 0xe6e6e2, 0x3a4046], classic: [0xe3e4e2, 0xb9796a, 0x8fa9a4, 0xd9cba8, 0x2f4a5c],
  under: [0x9a9da0, 0x740509, 0x1f3f86, 0x0e0f11], cub: [0x5f8396, 0x7a1410, 0x4c6b4f, 0x111315], naked: [0x860408, 0x0d0e10, 0xe0b021, 0xe4e4e0],
};
const KINDS = Object.keys(MODELS), NEAR = 14, NO = ['1475284', '2758142', '4817525', '5124871', '7282417', '8541758'];

/** ที่เก็บรถจอด: at() จดตำแหน่ง, build() สร้างหลังจัดฉากครบ, update() สลับละเอียด/เบาตามระยะกล้อง */
export function createMotorbikes(std){
  const spots = []; let sets = [], last = new THREE.Vector3(1e9, 0, 0);
  const at = (node) => { spots.push(node); };
  function build(){
    const mats = { paint: std(0xffffff, .24, .18), trim: std(0xffffff, .62, .04), shine: std(0xffffff, .2, .72) }, G = new THREE.Group(); G.name = 'motorbikes';
    for(const m of Object.values(mats)){ m.vertexColors = true; } mats.paint.envMapIntensity = .32; mats.trim.envMapIntensity = .22; mats.shine.envMapIntensity = .6;   // แสงฟ้าน้อยกว่าของอื่น สีรถไม่ซีดกลางแดด
    mats.shine.side = THREE.DoubleSide;   // เห็นขอบล้อด้านใน
    const lean = new THREE.Matrix4().makeRotationX(-.075), by = Object.fromEntries(KINDS.map((k) => [k, []])), all = [];
    spots.forEach((node, i) => { node.updateWorldMatrix(true, false); const kind = KINDS[(i * 5 + (i / 6 | 0) * 2) % KINDS.length], c = PAINT[kind], m = node.matrixWorld.clone().multiply(lean); all.push(m); by[kind].push({ m, p: new THREE.Vector3().setFromMatrixPosition(m), c: new THREE.Color(c[(i * 7 + (i / 11 | 0)) % c.length]) }); });
    for(const kind of KINDS){ const list = by[kind]; if(!list.length) continue; const lod = [1, 0].map((hi) => { const k = kit(!!hi, NO[KINDS.indexOf(kind)]); MODELS[kind](k);
      return ['paint', 'trim', 'shine'].map((n) => { const o = new THREE.InstancedMesh(k[n].geometry(), mats[n], list.length); o.castShadow = n !== 'shine' || !hi; o.receiveShadow = true; o.userData.noHit = true; if(n === 'paint') list.forEach((s, j) => o.setColorAt(j, s.c)); G.add(o); return o; }); }); sets.push({ list, lod }); }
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
