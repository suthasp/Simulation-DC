// ผนังด้านหน้าอาคาร MSC (ทิศเหนือ ฝั่งลานจอด) แบบรูปถ่าย: ผนังแผ่นปูนมีร่องและคราบ คานขาวยาวทุกชั้น หน้าต่างกระจกสะท้อนฟ้า หอบันไดกระจก
//   ช่องท่อไอเสีย ระเบียง แผงเกล็ดบนดาดฟ้า และมุมวางคอนเดนซิ่ง   พิกัดกลุ่มอาคาร (เมตร) ระดับจริงหลังยกอาคารแล้ว   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น mf, co)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก

// ───────── ลายผิว ─────────
/** ผนังปูนฉาบทาสี รอยปาดแนวนอนจางๆ (ปูซ้ำได้) */
export const plasterCanvas = (cv) => cv(1024, 1024, (c, w) => { const r = seq(4409); c.fillStyle = '#e6e9e7'; c.fillRect(0, 0, w, w);
  for(let i = 0; i < 700; i++){ const x = r() * w, y = r() * w, L = 60 + r() * 260, a = .012 + r() * .035; c.strokeStyle = r() < .55 ? `rgba(86,98,102,${a})` : `rgba(255,255,255,${a * 2})`; c.lineWidth = 2 + r() * 9; for(const ox of [-w, 0]) { c.beginPath(); c.moveTo(x + ox, y); c.quadraticCurveTo(x + ox + L / 2, y + (r() - .5) * 26, x + ox + L, y + (r() - .5) * 14); c.stroke(); } }
  for(let i = 0; i < 9000; i++){ c.fillStyle = r() < .5 ? 'rgba(70,80,84,.05)' : 'rgba(255,255,255,.08)'; c.fillRect(r() * w, r() * w, 1 + r() * 2, 1 + r() * 2); } });
/** คราบน้ำไหลใต้ขอบคาน (พื้นใส ปูซ้ำแนวนอน 4 ม.) */
export const dripCanvas = (cv) => cv(1024, 256, (c, w, h) => { const r = seq(271); c.clearRect(0, 0, w, h); let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(70,78,78,.26)'); g.addColorStop(.12, 'rgba(70,78,78,.05)'); g.addColorStop(.85, 'rgba(70,78,78,0)'); g.addColorStop(1, 'rgba(60,66,66,.2)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 90; i++){ const x = r() * w, L = h * (.25 + r() * .75), W = 1.5 + r() * r() * 13, a = .06 + r() * .2; g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(66,70,66,${a})`); g.addColorStop(1, 'rgba(66,70,66,0)'); c.fillStyle = g; c.fillRect(x, 0, W, L); } });
/** เงาใต้คาน (พื้นใส) */
export const shadeCanvas = (cv) => cv(8, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(30,38,44,.5)'); g.addColorStop(.3, 'rgba(30,38,44,.24)'); g.addColorStop(1, 'rgba(30,38,44,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
/** ท้องฟ้าสะท้อนในกระจกสีเขียวฟ้า */
export const skyGlassCanvas = (cv) => cv(512, 1024, (c, w, h) => { const r = seq(8821), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3d4f57'); g.addColorStop(.45, '#62777f'); g.addColorStop(.8, '#54696c'); g.addColorStop(1, '#364648'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 90; i++){ const b = i < 45 ? .22 : .62, x = r() * w, y = h * (b + (r() - .5) * .22), R = 24 + r() * 80, q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(196,216,220,${.08 + r() * .16})`); q.addColorStop(1, 'rgba(196,216,220,0)'); c.fillStyle = q; c.fillRect(x - R, y - R, 2 * R, 2 * R); } });
/** ตาข่ายกันนก */
export const netCanvas = (cv) => cv(64, 64, (c) => { c.clearRect(0, 0, 64, 64); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, 64); c.moveTo(64, 0); c.lineTo(0, 64); c.stroke(); });
/** เงาในช่องเว้า: มืดด้านบนและขอบ */
export const recessCanvas = (cv) => cv(256, 256, (c, w) => { c.fillStyle = '#aab3b6'; c.fillRect(0, 0, w, w); let g = c.createLinearGradient(0, 0, 0, w); g.addColorStop(0, 'rgba(18,24,28,.72)'); g.addColorStop(.35, 'rgba(18,24,28,.3)'); g.addColorStop(1, 'rgba(18,24,28,.12)'); c.fillStyle = g; c.fillRect(0, 0, w, w); g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(18,24,28,.4)'); g.addColorStop(.3, 'rgba(18,24,28,0)'); g.addColorStop(.75, 'rgba(18,24,28,0)'); g.addColorStop(1, 'rgba(18,24,28,.45)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });

