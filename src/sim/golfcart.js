// รถกอล์ฟ 3 แถว (แถวหลังหันท้าย): ตัวถังขาวผิวโค้ง หลังคาผ้าใบเทา เบาะดำ กันชนดำคาดเหลือง
//   สร้างโดยให้ +x = หน้ารถ, +z = ขวาของรถ แล้วหมุนให้หน้ารถชี้ +z ตามกลุ่มรถกอล์ฟเดิม
//   ระยะเบาะ พื้น และพวงมาลัยต้องตรงกับท่านั่งของคนในรถ (createSimulation.js)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Skin, Bag, grid, mix, uniq } from './carShape';

const BLK = 0x121315, DRK = 0x1f2124, MAT = 0x2b2d30, SEAT = 0x1a1b1e, PIPE = 0x8d9296, WHT = 0xf4f5f3, CVS = 0x8e959a, YEL = 0xf0c419, CHR = 0xe2e6e9, ALU = 0xb8bdc1, LENS = 0xf2f6fa, RED = 0xb01219, ORG = 0xf59a1c, PI = Math.PI;
const R = .26, AX = [.8, -1.63], ARC = R + .055, SEC = [[0, -.045, -.05, .05], [.12, -.012, -.01, .01], [.4, 0, 0, 0], [.7, -.006, -.03, .01], [.86, -.025, -.07, .03], [.95, -.055, -.11, .05], [1, -.095, -.16, .08]];
const nose = new Skin({ F: 1.24, R: .4, w: .645, Lf: .42, nf: 2.7, Lr: .1, nr: 4, lo: .22, hi: [[.4, .9], [.68, .9], [.95, .85], [1.24, .72]], sec: SEC, mf: .9, mr: .5, arch: [[AX[0], R, ARC]] });
const tail = new Skin({ F: -1.2, R: -2.07, w: .645, Lf: .08, nf: 4, Lr: .22, nr: 3, lo: .22, hi: .63, sec: SEC.map(([v, w, , r]) => [v, w, 0, r]), mf: -1.25, mr: -1.9, arch: [[AX[1], R, ARC]] });
const roof = new Skin({ F: .72, R: -2.16, w: .7, Lf: .2, nf: 3.2, Lr: .2, nr: 3.2, lo: 1.775, hi: 1.93, sec: [[0, .008, .005, -.005], [.5, 0, 0, 0], [.8, -.008, -.008, .008], [.93, -.03, -.03, .03], [1, -.07, -.07, .07]], mf: .5, mr: -1.95 });
const HEAD = [[.3, .575, .64], [.42, .56, .69], [.56, .575, .71], [.7, .64, .715]], TAILL = [[-.62, .4, .56], [-.45, .4, .56]].map(([d, l, h]) => [tail.A + d, l, h]);

