// โฟล์คเต่าคลาสสิก (ทรงปี 1959–67): กระจกใสมองเห็นห้องโดยสาร โครเมียมสะท้อนเงา ไฟหน้าฝังในบังโคลน กันชนมีหูและราวโค้ง ล้อกระทะเหล็กฝาครอบโครเมียม
//   แกนเดียวกับ cars.js: +x = หน้ารถ, +y = บน, +z = ขวาของรถ (พวงมาลัยขวา)  จุดศูนย์กลางอยู่กลางคันที่พื้น  หน่วยเมตร
import * as THREE from 'three';
import { curve, grid, mix, sat, uniq, PI } from './carShape';
import { tools } from './vw';

const BLK = 0x121315, GAP = 0x1b1a18, WHT = 0xffffff, RED = 0xa01218, AMB = 0xe0831c, WOOD = 0x9a6a3c, r = .32, AX = [1.27, -1.13], lo = .3;
const C = new THREE.Color(), lin = (c) => { C.set(c).convertSRGBToLinear(); return [C.r, C.g, C.b]; }, V = (p) => new THREE.Vector3(...p), both = (f) => { f(1); f(-1); }, sp = (n, a, b) => [...Array(n + 1).keys()].map((k) => mix(a, b, k / n));

// ───────── วัสดุ ─────────
/** ภาพรอบทิศสำหรับเงาสะท้อนบนสีรถและโครเมียม: ฟ้า แนวต้นไม้ พื้นปูน และแนวหลังคาโรงจอด */
function surround(){
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), k = g.createLinearGradient(0, 0, 0, 512); for(const [t, s] of [[0, '#8c9aa8'], [.3, '#b9c4cc'], [.47, '#eceff0'], [.485, '#4a5344'], [.515, '#33382f'], [.525, '#8d8a82'], [.7, '#77736b'], [1, '#3a3834']]) k.addColorStop(t, s); g.fillStyle = k; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#3b4433'; for(let i = 0; i < 60; i++){ const x = i * 17.5, h = 12 + (i * 37 % 23); g.beginPath(); g.ellipse(x, 248, 16, h, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(70,76,84,.8)'; for(const y of [60, 108, 150]) g.fillRect(0, y, 1024, 9); g.fillStyle = 'rgba(255,255,255,.95)'; for(let i = 0; i < 8; i++) g.fillRect(i * 128 + 20, 78, 74, 13);
  // เก็บเป็นค่าแสงจริง: จุดขาวสว่างกว่าปกติหลายเท่า เงาบนสีรถจึงคม
  const D = g.getImageData(0, 0, 1024, 512).data, F = new Float32Array(1024 * 512 * 4); for(let y = 0; y < 512; y++) for(let x = 0; x < 1024; x++){ const i = ((511 - y) * 1024 + x) * 4, o = (y * 1024 + x) * 4, k = D[i] > 246 && D[i + 2] > 246 ? 7 : 1; for(let j = 0; j < 3; j++) F[o + j] = (D[i + j] / 255) ** 2.2 * k; F[o + 3] = 1; }
  const t = new THREE.DataTexture(F, 1024, 512, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** coat = สีรถเคลือบเงา, chrome = โครเมียม, clear = กระจกใส  night(k) หรี่เงาสะท้อนตามความมืด */
export function beetleMats(){
  const env = surround(), own = (m, noLamp) => { m.vertexColors = true; m.envMap = env; Object.assign(m.userData, { ownEnv: true, noLamp }); return m; };   // noLamp = ไม่รับแสงไฟลานแบบผิวด้าน (โลหะ/แก้วมีแต่เงาสะท้อน)
  const coat = own(new THREE.MeshStandardMaterial({ roughness: .09, metalness: 0 })), chrome = own(new THREE.MeshStandardMaterial({ roughness: .07, metalness: 1, side: THREE.DoubleSide }), true), clear = own(new THREE.MeshStandardMaterial({ roughness: .03, metalness: 0, transparent: true, opacity: .26, depthWrite: false }), true);
  const night = (k) => { coat.envMapIntensity = mix(.62, .07, k); chrome.envMapIntensity = mix(1, .36, k); clear.envMapIntensity = mix(1.5, .3, k); }; night(0); return { mats: { coat, chrome, clear }, night };
}

// ───────── เครื่องมือตัดช่อง ─────────
/** รูปหลายเหลี่ยมมุมมน pts = [[u, v, รัศมี], ...] → เส้นปิดละเอียด */
const rpoly = (pts, m = 8) => { const o = [], n = pts.length; pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], cut = (q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.min(.5, p[2] / L); return [mix(p[0], q[0], t), mix(p[1], q[1], t)]; }, A = cut(a), B = cut(b); for(let j = 0; j <= m; j++){ const t = j / m; o.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * p[0] + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * p[1] + t * t * B[1]]); } }); return o.flatMap((a, i) => { const b = o[(i + 1) % o.length], k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .045) || 1; return [...Array(k).keys()].map((j) => [mix(a[0], b[0], j / k), mix(a[1], b[1], j / k)]); }); };
/** ระยะถึงขอบรูป (ในรูป = ลบ) */
const sdf = (P) => { const us = P.map((p) => p[0]), vs = P.map((p) => p[1]), b = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)]; return (u, v) => { if(u < b[0] - .08 || u > b[1] + .08 || v < b[2] - .08 || v > b[3] + .08) return .08; let d = 9, c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++){ const [x, y] = P[i], [X, Y] = P[j], e = X - x, f = Y - y, t = sat(((u - x) * e + (v - y) * f) / (e * e + f * f || 1)); d = Math.min(d, Math.hypot(u - x - e * t, v - y - f * t)); if((y > v) !== (Y > v) && u < e * (v - y) / f + x) c = !c; } return c ? -d : d; }; };
/** ตัดผิวตามเส้น f = 0 คืน [ส่วนนอก, ส่วนใน] ขอบคมตามเส้นจริง ไม่เป็นขั้นบันได */
function carve(g, f){
  const P = g.attributes.position, N = g.attributes.normal, I = g.index, O = [[], []], vert = (i) => { const p = [P.getX(i), P.getY(i), P.getZ(i)]; return { p, n: [N.getX(i), N.getY(i), N.getZ(i)], f: f(...p) }; }, lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const all = [...Array(P.count).keys()].map(vert), cut = (a, b) => { let l = 0, h = 1; for(let i = 0; i < 9; i++){ const t = (l + h) / 2; (f(...lerp(a.p, b.p, t)) < 0) === (a.f < 0) ? l = t : h = t; } return { p: lerp(a.p, b.p, l), n: lerp(a.n, b.n, l), f: 0 }; };
  for(let i = 0; i < I.count; i += 3){ const T = [0, 1, 2].map((k) => all[I.getX(i + k)]), s = T.map((v) => v.f < 0); if(s[0] === s[1] && s[1] === s[2]){ O[+s[0]].push(...T); continue; } const k = s[0] === s[1] ? 2 : s[1] === s[2] ? 0 : 1, a = T[k], b = T[(k + 1) % 3], c = T[(k + 2) % 3], d = cut(a, b), e = cut(a, c); O[+s[k]].push(a, d, e); O[+!s[k]].push(d, b, c, d, c, e); }
  return O.map((L) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap((v) => v.p), 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(L.flatMap((v) => v.n), 3)); q.setIndex([...L.keys()]); return q; });
}
const shift = (g, d) => { const q = g.clone(), P = q.attributes.position, N = q.attributes.normal; for(let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * d, P.getY(i) + N.getY(i) * d, P.getZ(i) + N.getZ(i) * d); return q; };