// ───────── เครื่องมือสร้าง ─────────
const rect = (S, a, b, c, d) => { S.moveTo(a, c); S.lineTo(b, c); S.lineTo(b, d); S.lineTo(a, d); S.closePath(); return S; };
const shape = (O, H) => { const S = rect(new THREE.Shape(), ...O); for(const h of H) S.holes.push(rect(new THREE.Path(), ...h)); return S; };
/** แผ่นผนัง O = [x0,x1,y0,y1] เจาะช่อง H หนา t ผิวหลังที่ z พร้อมคราบทับผิวหน้า (u0 = จุดเริ่มลายคราบ) */
function wall(q, O, H, z, t, u0 = 0, m = 'mfB'){ q.put(m, new THREE.ExtrudeGeometry(shape(O, H), { depth: t, bevelEnabled: false }), V(0, 0, z));
  const g = new THREE.ShapeGeometry(shape(O, H)), P = g.attributes.position, U = g.attributes.uv; for(let i = 0; i < P.count; i++) U.setXY(i, u0 + (P.getX(i) - O[0]) / 11, (P.getY(i) - O[2]) / 22 + u0 * .6); q.put('mfT', g, V(0, 0, z + t + .003)); }
const card = (q, m, w, h, p, rot, u = 1, v = 1) => { const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * u, U.getY(i) * v); q.put(m, g, p, rot); };
const quad = (q, m, P, u, v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); q.put(m, g); };
/** กรอบอะลูมิเนียมและกระจก: X, Y = แนวเส้นกรอบ (ค่าแรก-สุดท้าย = ขอบนอก) ผิวกระจกที่ z   gm = วัสดุกระจก (ไม่ใส่ = มีแต่กรอบ) */
function glazing(q, X, Y, z, gm, w = .028){ const a = X[0], b = X[X.length - 1], c = Y[0], d = Y[Y.length - 1]; for(const x of X){ const s = x === a ? w : x === b ? -w : 0; q.span('coA', x + s - w, x + s + w, c, d, z - .02, z + .035); } for(const y of Y){ const s = y === c ? w : y === d ? -w : 0; q.span('coA', a, b, y + s - w, y + s + w, z - .02, z + .03); } if(gm) card(q, gm, b - a, d - c, V((a + b) / 2, (c + d) / 2, z)); }
/** คอนเดนซิ่งยูนิต: หลังเครื่องที่ z หน้าหันไป +z กลางที่ x ก้นเครื่อง y */
export function condenser(q, x, y, z, w = .86, h = .68, d = .34, dark){ const f = z + d, cx = x - w * .12, cy = y + h * .5 + .02, R = Math.min(h * .42, w * .36); q.rbox(dark ? 'coT' : 'mfC', x - w / 2, x + w / 2, y + .04, y + h, z, f, .018); for(const s of [-1, 1]) q.span('dark', x + s * w * .34 - .05, x + s * w * .34 + .05, y, y + .045, z + .02, f - .02);
  q.rod('dark', V(cx, cy, f - .004), V(cx, cy, f + .002), R, 22); for(let k = 0; k < 4; k++) q.put('coI', new THREE.BoxGeometry(R * .8, R * .42, .006), V(cx + Math.cos(k * PI / 2 + .4) * R * .5, cy + Math.sin(k * PI / 2 + .4) * R * .5, f + .006), Q(.35, 0, k * PI / 2 + .4)); q.rod('coT', V(cx, cy, f), V(cx, cy, f + .014), R * .2, 12);
  for(const k of [1, .68, .36]) q.put('mfC', new THREE.TorusGeometry(R * k, k === 1 ? .012 : .005, 4, 22), V(cx, cy, f + .018)); for(let k = 0; k < 4; k++) q.put('mfC', new THREE.BoxGeometry(2 * R, .006, .004), V(cx, cy, f + .018), Q(0, 0, k * PI / 4)); q.span('white', x + w * .3, x + w * .44, y + h * .74, y + h * .82, f, f + .003); }
