// หน้าโรงอาหาร (ผนังทิศตะวันตก) แบบรูปถ่าย: กันสาดคอนกรีตเสากลม บันไดติดเทปเหลืองดำ ประตูกระจกตาราง ทางลาดในช่องข้างตึก หน้าต่างชั้นบนใต้ชายคา กล่องชั้นบนยื่นฝั่งใต้
//   แกนท้องถิ่น: x = ระยะจากผนังตึก Call Center ไปทางทิศใต้  +z = ออกหาทางเดิน (z 0 = แนวเสา)  ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น cn)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const FONT = 'Tahoma,"Noto Sans Thai",sans-serif';

/** ระยะหลัก (เมตร) ใช้ร่วมกับก้อนอาคารใน createSimulation.js */
export const CAN = { wall: 2.85, back: 3.0, pass: 2.8, passD: 9.95, fl: .75, hall: [4.0, 8.3], hallD: 6.5, door: 6.06, s0: 1.75, s1: .55, stair: [3.6, 9.5], cols: [3.46, 9.96], box: 15.9, y1: 3.75, roof: 7.8 };

// ───────── ลายผิว ─────────
/** กระเบื้องพื้นสีน้ำตาลเทา 4×4 แผ่น (1 ภาพ = 1.2 ม.) */
export const canTile = (cv) => cv(512, 512, (c, w) => { const r = seq(77); c.fillStyle = '#7f786d'; c.fillRect(0, 0, w, w); for(let i = 0; i < 4; i++) for(let j = 0; j < 4; j++){ const k = r() * 14; c.fillStyle = `rgb(${168 + k | 0},${160 + k | 0},${146 + k | 0})`; c.fillRect(i * 128 + 1.5, j * 128 + 1.5, 125, 125); } for(let i = 0; i < 3000; i++){ c.fillStyle = r() < .6 ? 'rgba(70,60,48,.07)' : 'rgba(255,250,240,.08)'; const q = 1 + r() * 6; c.fillRect(r() * w, r() * w, q, q); } });
/** เทปกันลื่นเหลืองดำ */
export const canTape = (cv) => cv(512, 32, (c, w, h) => { c.fillStyle = '#d9a514'; c.fillRect(0, 0, w, h); c.fillStyle = '#17181a'; for(let x = -32; x < w; x += 42.67){ c.beginPath(); c.moveTo(x, h); c.lineTo(x + 21, h); c.lineTo(x + 45, 0); c.lineTo(x + 24, 0); c.fill(); } });
/** พื้นทางลาดคอนกรีตเซาะร่องก้างปลาช่วงล่าง (ล่างภาพ = ตีนลาด) */
export const canRamp = (cv) => cv(256, 1024, (c, w, h) => { const r = seq(319); c.fillStyle = '#77736a'; c.fillRect(0, 0, w, h); for(let i = 0; i < 5000; i++){ c.fillStyle = r() < .55 ? 'rgba(40,36,30,.09)' : 'rgba(220,212,196,.07)'; const q = 1 + r() * 9; c.fillRect(r() * w, r() * h, q, q * 2); } c.strokeStyle = 'rgba(205,198,182,.75)'; c.lineWidth = 4; for(let y = h * .5; y < h + 90; y += 36){ c.beginPath(); c.moveTo(0, y); c.lineTo(w / 2, y - 84); c.lineTo(w, y); c.stroke(); } });
/** คราบน้ำซึมสนิมใต้พื้น (พื้นใส) */
export const canRust = (cv) => cv(512, 256, (c, w, h) => { const r = seq(1553); c.clearRect(0, 0, w, h); for(let i = 0; i < 70; i++){ const x = w * (.12 + r() * .76), y = h * (.25 + r() * .5), R = 8 + r() * 46, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${r() < .6 ? '112,66,34' : '74,60,48'},${.08 + r() * .2})`); g.addColorStop(1, 'rgba(112,66,34,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); } c.strokeStyle = 'rgba(60,42,30,.45)'; for(let i = 0; i < 9; i++){ c.lineWidth = 1 + r() * 2; let x = r() * w * .4, y = h * (.3 + r() * .4); c.beginPath(); c.moveTo(x, y); for(let j = 0; j < 7; j++) c.lineTo(x += r() * 50, y += (r() - .5) * 26); c.stroke(); } });
/** ป้ายประกาศ: ซ้าย = ห้ามสูบบุหรี่ กลาง = ป้ายเล็ก ขวา = ประกาศบนกระจก */
export const canSign = (cv) => cv(768, 512, (c) => { const P = (x, w, h) => { c.fillStyle = '#f2f1ec'; c.fillRect(x, 0, w, h); c.strokeStyle = '#b9b7b0'; c.lineWidth = 3; c.strokeRect(x + 1, 1, w - 2, h - 2); }, no = (x, y, R) => { c.strokeStyle = '#c4242c'; c.lineWidth = R * .2; c.beginPath(); c.arc(x, y, R, 0, 7); c.moveTo(x - R * .7, y - R * .7); c.lineTo(x + R * .7, y + R * .7); c.stroke(); c.fillStyle = '#33373a'; c.fillRect(x - R * .6, y - R * .1, R * 1.2, R * .2); };
  c.textBaseline = 'middle'; P(0, 330, 512); no(72, 84, 48); c.fillStyle = '#c4242c'; c.font = `700 40px ${FONT}`; c.fillText('ห้ามสูบบุหรี่', 134, 62, 184); c.font = `600 25px ${FONT}`; c.fillText('บริเวณโรงอาหาร', 134, 108, 184); c.fillStyle = '#2f6fb5'; c.fillRect(120, 160, 180, 66); c.beginPath(); c.moveTo(38, 170); c.lineTo(76, 170); c.lineTo(76, 206); c.lineTo(96, 206); c.lineTo(64, 238); c.lineTo(32, 206); c.lineTo(52, 206); c.fill(); c.fillStyle = '#fff'; c.font = `700 25px ${FONT}`; c.fillText('จุดสูบบุหรี่', 134, 194, 160); for(let i = 0; i < 3; i++){ c.fillStyle = ['#77806f', '#8a8478', '#6d7a80'][i]; c.fillRect(24 + i * 96, 266, 88, 92); } c.fillStyle = '#8b9092'; for(let i = 0; i < 5; i++) c.fillRect(30, 384 + i * 22, 270 - i * 24, 6);
  P(340, 200, 256); no(400, 84, 36); no(480, 84, 36); c.fillStyle = '#6a5a4a'; c.font = `600 26px ${FONT}`; c.textAlign = 'center'; c.fillText('ไม่สูบบุหรี่', 440, 176, 170); P(550, 210, 300); c.fillStyle = '#c4242c'; c.font = `700 34px ${FONT}`; c.fillText('ประกาศ', 655, 44, 180); c.fillStyle = '#7b8388'; for(let i = 0; i < 8; i++) c.fillRect(574, 84 + i * 25, 160 - (i % 3) * 26, 7); P(340, 200, 256); no(400, 84, 36); no(480, 84, 36); c.fillStyle = '#6a5a4a'; c.font = `600 26px ${FONT}`; c.fillText('ไม่สูบบุหรี่', 440, 176, 170); });
/** ตะแกรงระบายน้ำเหล็กสนิม */
export const canGrate = (cv) => cv(256, 128, (c, w, h) => { c.fillStyle = '#15120f'; c.fillRect(0, 0, w, h); c.fillStyle = '#5e4a3c'; for(let x = 0; x < w; x += 16) c.fillRect(x, 0, 8, h); c.fillRect(0, 0, w, 9); c.fillRect(0, h - 9, w, 9); c.fillRect(0, h / 2 - 4, w, 8); });

// ───────── เครื่องมือสร้าง ─────────
const rect = (S, a, b, c, d) => { S.moveTo(a, c); S.lineTo(b, c); S.lineTo(b, d); S.lineTo(a, d); S.closePath(); return S; };
const shape = (O, H) => { const S = rect(new THREE.Shape(), ...O); for(const h of H) S.holes.push(rect(new THREE.Path(), ...h)); return S; };
/** แผ่นภาพ ใช้ลายช่วง [u0,u1]×[v0,v1] */
const pic = (q, m, w, h, p, rot, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => { const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, u0 + (u1 - u0) * U.getX(i), v0 + (v1 - v0) * U.getY(i)); q.put(m, g, p, rot); };
const quad = (q, m, P, u = 1, v = 1) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); q.put(m, g); };
/** ผนังเจาะช่อง หนา .15 ผิวหน้าที่ z พร้อมคราบ */
function wall(q, m, O, H, z){ q.put(m, new THREE.ExtrudeGeometry(shape(O, H), { depth: .15, bevelEnabled: false }), V(0, 0, z - .15)); const g = new THREE.ShapeGeometry(shape(O, H)), P = g.attributes.position, U = g.attributes.uv; for(let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 11, P.getY(i) / 22); q.put('mfT', g, V(0, 0, z + .004)); }
/** กรอบอะลูมิเนียม X, Y = แนวเส้น */
function frame(q, X, Y, z, w = .026){ const a = X[0], b = X[X.length - 1], c = Y[0], d = Y[Y.length - 1]; for(const x of X){ const s = x === a ? w : x === b ? -w : 0; q.span('cnA', x + s - w, x + s + w, c, d, z - .03, z + .045); } for(const y of Y){ const s = y === c ? w : y === d ? -w : 0; q.span('cnA', a, b, y + s - w, y + s + w, z - .03, z + .038); } }
const pane = (q, m, a, b, c, d, z) => q.put(m, new THREE.PlaneGeometry(b - a, d - c), V((a + b) / 2, (c + d) / 2, z));
/** ก้อนลาด: ผิวบนจาก (x0,y0) ถึง (x1,y1) ตามแกน ax ('x'|'z') กว้าง [a,b] */
function wedge(q, m, ax, s0, y0, s1, y1, a, b){ const S = new THREE.Shape([[s0, 0], [s1, 0], [s1, y1], [s0, y0]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(S, { depth: b - a, bevelEnabled: false }); if(ax === 'x') q.put(m, g, V(0, 0, a)); else q.put(m, g, V(b, 0, 0), Q(0, -PI / 2, 0)); }
/** ราวสแตนเลสบนกำแพงเตี้ย ผ่านจุด P */
function rail(q, P, h, n){ for(let i = 1; i < P.length; i++){ const a = P[i - 1], b = P[i]; q.rod('zinc', a, b, .024, 10); const k = Math.max(1, Math.round(a.distanceTo(b) / n)); for(let j = i > 1 ? 1 : 0; j <= k; j++){ const p = a.clone().lerp(b, k === 1 && !j ? .08 : j / k * .985 + .005); q.rod('zinc', p.clone().add(V(0, -h, 0)), p, .015, 8); } } }

/** สร้างหน้าโรงอาหาร  end = ปลายกล่องชั้นบน, ge = ปลายผนังชั้นล่าง (ฝั่งใต้), top = ระดับดาดฟ้า */
export function buildCanteen({ TF }, root, { end, ge, top }){
  const q = TF.begin(), { pass, passD, fl, hall, hallD, door, s0, s1, stair, cols, box, y1, roof } = CAN, W = -CAN.wall, G = W - .1, yb = 4.45;
  const drip = (a, b, y0, h, z) => quad(q, 'mfS', [[a, y0, z], [b, y0, z], [b, y0 + h, z], [a, y0 + h, z]], (b - a) / 4, 1), light = (x, y, z, R = .085) => { q.rod('cnA', V(x, y + .01, z), V(x, y - .012, z), R, 20); q.rod('cnO', V(x, y, z), V(x, y - .015, z), R * .72, 16); };

  // ── ผนังชั้นล่างและชั้นบน ──
  const hx = [door - 1.8, door - 1, door, door + 1, door + 1.8], hy = [fl, 1.75, 2.75, 3.45], wx = [9.4, 10.7, 12, 13.3, 14.6], wy = [1.72, 2.58, 3.42], uy = [4.95, 6.2, 6.95], U1 = [.3, 1.05, 2.87], U2 = [3.6, 4.78, 5.95, 7.12, 8.3], U3 = [9.1, 10.28, 11.45, 12.62, 13.8];
  wall(q, 'cnW', [pass, ge, 0, 4.15], [[hx[0], hx[4], fl, hy[3]], [wx[0], wx[4], wy[0], wy[2]]], W);
  wall(q, 'cnW', [0, box, 4.15, roof], [U1, U2, U3].map(u => [u[0], u[u.length - 1], uy[0], uy[2]]), W);
  // กระจกโถง (บานกลางเป็นประตูเลื่อน อยู่ใน ccWalk)
  for(const x of hx) q.span('cnA', x - .03, x + .03, x === door ? 2.75 : hy[0], hy[3], G - .03, G + .04); for(const y of [2.75, 3.42]) q.span('cnA', hx[0], hx[4], y - .03, y + .03, G - .03, G + .04); for(const [a, b] of [[hx[0], hx[1]], [hx[3], hx[4]]]) for(const y of [.78, 1.75]) q.span('cnA', a, b, y - .03, y + .03, G - .03, G + .036);
  for(let i = 0; i < 4; i++){ pane(q, 'cnV', hx[i], hx[i + 1], 2.75, 3.45, G); if(i === 0 || i === 3) pane(q, 'cnV', hx[i], hx[i + 1], fl, 2.75, G); }
  // ภายในโถง: พื้น ผนังหลังมีเกล็ด โต๊ะ เก้าอี้ เคาน์เตอร์ โคมฝ้า
  q.span('cnT', hall[0], hall[1], fl - .05, fl, -hallD, W); q.span('cnI', hall[0], hall[1], fl, 3.5, -hallD, -hallD + .03); for(let y = 1.1; y < 2.7; y += .13) q.put('cnA', new THREE.BoxGeometry(1.7, .1, .012), V(5.0, y, -hallD + .07), Q(.5, 0, 0)); q.span('cnK', 6.3, 8.2, fl, fl + .95, -hallD + .05, -hallD + .65); q.span('cnA', 6.25, 8.25, fl + .95, fl + 1.0, -hallD + .02, -hallD + .7);
  for(const x of [5.0, 7.3]){ q.rbox('ivory', x - .6, x + .6, fl + .72, fl + .75, -5.3, -4.6, .01); for(const a of [-.5, .5]) for(const z of [-5.2, -4.7]) q.rod('zinc', V(x + a, fl, z), V(x + a, fl + .72, z), .015, 8); for(const a of [-.3, .3]) for(const [z, s] of [[-4.3, 1], [-5.6, -1]]){ q.rbox('cnB', x + a - .2, x + a + .2, fl + .43, fl + .46, z - .2, z + .2, .01); q.rbox('cnB', x + a - .2, x + a + .2, fl + .5, fl + .85, z + s * .19, z + s * .215, .01); for(const u of [-.17, .17]) for(const v of [-.17, .17]) q.rod('zinc', V(x + a + u, fl, z + v), V(x + a + u, fl + .43, z + v), .009, 6); } }
  for(const x of [5.0, 7.2]) for(const z of [-3.9, -5.4]) q.span('coL', x - .55, x + .55, 3.47, 3.495, z - .12, z + .12);
  // หน้าต่างขายอาหาร: ช่องแสงบน 2 บาน บานเลื่อนล่าง 4 บาน (คู่กลางฝ้า) ประกาศสองข้าง
  frame(q, [wx[0], wx[2], wx[4]], wy, G); pane(q, 'cnG', wx[0], wx[4], wy[1], wy[2], G); for(let i = 0; i < 4; i++){ const f = i === 1 || i === 2, z = G + (f ? .012 : 0); pane(q, f ? 'cnF' : 'cnG', wx[i], wx[i + 1], wy[0], wy[1], z); for(const x of [wx[i] + .02, wx[i + 1] - .02]) q.span('cnA', x - .02, x + .02, wy[0], wy[1], z - .01, z + .03); }
  q.rbox('cnA', wx[0] - .04, wx[4] + .04, wy[0] - .05, wy[0], W - .1, W + .05, .006); for(const x of [wx[0] + .2, wx[4] - .2]) pic(q, 'cnN', .2, .286, V(x, 2.2, G + .02), Q(0, 0, 0), 550 / 768, 760 / 768, 1 - 300 / 512, 1);
  // หน้าต่างชั้นบน: ช่องกระจกฟ้าฝั่งเหนือ และแถวหน้าต่างมีม่านม้วนช่องบน
  frame(q, U1, [uy[0], 5.95, uy[2]], G); pane(q, 'cnU', U1[0], U1[2], uy[0], uy[2], G);
  for(const X of [U2, U3]){ frame(q, [X[0], X[2], X[4]], uy, G); pane(q, 'cnF', X[0], X[4], uy[1] + .16, uy[2], G); pane(q, 'cnG', X[0], X[4], uy[0], uy[1] + .16, G - .004); for(const i of [1, 3]){ q.span('cnJ', X[i] - .012, X[i] + .012, uy[1], uy[2], G, G + .02); q.span('cnA', X[i] - .024, X[i] + .024, uy[0], uy[1], G, G + .03); } }
  // สวิตช์ ป้ายห้ามสูบบุหรี่ ป้ายชื่อห้อง
  { const y = 2.28; pic(q, 'cnN', .3, .465, V(3.62, y, W + .012), Q(0, 0, 0), 0, 330 / 768, 0, 1); pic(q, 'cnN', .3, .25, V(3.62, y - .37, W + .012), Q(0, 0, 0), 340 / 768, 540 / 768, .5, 1); q.rbox('cnK', 3.26, 3.38, 1.9, 1.98, W, W + .02, .004); q.rbox('ivory', 3.29, 3.35, 1.92, 1.96, W + .015, W + .026, .003); q.rbox('ivory', 3.98, 4.2, 2.24, 2.32, W, W + .016, .004); }

  // ── กันสาด: พื้นหนา ขอบปูนเป็นราวกันตกชั้นบน ช่วงเสายื่นออก 1 ม. ──
  const cx = [cols[0] - .26, cols[1] + .12], zn = -.3, zs = .7, zl = -1.5; q.span('cnS', 0, cx[0], y1, 4.15, W, zn - .02); q.span('cnS', cx[0], cx[1], y1, 4.15, W, zs - .02); q.span('cnS', cx[1], box, y1, 4.15, W, zl - .02);
  const fas = (a, b, c, d) => q.rbox('cnC', a, b, y1 - .03, yb, c, d, .012); fas(0, cx[0] + .1, zn - .18, zn); fas(cx[0], cx[0] + .18, zn - .18, zs); fas(cx[0], cx[1], zs - .18, zs); fas(cx[1] - .18, cx[1], zl - .18, zs); fas(cx[1] - .1, box, zl - .18, zl);
  drip(0, cx[0], y1 - .02, yb - y1, zn + .006); drip(cx[0], cx[1], y1 - .02, yb - y1, zs + .006); drip(cx[1], box, y1 - .02, yb - y1, zl + .006); quad(q, 'mfS', [[cx[0] - .006, y1, zn], [cx[0] - .006, y1, zs], [cx[0] - .006, yb, zs], [cx[0] - .006, yb, zn]].reverse(), .3, -1);
  for(const [i, x] of cols.entries()){ q.rbox('cnS', x - .13, x + .13, 3.46, y1 + .01, W, .12, .01); q.rod('cnP', V(x, 0, 0), V(x, y1, 0), .2, 32); q.rod('cnJ', V(x, 0, 0), V(x, .04, 0), .206, 32); if(!i) for(const s of [-1, 1]) pic(q, 'cnX', 2.3, .3, V(x + s * .137, 3.6, -1.4), Q(0, s * PI / 2, 0)); pic(q, 'cnX', 2.0, .9, V(x + (i ? -.6 : .5), y1 - .006, i ? .1 : -1.9), Q(PI / 2, 0, i ? .2 : -.1)); }
  for(const x of [4.6, 6.3, 8.0]) for(const z of [-2.1, -.6]) light(x, y1, z); for(const [x, z] of [[1.6, -.9], [1.6, -2.1], [11.4, -2.1], [13.6, -2.1], [1.9, -4.4], [1.9, -6.6]]) light(x, y1, z);
  // ── ชายคาชั้นบน: ฝ้า คาน ขอบปูนใหญ่ โคมกลม ──
  const zr = -1.5; q.span('cnS', 0, box, roof, top, W - .1, zr - .02); q.rbox('cnC', 0, box, roof - .3, top + .1, zr - .2, zr, .012); drip(0, box, roof - .3, top + .1 - roof + .3, zr + .006); for(const x of [3.25, 8.7, 14.2]) q.rbox('cnS', x - .15, x + .15, roof - .3, roof + .01, W, zr - .1, .01);
  for(const x of [5.6, 7.4, 10.4, 12.4]){ q.rod('cnS', V(x, roof, -2.0), V(x, roof - .1, -2.0), .07, 16); q.rod('cnO', V(x, roof - .1, -2.0), V(x, roof - .104, -2.0), .055, 14); } q.wire('cnJ', [V(1.7, roof - .01, -1.75), V(1.75, roof - .03, -2.3), V(1.75, roof - .35, -2.6)], .012);

  // ── กล่องชั้นบนฝั่งใต้: ยื่นออก ช่องเว้ามืดมีหน้าต่าง ──
  { const zf = -1.35, r0 = box + .75, r1 = 21, ya = 4.4, yc = 7.25, yt = top + .45; q.span('cnL', box, r0, y1, yt, W - .15, zf); q.span('cnL', r1, end, y1, yt, W - .15, zf); q.span('cnL', r0, r1, y1, ya, W - .15, zf); q.span('cnL', r0, r1, yc, yt, W - .15, zf); q.span('cnD', r0, r1, ya, yc, W - .1, W + .01); q.span('cnD', r1 - .01, r1 + .001, ya, yc, W, zf - .02);
    const X = [r0 + .5, r0 + 1.7, r0 + 2.9, r1 - .3]; frame(q, X, [ya + .5, yc - .35], W + .05); pane(q, 'cnG', X[0], X[3], ya + .5, yc - .35, W + .04); quad(q, 'mfT', [[r1, y1, zf + .004], [end, y1, zf + .004], [end, yt, zf + .004], [r1, yt, zf + .004]], .32, .25); drip(box, end, yt - .9, .9, zf + .007); q.rbox('cnS', box, end, yt - .02, yt + .06, W - .15, zf + .03, .01); q.rod('cnS', V(16.4, y1 - .1, -1.7), V(20.6, y1 - .1, -1.7), .05, 12); }

  // ── ชานและบันได ──
  const tr = (s0 - s1) / 4, [a0, a1] = stair, T0 = 17, T1 = 23.2; q.span('cnT', pass + .02, T0, 0, fl, W, -s0); q.span('cnD', pass - .02, pass + .001, 0, 1.55, W, -1.9); q.span('cnD', pass - .02, pass + .001, 0, .79, -1.9, -s1 + .03); for(let k = 1; k < 5; k++) q.span('cnT', a0, a1, 0, fl - k * .15, -s0 - .02, -s0 + k * tr);
  for(let k = 0; k < 5; k++){ const y = fl - k * .15, z = -s0 + k * tr; q.span('cnE', a0, a1, y - .018, y + .003, z - .03, z + .006); for(const x of [4.55, 7.45]) pic(q, 'cnY', 1.05, .05, V(x + .5 + (k % 2) * .06, y - .03, z + .0085), Q(0, 0, 0)); }
  q.rbox('cnM', door - .95, door + .95, fl, fl + .014, W + .08, W + .95, .005);
  // กำแพงข้างบันไดฝั่งทางลาด: ช่วงสูงมีราว ช่วงเตี้ยนั่งได้
  q.span('cnW', pass, pass + .2, 0, 1.553, W, -1.897); q.rbox('cnE', pass, a0, 0, .8, -1.95, -s1 + .04, .012); rail(q, [V(pass + .1, 1.76, W + .05), V(pass + .1, 1.76, -1.95)], .21, .8);
  // กำแพงชานฝั่งใต้ กระบะต้นไม้ และทางลาดลงปลายใต้
  q.rbox('cnE', a1, a1 + .6, 0, .8, -1.95, -s1 + .04, .012); q.span('cnW', a1, T0, 0, 1.35, -1.92, -1.72); q.span('cnJ', a1 - .004, a1 + .012, fl, 1.352, -1.92, -1.72); q.span('cnE', a1, T0, 1.35, 1.38, -1.94, -1.7); wedge(q, 'cnT', 'x', T0, fl, T1, .05, W, -1.72); wedge(q, 'cnW', 'x', T0, fl + .18, T1, .2, -1.92, -1.72);
  rail(q, [V(a1 + .08, 1.62, -1.82), V(T0, 1.62, -1.82), V(T1, 1.0, -1.82)], .8, 1.5); for(const y of [.35]) q.rod('zinc', V(T0, 1.62 - y, -1.82), V(T1, 1.0 - y, -1.82), .014, 8);
  { const r = seq(91); for(const [x, z] of [[10.7, -1.2], [11.6, -1.35], [13.2, -1.3]]) for(let i = 0; i < 9; i++){ const a = r() * 6.28, L = .45 + r() * .45, b = V(Math.cos(a) * .3, .85, Math.sin(a) * .3).normalize(); q.put('mfP', new THREE.PlaneGeometry(.055, L, 1, 1), V(x, .06, z).addScaledVector(b, L / 2), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b)); } }

  // ── ช่องข้างตึก: พื้นล่างมีตะแกรง ทางลาดขึ้นประตูบานเลื่อน ผนังทึบมีช่องแสงสูง ──
  const D = -passD, rz = -7.2, ru = 1.38; q.span('cnD', pass - .02, pass + .001, 0, y1, D, W + .001); q.span('cnD', 0, pass, 0, y1, D, D + .03); q.span('cnS', 0, pass, 3.42, y1, W - .15, W + .05);
  { const y = (z) => .06 + (fl - .06) * Math.min(1, (z + s1) / (rz + s1)); wedge(q, 'cnR0', 'z', -s1, .06, rz, fl, ru, pass - .02); quad(q, 'cnR', [[ru, y(-s1) + .004, -s1], [pass - .02, y(-s1) + .004, -s1], [pass - .02, fl + .004, rz], [ru, fl + .004, rz]]); q.span('cnR0', 0, pass, 0, fl, D, rz + .001); wedge(q, 'cnE', 'z', -s1 + .25, .1, rz, fl + .14, ru - .2, ru); }
  q.span('cnE', 0, ru, fl, fl + .14, rz - .2, rz + .001); q.put('cnQ', new THREE.PlaneGeometry(.75, .4), V(.62, .085, -1.15), Q(-PI / 2, 0, 0));
  { const F = (m, z0, z1, c, d, t) => q.span(m, pass - .02 - t, pass - .02, c, d, z0, z1), zz = [-3.35, -5.15, -6.95, -8.75]; F('cnG', zz[3], zz[0], 2.52, 3.38, .012); for(const z of zz) F('cnA', z - .03, z + .03, 2.5, 3.4, .04); for(const y of [2.52, 3.38]) F('cnA', zz[3], zz[0], y - .025, y + .025, .04); F('cnA', -9.4, -5.6, 2.33, 2.47, .16);
    F('cnA', -9.3, -7.75, fl + .02, 2.33, .05); F('cnG', -9.2, -7.85, 1.7, 2.25, .056); F('cnK', -9.2, -7.85, fl + .1, 1.62, .056); for(let z = -9.12; z < -7.9; z += .1) F('cnA', z, z + .012, fl + .1, 1.62, .062); F('gbK', -7.98, -7.92, 1.72, 1.95, .1); pic(q, 'cnN', .28, .43, V(pass - .034, 1.95, -3.75), Q(0, -PI / 2, 0), 0, 330 / 768, 0, 1); }
  q.end(root);
}
