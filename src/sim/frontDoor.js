// ทางเข้าด้านหน้าอาคาร MSC (มุมห้อง รปภ.) แบบรูปถ่าย: บันไดหินแกรนิต ช่องเกล็ดใต้พื้นยื่น ฝ้าและไฟดาวน์ไลต์ ห้อง รปภ. กรอบอะลูมิเนียมมีช่องติดต่อ
//   กระจกหน้าประตูมีม่าน กล่องลัง กันสาดเมทัลชีทเสากลมขาว พื้นกระเบื้องและขอบคันหิน   พิกัดเป็นของกลุ่มอาคาร (เมตร)  ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น en, co)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const FONT = 'Tahoma,"Noto Sans Thai",sans-serif';

// ───────── ลายผิว ─────────
/** หินแกรนิตเทาจุด  joints: 1 = รอยต่อแนวตั้ง, 2 = รอยต่อสองแนว (ปูพื้น)  1 ภาพ = 1.2 ม. (แผ่นละ 60 ซม.) */
export const graniteCanvas = (cv, joints) => cv(1024, 1024, (c, w) => { const r = seq(5171 + joints); c.fillStyle = '#8b8b85'; c.fillRect(0, 0, w, w);
  for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){ c.fillStyle = ['rgba(120,128,120,.16)', 'rgba(150,132,128,.14)', 'rgba(60,64,62,.1)', 'rgba(200,200,194,.08)'][(i * 2 + j * 3) % 4]; c.fillRect(i * 512, j * 512, 512, 512); }
  const K = ['#d2d1ca', '#5a5b58', '#33353a', '#a8a49b', '#b39a90', '#6f756e']; for(let i = 0; i < 26000; i++){ c.fillStyle = K[r() * K.length | 0]; c.globalAlpha = .35 + r() * .5; const s = 1.5 + r() * r() * 7; c.fillRect(r() * w, r() * w, s, s * (.5 + r())); } c.globalAlpha = 1;
  c.fillStyle = 'rgba(38,40,40,.75)'; for(const k of [0, 512]){ c.fillRect(k, 0, 3, w); if(joints > 1) c.fillRect(0, k, w, 3); } });
/** กระเบื้องดินเผาเทาน้ำตาลปูสลับแนว (1 ภาพ = 1.6 ม.) */
export const paverCanvas = (cv) => cv(1024, 1024, (c, w) => { const r = seq(907), n = 8, s = w / n; c.fillStyle = '#b7aea4'; c.fillRect(0, 0, w, w);
  for(let j = 0; j < n; j++) for(let i = -1; i < n; i++){ const k = r() * 22, x = i * s + (j % 2) * s / 2; for(const X of [x, x + w]){ c.fillStyle = `rgb(${124 + k | 0},${113 + k * .9 | 0},${106 + k * .8 | 0})`; c.fillRect(X + 2, j * s + 2, s - 4, s - 4); } }
  for(let i = 0; i < 7000; i++){ c.fillStyle = r() < .5 ? 'rgba(60,54,50,.13)' : 'rgba(214,206,198,.12)'; const q = 1 + r() * 4; c.fillRect(r() * w, r() * w, q, q); } });
