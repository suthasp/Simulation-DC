// ลานจอดเฮลิคอปเตอร์ 20×20 ม.: แผ่นคอนกรีตหล่อเป็นช่อง สีเส้นลอกตามอายุ รอยแท่นสกี ไฟขอบลานสีเขียว โคมส่องลาน ถุงลม ป้ายเตือน ถังดับเพลิง และทางหินคลุกจากถนน
//   พิกัดกลุ่ม: จุดกำเนิดกลางลาน +z = ทิศที่เครื่องหันหัวตอนลงจอด   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น hp)
import * as THREE from 'three';
import { buildExtinguisher } from './extinguisher';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const TH = '"Noto Sans Thai",Tahoma,sans-serif';

/** H = ครึ่งความกว้างลาน, sh = ไหล่กรวดรอบลาน, sock = ตำแหน่งเสาถุงลม, pole = ความสูงเสา */
export const PADS = { H: 10, sh: 2.2, sock: [14.5, 13.5], pole: 5.6 };

// ───────── ลายผิว ─────────
/** สีและคราบบนลาน (พื้นใส วางทับคอนกรีต) 1 ภาพ = 20 ม. */
export const padCanvas = (cv) => cv(2048, 2048, (c, w) => {
  const r = seq(8123), k = w / 20, X = (m) => w / 2 + m * k, blot = (g, x, y, q, a, col = '34,32,28') => { const d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, `rgba(${col},${a})`); d.addColorStop(1, `rgba(${col},0)`); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2); };
  // สีแผ่นต่างกันเล็กน้อย คราบน้ำขัง คราบตามรอยต่อ
  for(let i = 0; i < 4; i++) for(let j = 0; j < 4; j++){ c.fillStyle = r() < .5 ? `rgba(30,28,24,${r() * .13})` : `rgba(226,220,206,${r() * .1})`; c.fillRect(i * 5 * k, j * 5 * k, 5 * k, 5 * k); } for(let i = 0; i < 46; i++) blot(c, r() * w, r() * w, 60 + r() * 260, .05 + r() * .13);
  for(const m of [-5, 0, 5]) for(let i = 0; i < 34; i++){ blot(c, X(m) + (r() - .5) * 20, r() * w, 18 + r() * 42, .1 + r() * .14); blot(c, r() * w, X(m) + (r() - .5) * 20, 18 + r() * 42, .1 + r() * .14); }
  // สีเส้น: ขอบเหลือง วงกลม ตัว H ชื่อลาน น้ำหนักสูงสุด แล้วขูดให้ลอก
  const paint = cv(w, w, (g) => {
    g.strokeStyle = '#d9a51c'; g.lineWidth = .3 * k; g.strokeRect(X(-9.25), X(-9.25), 18.5 * k, 18.5 * k); g.strokeStyle = '#26282a'; g.lineWidth = .72 * k; g.beginPath(); g.arc(w / 2, w / 2, 6.9 * k, 0, 7); g.stroke(); g.strokeStyle = '#eceae2'; g.lineWidth = .5 * k; g.beginPath(); g.arc(w / 2, w / 2, 6.9 * k, 0, 7); g.stroke();
    const H = (d) => { for(const [a, b, e, f] of [[-1.95, -3, -1.15, 3], [1.15, -3, 1.95, 3], [-1.2, -.4, 1.2, .4]]) g.fillRect(X(a) - d, X(b) - d, (e - a) * k + 2 * d, (f - b) * k + 2 * d); }; g.fillStyle = '#26282a'; H(.1 * k); g.fillStyle = '#eceae2'; H(0);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#eceae2'; g.font = `700 ${.95 * k}px Arial, sans-serif`; g.fillText('TOC-RST', w / 2, X(8.15)); g.fillStyle = '#b32a22'; g.font = `700 ${.9 * k}px Arial, sans-serif`; g.fillText('1.5t', X(7.6), X(-7.95)); g.strokeStyle = '#eceae2'; g.lineWidth = .08 * k; g.strokeRect(X(6.55), X(-8.5), 2.1 * k, 1.1 * k);
    g.globalCompositeOperation = 'destination-out'; for(let i = 0; i < 15000; i++){ const x = r() * w, y = r() * w, s = r(); g.fillStyle = `rgba(0,0,0,${.15 + r() * .6})`; g.beginPath(); g.ellipse(x, y, .8 + s * s * 7, .6 + s * s * 3, r() * 3, 0, 7); g.fill(); } for(let i = 0; i < 90; i++) blot(g, r() * w, r() * w, 30 + r() * 120, .15 + r() * .4, '0,0,0');
    for(let i = 0; i < 1300; i++){ g.strokeStyle = `rgba(0,0,0,${.1 + r() * .4})`; g.lineWidth = .8 + r() * 1.6; const y = r() * w, x = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 130, y + (r() - .5) * 3); g.stroke(); } });
  c.globalAlpha = .93; c.drawImage(paint, 0, 0, w, w); c.globalAlpha = 1;
  // รอยต่อแผ่นอุดยาง รอยร้าวฝอย
  for(const m of [-5, 0, 5]) for(const v of [0, 1]){ c.fillStyle = 'rgba(28,27,25,.88)'; const p = X(m) - 1.6; v ? c.fillRect(p, 0, 3.2, w) : c.fillRect(0, p, w, 3.2); c.fillStyle = 'rgba(225,220,208,.2)'; v ? c.fillRect(p + 4, 0, 2, w) : c.fillRect(0, p + 4, w, 2); }
  for(let i = 0; i < 9; i++){ let x = r() * w, y = r() * w, a = r() * 6.3; c.strokeStyle = 'rgba(32,30,27,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); for(let j = 0; j < 26; j++){ a += (r() - .5) * .9; x += Math.cos(a) * 13; y += Math.sin(a) * 13; c.lineTo(x, y); } c.stroke(); }
  // รอยครูดแท่นสกีซ้ำ ๆ และคราบน้ำมันใต้เครื่อง (ภาพกลับหัว: หัวเครื่อง = ล่างของภาพ)
  c.lineCap = 'round'; for(let i = 0; i < 24; i++){ const ox = (r() - .5) * .5, oz = (r() - .5) * .9, t = (r() - .5) * .16, L = .7 + r() * 1.6; c.save(); c.translate(X(ox), X(oz)); c.rotate(t); for(const s of [-1, 1]){ c.strokeStyle = `rgba(24,24,25,${.12 + r() * .26})`; c.lineWidth = (.03 + r() * .06) * k; c.beginPath(); c.moveTo(s * .96 * k, -L * k); c.lineTo((s * .96 + (r() - .5) * .06) * k, L * k * .9); c.stroke(); } c.restore(); }
  for(let i = 0; i < 9; i++) blot(c, X((r() - .5) * 1.2), X(-1 + (r() - .5) * 2.4), 8 + r() * 34, .3 + r() * .3, '20,18,16');
});
/** ป้ายเตือนทางเข้าลาน */
export const padSignCanvas = (cv) => cv(768, 512, (c, w, h) => { c.fillStyle = '#f3f4f1'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c3f80'; c.fillRect(0, 0, w, 178); c.fillStyle = '#b8241f'; c.fillRect(0, 330, w, h - 330); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
  c.beginPath(); c.arc(98, 90, 62, 0, 7); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); c.font = '700 86px Arial'; c.fillText('H', 98, 94); c.font = `700 58px ${TH}`; c.fillText('ลานจอดเฮลิคอปเตอร์', 458, 66, 560); c.font = '700 42px Arial'; c.fillText('HELIPAD', 458, 132); c.fillStyle = '#22272c'; c.font = `700 44px ${TH}`; c.fillText('เฉพาะผู้ได้รับอนุญาต', w / 2, 226); c.font = '700 30px Arial'; c.fillText('AUTHORIZED PERSONNEL ONLY', w / 2, 286);
  c.fillStyle = '#fff'; c.font = `700 56px ${TH}`; c.fillText('อันตราย ระวังใบพัดหมุน', w / 2, 396, w - 60); c.font = '700 34px Arial'; c.fillText('DANGER  ROTATING BLADES', w / 2, 466); });