/** ช่องพัดลมใหญ่กรอบเหล็ก */
function bigFan(q, a, b, c, d, z){ q.span('dark', a + .04, b - .04, c + .04, d - .04, z - .5, z - .1); const x = (a + b) / 2, y = (c + d) / 2, R = Math.min(b - a, d - c) * .43; q.put('coT', new THREE.TorusGeometry(R, .022, 5, 26), V(x, y, z - .08)); for(let k = 0; k < 5; k++) q.put('coK', new THREE.BoxGeometry(R * .86, R * .4, .01), V(x + Math.cos(k * 1.2566) * R * .5, y + Math.sin(k * 1.2566) * R * .5, z - .085), Q(.4, 0, k * 1.2566)); q.rod('coI', V(x, y, z - .1), V(x, y, z - .05), R * .2, 14);
  for(const [e, g, m, n] of [[a, b, c, c + .05], [a, b, d - .05, d], [a, a + .05, c, d], [b - .05, b, c, d]]) q.rbox('coA', e, g, m, n, z - .5, z, .006); }
/** กล้องวงจรปิด/ไฟส่องติดผนังที่ (x, y, z) */
const cctv = (q, x, y, z, s = 1) => { q.rod('white', V(x, y, z), V(x, y, z + .16), .022, 8); q.put('white', new THREE.BoxGeometry(.13, .12, .3), V(x + s * .02, y - .02, z + .26), Q(.22, s * .35, 0)); q.put('dark', new THREE.BoxGeometry(.09, .08, .01), V(x + s * .075, y - .055, z + .4), Q(.22, s * .35, 0)); };

/** ผนังด้านหน้าทั้งแถบ
 *  d = {x0, cw, xc, Z, ZN, sz, f, UP, ys, roof, wins, ww, ex, units}   xc = ขอบซ้ายผนังหน้าชั้นบน, Z = แนวผนังร่นมุมตึก, roof = ขอบกันตกเดิม, units = คอนเดนซิ่งด้านข้าง [[z, ชั้น k, สูงจากพื้น, ชนิด]] */