function kit(hi = true){
  const paint = new Bag(), canvas = new Bag(), trim = new Bag(), shine = new Bag(), glass = new Bag(), to = { paint, canvas, trim, shine, glass }, both = (f) => { f(1); f(-1); }, sp = (n, a, b) => [...Array(n + 1).keys()].map((k) => mix(a, b, k / n));
  const rb = (bag, col, x0, x1, y0, y1, z0, z1, r = .02, rz = 0) => { const g = new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, r); if(rz) g.rotateZ(rz); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); to[bag].add(g, col); };
  const box = (bag, col, x, y, z, a, b, c, rz) => { const g = new THREE.BoxGeometry(a, b, c); if(rz) g.rotateZ(rz); g.translate(x, y, z); to[bag].add(g, col); };
  const tube = (bag, col, pts, r, n) => to[bag].add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, 'centripetal'), n || pts.length * 5, r, 9), col);
  const ell = (bag, col, x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(1, 16, 10); g.scale(a, b, c); g.translate(x, y, z); to[bag].add(g, col); };
  const patch = (S, bag, col, rows, o) => S.patch(rows, o).forEach((g) => to[bag].add(g, col));
  // ตัวถังหน้า/ท้าย พร้อมซุ้มล้อ
  const arcs = (S, x) => { const e = Math.sqrt(ARC * ARC - (R - .22) ** 2); return sp(16, 0, 1).map((k) => S.at(x + e * Math.cos(k * PI))); }, lv = [0, .08, .18, .32, .48, .62, .74, .84, .91, .96, 1];
  const shell = (S, x, crown) => { const st = uniq([...sp(14, 0, S.at(S.F - S.Lf)), ...sp(8, S.at(S.F - S.Lf), S.at(S.R + S.Lr)), ...sp(12, S.at(S.R + S.Lr), S.A), ...arcs(S, x)], .008); st[0] = 0; st[st.length - 1] = S.A; paint.add(S.shell(st, lv, 14, crown), WHT); };
  shell(nose, AX[0], (x, z, q) => .03 * (1 - q * q) + .012 * Math.exp(-(((Math.abs(z) - .3) / .07) ** 2))); shell(tail, AX[1], (x, z, q) => .005 * (1 - q * q));
  for(const [S, x] of [[nose, AX[0]], [tail, AX[1]]]) both((s) => { const e = .08, n = 16, zi = .37, arc = (k) => mix(-e, PI + e, k / n);
    trim.add(grid(sp(n, 0, n).map((k) => { const t = arc(k), px = x + Math.cos(t) * ARC, py = R + Math.sin(t) * ARC; return [[px, py, s * zi], [px, py, S.p(S.at(px), py)[2] * s]]; }), s > 0), BLK);
    trim.add(grid(sp(n, 0, n).map((k) => { const t = arc(k), px = x + Math.cos(t) * ARC; return [[px, R + Math.sin(t) * ARC, s * zi], [px, .2, s * zi]]; }), s < 0), BLK);
    trim.add(grid(sp(n, 0, n).map((k) => { const t = arc(k), f = (q, o) => S.p(S.at(x + Math.cos(t) * q), R + Math.sin(t) * q, o, s); return [f(ARC - .003, -.02), f(ARC, .012), f(ARC + .026, .013), f(ARC + .034, -.002)]; }), s > 0), DRK); });
  // พื้นรถ ชายข้าง แผ่นยางมีร่อง
  rb('paint', WHT, -1.27, .5, .19, .298, -.632, .632, .035); rb('trim', DRK, -1.25, .5, .15, .21, -.6, .6, .02); box('trim', BLK, -.4, .15, 0, 3.0, .1, .7); box('trim', MAT, -.38, .298, 0, 1.66, .006, 1.16);
  for(let k = 0; k < 16; k++) box('trim', BLK, -.38, .302, -.525 + k * .07, 1.64, .004, .018); both((s) => box('shine', ALU, -.38, .3, s * .596, 1.7, .012, .028));
  // เบาะ: ฐานขาว เบาะรองแยกสองที่นั่ง ขอบเดินเส้น พนักพิงหลังขาว ที่วางแขน
  const bench = (x, d, y, yt) => { // x = กลางเบาะ, d = ทิศที่หันหน้า
    both((s) => { rb('trim', SEAT, x - .25, x + .25, y - .135, y, s * .262 - .255, s * .262 + .255, .045); for(const k of [-1, 1]) tube('trim', PIPE, [[x - .2, y - .004, s * .262 + k * .213], [x + .2, y - .004, s * .262 + k * .213]], .0045, 2); tube('trim', PIPE, [[x + d * .2, y - .004, s * .262 - .213], [x + d * .2, y - .004, s * .262 + .213]], .0045, 2);
      for(const k of [-.1, 0, .1]) box('trim', BLK, x + d * .02, y + .0005, s * .262 + k, .36, .003, .006);
      const bx = x - d * .245; rb('trim', SEAT, bx - .05, bx + .05, y + .03, yt, s * .262 - .252, s * .262 + .252, .045, d * .07); for(const k of [-.1, 0, .1]) box('trim', BLK, bx + d * .0505, (y + yt) / 2 + .02, s * .262 + k, .003, (yt - y) * .72, .006, d * .07);
      rb('paint', WHT, bx - d * .05 - .02, bx - d * .05 + .02, y + .0, yt - .03, s * .262 - .235, s * .262 + .235, .018, d * .07);
      tube('trim', BLK, [[x - d * .22, y - .06, s * .55], [x - d * .2, y + .17, s * .56], [x - d * .12, y + .2, s * .56], [x + d * .1, y + .19, s * .56], [x + d * .17, y + .13, s * .56], [x + d * .17, y - .07, s * .55]], .014, 26); rb('trim', DRK, x - .14, x + .14, y + .185, y + .222, s * .56 - .024, s * .56 + .024, .016); }); };
  bench(-.2, 1, .68, 1.12); bench(-1.05, 1, .68, 1.12); bench(-1.775, -1, .74, 1.12);
  rb('paint', WHT, -.47, .06, .29, .56, -.585, .585, .04); rb('paint', WHT, -1.32, -.79, .29, .56, -.585, .585, .04); both((s) => { for(const x of [-.2, -1.05]){ box('trim', DRK, x, .43, s * .586, .3, .12, .004); for(let k = 0; k < 4; k++) box('trim', BLK, x, .39 + k * .027, s * .589, .27, .008, .004); } });
  tube('shine', CHR, [[-.5, .98, -.46], [-.545, 1.14, -.45], [-.55, 1.165, -.36], [-.55, 1.165, .36], [-.545, 1.14, .45], [-.5, .98, .46]], .013, 40);   // มือจับหลังเบาะหน้า
  // แผ่นพักเท้าท้ายรถ
  rb('trim', DRK, -2.3, -1.99, .27, .31, -.57, .57, .015); for(let k = 0; k < 6; k++) box('trim', MAT, -2.275 + k * .045, .312, 0, .018, .006, 1.06); both((s) => tube('trim', BLK, [[-1.95, .24, s * .4], [-2.26, .275, s * .4]], .018)); tube('trim', BLK, [[-2.0, .24, -.6], [-2.27, .25, -.58], [-2.325, .27, -.5], [-2.325, .27, .5], [-2.27, .25, .58], [-2.0, .24, .6]], .017, 36);
  // เสาหลังคา โครงใต้ผ้าใบ มือจับ
  both((s) => { tube('trim', BLK, [[.6, .84, s * .575], [.56, 1.2, s * .59], [.5, 1.7, s * .6], [.4, 1.86, s * .6]], .0195, 24); tube('trim', BLK, [[-.52, .29, s * .602], [-.54, 1.2, s * .615], [-.54, 1.86, s * .61]], .0175, 14); tube('trim', BLK, [[-1.5, .58, s * .6], [-1.58, 1.0, s * .615], [-1.84, 1.62, s * .615], [-1.88, 1.86, s * .61]], .0195, 24);
    tube('trim', BLK, [[.42, 1.845, s * .6], [-1.95, 1.845, s * .6]], .015, 2); for(const x of [-.72, -1.7]) tube('trim', DRK, [[x + .11, 1.84, s * .57], [x + .08, 1.77, s * .55], [x - .08, 1.77, s * .55], [x - .11, 1.84, s * .57]], .009, 14); });
  for(const x of [.42, -.12, -.7, -1.3, -1.92]) tube('trim', BLK, [[x, 1.845, -.6], [x, 1.885, -.3], [x, 1.895, 0], [x, 1.885, .3], [x, 1.845, .6]], .012, 16);
  // หลังคาผ้าใบ ขอบพับ ตะเข็บ
  const rs = uniq([...sp(14, 0, roof.at(.5)), ...sp(16, roof.at(.5), roof.at(-1.94)), ...sp(14, roof.at(-1.94), roof.A)], .008); rs[0] = 0; rs[rs.length - 1] = roof.A; canvas.add(roof.shell(rs, [0, .15, .35, .55, .7, .8, .88, .94, 1], 12, (x, z, q) => .045 * (1 - q * q) + .004 * Math.cos((x - .42) * 10.6) * (1 - q ** 4)), CVS);
  for(const [a, b, c] of [[0, .035, 0x6d7478], [.6, .625, 0x7b8286]]) patch(roof, 'canvas', c, [[0, a, b], [roof.A, a, b]], { v: 1, nu: 70, nv: 1, off: .004 });
  // กระจกบังลมสองตอน ขอบยาง
  { const f = (t, z, o = 0) => [mix(.612, .487, t) + .035 * (1 - (z / .56) ** 2) + o, mix(.9, 1.8, t), z], zs = sp(12, -.56, .56); glass.add(grid(zs.map((z) => sp(6, .02, .98).map((t) => f(t, z)))), 0xffffff); for(const t of [0, .5, 1]) tube('trim', BLK, sp(6, -.565, .565).map((z) => f(t, z, .002)), t === .5 ? .008 : .011, 24); both((s) => { tube('trim', BLK, [f(0, s * .565), f(1, s * .565)], .01, 2); ell('trim', DRK, ...f(.5, s * .57), .02, .028, .018); }); }
  // แผงหน้าปัด พวงมาลัย กระจกมองหลัง
  rb('trim', DRK, .37, .6, .86, .935, -.575, .575, .03); rb('trim', BLK, .355, .4, .66, .9, -.56, .56, .02); box('trim', BLK, .353, .77, -.3, .006, .13, .36); box('shine', 0x9fb6c4, .352, .85, .25, .006, .045, .12); for(const z of [-.02, .06]) { const g = new THREE.CylinderGeometry(.014, .014, .012, 14); g.rotateZ(PI / 2); g.translate(.35, .8, z); shine.add(g, CHR); }
  both((s) => { const g = new THREE.TorusGeometry(.036, .006, 8, 20); g.rotateX(PI / 2); g.translate(.44, .937, s * .5); trim.add(g, PIPE); });
  { const c = [.38, 1.0, .25], tilt = .48, put = (g, col, bag = 'trim') => { g.rotateZ(tilt); g.translate(...c); to[bag].add(g, col); }; const t = new THREE.TorusGeometry(.155, .0145, 10, 36); t.rotateX(PI / 2); put(t, BLK); const h = new THREE.CylinderGeometry(.036, .044, .034, 18); put(h, DRK); const b = new THREE.CylinderGeometry(.022, .022, .038, 16); put(b, ALU, 'shine'); for(const a of [0, PI * .72, -PI * .72]){ const g = new THREE.BoxGeometry(.13, .009, .024); g.translate(.088, 0, 0); g.rotateY(a); put(g, DRK); } tube('trim', BLK, [[.5, .84, .25], [.4, .985, .25]], .021, 4); }
  tube('trim', BLK, [[.42, 1.84, 0], [.4, 1.78, 0]], .007, 3); rb('trim', BLK, .385, .41, 1.69, 1.77, -.14, .14, .012); box('shine', 0xaebbc6, .3845, 1.73, 0, .003, .062, .25);
  both((s) => { tube('trim', BLK, [[.555, 1.24, s * .6], [.57, 1.28, s * .69]], .007, 4); ell('trim', BLK, .575, 1.31, s * .725, .024, .066, .05); const g = new THREE.SphereGeometry(1, 16, 8); g.scale(.004, .055, .041); g.translate(.553, 1.31, s * .725); shine.add(g, 0xaebbc6); });
  // หน้ารถ: โคมไฟ ไฟเลี้ยว ช่องลม กันชนดำคาดเหลือง
  const gr = HEAD.map(([a, l, h], i) => [a + (i ? i === HEAD.length - 1 ? .015 : 0 : -.015), l - .014, h + .012]); patch(nose, 'trim', BLK, gr, { sm: 1, nu: 14, nv: 5, off: .005 }); patch(nose, 'shine', 0x3a4046, HEAD, { sm: 1, nu: 14, nv: 5, off: .009 }); patch(nose, 'shine', LENS, [[.36, .585, .655], [.46, .585, .675], [.55, .6, .685]], { sm: 1, nu: 8, nv: 4, off: .014 }); patch(nose, 'shine', ORG, [[.605, .615, .69], [.675, .64, .695]], { nu: 4, nv: 3, off: .014 });
  both((s) => { const p = nose.p(.455, .63, .012, s); ell('shine', 0xaebcc7, p[0], p[1], p[2], .02, .03, .034); });
  patch(nose, 'trim', BLK, [[0, .4, .5], [.26, .4, .5], [.34, .42, .48]], { nu: 9, nv: 5, off: .006 }); for(const y of [.42, .445, .47]) patch(nose, 'trim', 0x4b4f53, [[0, y, y + .008], [.28, y, y + .008]], { nu: 7, nv: 1, off: .013 }); patch(nose, 'shine', CHR, [[0, .6, .625], [.075, .6, .625]], { nu: 3, nv: 1, off: .006 }); patch(nose, 'trim', 0xb9bdc0, [[nose.at(.47), .855, .859], [nose.at(1.0), .765, .769]], { nu: 10, nv: 1, off: .002 });
  rb('trim', BLK, 1.17, 1.32, .2, .35, -.6, .6, .06); both((s) => { tube('trim', DRK, [[1.0, .25, s * .3], [1.2, .27, s * .3]], .022, 2); });
  for(let k = 0; k < 6; k++){ const z = -.46 + k * .165, g = grid([[[1.3215, .235, z], [1.3215, .315, z + .035]], [[1.3215, .235, z + .075], [1.3215, .315, z + .11]]], true); trim.add(g, YEL); }
  // ท้ายรถ: ไฟท้าย ทับทิม แนวฝากระโปรงแบต
  patch(tail, 'trim', BLK, TAILL.map(([a, l, h], i) => [a + (i ? .012 : -.012), l - .012, h + .012]), { nu: 4, nv: 4, off: .004 }); patch(tail, 'shine', RED, TAILL, { nu: 4, nv: 4, off: .011 }); patch(tail, 'shine', 0xe8ecee, [[TAILL[0][0], .43, .455], [TAILL[1][0], .43, .455]], { nu: 4, nv: 1, off: .015 }); patch(tail, 'shine', ORG, [[TAILL[0][0], .4, .427], [TAILL[1][0], .4, .427]], { nu: 4, nv: 1, off: .015 });
  both((s) => { const p = nose.p(nose.at(.44), .5, .004, s); box('shine', ORG, p[0] + .0, p[1], p[2], .035, .02, .006); box('shine', RED, -1.26, .5, s * .63, .035, .02, .02); });
  // ล้อ: ยางเตี้ย ขอบอัลลอย 5 ก้านคู่
  for(const x of AX) both((s) => { const z = s * .535, w = .095, rr = .172, L = (bag, col, prof, n = 34) => { const g = new THREE.LatheGeometry(prof.map((q) => new THREE.Vector2(...q)), n); g.rotateX(PI / 2); if(s < 0) g.rotateY(PI); g.translate(x, R, z); to[bag].add(g, col); };
    L('trim', BLK, [[rr, -w], [R - .03, -w * 1.02], [R - .006, -w * .8], [R, -w * .4], [R, w * .4], [R - .006, w * .8], [R - .03, w * 1.04], [rr + .025, w * 1.05], [rr, w * .94]]); for(let k = 0; k < 40; k++){ const a = k / 40 * PI * 2; for(const o of [-.045, .045]){ const g = new THREE.BoxGeometry(.004, .017, .06); g.translate(R - .0015, 0, 0); g.rotateZ(a + (o > 0 ? .08 : 0)); g.translate(x, R, z + o); trim.add(g, 0x1c1d1f); } }
    L('shine', ALU, [[rr + .003, w * .97], [rr - .01, w * .98], [rr - .016, w * .8], [rr - .022, -w * .6]]); L('trim', 0x0c0d0e, [[rr, w * .1], [0, w * .1]]); L('shine', ALU, [[.042, w * .35], [.04, w * .78], [.026, w * .88], [0, w * .88]], 18);
    for(let k = 0; k < 5; k++) for(const o of [-1, 1]){ const g = new THREE.BoxGeometry(rr - .035, .017, .022, 2, 1, 1), p = g.attributes.position; for(let i = 0; i < p.count; i++){ const u = (p.getX(i) + (rr - .035) / 2) / (rr - .035); p.setX(i, p.getX(i) + rr / 2 + .012); p.setY(i, p.getY(i) * (1.3 - .4 * u) + o * mix(.01, .034, u)); } g.computeVertexNormals(); g.rotateZ(k / 5 * PI * 2 + .3 + x); if(s < 0) g.rotateY(PI); g.translate(x, R, z + s * w * .68); shine.add(g, ALU); } });
  return to;
}