/** ประกาศ 8 แบบในแผ่นเดียว (4×2 ช่อง) ช่องแรกเขียน TOC-RST */
export const noticeCanvas = (cv) => cv(1024, 720, (c) => { const r = seq(61), W = 256, H = 360, bar = ['#ffffff', '#2f74b8', '#c9302c', '#ffffff', '#3a3f45', '#e08a2c', '#3b9a78', '#ffffff'];
  for(let k = 0; k < 8; k++){ const x = k % 4 * W, y = (k >> 2) * H; c.fillStyle = k === 6 ? '#cfe9e0' : '#f3f4f1'; c.fillRect(x, y, W, H); c.strokeStyle = '#b9bdbd'; c.lineWidth = 4; c.strokeRect(x + 2, y + 2, W - 4, H - 4); c.fillStyle = bar[k]; c.fillRect(x + 12, y + 14, W - 24, 52); c.textAlign = 'center'; c.textBaseline = 'middle';
    if(k === 0){ c.fillStyle = '#1d2226'; c.font = `900 54px Arial`; c.fillText('TOC-RST', x + W / 2, y + H / 2, W - 30); continue; }
    c.fillStyle = bar[k] === '#ffffff' ? '#22272b' : '#fff'; c.font = `700 32px ${FONT}`; c.fillText(['', 'ประกาศ', 'โปรดทราบ', 'ระเบียบการ', 'NOTICE', 'แจ้งเตือน', 'ติดต่อ รปภ.', 'รายชื่อ'][k], x + W / 2, y + 41); c.fillStyle = '#7b8388';
    if(k === 5){ c.fillStyle = '#4b86b9'; c.beginPath(); c.moveTo(x + 14, y + 80); c.lineTo(x + W - 14, y + 230); c.lineTo(x + 14, y + 230); c.fill(); c.fillStyle = '#7b8388'; } for(let i = 0; i < 9; i++) if(k !== 5 || i > 5) c.fillRect(x + 22, y + 92 + i * 28, 90 + r() * 120, 7); } });
/** กล่องลังกระดาษ */
export const cartonCanvas = (cv) => cv(512, 384, (c, w, h) => { const r = seq(233); c.fillStyle = '#a87a4e'; c.fillRect(0, 0, w, h); for(let i = 0; i < 120; i++){ c.fillStyle = r() < .5 ? 'rgba(90,58,30,.07)' : 'rgba(235,200,160,.08)'; c.fillRect(0, r() * h, w, 1 + r() * 3); }
  c.fillStyle = 'rgba(214,190,150,.55)'; c.fillRect(0, h * .46, w, 34); c.fillStyle = '#33261a'; c.textAlign = 'center'; c.font = '700 44px Arial'; c.fillText('HUAWEI', w * .34, h * .8); c.fillStyle = '#f0efe9'; c.fillRect(w * .64, h * .62, 130, 84); c.fillStyle = '#33383c'; for(let i = 0; i < 26; i++) c.fillRect(w * .64 + 10 + i * 4.3, h * .62 + 12, 1 + r() * 2.4, 38); c.fillRect(w * .64 + 10, h * .62 + 60, 84, 7);
  c.strokeStyle = 'rgba(60,38,18,.5)'; c.lineWidth = 5; c.strokeRect(0, 0, w, h); });