export function buildFacade({ TF }, root, d){
  const p = new THREE.Group(); p.userData.up = 1; root.add(p);
  const { x0, cw, xc, Z, ZN, sz, f, UP, ys, roof, wins, ww, ex } = d, fl = (k) => k * f + UP + .05, bot = (k) => k === 1 ? ys : k * f + UP - .6, xe = x0 - cw, zf = ZN + .5, HP = roof + .8, HT = roof + 2;
  const T = { a: 2.75, b: 7.0, g0: 4.0, g1: 6.6, z: ZN + .76 };   // หอบันไดกระจก
  const q = TF.begin(), joint = (a, b, c, e, z) => q.span('mfJ', a, b, c, e, z, z + .005);

  // คานขาวยาวทุกชั้น วนรอบมุมตึก มีคราบน้ำไหล
  for(let k = 1; k <= 3; k++){ const a = bot(k), b = fl(k), h = b - a, xm = k === 1 ? -14.2 : xc; q.span('mfB', xe, xm, a, b, Z, zf); q.span('mfB', xm, T.a, a, b, ZN - .01, zf); q.span('mfB', xe, x0, a, b, sz, Z);
    q.span('mfU', xe + .02, xm, a - .02, a, Z, zf - .02); q.span('mfU', xe + .02, x0, a - .02, a, sz, Z); if(k > 1) q.span('mfU', xm, T.a, a - .015, a, ZN, zf - .02);
    card(q, 'mfS', T.a - xe, h, V((T.a + xe) / 2, (a + b) / 2, zf + .004), Q(0, 0, 0), (T.a - xe) / 4); card(q, 'mfS', zf - sz, h, V(xe - .004, (a + b) / 2, (zf + sz) / 2), Q(0, -PI / 2, 0), (zf - sz) / 4); for(let x = xe + 4.9; x < T.a - 1; x += 5.1) joint(x - .006, x + .006, a, b, zf); }

  // ผนังแผ่นปูนระหว่างคาน ร่องแผ่นตรงขอบหน้าต่าง
  const cols = wins.flatMap((c) => [c - ww, c + ww]);
  for(let k = 1; k <= 3; k++){ const c = fl(k) - .02, e = k < 3 ? bot(k + 1) + .02 : HP, w0 = k * f + UP + 1, w1 = w0 + 1.6, H = k === 2 ? [] : wins.map((x) => [x - ww, x + ww, w0, w1]); wall(q, [xc, T.a, c, e], H, ZN + .004, .03, k * .31, k < 3 ? 'mfW' : 'mfB'); if(k < 3) card(q, 'mfD', T.a - xc, .95, V((T.a + xc) / 2, e - .48, ZN + .041));
    const z = ZN + .034; for(const x of [...cols, xc + .012]) joint(x - .008, x + .008, c, e, z); for(const y of [w0, w1, ...(k === 3 ? [w1 + 1.75] : [])]) for(let i = 0; i <= wins.length; i++) if(k === 2 || y > w1) { if(!i) joint(xc, T.a, y - .008, y + .008, z); } else joint(i ? wins[i - 1] + ww : xc, i < wins.length ? wins[i] - ww : T.a, y - .008, y + .008, z);
    for(const [a, b] of H) { glazing(q, [a, (a + b) / 2, b], [w0, w0 + 1.02, w1], ZN + .02); q.span('coT', a - .02, b + .02, w0 - .025, w0, ZN + .02, ZN + .075); card(q, 'mfS', b - a, .7, V((a + b) / 2, w0 - .38, ZN + .04), Q(0, 0, 0), .55); } }
  // ขอบกันตกยกสูงตามรูป (ผนังหน้า ผนังร่นมุมตึก และด้านข้าง)
  q.span('mfB', xc, T.a, roof, HP, ZN - .28, ZN + .004); q.span('mfB', xc, xc + .3, roof, HP, Z - .3, ZN); q.span('mfB', x0, xc, roof, HP, Z - .3, Z); q.span('mfB', x0, x0 + .3, roof, HP, sz, Z); q.span('coT', xc - .01, T.a, HP, HP + .025, ZN - .3, ZN + .05);

  // หอบันได: กระจกสองช่วง ร่องแผ่นถี่
  { const lo = [T.g0, T.g1, 4.75, 3 * f + UP - .2], hi = [T.g0, T.g1, 3 * f + UP + .15, 3 * f + UP + 3.0], z = T.z, gd = [T.g0 + .2, T.g1 - .2, .9, 2.8]; wall(q, [T.a, T.b, 0, HT], [gd, lo, hi], ZN, T.z - ZN, .17); q.span('mfB', T.a, T.b, roof - .1, HT - .02, ZN - .3, ZN); q.span('coT', T.a - .02, T.b + .02, HT, HT + .025, ZN - .3, z + .03);
    for(const [a, b, c, e] of [lo, hi, gd]){ const n = Math.round((e - c) / 1.02); glazing(q, [0, 1, 2, 3].map((i) => a + (b - a) * i / 3), Array.from({ length: n + 1 }, (_, i) => c + (e - c) * i / n), z - .06, 'mfG'); }
    for(let y = 1.02; y < HT; y += 1.02) for(const [a, b] of y > lo[2] && y < hi[3] && !(y > lo[3] && y < hi[2]) ? [[T.a, T.g0], [T.g1, T.b]] : y > gd[2] && y < gd[3] ? [[T.a, gd[0]], [gd[1], T.b]] : [[T.a, T.b]]) joint(a, b, y - .006, y + .006, z); for(const x of [3.4]) joint(x - .006, x + .006, 0, HT, z); for(const x of [T.g0, 5.3, T.g1]) joint(x - .006, x + .006, hi[3], HT, z);
    for(let y = 1.02; y < HT; y += 1.02) q.span('mfJ', T.a - .004, T.a, y - .006, y + .006, ZN + .034, z); card(q, 'mfS', T.g1 - T.g0, .34, V(5.3, (lo[3] + hi[2]) / 2, z + .005), Q(0, 0, 0), .7); card(q, 'mfS', T.b - T.a, 1.1, V((T.a + T.b) / 2, HT - .55, z + .005), Q(0, 0, 0), 1.1); }

  // ฝั่งขวา: ช่องท่อไอเสีย 2 ช่อง ระเบียง หน้าต่าง (ผนังยื่นพ้นแนวท่อ)
  const zr = ZN + .62, L = 17.75, bays = [[7.15, 9.5, 1], [10.65, 12.55, 1], [13.35, 15.0, 0]], hw = [15.8, 17.0], y0 = 4.6, H = [];
  for(let k = 1; k <= 3; k++){ const a = k * f + UP + .1, b = (k + 1) * f + UP - .7; for(const [x, x2, pipe] of bays) H.push([x, x2, k === 1 && pipe ? y0 + .1 : a, b]); H.push([...hw, a + 1.05, a + 2.75]); }
  wall(q, [T.b, L, y0, roof], H, ZN + .01, zr - ZN - .01, .53); q.span('mfB', T.b, ex, roof - .02, roof + .03, ZN - .3, zr + .02);
  for(let k = 1; k <= 3; k++){ const a = k * f + UP + .1, b = (k + 1) * f + UP - .7; for(const y of [a, b]) for(const [c, e] of [[9.5, 10.65], [12.55, 13.35], [15.0, L]]) joint(c, e, y - .006, y + .006, zr); for(const y of [a + 1.05, a + 1.9, a + 2.75]) for(const [c, e] of [[9.5, 10.65], [12.55, 13.35], [15.0, hw[0]], [hw[1], L]]) joint(c, e, y - .006, y + .006, zr);
    glazing(q, [hw[0], (hw[0] + hw[1]) / 2, hw[1]], [a + 1.05, a + 1.9, a + 2.75], zr - .07, 'mfG'); q.span('coT', hw[0] - .02, hw[1] + .02, a + 1.02, a + 1.05, zr - .02, zr + .04);
    for(const [x, x2, pipe] of bays){ if(k > 1) card(q, 'mfS', x2 - x, .75, V((x + x2) / 2, a - .4, zr + .005), Q(0, 0, 0), (x2 - x) / 3); if(k === 1 && pipe) continue;
      for(let i = 0; i < 7; i++) q.span('coT', x, x2, a + .12 + i * .13, a + .165 + i * .13, zr - .1, zr - .075); for(let i = 0, n = Math.round((x2 - x) / .6); i <= n; i++){ const u = x + .02 + (x2 - x - .04) * i / n; q.span('coT', u - .02, u + .02, a, a + .98, zr - .115, zr - .075); } q.rbox('coT', x, x2, a + .97, a + 1.02, zr - .13, zr - .07, .008);   // ราวระเบียงซี่แนวนอน
      if(!pipe){ card(q, 'mfR', x2 - x, b - a, V((x + x2) / 2, (a + b) / 2, ZN + .02)); q.span('coA', x + .1, x + 1.02, a + 1.38, a + 1.74, ZN + .02, ZN + .05); for(let i = 0; i < 3; i++) q.span('dark', x + .14 + i * .295, x + .39 + i * .295, a + 1.42, a + 1.7, ZN + .05, ZN + .056); } } }
  card(q, 'mfS', L - T.b, 1.3, V((L + T.b) / 2, roof - .65, zr + .005), Q(0, 0, 0), (L - T.b) / 4);
  // แผงเกล็ดใหญ่: แถบบนดาดฟ้าและแถบขวาสุดลงถึงชั้น 2
  { const x1 = 10.1, x2 = ex + .06, top = roof + 1.75, fin = (a, b, y) => q.put('mfV', new THREE.BoxGeometry(b - a, .24, .03), V((a + b) / 2, y, zr + .03), Q(-.42, 0, 0)); q.span('coD', L, x2, 5.3, roof + .02, ZN + .01, zr - .12); q.span('coD', x1, x2, roof, top, zr - .13, zr - .12);
    for(let y = roof + .16; y < top - .05; y += .33) fin(x1, x2, y); for(let y = 5.4; y < roof; y += .33) fin(L, x2, y);
    for(const x of [x1, x2 - .05]) q.rbox('mfV', x - .05, x + .05, x > L ? 5.25 : roof, top + .1, zr - .14, zr + .16, .01); q.rbox('mfV', x1, x2, top + .02, top + .1, zr - .14, zr + .16, .01); q.rbox('mfV', L - .04, L + .04, 5.25, roof + .1, zr - .1, zr + .15, .01); for(let x = x1 + 2.3; x < x2 - 1; x += 2.3){ q.span('coT', x - .04, x + .04, roof, top, zr - .2, zr - .12); q.put('coT', new THREE.BoxGeometry(.05, .05, 2.0), V(x, roof + .75, zr - 1.0), Q(-.82, 0, 0)); }
    q.span('coD', x2 - .02, x2 - .015, 5.3, top, ZN, zr); for(let y = 5.4; y < top; y += .33) q.put('mfV', new THREE.BoxGeometry(.03, .24, zr - ZN), V(x2, y, (ZN + zr) / 2), Q(0, 0, .42)); }

  // มุมตึก: ผนังด้านในสีเข้ม เสาเหล็ก ชั้นวาง และเครื่องแต่ละชั้น
  const dz = Z + .015; for(let k = 1; k <= 2; k++){ const c = fl(k), e = bot(k + 1) - .02; card(q, 'mfR', xc - x0, e - c, V((x0 + xc) / 2, (c + e) / 2, dz)); card(q, 'mfR', ZN - Z, e - c, V(xc - .004, (c + e) / 2, (Z + ZN) / 2), Q(0, -PI / 2, 0)); card(q, 'mfR', Z - sz, e - c, V(x0 - .015, (c + e) / 2, (Z + sz) / 2), Q(0, -PI / 2, 0));
    for(const x of [xe + .12, xc - .1]) q.rbox('coR', x - .035, x + .035, c, e, zf - .2, zf - .13, .006); for(let z = sz + .2; z < ZN; z += 2.3) q.rbox('coR', xe + .08, xe + .15, c, e, z - .035, z + .035, .006);
    card(q, 'mfN', zf - .15 - sz, e - c, V(xe + .07, (c + e) / 2, (zf - .15 + sz) / 2), Q(0, -PI / 2, 0), (zf - sz) * 9, (e - c) * 9); }
  { const c = fl(3), e = HP; q.span('mfB', x0, xc, c, e, Z, Z + .012); card(q, 'mfT', xc - x0, e - c, V((x0 + xc) / 2, (c + e) / 2, Z + .016), Q(0, 0, 0), .3, .3); for(const y of [c + 1.9, c + 3.6]) joint(x0, xc, y - .007, y + .007, Z + .013); card(q, 'mfT', ZN - Z, e - c, V(xc - .004, (c + e) / 2, (Z + ZN) / 2), Q(0, -PI / 2, 0), .2, .3); }
  const rack = (a, b, y, h, z0, z1, n = 1) => { for(let i = 0; i <= n; i++) for(const z of [z0, z1]) q.rbox('coA', a + (b - a) * i / n - .02, a + (b - a) * i / n + .02, y, y + h, z - .02, z + .02, .004); for(const y1 of [y + .06, y + h]) for(const z of [z0, z1]) q.rbox('coA', a, b, y1 - .025, y1 + .02, z - .02, z + .02, .004); for(let i = 0; i <= n; i++) q.span('coA', a + (b - a) * i / n - .015, a + (b - a) * i / n + .015, y + h - .02, y + h + .02, z0, z1); };
  { const y = fl(1), z = ZN - .55, a = x0 - 1.2; rack(a, a + 3.9, y, 1.0, z, z + .62, 3); for(let i = 0; i < 3; i++){ const x = a + .66 + i * 1.3; condenser(q, x, y + .08, z + .1, .92, .82); condenser(q, x, y + 1.04, z + .1, i === 2 ? .84 : .98, i === 2 ? .62 : .84, .36); }   // ชั้น 2: คอนเดนซิ่ง 6 ตัว
    q.rbox('coK', a + .45, a + .85, y + 1.1, y + 1.95, Z + .1, Z + .3, .01); rack(a + .3, a + 1.6, y + 1.0, 1.15, Z + .3, Z + .7); for(let i = 0; i < 3; i++) q.wire('dark', [V(a + .7 + i * 1.3, y + 1.3, z + .1), V(a + .75 + i * 1.3, y + 2.1, z - .4), V(a + .9 + i * 1.3, y + 2.9, Z + .1)], .022, 14); }
  { const y = fl(2), z = ZN + .15, a = x0 + .05; for(let j = 0; j < 2; j++) for(let i = 0; i < 2; i++) bigFan(q, a + i * 1.24, a + 1.24 + i * 1.24, y + .3 + j * 1.45, y + 1.34 + j * 1.45, z); rack(a - .02, a + 2.5, y, 2.95, z - .55, z + .02);   // ชั้น 3: พัดลมใหญ่ 2×2
    for(let j = 0; j < 2; j++){ q.span('coT', a, a + 2.48, y + .2 + j * 1.45, y + .3 + j * 1.45, z - .5, z + .01); q.rbox('mfC', a - .55, a - .15, y + .25 + j * 1.35, y + 1.15 + j * 1.35, z - .45, z - .15, .015); q.rbox('dark', a - .44, a - .32, y + .85 + j * 1.35, y + .98 + j * 1.35, z - .15, z - .14, .004); q.rod('red', V(a - .3, y + .6 + j * 1.35, z - .15), V(a - .3, y + .6 + j * 1.35, z - .13), .018, 10); } rack(a - .75, a - .1, y, 1.5, z - .5, z - .1); }
  { const y = fl(3), z = ZN - .3, a = x0 + .75; rack(a - 1.0, a + 2.1, y, .62, z - .6, z + .3, 3); q.rbox('coS', a + .25, a + 1.4, y + .72, y + 1.85, z - .75, z - .1, .015); q.rbox('coS', a + .42, a + 1.3, y + .85, y + 1.75, z - .1, z + .4, .012); q.span('dark', a + .47, a + 1.25, y + .9, y + 1.7, z + .4, z + .404); for(let k = 0; k < 4; k++) q.put('coK', new THREE.BoxGeometry(.32, .16, .008), V(a + .86 + Math.cos(k * PI / 2) * .19, y + 1.3 + Math.sin(k * PI / 2) * .19, z + .409), Q(.3, 0, k * PI / 2));   // ชั้นดาดฟ้ามุม: กล่องพัดลม
    q.put('coS', new THREE.BoxGeometry(.34, 1.2, .5), V(a - .05, y + 1.25, z - .45), Q(0, 0, .6)); for(const s of [0, 1]) condenser(q, a - 1.55 + s * .5, y + .7 + s * .1, z - .4 - s * .3, .62, .82, .3); condenser(q, a - 1.0, y + .05, z + .3, .8, .6, .32); condenser(q, a + 1.7, y + .02, z + .25, .8, .56, .32);
    { const S = new THREE.Shape([[0, 1.7], [0, 4.3], [1.35, 4.3], [1.35, 4.0]].map(([u, v]) => new THREE.Vector2(-u, v))); q.put('mfB', new THREE.ExtrudeGeometry(S, { depth: .5, bevelEnabled: false }).rotateY(PI / 2), V(x0 + .02, y, Z)); }   // ครีบปูนเฉียงใต้หลังคา
    const X = [xe + .12, xc - .1], F = (a, b, r = .035) => q.rod('coR', a, b, r, 8), t = y + 3.55, zz = zf - .17; for(const x of X) F(V(x, y, zz), V(x, t, zz)); for(let u = sz + .2; u < zz; u += 4.6) F(V(X[0], y, u), V(X[0], t, u)); F(V(X[0], t, zz), V(X[1], t, zz)); F(V(X[0], t, sz + .2), V(X[0], t, zz)); F(V(X[0], y + 1.1, zz), V(X[1], y + 1.1, zz), .02); F(V(X[0], y + 1.1, sz + .2), V(X[0], y + 1.1, zz), .02); F(V(X[0], t, zz), V(x0, HP - .1, Z), .02);
    const nz = 7; quad(q, 'mfN', [[X[0], t, zz], [X[1], t, zz], [xc, HP - .05, Z], [x0, HP - .05, Z]], 5 * nz, 3 * nz); quad(q, 'mfN', [[X[0], t, sz], [X[0], t, zz], [x0, HP - .05, Z], [x0, HP - .05, sz]], 18 * nz, 3 * nz); quad(q, 'mfN', [[X[0], y, sz], [X[0], y, zz], [X[0], t, zz], [X[0], t, sz]], 18 * nz, 3.5 * nz); }
  // ของติดผนัง: กล้อง ไฟส่อง ช่องลมเล็ก และต้นไม้ขึ้นบนคาน
  cctv(q, xc + .45, fl(3) + 2.75, ZN + .03, -1); cctv(q, -6.1, fl(3) + 2.4, ZN + .03, 1); cctv(q, 2.3, fl(1) + 2.7, ZN + .03, -1); cctv(q, 17.35, fl(3) + 2.4, zr, 1); cctv(q, 17.35, fl(2) + 2.2, zr, 1); q.rbox('coT', xc + .3, xc + .62, fl(1) + 2.72, fl(1) + 2.94, ZN + .03, ZN + .24, .02); q.span('ivory', xc + .33, xc + .59, fl(1) + 2.74, fl(1) + 2.9, ZN + .24, ZN + .245);
  for(const y of [4.05, 4.32]){ q.span('coA', -13.75, -13.3, y - .1, y + .1, ZN + .03, ZN + .05); q.span('dark', -13.71, -13.34, y - .07, y + .07, ZN + .05, ZN + .054); }
  { const r = seq(77); for(let i = 0; i < 46; i++){ const a = r() * 6.3, h = .1 + r() * .38, u = r() * .22, b = V(-4.6 + Math.cos(a) * u, fl(2) + h, ZN + .22 + Math.sin(a) * u * .6); if(i % 4 === 0) q.rod('wood', V(-4.6, fl(2), ZN + .2), b, .005, 5); q.put('mfP', new THREE.PlaneGeometry(.1, .045), b, Q(r() * 3, r() * 6, r() * 3)); } }
  q.end(p);
  // คอนเดนซิ่งแนวด้านข้างตึก (แกนท้องถิ่น x = แนว z ของตึก, +z = หันออกทิศตะวันออก)
  { const g = new THREE.Group(), s = TF.begin(); g.position.set(x0, 0, 0); g.rotation.y = -PI / 2; p.add(g); for(const [z, k, h, box] of d.units){ if(z > Z - .5) continue; const y = fl(k) + h - .05; if(box){ s.rbox('coS', z - .5, z + .5, y, y + 1, .05, .75, .012); s.span('dark', z - .43, z + .43, y + .07, y + .93, .75, .755); } else condenser(s, z, y, .1); if(h > 1) for(const u of [-.42, .42]) for(const w of [.12, .46]) s.span('coA', z + u - .02, z + u + .02, fl(k), y + .02, w - .02, w + .02); } s.end(g); }
}
