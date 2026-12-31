// รถแมคโค (รถขุดตีนตะขาบ 20 ตัน ตามรูป KOBELCO SK200) ขนาดจริง + ดินที่กำลังขุด
//   แกนของรถ: +x = หน้ารถ, +y = บน, +z = ขวาของรถ  จุดศูนย์กลางอยู่ใต้วงแหวนหมุนที่พื้น
//   ท่าทางกำหนดด้วยตำแหน่งปลายแขน แล้วคำนวณมุมบูม/แขน กระบอกไฮดรอลิก และก้านต่อบุ้งกี๋ให้เอง (step)
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Bag, mix } from './carShape';

const PI = Math.PI, TQ = 0x12a7b4, TQD = 0x0c8894, BLK = 0x141517, DRK = 0x232527, GRY = 0x3a3d40, STL = 0x6e7173, WORN = 0xa3a5a4, CHR = 0xe4e8ea, RED = 0xb01a1c, ORG = 0xf08a1c, WHT = 0xf1f2ee, YEL = 0xe9bb1a;
const LB = 5.7, LA = 2.94, FOOT = [.25, .62], DECK = 1.07;                 // ความยาวบูม แขน จุดหมุนโคนบูม (ในป้อม) และระดับพื้นป้อม
const HORN = [-.98, .36], ROCK = [2.5, .02], EAR = [.06, .46], RL = .56;    // หูแขนท้าย จุดหมุนก้านโยก หูบุ้งกี๋ ความยาวก้านโยก/ก้านต่อ
const rand = (s) => () => { s = s * 16807 % 2147483647; return s / 2147483647; };

class Part {
  constructor(){ this.b = { paint: new Bag(), trim: new Bag(), shine: new Bag(), glass: new Bag() }; }
  put(bag, col, g){ this.b[bag].add(g, col); return this; }
  // รูปตัดด้านข้าง [x,y] ดันหนาตามแนว z0..z1 ขอบลบมุม
  side(bag, col, pts, z0, z1, bv = .02, smooth = false){ const s = new THREE.Shape(); if(smooth){ s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(...p))); } else pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * bv, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 2, curveSegments: 40 }); g.translate(0, 0, z0 + bv); return this.put(bag, col, toCreasedNormals(g, .6)); }
  // ผังมองจากบน [x,z] ดันสูง y0..y1
  plan(bag, col, pts, y0, y1, bv = .03){ const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * bv, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 3 }); g.rotateX(-PI / 2); g.translate(0, y0 + bv, 0); return this.put(bag, col, toCreasedNormals(g, .6)); }
  box(bag, col, x0, x1, y0, y1, z0, z1, bv = .012){ return this.side(bag, col, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, Math.min(bv, (x1 - x0) / 3, (y1 - y0) / 3, (z1 - z0) / 3)); }
  tube(bag, col, pts, r, n = 8, straight){ const v = pts.map((p) => new THREE.Vector3(...p)); let c; if(straight){ c = new THREE.CurvePath(); for(let i = 1; i < v.length; i++) c.add(new THREE.LineCurve3(v[i - 1], v[i])); } else c = new THREE.CatmullRomCurve3(v, false, 'centripetal'); return this.put(bag, col, new THREE.TubeGeometry(c, pts.length === 2 ? 1 : pts.length * 6, r, n)); }
  // ทรงกระบอกแกน z / y
  pin(bag, col, x, y, z, r, h, r2 = r, n = 22){ const g = new THREE.CylinderGeometry(r2, r, h, n); g.rotateX(PI / 2); g.translate(x, y, z); return this.put(bag, col, g); }
  post(bag, col, x, y, z, r, h, r2 = r, n = 28){ const g = new THREE.CylinderGeometry(r2, r, h, n); g.translate(x, y, z); return this.put(bag, col, g); }
}