/** ป้ายห้ามสูบบุหรี่ */
export const smokeSign = (cv) => cv(256, 384, (c, w, h) => { c.fillStyle = '#f5f5f2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9aa0a2'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = '#2b2f33'; c.fillRect(66, 134, 104, 22); c.fillStyle = '#d98a3a'; c.fillRect(172, 134, 20, 22);
  c.strokeStyle = '#c8202a'; c.lineWidth = 20; c.beginPath(); c.arc(w / 2, 140, 84, 0, 7); c.moveTo(69, 81); c.lineTo(187, 199); c.stroke(); c.fillStyle = '#c8202a'; c.fillRect(14, 262, w - 28, 106); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 42px ${FONT}`; c.fillText('ห้ามสูบบุหรี่', w / 2, 296); c.font = '700 27px Arial'; c.fillText('NO SMOKING', w / 2, 342); });

// ───────── เครื่องมือสร้าง ─────────
/** แผ่นภาพกว้าง w สูง h กลางที่ p หมุน q ใช้ลายช่วง [u0,u1]×[v0,v1] */
function pic(q, m, w, h, p, rot = Q(0, 0, 0), u0 = 0, u1 = 1, v0 = 0, v1 = 1){ const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, u0 + (u1 - u0) * U.getX(i), v0 + (v1 - v0) * U.getY(i)); q.put(m, g, p, rot); }
/** ประกาศแบบที่ k ติดผิวหน้า +z */
const note = (q, k, x, y, z, w = .21, h = .297, tilt = 0) => pic(q, 'enN', w, h, V(x, y, z), Q(0, 0, tilt), k % 4 / 4, (k % 4 + 1) / 4, k < 4 ? .5 : 0, k < 4 ? 1 : .5);
/** กลุ่มแกนท้องถิ่น: x = ตามแนวผนัง, +z = หันออก */
const face = (p, x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
/** ช่องเกล็ดยาวกรอบอะลูมิเนียม n ช่อง */
function louvres(q, L, y0, y1, n){
  q.span('coD', 0, L, y0, y1, 0, .012); for(let y = y0 + .07; y < y1 - .04; y += .085) q.put('coA', new THREE.BoxGeometry(L, .008, .1), V(L / 2, y, .07), Q(.55, 0, 0));
  for(let k = 0; k <= n; k++){ const x = Math.min(L - .03, Math.max(.03, k * L / n)); q.rbox('coA', x - .03, x + .03, y0, y1, .02, .135, .006); } for(const y of [y0, y1 - .06]) q.rbox('coA', 0, L, y, y + .06, .02, .14, .006);
}

/** ชิ้นส่วนรอบทางเข้า (ระดับจริงหลังยกอาคารแล้ว)
 *  d = {x0,gx1,ox,Z,ZN,cw, ly,fz,lb,sx,st,sd, gz,gw,h, va,vb,ve, ys, cz}  gx1 = ผนังประตูทางเข้า, ox = ขอบซ้ายบันไดหน้า, gw = กว้างกระจกห้อง รปภ., h = ฝ้า, ys = ใต้พื้นยื่น, cz = แนวเสากันสาด */
export function buildEntrance({ TF }, root, d){
  const p = new THREE.Group(); p.userData.up = 1; root.add(p);
  const { x0, gx1, ox, Z, ZN, cw, ly, fz, lb, sx, st, sd, gz, ge, gw, h, va, vb, ve, ys, cz } = d, r = seq(1291);
  { const q = TF.begin();
    // จมูกบันได: แผ่นหินยื่นพ้นลูกตั้ง
    for(let k = 0; k <= 5; k++){ const y = ly - k * st, e = fz + k * sd, a = k ? ox : sx - .022, s = sx - k * sd; q.rbox('enG', a, gx1, y - .03, y + .003, e - .2, e + .022, .006); q.rbox('enG', s - .022, s + .2, y - .03, y + .003, lb, fz + (k ? 0 : .022), .006); }
    // ช่องเกล็ดยาวเหนือปากช่องเว้า และแถบอะลูมิเนียมใต้เกล็ด
    q.rbox('coT', x0 - .02, gx1, h - .02, h + .08, Z - .05, Z + .15, .008); q.span('coT', x0 - .15, x0 + .02, h - .02, h + .08, lb, Z + .15);
    // รอยต่อแผ่นใต้พื้นยื่น
    for(let x = x0 - cw + 1.4; x < gx1; x += 1.45) q.span('coJ', x - .006, x + .006, ys - .024, ys - .019, Z, Z + cw); q.span('coJ', x0 - cw, gx1, ys - .024, ys - .019, Z + .95, Z + .962); for(let z = lb + 1.2; z < Z; z += 1.4) q.span('coJ', x0 - cw, x0, ys - .024, ys - .019, z - .006, z + .006);
    // ฝ้าช่องเว้า: แผ่นเทาน้ำเงินหน้าห้อง รปภ. คราบ และไฟดาวน์ไลต์
    q.span('enB', x0, gx1 - 1.0, h - .03, h - .012, gz + .06, gz + 1.25); for(let x = x0 + 1.2; x < gx1 - 1.1; x += 1.2) q.span('coJ', x - .005, x + .005, h - .032, h - .03, gz + .06, gz + 1.25);
    pic(q, 'coG', gx1 - x0, Z - gz, V((x0 + gx1) / 2, h - .016, (Z + gz) / 2), Q(PI / 2, 0, 0), 0, 1, .5, 1);
    for(const z of [gz + 1.9, gz + 3.0, gz + 4.1]) for(const x of [x0 + .7, x0 + 2.2, x0 + 3.7, x0 + 5.1]){ q.rod('zinc', V(x, h - .012, z), V(x, h - .028, z), .088, 22); q.rod('dark', V(x, h - .027, z), V(x, h - .0295, z), .068, 20); q.rod('coL', V(x, h - .029, z), V(x, h - .031, z), .04, 16); }
    // ผนังข้างประตู: ที่กดเจลล้างมือ
    q.rbox('ivory', gx1 - .1, gx1, ly + 1.16, ly + 1.42, va - .42, va - .3, .012); q.rbox('dark', gx1 - .104, gx1 - .02, ly + 1.1, ly + 1.17, va - .4, va - .32, .008); q.rbox('coT', gx1 - .16, gx1, ly + .98, ly + .995, va - .44, va - .28, .003);
    // กล่องลังวางหน้ากระจก
    const box = (a, b, y0, y1, c, e, t = 0) => { q.put('enK', new THREE.BoxGeometry(b - a, y1 - y0, e - c), V((a + b) / 2, y0 + (y1 - y0) / 2, (c + e) / 2), Q(0, t, 0)); }, X = gx1 - .08;
    box(X - .4, X, ly, ly + .34, vb + .72, vb + 1.14, .06); box(X - .46, X - .02, ly, ly + .4, vb + 1.2, vb + 1.78); box(X - .42, X - .04, ly, ly + .38, vb + 1.84, vb + 2.22, -.08); box(X - .38, X - .03, ly + .34, ly + .6, vb + .78, vb + 1.12, -.1); box(X - .4, X - .04, ly + .4, ly + .7, vb + 1.28, vb + 1.72, .05);
    for(const [z, y, a] of [[vb + 1.27, ly + .74, .9], [vb + 1.73, ly + .75, -.8]]) q.put('enK', new THREE.BoxGeometry(.34, .006, .13), V(X - .22, y, z), Q(a, .05, 0));   // ฝากล่องเปิดอ้า
    // เก้าอี้ไม้ซ้อนกันในมุมเว้าข้างห้อง รปภ. พนักพิงชิดกระจกข้าง หันหน้าไปทางตะวันออก (-x)
    { const x = x0 + ge - .3, z = (lb + gz) / 2 + .06; for(let k = 0; k < 3; k++) q.rbox('enW', x - .21, x + .21, ly + .43 + k * .05, ly + .455 + k * .05, z - .2, z + .2, .008); for(const a of [-.19, .19]){ for(const b of [-.18, .18]) q.rbox('enW', x + a - .018, x + a + .018, ly, ly + (a > 0 ? .95 : .43), z + b - .018, z + b + .018, .005); } for(const y of [.68, .86]) q.rbox('enW', x + .18, x + .2, ly + y, ly + y + .07, z - .18, z + .18, .006); }
    // ผนังหน้าอาคารถัดจากบันได: ร่องแผ่นผนัง คราบ ป้ายห้ามสูบบุหรี่ เต้ารับ ถังขยะ
    const W = ZN + .03; for(const y of [1.0, 2.1]) q.span('coJ', gx1, gx1 + 2.55, y - .007, y + .007, W, W + .004); for(const x of [gx1 + 1.0, gx1 + 2.0]) q.span('coJ', x - .007, x + .007, 0, 3, W, W + .004); pic(q, 'coG', 2.6, 3, V(gx1 + 1.3, 1.5, W + .006), Q(0, 0, 0), 0, .5, .05, .6);
    for(const y of [1.55, 2.65]) q.span('coJ', gx1 - .004, gx1, y - .007, y + .007, ve, ZN); pic(q, 'coG', ZN - ve, 4.6, V(gx1 - .006, 2.4, (ve + ZN) / 2), Q(0, -PI / 2, 0), .5, .9, .2, .8);
    pic(q, 'enS', .22, .33, V(gx1 + .5, 1.72, W + .012)); q.rbox('ivory', gx1 + .2, gx1 + .3, 1.4, 1.5, W, W + .035, .006); q.rod('coT', V(gx1 + .25, 1.5, W + .015), V(gx1 + .25, 2.9, W + .015), .01, 8);
    { const x = gx1 + .72, z = W + .34; q.put('enD', new THREE.CylinderGeometry(.3, .24, .68, 4, 1).rotateY(PI / 4), V(x, .36, z)); q.rbox('enD', x - .235, x + .235, .69, .75, z - .235, z + .235, .02); q.rbox('coK', x - .19, x + .19, .75, .87, z - .19, z + .19, .055); q.span('dark', x - .12, x + .12, .77, .83, z + .188, z + .194); }
    // กันสาด: แผ่นปิดข้างรูปสามเหลี่ยม จันทัน แป และฐานปูนโคนเสา
    { const sh = new THREE.Shape([[ZN + .02, 3.24], [cz + .08, 3.0], [cz + .08, 2.6], [ZN + .02, 2.72]].map(([a, b]) => new THREE.Vector2(a, b))); q.put('coA', new THREE.ExtrudeGeometry(sh, { depth: .02, bevelEnabled: false }).rotateY(-PI / 2), V(gx1 + .06, 0, 0)); }
    for(const x of d.posts){ q.rod('white', V(x, .1, cz), V(x, 2.93, cz), .046, 16); q.rbox('coC', x - .15, x + .15, -.02, .2, cz - .15, cz + .15, .015); q.rod('coR', V(x, 3.14, ZN), V(x, 2.92, cz), .025, 8); }
    for(const k of [.25, .55, .85]) q.span('coR', gx1 + .05, d.xb, 3.12 - k * .24, 3.155 - k * .24, ZN + k * (cz - ZN) - .02, ZN + k * (cz - ZN) + .02);
    // พื้นกระเบื้องหน้าบันได และขอบคันหินมน
    const zc = 71.1, xa = x0 - cw, xc = gx1 + 1.1, z1 = fz + 5 * sd; for(const [a, b, c, e] of [[xa, xc, z1, zc], [xc, -10.55, ZN, zc - .5]]) q.put('enP', new THREE.PlaneGeometry(b - a, e - c), V((a + b) / 2, .024, (c + e) / 2), Q(-PI / 2, 0, 0));
    for(let x = xa; x < xc - .1; x += .9) q.rbox('coC', x, Math.min(xc, x + .9) - .012, -.05, .085 + r() * .012, zc, zc + .2, .05);
    q.end(p); }
  for(const [x, z, ry, L, n] of [[x0, Z + .01, 0, gx1 - x0, 6], [x0 - .01, lb, -PI / 2, Z - lb, 5]]){ const g = face(p, x, 0, z, ry), q = TF.begin(); louvres(q, L, h + .08, ys - .02, n); q.end(g); }

  // ห้อง รปภ.: กรอบอะลูมิเนียม แผงทึบด้านล่าง กระจกเขียวใส ช่องติดต่อมีชั้นวาง ประกาศติดกระจก
  const frame = (q, L, n, H) => { for(let k = 0; k <= n; k++){ const x = k * L / n; q.rbox('coA', x - .032, x + .032, 0, H, -.045, .045, .006); } for(const y of [.03, .54, 1.83, 2.27, H - .035]) q.rbox('coA', 0, L, y - .03, y + .03, -.04, .04, .006); q.span('white', 0, L, .05, .52, -.012, .012); q.span('enT', 0, L, .56, H - .06, -.005, .005); };
  { const g = face(p, x0 + ge, ly, gz, 0), q = TF.begin(), w = gw / 4, H = h - ly - .012; frame(q, gw, 4, H);
    q.rbox('coA', w - .06, 3 * w + .06, 1.0, 1.035, -.16, .3, .008); for(const x of [w + .04, 2 * w, 3 * w - .04]) q.put('coA', new THREE.BoxGeometry(.02, .02, .34), V(x, .9, .14), Q(-.6, 0, 0));   // ชั้นวางหน้าช่องติดต่อ
    q.rbox('coA', w, 3 * w, 1.33, 1.375, -.04, .042, .006); for(const x of [1.5 * w, 2.5 * w]) q.rbox('coA', x - .02, x + .02, 1.035, 1.34, -.04, .042, .005);
    for(const [x, k] of [[1.62 * w, 4], [2.68 * w, 3]]){ q.rbox('dark', x + .06, x + .4, 1.04, 1.3, .05, .065, .004); note(q, k, x + .23, 1.17, .067, .3, .22); }
    for(let i = 0; i < 4; i++) for(const s of [0, 1]) note(q, 3 + (i + s) % 2 * 4, (1.14 + s) * w + i * .235, 1.575, .009, .2, .28);
    for(const [k, x, y] of [[7, .52, 1.42], [1, .75, 1.42], [3, .52, 1.1], [7, .75, 1.12], [2, .52, .8]]) note(q, k, x, y, .009, .21, .29, (k - 3) * .006); note(q, 1, .64, 1.69, .009, .26, .18);
    for(const [k, x, y, a, b] of [[5, .2, 1.68, .22, .16], [2, .14, 1.42, .2, .28], [7, .38, 1.42, .2, .28], [6, .78, 1.36, .28, .5]]) note(q, k, 3 * w + x, y, .009, a, b);
    for(const k of [1, 2, 3]) q.rbox('dark', k * w - .02, k * w + .02, 2.14, 2.24, .045, .08, .006);
    for(const x of [1.1, 3.1]){ q.rbox('white', x - .62, x + .62, H - .05, H - .012, -1.6, -1.15, .006); q.span('coL', x - .57, x + .57, H - .054, H - .05, -1.55, -1.2); for(let k = -5; k < 6; k++) q.span('zinc', x + k * .1 - .003, x + k * .1 + .003, H - .066, H - .053, -1.55, -1.2); }   // โคมตะแกรงในห้อง
    q.end(g); }
  { const g = face(p, x0 + ge, ly, lb + .02, -PI / 2), q = TF.begin(); frame(q, gz - lb - .02, 2, h - ly - .012); q.end(g); }
  // กระจกข้างประตู: ม่านเขียวสองช่องขวา กระดานปิดเทปช่องแรก ป้ายบนผนัง
  { const g = face(p, gx1, ly, vb, -PI / 2), q = TF.begin(), L = ve - vb, w = L / 3, n = 90, H = 2.42, c = new THREE.PlaneGeometry(2 * w - .06, H, n, 1), A = c.attributes.position; for(let i = 0; i < A.count; i++) A.setZ(i, .035 * Math.sin(A.getX(i) * 34) + .012 * Math.sin(A.getX(i) * 11)); c.computeVertexNormals(); q.put('enV', c, V(2 * w, H / 2 + .05, -.3));
    for(const x of [w, 2 * w]) q.rod('coA', V(x, H + .08, -.3), V(x + w, H + .08, -.3), .012, 8);
    q.rbox('ivory', .14, w - .12, .78, 1.62, .05, .066, .004); for(const [a, b] of [[.14, .78], [w - .12, .78], [.14, 1.62], [w - .12, 1.62]]) q.span('enC', a - .05, a + .05, b - .03, b + .03, .066, .068); q.end(g); }
}
/** ประกาศบนบานประตูทางเข้า (บานอยู่บนระนาบ x = 0 หันออก -x, ขอบบาน lo..hi ตามแกน z) */
export function doorNotices({ TF }, root, lo, hi, y, s){
  const g = face(root, -.026, y, lo, -PI / 2), q = TF.begin(), w = hi - lo;
  if(s > 0){ note(q, 0, w * .5, 1.5, 0, .24, .17); note(q, 4, w * .48, 1.12, 0, .3, .22); note(q, 3, w * .42, .86, 0); } else { note(q, 1, w * .3, 1.46, 0, .24, .2); note(q, 7, w * .28, 1.14, 0, .2, .28); note(q, 3, w * .55, 1.14, 0, .2, .28); note(q, 5, w * .5, .82, 0, .24, .24, .05); }
  q.end(g);
}