// ───────── ผิวตัวถัง ─────────  yT = เส้นหลังคากลางคัน, W = ครึ่งกว้าง, yb = แนวคิ้วข้าง, nn = ความเหลี่ยมของหน้าตัด
const yT = curve([[-1.72, .4], [-1.7, .47], [-1.65, .58], [-1.565, .71], [-1.45, .845], [-1.295, .998], [-1.165, 1.118], [-1.0, 1.252], [-.815, 1.368], [-.565, 1.452], [-.3, 1.49], [-.015, 1.5], [.15, 1.484], [.3, 1.443], [.415, 1.378], [.55, 1.225], [.69, 1.052], [.76, 1.018], [1.035, .968], [1.285, .9], [1.45, .828], [1.58, .74], [1.66, .64], [1.7, .55], [1.72, .46]]);
const W = curve([[-1.72, .22], [-1.65, .3], [-1.5, .39], [-1.3, .48], [-1.0, .585], [-.6, .662], [-.2, .686], [.3, .68], [.7, .645], [1.0, .565], [1.285, .47], [1.5, .39], [1.66, .31], [1.72, .24]]), yb = curve([[-1.72, .36], [-1.55, .5], [-1.3, .67], [-1.0, .82], [-.6, .92], [.3, .92], [.7, .895], [1.0, .82], [1.4, .66], [1.6, .52], [1.72, .4]]), nn = curve([[-1.72, 2.2], [-.8, 2.4], [-.3, 2.6], [.4, 2.9], [.72, 2.7], [1.0, 2.3], [1.72, 2.2]]);
const low = (x, v) => W(x) * (1 - .07 * (1 - v) ** 2), zAt = (x, y) => y <= yb(x) ? low(x, sat((y - lo) / (yb(x) - lo))) : W(x) * Math.max(0, 1 - sat((y - yb(x)) / (yT(x) - yb(x))) ** nn(x)) ** (1 / nn(x)), yAt = (x, z) => yb(x) + (yT(x) - yb(x)) * Math.max(0, 1 - sat(Math.abs(z) / W(x)) ** nn(x)) ** (1 / nn(x));
const Fn = (x, y, z) => (Math.abs(z) / W(x)) ** nn(x) + (Math.max(0, y - yb(x)) / (yT(x) - yb(x))) ** nn(x), nrm = (p) => { const e = .004, [x, y, z] = p, g = [Fn(x + e, y, z) - Fn(x - e, y, z), Fn(x, y + e, z) - Fn(x, y - e, z), Fn(x, y, z + e) - Fn(x, y, z - e)], L = Math.hypot(...g) || 1; return g.map((v) => v / L); }, off = (p, d) => { const n = nrm(p); return p.map((v, i) => v + n[i] * d); };
const S = (x, y, s, d = 0) => off([x, y, s * zAt(x, y)], d), U = (x, z, d = 0) => off([x, yAt(x, z), z], d);
/** จุดบนผิวด้านหน้า (dir 1) หรือท้าย (-1) ที่ตำแหน่ง z,y */
const E = (dir, z, y, d = 0) => { let a = dir > 0 ? .2 : -.45, b = dir > 0 ? .95 : -1.5; for(let i = 0; i < 26; i++){ const m = (a + b) / 2; Fn(m, y, z) < 1 ? a = m : b = m; } return off([a, y, z], d); };