// ── ช่วงล่าง: ตีนตะขาบ ล้อ โครง ──
function lower(){
  const P = new Part(), XE = 1.83, RY = .47, RT = .425, W = .6;
  const per = 4 * XE + 2 * PI * RT, N = 49, at = (s) => { s = ((s % per) + per) % per; if(s < 2 * XE) return [-XE + s, RY - RT, 0]; s -= 2 * XE; if(s < PI * RT){ const a = s / RT; return [XE + Math.sin(a) * RT, RY - Math.cos(a) * RT, a]; } s -= PI * RT; if(s < 2 * XE) return [XE - s, RY + RT - .035 * Math.sin(s / (2 * XE) * PI * 2) ** 2, PI]; s -= 2 * XE; const a = PI + s / RT; return [-XE + Math.sin(a) * RT, RY - Math.cos(a) * RT, a]; };
  for(const s of [-1, 1]){ const z = s * 1.195;
    for(let i = 0; i < N; i++){ const [x, y, a] = at(i / N * per), put = (col, dx, dy, w, h, d, bag = 'trim', dz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(dx, dy, dz); g.rotateZ(a); g.translate(x, y, z); P.put(bag, col, g); };   // แผ่นตีน + สัน 3 แถว + ข้อโซ่
      put(DRK, 0, 0, per / N * .94, .028, W); for(const k of [-.055, 0, .055]) put(k ? GRY : STL, k, -.026, .016, .03, W * .985); for(const k of [-.095, .095]) put(GRY, 0, .055, per / N * .98, .085, .045, 'trim', k); }
    P.side('trim', DRK, [[-1.42, .3], [1.38, .3], [1.5, .42], [1.36, .62], [-1.3, .64], [-1.5, .5]], z - .13, z + .13, .03); P.side('trim', GRY, [[-1.2, .36], [1.1, .36], [1.05, .56], [-1.1, .57]], z + s * .15 - .02, z + s * .15 + .02, .012);   // คานข้าง
    for(let k = 0; k < 8; k++){ const x = -1.4 + k * .4; P.pin('trim', GRY, x, .185, z, .095, .34).pin('trim', DRK, x, .185, z + s * .17, .05, .05); } for(const x of [-.65, .62]) P.pin('trim', GRY, x, .77, z, .07, .3);
    // ล้อนำหน้า และเฟืองขับหลังมีฟัน + มอเตอร์เดิน
    P.pin('trim', GRY, XE, RY, z, .345, .12, .345, 36).pin('trim', DRK, XE, RY, z, .24, .2, .24, 30).pin('trim', STL, XE, RY, z + s * .11, .09, .05); P.side('trim', DRK, [[1.35, .39], [1.86, .4], [1.86, .54], [1.35, .56]], z + s * .13, z + s * .19, .015);
    const T = []; for(let k = 0; k < 84; k++){ const a = k / 84 * 2 * PI, r = k % 4 < 2 ? .385 : .33; T.push([-XE + Math.cos(a) * r, RY + Math.sin(a) * r]); } P.side('trim', STL, T, z - .035, z + .035, .006); P.pin('trim', GRY, -XE, RY, z + s * .07, .25, .16, .25, 32).pin('trim', DRK, -XE, RY, z + s * .17, .2, .06, .17, 32); for(let k = 0; k < 12; k++) P.pin('trim', STL, -XE + Math.cos(k / 12 * 2 * PI) * .215, RY + Math.sin(k / 12 * 2 * PI) * .215, z + s * .155, .014, .03, .014, 6);
    P.box('trim', GRY, -.35, .3, .6, .68, z + s * .06 - .12, z + s * .06 + .12);
    for(const x of [-.85, .85]) P.plan('trim', DRK, [[x * .45 - .2, s * .4], [x * .45 + .2, s * .4], [x + .22, s * 1.1], [x - .22, s * 1.1]][s > 0 ? 'slice' : 'reverse'](), .42, .72, .03); }   // ขาโครงรูปตัว X
  P.box('trim', DRK, -.75, .75, .4, .8, -.62, .62, .05).post('trim', DRK, 0, .86, 0, .68, .16).post('shine', STL, 0, .985, 0, .62, .13, .62, 48);
  for(let k = 0; k < 28; k++) P.post('trim', STL, Math.cos(k / 28 * 2 * PI) * .65, .95, Math.sin(k / 28 * 2 * PI) * .65, .016, .04, .016, 6);
  return P;
}

