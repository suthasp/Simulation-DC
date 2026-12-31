// อาคารชั้นเดียวข้างจุดรวมพล แบบรูปถ่าย: หลังคาคอนกรีตแบน เสาแผ่น 6 ต้น ห้องกระจกมีเคาน์เตอร์ ช่องโล่งเก็บของ เกาะทางเท้าขอบแดงขาว และหลังคาโค้งคลุมทางเดิน
//   พิกัดกลุ่มอาคาร: +x = ทิศตะวันตก (หน้าอาคารฝั่งถนน), +z = ทิศเหนือ, จุดกำเนิดกลางอาคาร   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น as)
import * as THREE from 'three';
import { buildExtinguisher } from './extinguisher';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก

/** ระยะหลัก (เมตร): w/l = ครึ่งกว้าง/ครึ่งยาวถึงผิวนอกเสา, ap = ผิวทางเท้า, fl = พื้นในอาคาร, so = ท้องหลังคา, top = ขอบบนหลังคา, over = ชายคายื่น */
export const ASM = { w: 3.3, l: 5, ap: .17, fl: .4, so: 3.35, top: 3.95, over: .9, side: 2.9, north: 1.5, south: 1.4 };
/** หลังคาทางเดิน: R/A = รัศมีและครึ่งมุมโค้ง, c = กึ่งกลางโค้งจากขอบถนน, post = แถวเสาฝั่งรั้ว, y = ศูนย์กลางโค้ง, pave = ความกว้างอิฐ */
export const WALK = { R: 1.9, A: .95, c: 1.45, post: 2.86, y: 1.95, pave: 2.45 };

// ───────── ลายผิว ─────────
/** กระเบื้องพื้นสีน้ำตาลอ่อน 60 ซม. */
export const floorCanvas = (cv) => cv(512, 512, (c, w) => { const r = seq(901); c.fillStyle = '#b79a78'; c.fillRect(0, 0, w, w); for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){ c.fillStyle = `rgba(${r() < .5 ? '90,66,42' : '240,220,190'},${r() * .12})`; c.fillRect(i * 256, j * 256, 256, 256); }
  for(let i = 0; i < 2600; i++){ c.fillStyle = `rgba(${r() < .5 ? '96,74,52' : '232,212,184'},${r() * .16})`; c.fillRect(r() * w, r() * w, 2 + r() * 9, 1 + r() * 3); } c.fillStyle = '#7d6a54'; for(const k of [0, 256]){ c.fillRect(k, 0, 3, w); c.fillRect(0, k, w, 3); } });