export const haloCanvas = (cv) => cv(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(190,255,205,.9)'); g.addColorStop(.18, 'rgba(70,255,120,.5)'); g.addColorStop(1, 'rgba(20,220,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });

/** จุดวางไฟขอบลาน 16 ดวง */
export const edgeLights = () => { const L = [], e = 9.68; for(let i = 0; i < 4; i++){ const p = -e + i * e / 2; L.push([p, -e], [e, p], [-p, e], [-e, -p]); } return L; };

/** โครงลานทั้งหมด (ไม่ขยับ) y = ผิวลาน, road = [ทิศ x, ทิศ z, ระยะปลายทาง] ทางหินคลุกไปถนน (พิกัดกลุ่ม), lamp = เพิ่มดวงไฟ */
export function buildHelipad({ TF }, root, { y, road, lamp }){
  const q = TF.begin(), { H, sh, sock: [kx, kz], pole } = PADS, r = seq(515), r2 = (a, b) => a + r() * (b - a);
  const sq = (a, d) => { const s = new THREE.Shape(); s.moveTo(-a + d, -a); s.lineTo(a - d, -a); s.lineTo(a, -a + d); s.lineTo(a, a - d); s.lineTo(a - d, a); s.lineTo(-a + d, a); s.lineTo(-a, a - d); s.lineTo(-a, -a + d); s.closePath(); return s; };
  // แผ่นคอนกรีต ขอบลบมุม ไหล่กรวดรอบลาน
  q.put('hpC', new THREE.ExtrudeGeometry(sq(H - .03, .02), { depth: y + .2 - .03, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }), V(0, -.2, 0), Q(-PI / 2, 0, 0)); { const c = sq(H + sh, 2.4).getPoints(), e = []; c.forEach((a, i) => { const b = c[(i + 1) % c.length], n = Math.round(a.distanceTo(b) / .45); for(let j = 0; j < n; j++) e.push(a.clone().lerp(b, j / n).multiplyScalar(1 + r2(-.012, .016))); }); const s = new THREE.Shape(e); s.holes.push(new THREE.Path(sq(H - .1, .02).getPoints().reverse())); q.put('hpG', new THREE.ExtrudeGeometry(s, { depth: .23, bevelEnabled: false }), V(0, -.2, 0), Q(-PI / 2, 0, 0)); }
  // ทางเข้าหินคลุกถึงขอบถนน ปากทางบานออก หลักสะท้อนแสง
  const [dx, dz, L] = road, nx = dz, nz = -dx, at = (s, u) => [dx * s + nx * u, dz * s + nz * u]; { const P = [], n = 60, a = H + 1.2; for(const s of [1, -1]) for(let i = 0; i <= n; i++){ const t = s > 0 ? i / n : 1 - i / n, u = 1.75 + 2.6 * Math.max(0, (t - .86) / .14) ** 2 + (i % n ? r2(-.14, .14) : 0); P.push(at(a + (L - a) * t, s * u)); } q.put('hpG', new THREE.ExtrudeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: .225, bevelEnabled: false }), V(0, -.2, 0), Q(-PI / 2, 0, 0));
    for(let s = H + 6; s < L - 3; s += 8) for(const e of [-1, 1]){ const [x, z] = at(s, e * 2.15); q.rod('white', V(x, 0, z), V(x, .8, z), .045, 12); q.rod('dark', V(x, .62, z), V(x, .7, z), .0465, 12); q.rod('hpr', V(x, .64, z), V(x, .68, z), .0475, 12); } }
  // ห่วงผูกเครื่อง ฝาครอบไฟขอบลาน ท่อร้อยสาย
  for(const a of [-1, 1]) for(const b of [-1, 1]){ q.rod('hlA', V(a * 3.4, y, b * 2.9), V(a * 3.4, y + .006, b * 2.9), .1, 20); q.put('hlA', new THREE.TorusGeometry(.055, .009, 6, 18), V(a * 3.4, y + .012, b * 2.9), Q(PI / 2, 0, 0)); }
  for(const [x, z] of edgeLights()){ q.rod('hpY', V(x, y - .01, z), V(x, y + .035, z), .12, 24, .1); q.rod('hlA', V(x, y + .035, z), V(x, y + .06, z), .075, 20); q.put('hpg', new THREE.SphereGeometry(.058, 16, 8, 0, 2 * PI, 0, PI / 2), V(x, y + .06, z)); for(let i = 0; i < 4; i++){ const a = i * PI / 2 + .4; q.rod('hlA', V(x + Math.cos(a) * .088, y + .034, z + Math.sin(a) * .088), V(x + Math.cos(a) * .088, y + .042, z + Math.sin(a) * .088), .008, 6); } }
  // โคมส่องลาน 4 มุม ตั้งเตี้ยบนฐานปูน
  for(const a of [-1, 1]) for(const b of [-1, 1]){ const x = a * 10.75, z = b * 10.75, ry = Math.atan2(-a, -b), T = Q(0, ry, 0), p = (u, v, w) => V(u, v, w).applyQuaternion(T).add(V(x, 0, z)); q.put('hpC', new THREE.BoxGeometry(.55, .24, .4), V(x, .08, z), T); for(const s of [-1, 1]) q.rod('hlA', p(s * .17, .2, 0), p(s * .17, .42, 0), .014, 8); q.put('dark', new THREE.BoxGeometry(.32, .22, .1), p(0, .4, 0), T.clone().multiply(Q(.12, 0, 0))); q.put('hpL', new THREE.PlaneGeometry(.28, .18), p(0, .394, .052), T.clone().multiply(Q(.12, 0, 0))); for(let i = -3; i <= 3; i++) q.put('dark', new THREE.BoxGeometry(.008, .2, .05), p(i * .045, .405, -.07), T); lamp(x - a * 1.2, .5, z - b * 1.2, 8.5); }
  // เสาถุงลม ปล้องแดงขาว ฐานปูน สลิงยึด ไฟแดงบนยอด
  q.put('hpC', new THREE.CylinderGeometry(.42, .48, .3, 24), V(kx, .1, kz)); q.rod('hlA', V(kx, .25, kz), V(kx, .27, kz), .16, 20); for(let i = 0; i < 4; i++){ const a = i * PI / 2 + .6; q.nut(V(kx + Math.cos(a) * .125, .27, kz + Math.sin(a) * .125), V(0, 1, 0), .014); } for(let i = 0; i < 7; i++) q.rod(i % 2 ? 'white' : 'hpR', V(kx, .27 + i * (pole - .27) / 7, kz), V(kx, .27 + (i + 1) * (pole - .27) / 7, kz), .052 - i * .003, 16);
  q.rod('hlA', V(kx, pole, kz), V(kx, pole + .22, kz), .02, 10); q.rod('dark', V(kx, pole + .22, kz), V(kx, pole + .25, kz), .05, 14); q.put('hpr', new THREE.CapsuleGeometry(.04, .05, 4, 12), V(kx, pole + .31, kz)); q.rbox('hlA', kx - .1, kx + .1, 1.1, 1.4, kz + .05, kz + .17, .012); q.rod('hlA', V(kx + .06, .2, kz + .11), V(kx + .06, 1.1, kz + .11), .014, 8);
  // ป้ายเตือนและถังดับเพลิงแบบล้อเลื่อนข้างทางเข้า
  { const [x, z] = at(H + 3.6, 2.9), ry = Math.atan2(dx, dz), T = Q(0, ry, 0), p = (u, v, w) => V(u, v, w).applyQuaternion(T).add(V(x, 0, z)); for(const s of [-1, 1]) q.rod('hlA', p(s * .5, 0, 0), p(s * .5, 2.05, 0), .03, 12); q.put('white', new THREE.BoxGeometry(1.32, .9, .02), p(0, 1.6, .04), T); q.put('hpS', new THREE.PlaneGeometry(1.29, .86), p(0, 1.6, .052), T);
    const [u, v] = at(H + 5.8, -3.3), e = (a, b, c) => V(a, b, c).applyQuaternion(T).add(V(u, .03, v)); q.put('hpC', new THREE.BoxGeometry(1.9, .16, .9), V(u, .03, v), T); q.rod('fhR', e(-.35, .32, 0), e(-.35, 1.0, 0), .16, 24); q.put('fhR', new THREE.SphereGeometry(.16, 24, 12, 0, 2 * PI, 0, PI / 2).scale(1, .7, 1), e(-.35, 1.0, 0)); q.rod('hlA', e(-.35, 1.1, 0), e(-.35, 1.2, 0), .035, 12); q.rod('hlK', e(-.62, .24, -.08), e(-.55, .24, -.08), .16, 24); q.rod('hlK', e(-.15, .24, -.08), e(-.08, .24, -.08), .16, 24); q.rod('hlA', e(-.6, .24, -.08), e(-.1, .24, -.08), .016, 8); for(const s of [-1, 1]) q.wire('hlA', [e(-.35 + s * .19, .15, .14), e(-.35 + s * .19, .7, -.17), e(-.35 + s * .19, 1.15, -.24), e(-.35, 1.22, -.3)], .014, 40); q.wire('rubber', [e(-.35, 1.18, .03), e(-.1, 1.05, .12), e(-.08, .6, .2), e(-.35, .4, .2), e(-.55, .65, .18), e(-.45, .95, .17)], .014, 50);
    const g = new THREE.Group(); g.position.copy(e(.45, .08, -.1)); g.quaternion.copy(T); root.add(g); buildExtinguisher({ TF }, g, {}); }
  q.end(root);
}
/** ถุงลม: 5 ปล้องส้มสลับขาว ต่อกันเป็นข้อ คืน step(t) ให้พลิ้วตามลม */
export function buildSock(m, root){
  const S = [], N = 5, L = .5, rad = (i) => .3 - i * .032; let p = root; const ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .012, 6, 28), m.metal); ring.rotation.y = PI / 2; ring.position.x = .14; root.add(ring); const arm = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .3, 8), m.metal); arm.rotation.z = PI / 2; arm.position.x = .02; root.add(arm);
  for(const s of [-1, 1]){ const b = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .33, 6), m.metal); b.position.set(.07, s * .15, 0); b.rotation.z = -s * .45; root.add(b); }
  for(let i = 0; i < N; i++){ const g = new THREE.Group(); g.position.x = i ? L : .14; p.add(g); const o = new THREE.Mesh(new THREE.CylinderGeometry(rad(i + 1), rad(i), L + .03, 22, 3, true).rotateZ(-PI / 2).translate(L / 2, 0, 0), i % 2 ? m.white : m.orange); g.add(o); S.push(g); p = g; }
  return (t) => { root.rotation.y = .35 * Math.sin(t * .23) + .12 * Math.sin(t * .9); const w = .5 + .28 * Math.sin(t * .37) + .1 * Math.sin(t * 1.7); S.forEach((g, i) => { g.rotation.z = -(1 - w) * (i ? .13 : .3) + .05 * Math.sin(t * 5.2 - i * 1.1); g.rotation.y = .05 * Math.sin(t * 4.1 - i * 1.3); }); };
}