// ── ป้อมบน (y = 0 ที่พื้นป้อม) ──
const REAR = (z) => -2.86 + .24 * (Math.abs(z) / 1.35) ** 2.4;
function upper(){
  const P = new Part(), s2 = (f) => { f(-1); f(1); };
  P.plan('trim', DRK, [[-2.2, -1.3], [1.0, -1.3], [1.18, -.5], [1.25, -.32], [1.25, .4], [1.1, 1.3], [-2.2, 1.3]], 0, .16, .025);
  // ถ่วงน้ำหนักท้ายผิวโค้ง คาดเส้นดำล่าง + ร่องและไฟท้าย
  const cw = (off, a = 1.35) => { const q = []; for(let k = 0; k <= 26; k++){ const z = mix(-a, a, k / 26), c = Math.max(0, Math.abs(z) - (a - .22)) / .22; q.push([REAR(z) + off + (1 - Math.sqrt(Math.max(0, 1 - c * c))) * .3, z]); } return [[-2.02, a], ...q.reverse(), [-2.02, -a]].reverse(); };
  P.plan('paint', TQ, cw(0), .2, 1.2, .07).plan('trim', BLK, cw(.07, 1.3), .02, .24, .02);
  s2((s) => { const z = s * 1.06, x = REAR(z); P.box('trim', BLK, x - .012, x + .1, .78, .98, z - .2, z + .2, .02).box('shine', RED, x - .02, x + .1, .83, .93, z - .17, z + .03, .008).box('shine', WHT, x - .02, x + .1, .83, .93, z + .045, z + .17, .008); P.tube('trim', DRK, [[-2.3, 1.18, s * .55], [-2.3, 1.3, s * .55], [-2.45, 1.3, s * .55], [-2.45, 1.18, s * .55]], .022, 8, 1); });
  // ห้องเครื่องซ้าย/ขวา ฝากระโปรงดำ ช่องระบายลม
  P.box('paint', TQ, -2.03, -.74, .16, 1.17, -1.34, -.36, .035).box('paint', TQ, -2.03, -.74, .16, 1.17, -.36, 1.34, .035);
  P.side('trim', BLK, [[-1.98, 1.16], [-.8, 1.16], [-.86, 1.36], [-1.05, 1.42], [-1.75, 1.42], [-1.95, 1.34]], -.86, .98, .04); for(let k = 0; k < 9; k++) P.box('trim', GRY, -1.72 + k * .075, -1.685 + k * .075, 1.415, 1.432, -.6, .7, .004);
  s2((s) => { const z = s * 1.345, b = (bag, col, x0, x1, y0, y1, d) => P.box(bag, col, x0, x1, y0, y1, Math.min(z, z + s * d), Math.max(z, z + s * d), .004);
    for(const [x0, x1] of [[-1.98, -1.42], [-1.38, -.8]]){ b('trim', BLK, x0 - .012, x0, .22, 1.12, .004); b('trim', BLK, x1, x1 + .012, .22, 1.12, .004); b('trim', BLK, x0, x1, .21, .222, .004); b('trim', BLK, x1 - .11, x1 - .04, .62, .68, .018); }   // ร่องประตูข้าง + มือจับ
    for(let k = 0; k < 7; k++) b('trim', BLK, -1.93, -1.5, .9 + k * .032, .915 + k * .032, .008); for(let k = 0; k < 5; k++) b('trim', BLK, -1.31, -.95, .97 + k * .032, .985 + k * .032, .008); });
  // ท่อไอเสีย ฝาหม้อกรอง ราวกันตกบนฝากระโปรง
  P.post('trim', GRY, -1.62, 1.5, .78, .06, .2).tube('trim', DRK, [[-1.62, 1.55, .78], [-1.62, 1.74, .78], [-1.66, 1.84, .78], [-1.76, 1.9, .78]], .048, 14).post('trim', BLK, -1.05, 1.5, -.5, .09, .16).post('trim', GRY, -1.05, 1.6, -.5, .12, .06, .1);
  P.tube('trim', DRK, [[-.86, 1.16, 1.2], [-.86, 1.62, 1.2], [-1.9, 1.62, 1.2], [-1.9, 1.16, 1.2]], .018, 8, 1).tube('trim', DRK, [[-1.38, 1.16, 1.2], [-1.38, 1.62, 1.2]], .016);
  // ฝั่งขวา: ถังน้ำมัน กล่องเครื่องมือ บันได ราวจับ กระจกมองข้าง
  P.box('paint', TQ, -.72, .22, .16, 1.12, .5, 1.34, .04).side('paint', TQ, [[.24, .16], [1.06, .16], [1.1, .3], [1.06, .56], [.98, .62], [.24, .66]], .52, 1.33, .035).box('trim', BLK, .3, .98, .655, .675, .6, 1.25, .006).box('trim', BLK, -.62, .14, 1.115, 1.135, .6, 1.25, .006).post('trim', BLK, -.2, 1.16, .7, .07, .07);
  P.box('trim', BLK, 1.06, 1.24, .14, .18, .62, 1.24, .01).tube('trim', DRK, [[1.0, .62, 1.28], [1.0, 1.22, 1.28], [.2, 1.72, 1.28], [-.6, 1.72, 1.28], [-.6, 1.1, 1.28]], .018, 8, 1).tube('trim', DRK, [[1.0, 1.1, 1.28], [1.12, 1.3, 1.38]], .012).box('trim', BLK, 1.09, 1.13, 1.2, 1.5, 1.3, 1.5, .015);
  P.box('trim', GRY, .98, 1.02, .42, .54, .72, .92, .01).box('shine', WHT, 1.075, 1.1, .4, .52, 1.0, 1.2, .01);
  // ฐานบูม: แผ่นหูคู่ + กล่องวาล์ว ท่อไฮดรอลิก
  s2((s) => P.side('paint', TQD, [[-.35, .1], [.98, .1], [.95, .3], [.46, .74], [.3, .8], [.1, .76], [-.35, .4]], .06 + s * .27 - .03, .06 + s * .27 + .03, .01)); P.pin('shine', STL, ...FOOT, .06, .07, .72).box('trim', DRK, -.7, -.36, .16, .85, -.3, .45, .03);
  for(let k = 0; k < 5; k++) P.tube('trim', BLK, [[-.45, .8, -.1 + k * .08], [-.2, 1.1, -.1 + k * .08], [.2, 1.08, -.08 + k * .07], [.62, 1.02, -.06 + k * .06]], .022);
  cab(P); return P;
}
function cab(P){
  const X = -.7, Z0 = -1.35, Z1 = -.36, prof = [[X, .1], [X, 1.88], [.62, 1.95], [.86, 1.7], [1.08, .95], [1.1, .1]], post = (a, b, z, r = .035) => P.tube('trim', BLK, [[...a, z], [...b, z]], r, 6);
  for(const z of [Z0 + .035, Z1 - .035]){ prof.forEach((p, i) => i && post(prof[i - 1], p, z, i === 1 ? .045 : .036)); post([X, .12], [1.1, .12], z, .045); post([-.12, .1], [-.12, 1.9], z, .038); for(const [x, y] of prof){ const g = new THREE.SphereGeometry(.036, 8, 6); g.translate(x, y, z); P.put('trim', BLK, g); } }
  for(const [x, y] of prof) P.tube('trim', BLK, [[x, y, Z0 + .035], [x, y, Z1 - .035]], .036, 6);
  // แผงล่างและแผงหลัง หลังคา
  P.side('trim', DRK, [[X, .1], [1.1, .1], [1.085, .62], [.75, .66], [.35, .58], [-.12, .56], [-.14, .98], [X, 1.02]], Z0, Z0 + .04, .008).side('trim', DRK, [[X, .1], [1.1, .1], [1.085, .6], [X, .75]], Z1 - .04, Z1, .008).box('trim', DRK, X - .01, X + .03, .1, 1.05, Z0, Z1).box('trim', DRK, 1.07, 1.11, .1, .5, Z0 + .02, Z1 - .02).box('trim', DRK, X, 1.08, .1, .2, Z0 + .02, Z1 - .02);
  P.side('trim', BLK, [[X - .05, 1.87], [.6, 1.93], [.78, 1.9], [.74, 1.98], [.5, 2.02], [X, 1.97]], Z0 - .02, Z1 + .02, .02).box('trim', DRK, -.45, .3, 1.98, 2.02, Z0 + .2, Z1 - .2, .012);
  // กระจก: ข้างประตู ข้างหลัง หน้า หลัง
  const G = 0x26343a, pane = (pts, z) => P.side('glass', G, pts, z - .006, z + .006, 0); for(const z of [Z0 + .02, Z1 - .02]){ pane([[-.1, z < -1 ? .58 : .75], [1.06, .62], [1.05, .95], [.84, 1.68], [.6, 1.9], [-.1, 1.86]], z); pane([[X + .03, 1.02], [-.14, .98], [-.14, 1.86], [X + .03, 1.84]], z); }
  const quad = (a, b) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([[...a, Z0 + .05], [...a, Z1 - .05], [...b, Z1 - .05], [...b, Z0 + .05]].flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); P.put('glass', G, g); }; quad([1.09, .5], [1.075, .95]); quad([1.075, .95], [.855, 1.7]); quad([.855, 1.7], [.62, 1.93]); quad([X + .01, 1.86], [X + .01, 1.05]);
  // ภายใน: เบาะ คันบังคับ คอนโซล
  P.box('trim', BLK, -.42, .12, .42, .56, -1.08, -.62, .05).side('trim', BLK, [[-.5, .5], [-.36, .5], [-.44, 1.2], [-.58, 1.2]], -1.06, -.64, .04).box('trim', DRK, -.62, -.48, 1.2, 1.4, -.98, -.72, .03); for(const z of [-1.2, -.5]){ P.box('trim', DRK, -.3, .28, .52, .66, z - .07, z + .07, .02).tube('trim', BLK, [[.2, .66, z], [.24, .9, z]], .016).box('trim', BLK, .21, .27, .88, .98, z - .022, z + .022, .01); } P.box('trim', DRK, .82, .9, .7, .95, -.62, -.44, .01).tube('trim', BLK, [[.6, .2, -.92], [.72, .62, -.92]], .014).tube('trim', BLK, [[.6, .2, -.78], [.72, .62, -.78]], .014);
  // มือจับประตู ราวจับ ที่ปัดน้ำฝน กระจกมองข้าง ไฟส่องงาน ไฟวับวาบ
  P.box('trim', GRY, -.08, .06, .74, .8, Z0 - .025, Z0, .008).tube('trim', DRK, [[1.02, .7, Z0], [1.05, .75, Z0 - .06], [.86, 1.5, Z0 - .06], [.84, 1.5, Z0]], .014).tube('trim', BLK, [[1.1, .6, -1.1], [1.02, 1.2, -.95]], .011).tube('trim', BLK, [[.8, 1.72, Z0 + .02], [.95, 1.7, Z0 - .16], [.95, 1.55, Z0 - .2]], .013).box('trim', BLK, .93, .97, 1.28, 1.58, Z0 - .3, Z0 - .12, .015);
  for(const z of [Z0 + .16, Z1 - .16]) P.box('trim', BLK, .62, .74, 1.98, 2.1, z - .07, z + .07, .015).box('shine', WHT, .735, .75, 2.0, 2.08, z - .055, z + .055, .005); P.post('shine', ORG, -.52, 2.05, Z0 + .22, .055, .12, .045, 18).post('trim', BLK, -.52, 1.99, Z0 + .22, .065, .04, .065, 18);
}