/** อิฐทางเท้าแถบแดงสลับเขียวตามแนวเดิน (กว้างเต็มทางเท้า ยาว 2 ม.) */
export const paverCanvas = (cv) => cv(768, 640, (c, w, h) => { const r = seq(733), n = 24, b = w / n, l = h / 10; c.fillStyle = '#5b5247'; c.fillRect(0, 0, w, h);
  for(let i = 0; i < n; i++){ const t = i / n, g = (t >= .17 && t < .34) || (t >= .62 && t < .79), o = i % 2 ? l / 2 : 0; for(let j = -1; j < 10; j++){ const k = .84 + r() * .26, C = g ? [104, 112, 84] : [122, 74, 62], y = j * l + o; c.fillStyle = `rgb(${C.map((v) => v * k | 0)})`; c.fillRect(i * b + 1.5, y + 1.5, b - 3, l - 3); if(i % 2 && j === -1) c.fillRect(i * b + 1.5, y + h + 1.5, b - 3, l - 3); } }
  for(let i = 0; i < 5000; i++){ c.fillStyle = `rgba(${r() < .6 ? '40,34,28' : '220,208,190'},${r() * .2})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } for(let i = 0; i < 16; i++){ const x = r() * w, y = r() * h, q = 30 + r() * 80, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, 'rgba(45,40,32,.2)'); g.addColorStop(1, 'rgba(45,40,32,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); } });
/** ลอนหลังคา (แนวลอนขวางทางเดิน) */
export const ribCanvas = (cv) => cv(16, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for(const [t, k] of [[0, '#6f6f6d'], [.12, '#a8a8a5'], [.3, '#f4f4f2'], [.62, '#ffffff'], [.8, '#c9c9c6'], [1, '#6f6f6d']]) g.addColorStop(t, k); c.fillStyle = g; c.fillRect(0, 0, w, h); });
/** ฉลากรอบถังสี 3 แบบ (แบ่งตามแนวตั้ง) */
export const pailCanvas = (cv) => cv(768, 768, (c, w) => { [['#16323c', '#d8502c', 'สีน้ำอะคริลิก', 'EXTERIOR'], ['#1f2a44', '#3aa0c8', 'สีรองพื้นปูน', 'PRIMER'], ['#e9e7df', '#2f7a4a', 'กันซึมดาดฟ้า', 'ROOF COAT']].forEach(([a, b, t, e], i) => { const y = i * 256; c.fillStyle = '#eceae4'; c.fillRect(0, y, w, 256); c.fillStyle = a; c.fillRect(0, y + 34, w, 180); c.fillStyle = b; c.fillRect(0, y + 150, w, 40);
  c.textAlign = 'center'; c.textBaseline = 'middle'; for(const x of [w * .25, w * .75]){ c.fillStyle = i === 2 ? '#1c3a28' : '#fff'; c.font = '700 40px "Noto Sans Thai",Tahoma,sans-serif'; c.fillText(t, x, y + 92); c.fillStyle = '#fff'; c.font = '700 27px Arial'; c.fillText(e, x, y + 171); } }); });
/** ชั้นล่างตู้ปลา: แผงช่องลมขาวเจาะช่องเรียงสลับ */
export const slotCanvas = (cv) => cv(512, 384, (c, w, h) => { c.fillStyle = '#e6e3d8'; c.fillRect(0, 0, w, h); for(let j = 0; j < 9; j++) for(let i = 0; i < 6; i++){ const x = 14 + i * 82 + (j % 2 ? 10 : 0), y = 16 + j * 40; c.fillStyle = '#a9a698'; c.fillRect(x, y, 62, 24); c.fillStyle = '#3a3a35'; c.fillRect(x + 3, y + 5, 57, 19); } });
/** หน้ากล่องกระดาษ: เทปกาวและตัวพิมพ์ */
export const cartonCanvas = (cv) => cv(256, 160, (c, w, h) => { const r = seq(311); c.fillStyle = '#b28a5c'; c.fillRect(0, 0, w, h); for(let x = 0; x < w; x += 4){ c.fillStyle = `rgba(80,52,24,${r() * .1})`; c.fillRect(x, 0, 2, h); } c.fillStyle = 'rgba(214,190,150,.75)'; c.fillRect(0, h * .02, w, 20); c.fillStyle = '#5d4226'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h); c.fillRect(w - 3, 0, 3, h); c.fillRect(0, h - 3, w, 3);
  c.fillStyle = '#4a3420'; c.font = '700 22px Arial'; c.fillText('FRAGILE', 22, 72); c.font = '14px Arial'; c.fillText('QTY 12  N.W. 9.5 KG', 22, 96); c.strokeStyle = '#4a3420'; c.lineWidth = 3; for(const x of [186, 216]){ c.strokeRect(x, 58, 22, 30); c.beginPath(); c.moveTo(x + 11, 82); c.lineTo(x + 11, 64); c.lineTo(x + 6, 70); c.moveTo(x + 11, 64); c.lineTo(x + 16, 70); c.stroke(); } });
/** ป้ายจุดรวมพล */
export const signCanvas = (cv) => cv(768, 512, (c, w, h) => { c.fillStyle = '#e9efe9'; c.fillRect(0, 0, w, h); c.fillStyle = '#0c8145'; c.beginPath(); c.roundRect(12, 12, w - 24, h - 24, 22); c.fill(); c.strokeStyle = '#f2f6f1'; c.lineWidth = 9; c.beginPath(); c.roundRect(32, 32, w - 64, h - 64, 14); c.stroke(); c.fillStyle = '#f7faf6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 178px "Noto Serif Thai","Noto Sans Thai",Tahoma,serif'; c.fillText('จุดรวมพล', w / 2, h * .42, w - 100); c.font = '700 74px Georgia,"Times New Roman",serif'; c.fillText('ASSEMBLY POINT', w / 2, h * .78, w - 110); });

// ───────── ชิ้นส่วน ─────────
const uvs = (g, u0, u1, v0, v1) => { const a = g.attributes.uv; for(let i = 0; i < a.count; i++) a.setXY(i, u0 + a.getX(i) * (u1 - u0), v0 + a.getY(i) * (v1 - v0)); return g; };
const plane = (q, m, w, h, p, r, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => q.put(m, uvs(new THREE.PlaneGeometry(w, h), u0, u1, v0, v1), p, r);
const flat = (q, m, P, y0, y1) => q.put(m, new THREE.ExtrudeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: y1 - y0, bevelEnabled: false }), V(0, y0, 0), Q(-PI / 2, 0, 0));
const at = (p, x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
/** ถังสี 5 แกลลอน (k = แบบฉลาก) */
function pail(q, x, y, z, k, a, lid = 'white'){ q.put('asK', uvs(new THREE.CylinderGeometry(.15, .136, .34, 20, 1, true), 0, 1, 1 - (k + 1) / 3, 1 - k / 3), V(x, y + .17, z), Q(0, a, 0)); q.rod(lid, V(x, y + .335, z), V(x, y + .37, z), .157, 20); q.rod('asU', V(x, y + .285, z), V(x, y + .3, z), .155, 20); }
/** ผ้า/พลาสติกคลุมของ: กล่องผิวย่น */
function drape(q, m, w, h, d, p, s, k = .05){ const g = new THREE.BoxGeometry(w, h, d, 14, 14, 7), a = g.attributes.position, f = (x, y, z) => Math.sin(x * 9 + s) * Math.cos(z * 11 + y * 3) + .6 * Math.sin(y * 17 + x * 13 + z * 7 + s * 2); for(let i = 0; i < a.count; i++){ const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = f(x, y, z) * k * .6, t = .5 + y / h; a.setXYZ(i, x * (1.04 - t * .1) + n * Math.sign(x) * (Math.abs(x) > w * .3 ? 1 : 0), y + (t > .9 ? n * 1.2 : 0), z * (1.05 - t * .12) + n * Math.sign(z)); } g.computeVertexNormals(); q.put(m, g, p); }
/** โคมหลอดเปลือยใต้ฝ้า ตามแนว z */
function batten(q, x, y, z, L = 1.2){ q.rbox('white', x - .03, x + .03, y - .06, y, z - L / 2 - .03, z + L / 2 + .03, .008); q.rod('asL', V(x, y - .085, z - L / 2), V(x, y - .085, z + L / 2), .014, 8); for(const s of [-1, 1]) q.span('white', x - .014, x + .014, y - .1, y - .055, z + s * L / 2 - .015, z + s * L / 2 + .015); }

/**
 * อาคารและเกาะทางเท้า  k0/k1 = ผิวในขอบคันหินฝั่งถนนที่ปลายใต้/เหนือ, zk = จุดเริ่มขอบคันหินเดิม, zn = ปลายเหนือของเกาะ (ระยะในพิกัดกลุ่ม), lamp(x,y,z,R,low) = เพิ่มดวงไฟ
 */
export function buildAssembly({ TF }, root, { k0, k1, zk, zn, lamp }){
  const q = TF.begin(), { w, l, ap, fl, so, top, over, south } = ASM, r = seq(2207), zs = -l - south, R = 1.7, xe = -w - .9;
  // เกาะทางเท้า ขอบแดงขาวโค้งเข้าลานด้านใต้ ฝาท่อระบาย ช่องรับน้ำใต้คันหิน
  const arc = []; for(let i = 0; i <= 8; i++){ const t = i / 8 * PI / 2; arc.push([k0 - R + R * Math.cos(t), zs + R - R * Math.sin(t)]); }
  flat(q, 'asC', [[k1, zn], [k0, zk], ...arc, [xe, zs], [xe, zn]], -.2, ap);
  { const o = .12, L = [[k0 + o, zk], [k0 + o, zs + R]]; for(let i = 1; i <= 8; i++){ const t = i / 8 * PI / 2; L.push([k0 - R + (R + o) * Math.cos(t), zs + R - (R + o) * Math.sin(t)]); } for(let x = k0 - R; x > xe + .4; x -= .95) L.push([Math.max(xe, x - .95), zs - o]); let d = 0, k = 1;
    for(let i = 1; i < L.length; i++){ const [ax, az] = L[i - 1], [bx, bz] = L[i], s = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(s / .95)); for(let j = 0; j < n; j++){ const t = (j + .5) / n; q.put(k % 2 ? 'asR' : 'asH', new THREE.BoxGeometry(.24, ap + .2, s / n + .015), V(ax + (bx - ax) * t, ap / 2 - .1, az + (bz - az) * t), Q(0, Math.atan2(bx - ax, bz - az), 0)); d += s / n; if(d > .85){ d = 0; k++; } } } }
  { const n = Math.round((zn - zs) / .95), h = (zn - zs + .24) / n; for(let i = 0; i < n; i++) q.span(i % 2 ? 'asR' : 'asH', xe - .24, xe, -.3, ap - .01, zs - .24 + i * h, zs - .24 + (i + 1) * h + .01); }   // ขอบคันหินฝั่งตะวันออก
  q.span('asR', k1 - .01, k1 + .235, -.1, ap - .013, zn - 1.6, zn + .236);
  for(const [x, z] of [[k0 - 1.05, l + .35], [k0 - 1.0, -2.2]]){ q.span('ccU', x - .68, x + .68, ap - .02, ap + .008, z - .55, z + .55); q.span('dark', x - .5, x + .5, ap, ap + .0095, z - .4, z + .4); q.span('ccI', x - .49, x + .49, ap, ap + .012, z - .39, z + .39); for(const s of [-1, 1]) q.rod('dark', V(x + s * .13, ap + .01, z), V(x + s * .13, ap + .0135, z), .018, 10); }
  for(const z of [l - .55, -1.4]){ q.span('dark', k0 - .02, k0 + .262, .012, .115, z - .32, z + .32); for(let i = 0; i < 26; i++){ const a = r() * 6.3, h = .05 + r() * .1, u = z + (r() - .5) * .55, x = k0 + .3 + r() * .05; plane(q, 'cwP', .035 + r() * .03, .05 + r() * .03, V(x, .02 + h, u), Q(-.5 - r(), a, 0)); q.rod('cwP', V(k0 + .27, .02, z + (u - z) * .5), V(x, .02 + h, u), .002, 4); } }
  // เสาไฟกัลวาไนซ์มีแผ่นฐานยึดน็อต กิ่งโค้งยื่นไปทางถนน
  { const x = k0 - .55, z = 1.15, H = 7.4; q.span('asG', x - .19, x + .19, ap, ap + .02, z - .19, z + .19); for(const a of [-1, 1]) for(const b of [-1, 1]) q.nut(V(x + a * .14, ap + .02, z + b * .14), V(0, 1, 0), .017); for(let i = 0; i < 4; i++) q.put('asG', new THREE.BoxGeometry(.012, .13, .1), V(x + Math.cos(i * PI / 2) * .12, ap + .08, z + Math.sin(i * PI / 2) * .12), Q(0, PI / 2 - i * PI / 2, 0));
    q.rod('asG', V(x, ap, z), V(x, H, z), .082, 18, .05); for(let i = 0; i < 3; i++) q.rod(i % 2 ? 'yellow' : 'dark', V(x, 1.02 + i * .07, z), V(x, 1.09 + i * .07, z), .0835, 18); const P = []; for(let i = 0; i <= 8; i++){ const t = i / 8 * 1.35; P.push(V(x + .7 * (1 - Math.cos(t)), H + .7 * Math.sin(t), z)); } P.push(V(x + 2.3, H + .98, z)); q.wire('asG', P, .032);
    q.rbox('asG', x + 2.2, x + 2.75, H + .96, H + 1.02, z - .09, z + .09, .02); q.span('asL', x + 2.3, x + 2.7, H + .952, H + .962, z - .065, z + .065); lamp(x + 2.5, H + .9, z, 14); q.rbox('white', x - .14, x - .07, 4.1, 4.35, z - .07, z + .07, .01); }
  // พื้นยกทรายล้าง กระเบื้องน้ำตาล ร่องกรวดรอบฐาน
  q.span('asg', -w, w, ap - .1, fl - .005, -l, l); q.span('asT', -w + .12, w - .12, fl - .02, fl, -l + .12, l - .12); for(const s of [-1, 1]){ q.span('cbH', Math.min(s * w, s * (w + .16)), Math.max(s * w, s * (w + .16)), ap - .02, ap + .006, -l - .16, l + .16); q.span('cbH', -w, w, ap - .02, ap + .006, Math.min(s * l, s * (l + .16)), Math.max(s * l, s * (l + .16))); }
  // เสาแผ่น 6 ต้น คานรอบ คานขวาง ท้องหลังคา ขอบหลังคาหนา
  const pw = .35, pl = .75, by = so - .42, X = [-w, w - pw], Z = [-l, -pl / 2, l - pl]; for(const x of X) for(const z of Z){ q.rbox('asW', x, x + pw, fl, so, z, z + pl, .008); q.rbox('asg', x - .012, x + pw + .012, ap - .05, fl + .02, z - .012, z + pl + .012, .006); }
  for(const x of X) q.span('asW', x + .06, x + pw - .06, by, so, -l + .1, l - .1); for(const z of [-l + .1, -.12, l - .34]) q.span('asW', -w + .1, w - .1, by, so, z, z + .24);
  { const a = w + over, b = l + over, t = .16; q.span('asS', -a + .05, a - .05, so, so + .14, -b + .05, b - .05); for(const s of [-1, 1]){ q.span('asF', Math.min(s * a, s * (a - t)), Math.max(s * a, s * (a - t)), so - .1, top, -b, b); q.span('asF', -a + t, a - t, so - .1, top, Math.min(s * b, s * (b - t)), Math.max(s * b, s * (b - t))); } q.span('asB', -a + t, a - t, top - .25, top - .16, -b + t, b - t); q.span('asH', a, a + .003, so - .1, top - .01, .35, .8); for(const z of [-b + .5, b - .5]) q.rod('white', V(-a - .1, so + .22, z), V(-a + .1, so + .22, z), .04, 10); }
  // ห้องกระจกครึ่งใต้: ประตูอะลูมิเนียม หน้าต่างบานเลื่อน เคาน์เตอร์ยื่นรอบมุม
  const x0 = -2.4, x1 = 1.5, z0 = -3.9, z1 = .2, t = .15, sill = fl + .85, head = fl + 2.4;
  q.span('asW', x0, x1, fl, so, z1 - t, z1); q.span('asW', x0, x0 + t, fl, so, z0, z1 - t); q.span('asW', x1 - t, x1, head, so, z0, z1 - t); q.span('asW', x0 + t, x1 - t, head, so, z0, z0 + t); q.rbox('asW', x1 - t, x1 + .1, fl, so, -.17, z1, .006);
  q.span('asW', x1 - t, x1, fl, sill, z0, -1.22); q.span('asW', x0 + t, x1 - t, fl, sill, z0, z0 + t); q.span('asW', x0 + t, -1.7, sill, head, z0, z0 + t); q.rbox('asF', x1 - .04, x1 + .42, sill, sill + .08, z0 - .42, -1.24, .01); q.rbox('asF', -1.75, x1 + .1, sill, sill + .08, z0 - .42, z0 + .04, .01);
  const fr = 'asA', gx = x1 - t / 2; { const f = (z, y0, y1) => q.span(fr, gx - .03, gx + .03, y0, y1, z - .025, z + .025), h = (y, a, b) => q.span(fr, gx - .031, gx + .031, y - .025, y + .025, a, b); for(const z of [z0 + .1, -2.55, -1.24]) f(z, sill + .08, head); for(const y of [sill + .1, fl + 1.72, head - .025]) h(y, z0 + .08, -1.22); q.span('asV', gx - .004, gx + .004, sill + .08, head, z0 + .1, -1.24);
    for(const z of [-1.195, -.195]) f(z, fl, head); h(head - .025, -1.22, -.17); h(fl + 2.06, -1.22, -.17); q.span('asV', gx - .004, gx + .004, fl + 2.08, head - .04, -1.17, -.22); for(const [y0, y1] of [[fl + .02, fl + .16], [fl + .98, fl + 1.08], [fl + 1.95, fl + 2.03]]) q.span(fr, gx - .022, gx + .022, y0, y1, -1.165, -.225); for(const z of [-1.135, -.255]) q.span(fr, gx - .022, gx + .022, fl + .02, fl + 2.03, z - .035, z + .035); q.span('asV', gx - .004, gx + .004, fl + .1, fl + 2, -1.12, -.27); q.rod('zinc', V(gx + .05, fl + .85, -1.12), V(gx + .05, fl + 1.2, -1.12), .011, 8);
    const gz = z0 + t / 2; for(const x of [-1.68, -.15, x1 - .05]) q.span(fr, x - .025, x + .025, sill + .08, head, gz - .03, gz + .03); for(const y of [sill + .1, fl + 1.72, head - .025]) q.span(fr, -1.7, x1 - .03, y - .025, y + .025, gz - .031, gz + .031); q.span('asV', -1.68, x1 - .05, sill + .08, head, gz - .004, gz + .004); }
  // ในห้อง: โต๊ะ จอ เก้าอี้ ตู้เอกสาร
  q.rbox('wood', -.2, 1.1, fl + .72, fl + .76, -3.5, -2.9, .008); for(const x of [-.15, 1.05]) q.span('wood', x - .02, x + .02, fl, fl + .72, -3.45, -2.95); q.rbox('dark', .3, .82, fl + .88, fl + 1.2, -3.32, -3.29, .008); q.rod('dark', V(.56, fl + .76, -3.31), V(.56, fl + .9, -3.31), .02, 8); q.rbox('blue', .3, .75, fl + .44, fl + .5, -2.6, -2.15, .03); q.rbox('blue', .3, .75, fl + .55, fl + .98, -2.14, -2.08, .03); q.rod('dark', V(.52, fl + .05, -2.38), V(.52, fl + .44, -2.38), .03, 8); q.rbox('asG', x0 + t, x0 + .6, fl, fl + 1.75, -2.6, -1.7, .01); q.rbox('white', x0 + t, x0 + .38, so - .65, so - .36, -3.2, -2.35, .04);
  // ช่องโล่งครึ่งเหนือ: ผนังขวาง ผนังหลัง
  q.rbox('asW', -1.3, 2.0, fl, so, 2.5, 2.66, .006); q.span('asW', x0, x0 + t, fl, so, z1, 1.75); q.span('asW', x0, -1.55, fl, so, 1.75, 1.9);
  // ตู้ปลาเก่าบนตู้ช่องลม หมวกกันน็อก กล่องแดง
  { const a = .45, b = 1.9, c = 2.74, d = 3.3; q.rbox('asE', a, b, fl + .02, fl + .92, c, d, .01); plane(q, 'asQ', b - a - .06, .8, V((a + b) / 2, fl + .48, d + .002), Q(0, 0, 0)); plane(q, 'asQ', d - c - .06, .8, V(b + .002, fl + .48, (c + d) / 2), Q(0, PI / 2, 0), 0, .4); q.span('dark', a + .04, b - .04, fl + .93, fl + 1.0, c + .04, d - .04); q.span('asV', a + .02, b - .02, fl + .92, fl + 1.5, c + .02, d - .02); q.span('asv', a + .05, b - .05, fl + 1.0, fl + 1.32, c + .05, d - .05); q.rbox('asE', a - .01, b + .01, fl + 1.48, fl + 1.64, c - .01, d + .01, .012); q.rbox('asE', a, b, fl + .9, fl + .94, c, d, .008);
    q.put('dark', new THREE.SphereGeometry(.14, 20, 12, 0, 2 * PI, 0, PI * .62), V(b - .3, fl + 1.72, c + .28)); q.put('fhR', new THREE.TorusGeometry(.128, .018, 8, 24), V(b - .3, fl + 1.69, c + .28), Q(PI / 2, 0, 0)); q.rbox('fhR', b - .85, b - .55, fl + 1.64, fl + 1.86, c + .1, c + .4, .02); q.rbox('white', a + .15, a + .5, fl + 1.64, fl + 1.72, c + .12, c + .36, .01); }
  // ชั้นของคลุมพลาสติกดำ รถเข็นมีแผ่นไม้ ถังสีเรียงซ้อน กระสอบ กล่อง
  drape(q, 'asP', 1.55, 1.6, .68, V(-1.3, fl + .81, .6), 3); { const a = -.42, b = .12, z = .42, d = .95; for(const x of [a, b]) for(const y of [z, d]) q.rod('zinc', V(x, fl + .06, y), V(x, fl + 1.55, y), .013, 8); for(const y of [.18, .85, 1.52]) for(const e of [z, d]) q.rod('zinc', V(a, fl + y, e), V(b, fl + y, e), .01, 8); q.span('wood', a + .02, b - .02, fl + .92, fl + 1.5, d + .012, d + .03); for(const x of [a, b]) q.rod('rubber', V(x - .012, fl + .045, d), V(x + .012, fl + .045, d), .045, 14); }
  { const L = [[-.95, 1.2, 4], [-.62, 1.16, 4], [-.28, 1.2, 4], [.06, 1.18, 3], [.42, .62, 3], [.42, .96, 3], [.4, 1.32, 2], [-.8, 1.54, 2], [-.46, 1.52, 3], [-.1, 1.54, 2], [.24, 1.66, 1], [.74, 1.02, 1], [.76, 1.4, 1], [-1.2, 1.5, 1]]; for(const [x, z, n] of L) for(let i = 0; i < n; i++) pail(q, x + (r() - .5) * .025, fl + i * .372, z + (r() - .5) * .025, r() * 3 | 0, r() * 6.3, r() < .2 ? 'bandO' : 'white'); }
  { q.put('asO', new THREE.SphereGeometry(1, 18, 12).scale(.42, .1, .2), V(1.05, fl + .09, 1.75), Q(0, .35, 0)); } q.rbox('asX', 1.35, 1.72, fl, fl + .16, 2.18, 2.42, .006); q.rbox('asX', 1.0, 1.3, fl, fl + .22, 2.12, 2.4, .006); q.rod('fhR', V(1.5, fl + .16, 2.3), V(1.5, fl + .34, 2.3), .05, 14);
  // กล่องพัสดุเรียงหน้าหน้าต่าง
  { const c = [4, 5, 4, 4, 3], W = .46, H = .29; c.forEach((n, i) => { for(let k = 0; k < n; k++){ const z = -3.68 + i * (W + .012) + (k > 3 ? .12 : 0), o = (r() - .5) * .04, x = 2.0 + o, y = fl + k * H; q.rbox('asX', x, x + .4, y + .002, y + H - .002, z, z + W, .004); plane(q, 'asx', W - .01, H - .01, V(x + .4015, y + H / 2, z + W / 2), Q(0, PI / 2, 0)); } }); }
  // ชุดกันไฟสีแดงแขวนปลายผนังขวาง
  drape(q, 'fhR', .42, 1.05, .12, V(1.68, fl + 1.35, 2.41), 7, .035); q.rod('zinc', V(1.68, fl + 1.9, 2.5), V(1.68, fl + 1.9, 2.38), .008, 6);
  // กล้องวงจรปิด กล่องต่อสาย ท่อร้อยสาย สวิตช์ โคมหลอด
  q.rbox('white', w, w + .05, so - .5, so - .36, -.02, .12, .01); q.rod('white', V(w + .03, so - .42, .05), V(w + .16, so - .4, .14), .014, 8); q.rod('white', V(w + .1, so - .36, .02), V(w + .22, so - .43, .3), .042, 18); q.rod('dark', V(w + .22, so - .43, .3), V(w + .223, so - .4316, .306), .035, 16); q.wire('rubber', [V(w + .02, so - .43, .02), V(w + .06, so - .62, -.08), V(w + .012, so - .7, -.2), V(w + .012, so - .1, -.25)], .006, 64);
  q.rbox('asA', w, w + .09, fl + .28, fl + .46, l - .72, l - .5, .01); q.rbox('asA', w, w + .09, fl + .3, fl + .5, -l + .18, -l + .42, .01); q.rod('white', V(w + .02, fl + .5, -l + .3), V(w + .02, so, -l + .3), .013, 8); q.wire('rubber', [V(w + .05, fl + .3, -l + .28), V(w + .12, ap + .1, -l + .36), V(w + .3, ap + .012, -l + .7), V(w + .18, ap + .012, -l + 1.6)], .008, 64);
  q.rbox('white', 1.32, 1.4, fl + 1.2, fl + 1.32, z1, z1 + .02, .004); q.rbox('white', x1 + .1, x1 + .12, fl + 1.2, fl + 1.32, -.02, .08, .004);
  for(const [x, z] of [[1.0, 3.9], [.4, 1.35], [2.45, -2.4], [-.3, -2.2]]){ batten(q, x, so, z); q.rod('white', V(x, so - .012, z + .6), V(x, so - .012, Math.min(l - .4, z + 1.05)), .01, 6); }
  lamp(.7, so - .25, 2.6, 5.5, true); lamp(2.2, so - .25, -2.4, 4.5, true); lamp(-.3, so - .25, -2.2, 3.5, true);
  q.wire('rubber', [V(1.62, fl + .3, -.02), V(1.75, fl + .012, .15), V(2.3, fl + .01, .7), V(2.1, fl + .01, 1.6), V(2.5, fl + .01, 2.5), V(2.2, fl + .01, 3.4), V(1.9, fl + .012, 3.5)], .007, 64); q.wire('rubber', [V(1.8, fl + .01, -.1), V(2.5, fl + .01, .2), V(2.8, fl + .01, -.6), V(2.6, fl + .01, -1.2)], .007, 64);
  // กำแพงสั้นฝั่งประตูรั้ว ไม้กวาดทางมะพร้าว ถุงน้ำเงิน รองเท้าแตะ
  q.rbox('asF', -w - .62, -w - .44, ap - .05, 2.05, -l + .3, -l + 1.75, .01);
  { const p = V(-1.75, ap, l + .75), e = V(-2.75, 1.75, l + .02); q.rod('wood', p.clone().lerp(e, .22), e, .013, 8); const d = e.clone().sub(p).normalize(); for(let i = 0; i < 46; i++){ const a = r() * 6.3, k = r() * .14; q.rod('asM', p.clone().addScaledVector(d, .52), V(p.x + Math.cos(a) * k * 1.5 + .06, ap + .008 + r() * .03, p.z + Math.sin(a) * k * .7), .004, 4, .002); } q.rod('dark', p.clone().addScaledVector(d, .44), p.clone().addScaledVector(d, .54), .03, 10); drape(q, 'asY', .42, .72, .26, V(-3.05, ap + .36, l + .2), 5, .05); }
  for(const [x, z, a] of [[-.1, l + .95, .5], [.12, l + 1.08, .9]]){ q.put('rubber', new THREE.CapsuleGeometry(.045, .16, 4, 10).rotateX(PI / 2).scale(1, .28, 1), V(x, ap + .012, z), Q(0, a, 0)); q.wire('dark', [V(x - .04, ap + .02, z), V(x + .01, ap + .055, z + .03), V(x + .05, ap + .02, z + .01)], .006, 64); }
  q.end(root);
  buildExtinguisher({ TF }, at(root, 1.12, fl + .55, z1 + .005), { hang: true, sign: 1.15 });
}

/** หลังคาโค้ง 1 ช่วง ยาว d (พิกัด: x = ห่างจากขอบถนนติดลบไปทางรั้ว, z ตามแนวเดิน)  first = ปิดขอบหน้าจั่ว */
export function buildWalkRoof({ TF }, root, edge, d, first){
  const q = TF.begin(), { R, A, c, y } = WALK, cx = edge - c, p = (a, k = 0) => [cx + (R + k) * Math.sin(a), y + (R + k) * Math.cos(a)], L = d + .02;
  q.put('asI', uvs(new THREE.CylinderGeometry(R, R, L, 14, 1, true, -A, 2 * A), 0, 1, 0, L / .22), V(cx, y, 0), Q(PI / 2, 0, 0).multiply(Q(0, PI, 0)));
  for(const a of [-.86, -.45, 0, .45, .86]){ const [x, h] = p(a, -.035); q.rod('asJ', V(x, h, -L / 2), V(x, h, L / 2), .02, 6); }
  for(const s of [-1, 1]){ const [x, h] = p(s * A); q.span('asG', x - .03, x + .03, h - .07, h + .025, -L / 2, L / 2); }
  if(first) for(let i = 0; i < 14; i++){ const a = -A + (i + .5) * 2 * A / 14, [x, h] = p(a, .0); q.put('asG', new THREE.BoxGeometry(2 * A * R / 14 - .008, .17, .03), V(x, h - .02, -L / 2 - .015), Q(0, 0, -a)); }
  q.end(root);
}
/** เสาเดี่ยวฝั่งรั้ว ฐานปูน แผ่นค้ำโค้ง และซี่โค้งรับหลังคา  กลุ่มอยู่ที่โคนเสา */
export function buildWalkPost({ TF }, root, tube){
  const q = TF.begin(), { R, A, c, y, post } = WALK, o = post - c, a0 = -Math.asin(o / R), top = y + R * Math.cos(a0) - .06;
  q.rbox('asC', -.17, .17, -.1, .16, -.17, .17, .015); q.span('white', -.1, .1, .16, .172, -.1, .1); q.rod('white', V(0, .16, 0), V(0, top, 0), .055, 16);
  const P = []; for(let i = 0; i <= 14; i++){ const a = -A + .02 + i * (2 * A - .04) / 14; P.push(V(o + (R - .1) * Math.sin(a), y + (R - .1) * Math.cos(a), 0)); } q.wire('white', P, .035);
  for(const s of [-1, 1]){ const k = s > 0 ? .85 : .13, S = new THREE.Shape(), f = (x) => y + Math.sqrt(Math.max(0, (R - .1) ** 2 - (x - o) ** 2)); S.moveTo(0, top - .75 * (s > 0 ? 1 : .6)); S.lineTo(0, f(0)); for(let i = 1; i <= 8; i++) S.lineTo(s * k * i / 8, f(s * k * i / 8)); S.quadraticCurveTo(s * k * .22, f(s * k * .3) - .16, 0, top - .75 * (s > 0 ? 1 : .6)); q.put('white', new THREE.ExtrudeGeometry(S, { depth: .012, bevelEnabled: false }), V(0, 0, -.006)); }
  if(tube){ const x = o, h = y + R - .19; q.rbox('white', x - .05, x + .05, h, h + .06, -.62, .62, .01); q.rod('asL', V(x, h - .022, -.58), V(x, h - .022, .58), .014, 8); }
  q.end(root);
}
/** ทางเท้าอิฐ 1 ช่วง: อิฐแดงเขียว ขอบปูน ดินโคนต้นไม้  v = ระยะสะสมตามแนวเดิน, band = แถบปูนขวาง */
export function buildWalkFloor({ TF }, root, edge, d, v, band){
  const q = TF.begin(), W = WALK.pave, L = d + .02; q.span('asC', edge - W - .1, edge, -.3, .15, -L / 2, L / 2); q.span('soil', edge - 3.2, edge - W - .1, -.3, .1, -L / 2, L / 2); q.span('asC', edge - W - .1, edge - W, .1, .17, -L / 2, L / 2);
  q.put('asD', uvs(new THREE.PlaneGeometry(W, L), 1, 0, (v + d) / 2, v / 2), V(edge - W / 2, .156, 0), Q(-PI / 2, 0, 0)); if(band) q.span('asC', edge - W, edge, .14, .16, -.14, .14); q.end(root);
}
/** ป้ายจุดรวมพล หันหน้าไปทิศใต้ (-z) */
export function buildAssemblySign({ TF }, root){ const q = TF.begin(); q.rod('asG', V(0, 0, 0), V(0, 2.1, 0), .032, 12); q.rod('rust', V(.09, 0, .02), V(.09, 1.6, .02), .018, 8); q.rbox('white', -.45, .45, 1.55, 2.15, -.05, -.035, .004); plane(q, 'asN', .9, .6, V(0, 1.85, -.0515), Q(0, PI, 0)); for(const y of [1.65, 2.05]) q.nut(V(0, y, -.05), V(0, 0, -1), .009); q.end(root); }