// ช่องกระจก: หน้า/หลังอยู่ในระนาบ (z,y) ข้างอยู่ในระนาบ (x,y)
const mir = (L) => [...L, ...L.map(([z, y, q]) => [-z, y, q]).reverse()], PW = rpoly(mir([[.45, 1.362, .09], [.548, 1.066, .07]])), PR = rpoly(mir([[.37, 1.352, .11], [.45, 1.128, .1]])), PD = rpoly([[.52, .985, .035], [.475, 1.1, .1], [.345, 1.25, .12], [.2, 1.335, .1], [-.1, 1.35, .05], [-.1, .985, .035]]), PQ = rpoly([[-.2, .985, .035], [-.2, 1.348, .05], [-.43, 1.318, .12], [-.66, 1.2, .13], [-.815, 1.04, .07], [-.76, .985, .05]]);
const DOOR = rpoly([[.63, .36, .05], [.63, .98, .05], [.55, 1.12, .1], [.39, 1.3, .14], [.2, 1.388, .1], [-.15, 1.4, .03], [-.15, .36, .05]], 6);

export function beetle(cfg, hi){
  const k = tools(hi), { to, add, sheet, box, ell, tube, rod, bumper, emblem } = k, col = cfg.c1, body = lin(col), dark = lin(BLK), mid = (p) => [p[0] * .7, .6, 0], P_ = 'coat', CH = 'chrome';
  const oriented = (rows, c) => { const g = grid(rows), P = g.attributes.position, N = g.attributes.normal; let d = 0; for(let i = 0; i < P.count; i++){ const q = c([P.getX(i), P.getY(i), P.getZ(i)]); d += N.getX(i) * (P.getX(i) - q[0]) + N.getY(i) * (P.getY(i) - q[1]) + N.getZ(i) * (P.getZ(i) - q[2]); } return d < 0 ? grid(rows, true) : g; };
  /** วางชิ้นงานที่จุด p ให้แกน +x ชี้ตาม n */
  const put = (bag, c, g, p, n, up = [0, 1, 0]) => { const X = V(n).normalize(), Z = new THREE.Vector3().crossVectors(X, V(up)).normalize(), Y = new THREE.Vector3().crossVectors(Z, X); g.applyMatrix4(new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(...p)); add(bag, c, g); };
  const turn = (bag, c, p, n, prof, seg = hi ? 36 : 12) => put(bag, c, new THREE.LatheGeometry(prof.map(([q, h]) => new THREE.Vector2(q, h)), seg).rotateZ(-PI / 2), p, n), ball = (a, b, c, t0 = 0, t1 = PI) => new THREE.SphereGeometry(1, hi ? 24 : 8, hi ? 16 : 6, 0, PI * 2, t0, t1 - t0).scale(a, b, c), donut = (R, q, sy = 1) => new THREE.TorusGeometry(R, q, hi ? 10 : 4, hi ? 40 : 12).rotateY(PI / 2).scale(1, sy, 1);
  /** เบาะ: ก้อนสี่เหลี่ยมมุมมน */
  const pad = (c, x, y, z, a, b, d, rz = 0) => { const g = new THREE.SphereGeometry(1, 20, 14), P = g.attributes.position, w = (v) => Math.sign(v) * Math.abs(v) ** .42; for(let i = 0; i < P.count; i++) P.setXYZ(i, w(P.getX(i)) * a, w(P.getY(i)) * b, w(P.getZ(i)) * d); g.computeVertexNormals(); g.rotateZ(rz); g.translate(x, y, z); add('trim', c, g); };

  // ── ตัวถังชิ้นเดียว เจาะช่องกระจกจริง ──
  const xs = uniq([...sp(hi ? 96 : 26, -1.7, 1.7), -1.72, -1.71, 1.71, 1.72, .69, .76], .006), th = sp(hi ? 40 : 12, 0, PI), dn = hi ? [0, .25, .5, .75, .92] : [0, .6];
  const rows = xs.map((x) => { const b = yb(x), t = yT(x), n = nn(x), q = (s) => dn.map((v) => [x, mix(lo, b, v), s * low(x, v)]); return [...q(1), ...th.map((a) => [x, b + (t - b) * Math.sin(a) ** (2 / n), W(x) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / n)]), ...q(-1).reverse()]; }), skin = oriented(rows, mid);
  const fW = sdf(PW), fR = sdf(PR), fD = sdf(PD), fQ = sdf(PQ), side = (f, x, y, z) => y > .95 && Math.abs(z) > .2 ? f(x, y) : .08;
  const [shell, panes] = carve(skin, (x, y, z) => Math.min(x > .2 && x < .8 ? fW(z, y) : .08, x < -.6 ? fR(z, y) : .08, side(fD, x, y, z), side(fQ, x, y, z)));
  const [out, well] = carve(shell, (x, y) => Math.min(...AX.map((a) => Math.max(Math.hypot(x - a, y - r) - .365, (x - a) * Math.sign(a) - .16)))); add(P_, () => body, out); add('trim', BLK, well); add(hi ? 'clear' : 'glass', hi ? 0x9fb4ae : WHT, shift(panes, -.005));
  for(const [X, i] of [[1.722, rows.length - 1], [-1.722, 0]]) sheet(P_, () => body, [rows[i], rows[i].map(() => [X, .4, 0])], [0, .4, 0]);
  box('trim', BLK, 0, .31, 0, 3.2, .1, .8);
  // ขอบยางและคิ้วโครเมียมรอบกระจก
  const rim = (L) => { tube('trim', 0x17181a, L.map((p) => p), .0095, hi ? 110 : 24, true); if(hi) tube(CH, WHT, L.map((p) => off(p, .0085)), .0032, 110, true); };
  rim(PW.map(([z, y]) => E(1, z, y, .001))); rim(PR.map(([z, y]) => E(-1, z, y, .001))); both((s) => { rim(PD.map(([x, y]) => S(x, y, s, .001))); rim(PQ.map(([x, y]) => S(x, y, s, .001))); });

  // ── บังโคลน ──  เส้นรัศมีรอบดุมล้อตามมุม q (0 = ปลายรถ, 90 = บน) ด้านในหลบเข้าหาจมูกรถ
  const fender = (ax, dir, F) => { const f = curve(F), rec = curve([[-20, .66], [30, .62], [55, .3], [80, 0], [200, 0]]), P = (q, t, d = 0) => { const a = q * PI / 180, A = .366, z = .24 + .538 * Math.sin(t) ** (2 / 2.3), ro = A + (f(q) - A) * Math.max(0, Math.cos(t)) ** (2 / 2.3) * (1 - rec(q) * (1 - sat((z - .24) / .27)) ** 2) - d; return [ax + dir * ro * Math.cos(a), Math.max(.285, r + ro * Math.sin(a)), z - d * sat((z - .24) / .1)]; };
    both((s) => { const R = (d) => sp(hi ? 48 : 16, -14, 198).map((q) => sp(hi ? 22 : 7, 0, PI / 2).map((t) => { const p = P(q, t, d); p[2] *= s; return p; })), c = () => [ax, r, s * .3]; add(P_, () => body, oriented(R(0), c)); add('trim', 0x1a1b1d, oriented(R(.012), c)); tube(P_, () => body, sp(hi ? 40 : 12, -6, 190).map((q) => { const p = P(q, PI / 2, .004); p[2] *= s; return p; }), .0085, hi ? 60 : 12); });
    /** จุดและทิศบนผิวที่มุม q ระยะ z */
    return (q, z, s) => { let a = 0, b = PI / 2; for(let i = 0; i < 24; i++){ const m = (a + b) / 2; P(q, m)[2] < z ? a = m : b = m; } const p = V(P(q, a)), n = V(P(q + 1, a)).sub(V(P(q - 1, a))).cross(V(P(q, a + .01)).sub(V(P(q, Math.max(0, a - .01))))).normalize(); if(n.dot(p.clone().sub(new THREE.Vector3(ax, r, .3))) < 0) n.negate(); return { p: [p.x, p.y, p.z * s], n: [n.x, n.y, n.z * s] }; }; };
  const FF = fender(AX[0], 1, [[-20, .5], [0, .575], [22, .615], [42, .635], [60, .6], [90, .542], [130, .5], [180, .455], [200, .445]]), FR = fender(AX[1], -1, [[-20, .53], [0, .59], [30, .605], [60, .58], [90, .56], [135, .52], [180, .458], [200, .44]]);

  // ── ล้อกระทะเหล็ก ยางแก้มสูง ฝาครอบโครเมียม ──
  for(const x of AX) both((s) => { const p = [x, r, s * .665], n = [0, 0, s], w = .072, rc = cfg.rim ?? col, seg = hi ? 48 : 16; turn('trim', 0x17181a, p, n, [[.196, -w * .9], [.25, -w * 1.02], [.295, -w * .92], [.313, -w * .72], ...(hi ? [[.3195, -w * .5], [.313, -w * .48], [.313, -w * .4], [.32, -w * .38], [.32, -w * .06], [.313, -w * .04], [.313, w * .04], [.32, w * .06], [.32, w * .38], [.313, w * .4], [.313, w * .48], [.3195, w * .5]] : []), [.313, w * .72], [.295, w * .92], [.25, w * 1.02], [.215, w * .98], [.196, w * .86]], seg);
    if(hi) for(const [R, h] of [[.285, .955], [.225, .995]]) put('trim', 0x202225, donut(R, .0022), [x, r, s * (.665 + w * h)], n);
    turn(CH, WHT, p, n, [[.2, w * .8], [.199, w * .93], [.192, w * .95], [.186, w * .8]], seg); turn(P_, () => lin(rc), p, n, [[.187, w * .8], [.18, w * .35], [.166, w * .2], [.15, w * .3], [.13, w * .42], [.1, w * .5]], seg); turn('trim', 0x0d0e0f, p, n, [[.19, -w * .2], [0, -w * .2]], 12);
    if(hi) for(let i = 0; i < 8; i++){ const t = i / 8 * PI * 2; const g = ball(.0035, .009, .021); g.rotateX(t + PI / 2); put('trim', BLK, g, [x + Math.cos(t) * .158, r + Math.sin(t) * .158, s * (.665 + w * .28)], n); }
    turn(CH, WHT, p, n, [[.122, w * .42], [.126, w * .5], [.12, w * .66], [.098, w * .92], [.062, w * 1.1], [.03, w * 1.17], [0, w * 1.18]], seg); });

  // ── บันไดข้าง ──
  both((s) => { box('trim', 0x1c1d1f, .065, .312, s * .705, 1.56, .03, .165); if(hi) for(let i = 0; i < 9; i++) box('trim', 0x2b2d30, .065, .329, s * (.635 + i * .0165), 1.54, .005, .007); box(CH, WHT, .065, .316, s * .789, 1.56, .02, .006); });

  // ── ไฟหน้า ฝังในบังโคลน เลนส์แก้วลอน ──
  both((s) => { const p = [1.822, .684, s * .57], n = [.985, .17, s * .03]; turn(P_, () => body, p, n, [[.03, -.33], [.085, -.24], [.113, -.14], [.122, -.05], [.122, 0]]); put(CH, WHT, donut(.111, .0135), p, n); turn(CH, 0xd4dadf, p, n, [[0, -.024], [.045, -.02], [.08, -.009], [.102, .002]]);
    if(hi){ put('shine', 0xf4efdc, ball(.014, .013, .013), [p[0] - .008, p[1] - .002, p[2]], n); put('clear', WHT, ball(.036, .101, .101, 0, PI), [p[0] - .002, p[1], p[2]], n); for(let i = -6; i <= 6; i++){ const z = i * .0145, h = Math.sqrt(Math.max(0, .098 ** 2 - z * z)), c = new THREE.CatmullRomCurve3(sp(8, -1, 1).map((u) => new THREE.Vector3(.036 * Math.sqrt(Math.max(0, 1 - (z * z + (u * h) ** 2) / .0102)) + .001, u * h, z))); put('clear', WHT, new THREE.TubeGeometry(c, 14, .0028, 5), p, n); } } else put('shine', 0xc3ccd2, ball(.036, .101, .101), p, n);
    // ไฟเลี้ยวหยดน้ำบนบังโคลน และช่องแตรตะแกรงโครเมียม
    { const { p: q, n: m } = FF(66, .575, s), a = new THREE.Vector3(m[1], -m[0], 0).normalize(); const f = [a.x, a.y, 0]; put(CH, WHT, ball(.085, .02, .031), q, f); put('shine', AMB, ball(.042, .027, .026), [q[0] + f[0] * .035, q[1] + f[1] * .035 + .012, q[2]], f); }
    { const { p: q, n: m } = FF(13, .5, s); put(CH, WHT, donut(.042, .006, .72), q, m); put('trim', BLK, ball(.004, .029, .041), q, m); if(hi) for(let i = -2; i <= 2; i++){ const w = .038 * Math.sqrt(1 - (i / 2.9) ** 2); const g = new THREE.CylinderGeometry(.0022, .0022, w * 2, 6).rotateX(PI / 2); g.translate(.005, i * .0098, 0); put(CH, WHT, g, q, m); } }
    // ไฟท้ายรูปไข่: แดงล่าง ส้มบน
    { const { p: q } = FR(37, .6, s), m = [-.98, .12, s * .14]; put(P_, () => body, ball(.1, .108, .068), [q[0] + .045, q[1], q[2]], m); put(CH, WHT, ball(.05, .1, .062), [q[0] - .018, q[1], q[2]], m); put('shine', AMB, ball(.058, .09, .052, 0, PI * .36), [q[0] - .028, q[1], q[2]], m); put('shine', RED, ball(.058, .09, .052, PI * .36, PI), [q[0] - .028, q[1], q[2]], m); if(hi) put('shine', 0xd8c4bd, ball(.008, .016, .016), [q[0] - .084, q[1] - .026, q[2] - s * .008], m); } });

  // ── กันชน: ใบโค้ง หูกันชน ราวท่อ ──
  for(const d of [1, -1]){ const X = 1.985, y = d > 0 ? .435 : .45, P = (t) => [d * (X - .27 * Math.abs(t) ** 2.7), .765 * Math.sin(t * 1.3) / Math.sin(1.3)]; bumper(CH, WHT, P, y, [[-.02, -.054], [.006, -.052], [.026, -.036], [.036, -.012], [.036, .012], [.026, .036], [.006, .052], [-.02, .054]], hi ? 48 : 12); if(hi) bumper('trim', 0x55585c, P, y, [[-.018, .05], [-.012, 0], [-.018, -.05]]);
    both((s) => { const z = s * .345, x = P(.35)[0] + d * .03; ell(CH, WHT, x, y + .012, z, .042, .1, .034); rod('trim', BLK, [d * 1.6, y - .02, s * .33], [x - d * .05, y - .02, s * .345], .017); tube(CH, WHT, [[x - d * .008, y + .108, z], [d * (X - .035), y + .135, s * .42], [d * (X - .085), y + .128, s * .55], [d * (X - .175), y + .085, s * .675], [d * (X - .235), y + .02, s * .725]], .0135, 36); });
    if(d > 0) tube(CH, WHT, [[X + .018, y + .108, -.345], [X + .025, y + .136, -.27], [X + .032, y + .138, 0], [X + .025, y + .136, .27], [X + .018, y + .108, .345]], .0135, 40); }
  // ท่อไอเสียคู่ หม้อพัก เครื่องใต้ท้าย
  both((s) => { rod(CH, WHT, [-1.74, .262, s * .2], [-2.0, .248, s * .2], .0185, .0185, 18); if(hi) rod('trim', BLK, [-1.96, .25, s * .2], [-2.002, .2479, s * .2], .0155); }); rod('trim', 0x3b3632, [-1.66, .27, -.36], [-1.66, .27, .36], .06); box('trim', 0x2a2825, -1.4, .28, 0, .4, .16, .6);

  // ── ฝากระโปรงหน้า: คิ้ว ตรา มือจับ ──
  tube(CH, WHT, sp(16, .86, 1.45).map((x) => U(x, 0, .004)), .0052); { const q = U(1.505, 0, .004), m = nrm(U(1.505, 0)), g = tools(hi); g.emblem(CH, WHT, 0, 0, 0, .037); put(CH, WHT, g.to.chrome.geometry(), q, m, [-1, .4, 0]); const h = U(1.655, 0, .012); put(CH, WHT, ball(.014, .012, .058), h, nrm(U(1.655, 0))); }
  if(hi){ const seam = (L, c) => tube('trim', GAP, L, .0034, L.length * 4, c), hz = curve([[.8, .3], [.84, .43], [.9, .485], [1.0, .478], [1.3, .39], [1.5, .315], [1.66, .235], [1.7, .19]]);
    both((s) => { seam(DOOR.map(([x, y]) => S(x, y, s, -.0006)), true); seam([...sp(20, .84, 1.7).map((x) => U(x, s * hz(x), -.0006))]); seam([...sp(14, -1.33, -1.7).map((x) => U(x, s * curve([[-1.7, .16], [-1.6, .235], [-1.45, .285], [-1.33, .29]])(x), -.0006))]);
      tube(CH, WHT, sp(26, 1.12, -1.02).map((x) => S(x, yb(x) - .004, s, .0015)), .0055, 70); // คิ้วข้าง
      { const p = S(-.045, .845, s, .03); ell(CH, WHT, p[0] + .015, p[1], p[2], .068, .0105, .009); for(const [e, q] of [[.07, .013], [-.05, .017]]){ const a = S(p[0] + e, .845, s, 0); ell(CH, WHT, a[0], a[1], a[2] + s * .01, q, q, .02); } }   // มือจับประตู
      for(const y of [.55, .8]){ const p = S(.642, y, s, .002); rod(P_, () => body, [p[0], y - .03, p[2]], [p[0], y + .03, p[2]], .0095); }   // บานพับ
      tube(CH, WHT, sp(6, .987, 1.262).map((v) => S(.325, v, s, .004)), .0055, 12);   // เสาหูช้าง
      rod(CH, WHT, [.6, .93, s * .665], [.6, 1.035, s * .81], .0058); { const g = ball(.022, .056, .056); put(CH, WHT, g, [.603, 1.066, s * .826], [1, 0, s * .15]); put(CH, 0xa9b4bc, ball(.004, .05, .05), [.583, 1.066, s * .823], [-1, 0, -s * .15]); }   // กระจกมองข้าง
      { const a = E(1, s * .12 + .05, 1.052, .02), b = E(1, s * .12 - .24, 1.1, .016), c = E(1, s * .12 - .02, 1.07, .013), e = E(1, s * .12 - .4, 1.115, .013); rod(CH, WHT, a, b, .0035); rod('trim', BLK, c, e, .0045); ell(CH, WHT, ...E(1, s * .12 + .05, 1.047, .008), .012, .012, .012); } });   // ที่ปัดน้ำฝน
    seam([[.84, .43], [.805, .34], [.79, .17], [.787, 0], [.79, -.17], [.805, -.34], [.84, -.43]].map(([x, z]) => U(x, z, -.0006))); seam([[-1.33, .29], [-1.3, .24], [-1.29, .1], [-1.288, 0], [-1.29, -.1], [-1.3, -.24], [-1.33, -.29]].map(([x, z]) => U(x, z, -.0006)));
    // ช่องลมใต้กระจกหลัง สองชุด
    both((s) => { for(let i = 0; i < 10; i++){ const z = s * (.045 + i * .0245), L = sp(4, 1.092 - i * i * .0004, 1.038 - i * i * .0004); tube('trim', BLK, L.map((y) => E(-1, z, y, -.0012)), .0055, 10); } });
    rod(CH, WHT, S(.9, .92, -1, .004), [.72, 1.62, -.74], .0022, .0012); }   // เสาวิทยุ
  // ฝาท้าย: โคมส่องป้าย มือบิด แผ่นรองป้าย
  { const q = U(-1.5, 0, 0), h = U(-1.695, 0, .008); put(P_, () => body, ball(.05, .034, .085), [q[0] - .012, q[1] - .004, 0], [-.8, -.35, 0]); put('shine', 0xe8e4d6, ball(.012, .012, .055), [q[0] - .055, q[1] - .032, 0], [-.5, -1, 0], [1, 0, 0]); put(CH, WHT, ball(.02, .012, .03), h, [-1, .1, 0]); box('trim', 0x9a9d9f, -1.692, .6, 0, .01, .175, .37); both((s) => rod('trim', BLK, [-1.55, .57, s * .1], [-1.69, .57, s * .1], .009)); }

  // ── ห้องโดยสาร ──
  if(hi){ const st = cfg.seat, [, up] = carve(shell, (x, y) => Math.max(.62 - y, x - .74, -1.2 - x)), head = lin(0xd9d2c1), card = lin(st); add('trim', (x, y) => y > .955 ? head : card, shift(up, -.022)); box('trim', 0x26231f, -.15, .4, 0, 1.6, .04, 1.16); box('trim', 0x2b2824, .7, .62, 0, .03, .5, 1.06); box('trim', 0x2b2824, -1.0, .93, 0, .3, .03, .76);
    const da = sp(16, -.52, .52).map((z) => [[.72, 1.035], [.655, 1.03], [.635, 1.0], [.635, .87], [.67, .84]].map(([x, y]) => [x - .09 * (z / .52) ** 2, y, z])); sheet('trim', col, da, [1.2, .9, 0]);   // แผงหน้าปัดสีตัวรถ
    turn(CH, WHT, [.622, .945, .27], [-1, .1, 0], [[.062, 0], [.066, .008], [.06, .014], [.056, .01]]); put('trim', 0x1b1c1e, ball(.004, .056, .056), [.62, .945, .27], [-1, .1, 0]); box('trim', 0xe6e0cf, .628, .93, 0, .01, .07, .16); box(CH, WHT, .632, .93, -.27, .008, .012, .2);
    { const p = [.4, .94, .27], n = [-.82, .57, 0]; put('trim', 0xe8e1cf, donut(.192, .0095), p, n); for(const a of [0, PI]){ const g = new THREE.CylinderGeometry(.006, .006, .19, 6); g.translate(0, .095, 0); g.rotateX(PI / 2 + a); put(CH, WHT, g, p, n); } put('trim', 0x1c1d1f, ball(.022, .034, .034), p, n); rod('trim', 0x1c1d1f, p, [.68, .745, .27], .016); }
    both((s) => { pad(st, -.03, .53, s * .28, .24, .085, .235); pad(st, -.26, .79, s * .28, .06, .25, .225, .2); }); pad(st, -.72, .55, 0, .2, .09, .54); pad(st, -.93, .8, 0, .06, .22, .52, .3);
    ell('trim', 0x1c1d1f, .3, 1.32, 0, .018, .03, .1); rod('trim', 0x1c1d1f, [.31, 1.33, 0], [.36, 1.4, 0], .006); rod('trim', 0x1c1d1f, [.3, .42, 0], [.22, .72, .02], .007); ell('trim', 0xe8e1cf, .22, .73, .02, .02, .02, .02); }

  // ── แร็คหลังคาพื้นไม้ และแร็คท้ายซี่ไม้ ──
  if(cfg.rack){ const x0 = -.62, x1 = .34, zz = .53, y = 1.6; for(const h of [0, .1]) tube(CH, WHT, [[x1, y + h, -zz + .1], [x1, y + h, zz - .1], [x1 - .1, y + h, zz], [x0 + .1, y + h, zz], [x0, y + h, zz - .1], [x0, y + h, -zz + .1], [x0 + .1, y + h, -zz], [x1 - .1, y + h, -zz]], .0095, 90, true);
    for(const x of [-.5, -.13, .24]){ both((s) => { rod(CH, WHT, [x, y, s * zz], [x, y + .1, s * zz], .007); const q = S(x, 1.385, s, .008); tube(CH, WHT, [[x, y, s * zz], [x, 1.5, s * .565], q], .0095); ell('trim', BLK, ...q, .024, .012, .014); }); rod(CH, WHT, [x, y, -zz], [x, y, zz], .008); } for(let i = 0; i < 9; i++) box('trim', i % 3 ? WOOD : 0x86592f, (x0 + x1) / 2, y + .014, -.44 + i * .11, x1 - x0 - .06, .014, .058);
    const a = [-1.42, 1.22], b = [-1.94, .86], at = (t, z, d = 0) => [mix(a[0], b[0], t) - d * .56, mix(a[1], b[1], t) + d * .83, z]; tube(CH, WHT, [at(0, -.36), at(0, .36), at(.05, .41), at(.95, .41), at(1, .36), at(1, -.36), at(.95, -.41), at(.05, -.41)], .0095, 90, true); for(const t of [.2, .7]) rod(CH, WHT, at(t, -.41), at(t, .41), .007);
    for(let i = 0; i < 7; i++){ const z = -.33 + i * .11, g = new THREE.BoxGeometry(.014, .6, .062); put('trim', i % 3 ? WOOD : 0x86592f, g, at(.5, z, .016), [-.56, .83, 0], [.82, .57, 0]); } both((s) => { rod(CH, WHT, at(1, s * .3), [-1.93, .5, s * .345], .0075); rod(CH, WHT, at(0, s * .3), U(-1.25, s * .3, 0), .0075); }); }
  return to;
}