// ── บูม แขน บุ้งกี๋ ──
const along = (C, th, n = 28) => { const c = new THREE.CatmullRomCurve3(C.map((p) => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal'), a = [], b = []; for(let i = 0; i <= n; i++){ const t = i / n, p = c.getPointAt(t), d = c.getTangentAt(t), k = t * (th.length - 1), j = Math.min(th.length - 2, Math.floor(k)), h = mix(th[j], th[j + 1], k - j) / 2; a.push([p.x - d.y * h, p.y + d.x * h]); b.push([p.x + d.y * h, p.y - d.x * h]); } return { ring: [...b, ...a.reverse()], top: b.map((_, i) => a[a.length - 1 - i]), c }; };
const BOOM = along([[0, 0], [1.1, .72], [2.35, 1.22], [3.5, 1.08], [5.42, .16]], [.36, .5, .66, .68, .56, .46, .36]);
function boom(){
  const P = new Part(), W = .21; P.side('paint', TQ, BOOM.ring, -W, W, .014); for(const s of [-1, 1]){ P.side('paint', TQ, [[5.0, .16], [5.5, -.13], [5.72, -.14], [5.85, 0], [5.75, .14], [5.25, .44]], s * .235 - .03, s * .235 + .03, .008); P.pin('trim', GRY, LB, 0, s * .275, .085, .03); P.pin('paint', TQD, 0, 0, s * .2, .2, .06);
    P.side('paint', TQD, [[2.0, .7], [2.55, .72], [2.42, 1.05], [2.12, 1.05]], s * .222 - .012, s * .222 + .012, .004); P.pin('trim', GRY, 2.28, .84, s * .25, .13, .05); P.side('paint', TQD, [[1.72, 1.22], [2.5, 1.5], [2.3, 2.05], [2.12, 2.05]], s * .12 - .02, s * .12 + .02, .006); }
  P.pin('shine', STL, LB, 0, 0, .055, .56).pin('shine', STL, 2.28, .84, 0, .055, .86).pin('shine', STL, 2.21, 1.95, 0, .045, .34);
  // ท่อไฮดรอลิกเดินบนหลังบูม + ตัวรัด
  const T = BOOM.top; for(let k = 0; k < 4; k++) P.tube('trim', k % 3 ? TQD : BLK, T.filter((_, i) => i > 3 && i % 3 === 0 && i < 27).map(([x, y]) => [x, y + .035, (k < 2 ? -1 : 1) * (.13 + k % 2 * .055)]), .019); for(const i of [6, 12, 18, 23]) P.box('trim', GRY, T[i][0] - .04, T[i][0] + .04, T[i][1] - .02, T[i][1] + .065, -.2, .2, .008);
  for(const s of [-1, 1]) P.tube('trim', BLK, [[4.9, .72, s * .15], [5.35, .78, s * .17], [5.75, .52, s * .17], [5.95, .2, s * .16]], .022); P.box('trim', BLK, 3.3, 3.5, .82, .97, .2, .3, .02).box('shine', WHT, 3.49, 3.51, .84, .95, .22, .29, .005); return P;
}
function arm(){
  const P = new Part(); P.side('paint', TQ, [[-1.0, .27], [-.8, .42], [-.1, .46], [.4, .4], [2.45, .16], [3.02, .12], [3.08, 0], [3.02, -.12], [2.4, -.14], [.35, -.3], [0, -.24], [-.3, -.08], [-.85, .1]], -.16, .16, .014);
  P.pin('paint', TQD, 0, 0, 0, .17, .38).pin('trim', GRY, LA, 0, 0, .1, .5).pin('shine', STL, LA, 0, 0, .05, .72).pin('shine', STL, ...HORN, 0, .05, .44).pin('shine', STL, ...ROCK, 0, .045, .52);
  for(const s of [-1, 1]) P.side('paint', TQD, [[.05, .4], [.55, .36], [.42, .62], [.28, .66], [.18, .62]], s * .12 - .02, s * .12 + .02, .006).side('paint', TQD, [[-1.08, .32], [-.8, .14], [-.62, .28], [-.86, .46], [-1.0, .47]], s * .175 - .018, s * .175 + .018, .005).tube('trim', TQD, [[-.2, .3, s * .185], [.6, .2, s * .185], [1.6, .1, s * .185], [2.2, .06, s * .18]], .017); P.pin('shine', STL, .3, .55, 0, .04, .32); return P;
}
function bucket(){
  const P = new Part(), W = .53, o = [[.1, -.34], [.02, -.1], [.05, .16], [.2, .46], [.45, .68], [.74, .73], [1.0, .62], [1.24, .36], [1.4, .08]], C = along(o, [.045, .045], 34);   // เปลือกหลังโค้ง ด้านเปิดอยู่ฝั่ง -y
  P.side('paint', TQ, C.ring, -W, W, .006); P.side('trim', STL, along([[.09, -.3], [.06, .1], [.24, .44], [.47, .635], [.74, .685], [.98, .58], [1.2, .34], [1.36, .08]], [.012, .012], 30).ring, -W + .02, W - .02, 0);
  for(const s of [-1, 1]){ P.side('paint', TQ, [...C.top.map(([x, y]) => [x, y]), [1.36, -.02], [.7, -.2]], s * W - .022, s * W + .022, .006); P.side('trim', STL, [[1.42, .1], [1.36, -.05], [.66, -.23], [.62, -.15], [1.26, .12]], s * W - .032, s * W + .032, .008); P.side('trim', DRK, [[1.02, .02], [1.2, -.14], [1.3, -.02], [1.22, .12]], s * W + (s > 0 ? .02 : -.065), s * W + (s > 0 ? .065 : -.02), .01); }
  for(const s of [-1, 1]) P.side('paint', TQD, [[-.1, -.08], [.1, -.14], [.3, .4], [.2, .58], [0, .56], [-.06, .46], [-.1, .1]], s * .23 - .03, s * .23 + .03, .01).pin('trim', GRY, 0, 0, s * .29, .085, .04).pin('trim', GRY, ...EAR, s * .29, .07, .04); P.pin('shine', STL, ...EAR, 0, .045, .6);
  for(const z of [-.36, 0, .36]) P.side('trim', STL, along([[.36, .635], [.72, .765], [1.02, .655], [1.26, .385]], [.03, .03], 14).ring, z - .035, z + .035, .006);   // สันกันสึกใต้บุ้งกี๋
  P.side('trim', WORN, [[1.22, .33], [1.28, .4], [1.47, .04], [1.4, 0]], -W - .01, W + .01, .008); for(let k = 0; k < 5; k++){ const z = -.46 + k * .23; P.side('trim', DRK, [[1.32, .2], [1.41, .24], [1.52, .0], [1.44, -.06]], z - .055, z + .055, .012).side('shine', WORN, [[1.42, .02], [1.51, .06], [1.64, -.21], [1.6, -.22]], z - .04, z + .04, .01); }
  return P;
}
// ก้านต่อบุ้งกี๋ (ปลายอยู่ที่ x = RL)
const link = (z, w, col) => { const P = new Part(); for(const s of [-1, 1]) P.side('paint', col, [[-.08, -.05], [.05, -.09], [RL - .05, -.075], [RL + .08, -.04], [RL + .08, .04], [RL - .05, .075], [.05, .09], [-.08, .05]], s * z - w / 2, s * z + w / 2, .01); return P.pin('shine', STL, RL, 0, 0, .042, 2 * z + w + .04); };
// กระบอกไฮดรอลิก: กระบอกที่จุดยึด + ก้านโครเมียมเลื่อน
const cyl = (L, r, rod) => { const B = new Part(), R = new Part(), t = (P, bag, col, x0, x1, q, n = 22) => { const g = new THREE.CylinderGeometry(q, q, x1 - x0, n); g.rotateZ(-PI / 2); g.translate((x0 + x1) / 2, 0, 0); P.put(bag, col, g); }; t(B, 'paint', TQ, .08, L, r); t(B, 'trim', DRK, L - .02, L + .05, r * 1.12); t(B, 'paint', TQD, .06, .13, r * 1.1); B.pin('trim', GRY, 0, 0, 0, r * 1.05, r * 1.9).tube('trim', DRK, [[.2, r + .01, 0], [.22, r + .035, 0], [L - .12, r + .035, 0], [L - .08, r + .005, 0]], .015, 7, 1); t(R, 'shine', CHR, -rod, 0, r * .56); R.pin('trim', GRY, 0, 0, 0, r * .95, r * 1.7); return [B, R]; };

// ── ดิน ──
const noise = (x, y, s) => { let v = 0; for(let k = 1; k < 5; k++) v += Math.sin(x * k * 2.3 + s * k + Math.sin(y * k * 1.7 + s)) * Math.cos(y * k * 2.1 - s * 1.3 * k + Math.sin(x * k * 1.3)) / k; return v / 2; };
function mound(rx, rz, h, s){ const g = new THREE.PlaneGeometry(2, 2, 38, 38); g.rotateX(-PI / 2); const p = g.attributes.position; for(let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) * (1 + .16 * noise(x * .8, z * .8, s)), b = Math.max(0, 1 - r); p.setXYZ(i, x * rx, h * (b ** .85 * (1 + .22 * noise(x * 2.2, z * 2.2, s + 2)) + (b > 0 ? .06 * noise(x * 7, z * 7, s) : 0)) - .05, z * rz); } g.computeVertexNormals(); return g; }
function soil(std){
  const G = new THREE.Group(), r = rand(77), tx = (w, h, f, sr = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if(sr) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const grain = (g, w, h, n) => { for(let i = 0; i < n; i++){ const q = r(); g.fillStyle = q < .5 ? `rgba(52,36,24,${.05 + r() * .13})` : `rgba(186,154,116,${.03 + r() * .1})`; const a = .6 + r() * r() * 5; g.beginPath(); g.ellipse(r() * w, r() * h, a, a * (.5 + r() * .5), r() * 3, 0, 7); g.fill(); } };
  // แผ่นดินเปิดหน้า ขอบแหว่งกลืนกับหญ้า
  const patch = tx(256, 256, (g, w, h) => { g.fillStyle = '#7b5e43'; g.fillRect(0, 0, w, h); grain(g, w, h, 1700); const d = g.getImageData(0, 0, w, h); for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const u = x / w * 2 - 1, v = y / h * 2 - 1, q = Math.hypot(u, v) + .2 * noise(u * 1.8, v * 1.8, 3) + .1 * noise(u * 7, v * 7, 5) + (r() - .5) * .12; d.data[(y * w + x) * 4 + 3] = 255 * Math.min(1, Math.max(0, (.84 - q) / .16)); } g.putImageData(d, 0, 0); });
  // รอยตีนตะขาบ: บั้งขวางถี่ ๆ
  const trk = tx(128, 512, (g, w, h) => { g.fillStyle = 'rgba(116,90,64,.86)'; g.fillRect(10, 0, w - 20, h); for(let y = 0; y < h; y += 16){ g.fillStyle = 'rgba(48,34,23,.5)'; g.fillRect(8 + r() * 5, y, w - 20 - r() * 6, 6); g.fillStyle = 'rgba(186,154,116,.16)'; g.fillRect(10, y + 7, w - 20, 3); } grain(g, w, h, 500); const d = g.getImageData(0, 0, w, h); for(let i = 0; i < w * h; i++){ const x = i % w, y = i / w | 0, e = Math.min(x, w - 1 - x) / 14 + (r() - .6) * .5; d.data[i * 4 + 3] *= Math.min(1, Math.max(0, e)) * Math.min(1, y / 60) * (.75 + .3 * noise(x / 40, y / 40, 2)); } g.putImageData(d, 0, 0); });
  const flat = (t, o = {}) => { const m = std(0xffffff, 1, 0, t); m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -(o.f || 2); m.envMapIntensity = .5; return m; }, pm = flat(patch), tm = flat(trk, { f: 4 });
  const lay = (m, x, z, w, l, ry, y) => { const g = new THREE.PlaneGeometry(l, w); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.renderOrder = m === pm ? 0 : .5; o.receiveShadow = true; o.userData.noHit = true; G.add(o); };
  lay(pm, 5.9, 0, 5.2, 9.5, .05, .055); lay(pm, -.4, .1, 6.4, 8.5, 2.2, .06); lay(pm, 1.4, -6.6, 5.6, 7, 1.1, .065); lay(pm, 2.6, 5.4, 4.4, 7.5, -.5, .07); lay(pm, -6.4, -.3, 5, 6, .8, .062);
  for(const s of [-1, 1]){ const g = new THREE.PlaneGeometry(.66, 11); g.rotateX(-PI / 2); g.rotateY(PI / 2); const o = new THREE.Mesh(g, tm); o.position.set(-6.9, .085, s * 1.195); o.renderOrder = .5; o.userData.noHit = true; G.add(o); }
  // กองดิน ร่องขุด ก้อนดิน
  const bag = new Bag(), D1 = 0x7d6047, D2 = 0x6b503a, add = (g, x, z, ry, col) => { g.rotateY(ry); g.translate(x, .03, z); bag.add(g, col); }, a = DUMP;
  add(mound(1.7, 1.45, 1.05, 1), Math.cos(a) * 6.5, -Math.sin(a) * 6.5, .4, D1); add(mound(1.15, 1, .62, 4), Math.cos(a) * 6.5 + 1.5, -Math.sin(a) * 6.5 - .9, 1.2, D2); add(mound(1.35, 1.1, .7, 7), 3.6, 5.6, .8, D1); add(mound(1, .8, .4, 9), 5.2, 5.0, .2, D2);
  const pit = new THREE.CircleGeometry(1, 40); pit.rotateX(-PI / 2); { const p = pit.attributes.position; for(let i = 1; i < p.count; i++){ const q = .92 + .1 * noise(p.getX(i) * 2, p.getZ(i) * 2, 6); p.setXYZ(i, p.getX(i) * q * 2.1, 0, p.getZ(i) * q * .74); } } add(pit.translate(0, .055, 0), 6.0, 0, 0, 0x46331f); for(const s of [-1, 1]) add(mound(2.3, .42, .3, 11 + s), 6.0, s * 1.02, 0, D2); add(mound(.5, 1, .26, 15), 8.35, 0, 0, D1);   // ร่องสีเข้ม + ขอบดินสองข้าง
  for(let i = 0; i < 230; i++){ const k = i % 4, c = k === 0 ? [Math.cos(a) * 6.5, -Math.sin(a) * 6.5, 2.5] : k === 1 ? [4.2, 5.3, 2.6] : [6, 0, 2.7], q = r() * 2 * PI, R = Math.sqrt(r()) * c[2], s = .03 + r() ** 3 * .13, g = new THREE.IcosahedronGeometry(s, 0); g.scale(1, .65 + r() * .3, .8 + r() * .4); g.rotateY(r() * 6); g.translate(c[0] + Math.cos(q) * R, .05 + s * .25, c[1] + Math.sin(q) * R * (k > 1 ? .62 : 1)); bag.add(g, r() < .5 ? D1 : D2); }
  const m = std(0xffffff, 1, 0); m.vertexColors = true; m.envMapIntensity = .5; { const t = tx(256, 256, (g, w, h) => { g.fillStyle = '#e6e0d8'; g.fillRect(0, 0, w, h); grain(g, w, h, 1500); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; m.map = t; }
  const g = bag.geometry(), P = g.attributes.position, uv = new Float32Array(P.count * 2); for(let i = 0; i < P.count; i++){ uv[i * 2] = (P.getX(i) + P.getY(i) * .5) / 1.6; uv[i * 2 + 1] = (P.getZ(i) + P.getY(i) * .5) / 1.6; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.userData.noHit = true; G.add(o);
  // เงาใต้ท้องรถ (อยู่นอกพื้นที่เงาแดดจริง)
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 4.8).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, map: tx(128, 128, (g, w, h) => { const d = g.createImageData(w, h); for(let i = 0; i < w * h; i++){ const e = (q) => Math.min(1, Math.max(0, (1 - Math.abs(q)) / .42)), u = e((i % w) / 63.5 - 1), v = e((i / w | 0) / 63.5 - 1); d.data[i * 4 + 3] = 175 * u * u * (3 - 2 * u) * v * v * (3 - 2 * v); } g.putImageData(d, 0, 0); }, false) })); sh.position.y = .09; sh.renderOrder = 1; sh.userData.noHit = true; G.add(sh); return { G, mat: m };
}

// ท่าขุด 12 วิ: [วินาที, ปลายแขน x, y (จากพื้น), ทิศฟันบุ้งกี๋ (องศา), หมุนป้อม, ดินในบุ้งกี๋]
const DUMP = 1.4, KEY = [[0, 7.4, 2.1, -62, 0, 0], [1.8, 7.2, 1.25, -78, 0, 0], [4.3, 5.1, 1.12, -118, 0, .75], [5.5, 4.75, 1.45, -172, 0, 1], [6.8, 5.1, 3.5, -178, 0, 1], [8.4, 5.6, 3.7, -178, DUMP, 1], [9.3, 6.3, 3.5, -95, DUMP, .35], [9.9, 6.4, 3.5, -68, DUMP, 0], [10.4, 6.5, 3.5, -64, DUMP, 0], [12, 7.4, 2.1, -62, 0, 0]];

/** รถแมคโคพร้อมดิน: g = กลุ่มวางที่จุดหมุนป้อมบนพื้น, step(วินาที) ขยับตามรอบขุด */
export function createExcavator(std){
  const vc = (m, e, two) => { m.vertexColors = true; m.envMapIntensity = e; if(two) m.side = THREE.DoubleSide; return m; }, M = { paint: vc(std(0xffffff, .36, .12), .6), trim: vc(std(0xffffff, .68, .12), .5), shine: vc(std(0xffffff, .25, .7), .9), glass: vc(std(0xffffff, .06, .2, null, 0, { transparent: true, opacity: .3, depthWrite: false }), 1, 1) };
  const mk = (P, parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); for(const n in M) if(P.b[n].p.length){ const o = new THREE.Mesh(P.b[n].geometry(), M[n]); o.castShadow = n !== 'glass'; o.receiveShadow = true; o.userData.noHit = true; g.add(o); } parent.add(g); return g; };
  const g = new THREE.Group(); g.name = 'excavator'; const dirt = soil(std); g.add(dirt.G); mk(lower(), g); const U = mk(upper(), g, 0, DECK), B = mk(boom(), U, ...FOOT, .06), A = mk(arm(), B, LB, 0), K = mk(bucket(), A, LA, 0), R1 = mk(link(.2, .05, TQ), A, ...ROCK), R2 = mk(link(.13, .05, TQD), A);
  const ram = (parent, a, z, L, r, rod) => { const [b, q] = cyl(L, r, rod), o = mk(b, parent, a[0], a[1], z), s = mk(q, o); return (x, y) => { const d = Math.hypot(x - a[0], y - a[1]); o.rotation.z = Math.atan2(y - a[1], x - a[0]); s.position.x = d; }; };
  const boomR = [-1, 1].map((s) => ram(U, [1.02, .2], .06 + s * .34, 1.5, .085, 1.5)), armR = ram(B, [2.21, 1.95], 0, 2.5, .09, 2.3), bktR = ram(A, [.3, .55], 0, 1.45, .08, 1.5);
  // ดินในบุ้งกี๋
  const lg = new THREE.IcosahedronGeometry(1, 4), lp = lg.attributes.position; for(let i = 0; i < lp.count; i++){ const x = lp.getX(i), y = lp.getY(i), z = lp.getZ(i), q = 1 + .12 * noise(x * 2 + y, z * 2 - y, 4); lp.setXYZ(i, x * q * .58, y * q * .4, z * q * .49); } lg.computeVertexNormals(); lg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(lp.count * 3).fill(.17).map((v, i) => v * [1, .68, .43][i % 3]), 3)); const load = new THREE.Mesh(lg, dirt.mat); load.userData.noHit = true; K.add(load);
  // ตัวอักษร: ท้ายรถ (โค้งตามผิว) ข้างบูม ข้างตัวรถ
  const txt = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.fillStyle = q.strokeStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; f(q, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = std(0xffffff, .45, 0, t); m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -3; m.envMapIntensity = .5; return m; };
  const brand = txt(1024, 192, (q, w, h) => { q.font = '900 168px "Arial Black", Arial, sans-serif'; q.lineWidth = 6; q.fillText('KOBELCO', w / 2, h * .54, w - 30); q.strokeText('KOBELCO', w / 2, h * .54, w - 30); }), model = txt(512, 160, (q, w, h) => { q.font = '900 118px "Arial Black", Arial, sans-serif'; q.fillText('SK200', w / 2, h * .55, w - 24); });
  const dec = (parent, m, w, h, x, y, z, ry, rz = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(0, ry, rz, 'YXZ'); o.userData.noHit = true; parent.add(o); return o; };
  { const q = new THREE.PlaneGeometry(1.62, .31, 24, 1), p = q.attributes.position; for(let i = 0; i < p.count; i++){ const z = p.getX(i); p.setXYZ(i, REAR(z) - .008, .62 + p.getY(i), z); } q.computeVertexNormals(); const o = new THREE.Mesh(q, brand); o.userData.noHit = true; U.add(o); }
  { const a = BOOM.c.getPointAt(.7), t = BOOM.c.getTangentAt(.7), rz = Math.atan2(t.y, t.x); dec(B, brand, 1.35, .25, a.x, a.y, .2115, 0, rz); dec(B, brand, 1.35, .25, a.x, a.y, -.2115, PI, -rz); }
  for(const s of [-1, 1]) dec(U, model, .56, .175, -1.42, .72, s * 1.352, s > 0 ? 0 : PI);
  // กล่องมองไม่เห็น: กันคนเดินทะลุตัวรถ
  { const b = new THREE.Mesh(new THREE.BoxGeometry(5, 2.4, 3.1).translate(-.15, 1.2, 0), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); b.name = 'exc-solid'; g.add(b); }
  const lp2 = (o, a) => { o.rotation.z = a; }, rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  function step(t){
    t = (t % 12 + 12) % 12; let i = 0; while(i < KEY.length - 2 && KEY[i + 1][0] <= t) i++; const a = KEY[i], b = KEY[i + 1], u = (t - a[0]) / (b[0] - a[0]), s = u * u * (3 - 2 * u), L = (k) => mix(a[k], b[k], s);
    const x = L(1) - FOOT[0], y = L(2) - DECK - FOOT[1], d = Math.min(LB + LA - .02, Math.hypot(x, y)), th = Math.atan2(y, x) + Math.acos((LB * LB + d * d - LA * LA) / (2 * LB * d)), ex = Math.cos(th) * LB, ey = Math.sin(th) * LB, aw = Math.atan2(y - ey, x - ex), kw = L(3) * PI / 180;
    U.rotation.y = L(4); lp2(B, th); lp2(A, aw - th); lp2(K, kw - aw);
    { const [bx, by] = rot(2.28, .84, th); for(const f of boomR) f(bx + FOOT[0], by + FOOT[1]); } { const [hx, hy] = rot(...HORN, aw - th); armR(LB + hx, hy); }
    // ก้านต่อ 4 จุด: หาจุดตัดของวงกลมจากจุดหมุนก้านโยกและหูบุ้งกี๋
    { const [px, py] = rot(...EAR, kw - aw), qx = LA + px, dx = qx - ROCK[0], dy = py - ROCK[1], D = Math.min(2 * RL - .01, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, RL * RL - D * D / 4)), nx = ROCK[0] + dx / 2 - dy / D * h, ny = ROCK[1] + dy / 2 + dx / D * h; R1.rotation.z = Math.atan2(ny - ROCK[1], nx - ROCK[0]); R2.position.set(qx, py, 0); R2.rotation.z = Math.atan2(ny - py, nx - qx); bktR(nx, ny); }
    const f = L(5); load.visible = f > .06; if(load.visible){ load.scale.setScalar(.45 + .55 * f); load.position.set(.74, mix(.42, .17, f), 0); }
  }
  step(0); return { g, step, cab: U };
}