/** ตัวรถกอล์ฟ (หน้ารถ = +z) */
export function createGolfCart(std){
  const vc = (m, e, two) => { m.vertexColors = true; m.envMapIntensity = e; if(two) m.side = THREE.DoubleSide; return m; }, M = { paint: vc(std(0xffffff, .3, .12), .7), canvas: vc(std(0xffffff, .9, 0), .6, 1), trim: vc(std(0xffffff, .6, .04), .5, 1), shine: vc(std(0xffffff, .2, .5), .9), glass: vc(std(0xcfe3ee, .05, .1, null, 0, { transparent: true, opacity: .2, depthWrite: false }), .9, 1) }, k = kit(), g = new THREE.Group(); g.rotation.y = -PI / 2;
  for(const n in M){ const o = new THREE.Mesh(k[n].geometry(), M[n]); o.castShadow = n !== 'glass'; o.receiveShadow = true; g.add(o); } return g;
}
/** แผ่นไฟหน้า/ท้ายเรืองแสงตอนกลางคืน + จุดเรืองแสง [x,y,z, ขนาด, ทิศx, ทิศz, 0=ขาว 1=แดง] (หน้ารถ = +z) */
export function golfLamps(group, white, red){
  const pts = []; for(const [S, L, m, a, y, big, dir] of [[nose, HEAD.slice(0, 3), white, .45, .63, 1.5, 1], [tail, TAILL, red, tail.A - .535, .49, .7, -1]]){ for(const q of S.patch(L, { sm: dir > 0, nu: 8, nv: 3, off: .02 })){ q.rotateY(-PI / 2); group.add(new THREE.Mesh(q, m)); } for(const s of [1, -1]){ const p = S.p(a, y, .05, s); pts.push([-p[2], p[1], p[0], big, 0, dir, dir > 0 ? 0 : 1]); } } return pts;
}
export const _preview = { kit };   // ใช้ดูโมเดลแยกตอนพัฒนา
