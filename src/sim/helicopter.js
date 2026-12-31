// เฮลิคอปเตอร์ทรง Bell 206 ตามรูปถ่าย (ขนาดจริง): ลำตัวขาว-น้ำเงินคาดเส้น กระจกใสเห็นห้องนักบิน ฝาครอบเครื่องยนต์ โบมหาง ใบพัดหลัก 2 ใบ แท่นสกี ไฟส่องค้นหา
//   แกน: +z = หัวเครื่อง, +y = บน, +x = ซ้ายของเครื่อง  y = 0 ใต้แท่นสกี   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น hl)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

/** ระยะหลัก: hub = จุดหมุนใบพัด, R = รัศมีใบพัด, tail = จุดหมุนใบพัดหาง, lamp = หน้าโคมไฟส่อง, seat = [ระยะซ้าย-ขวา, พื้น, z], beacon = ไฟกะพริบ */
export const HELI = { hub: [0, 2.98, 0], R: 5.08, tail: [.2, 1.63, -5.82], lamp: [0, .36, 1.36], seat: [.3, .64, .42], beacon: [[0, 2.53, -5.83], [0, .52, -.9]] };

// กรอบภาพข้างลำ [z ท้าย, z หัว, y ล่าง, y บน]
const BOX = { body: [-2.7, 2.6, .45, 2.2], cowl: [-2.6, 1.1, 1.75, 2.45], boom: [-6.3, -2.4, 1.2, 1.9], fin: [-6.4, -5.1, .55, 2.6] };
const WHITE = '#e9ebec', BLUE = '#1c3f80', DEEP = '#132a57', LINE = '#7f878d';

// ───────── ลายข้างลำ (ครึ่งบนของภาพ = ด้านซ้าย, ครึ่งล่าง = ด้านขวา กลับทิศให้อ่านตัวหนังสือถูก) ─────────
const sides = (cv, w, h, box, draw) => cv(w, h * 2, (c) => { for(const s of [0, 1]){ c.save(); c.translate(0, s * h); c.beginPath(); c.rect(0, 0, w, h); c.clip(); const [z0, z1, y0, y1] = box, X = (z) => (s ? (z - z0) : (z1 - z)) / (z1 - z0) * w, Y = (y) => (y1 - y) / (y1 - y0) * h; draw(c, X, Y, w / (z1 - z0), s); c.restore(); } });
const path = (c, X, Y, P, close = true) => { c.beginPath(); P.forEach(([z, y], i) => c[i ? 'lineTo' : 'moveTo'](X(z), Y(y))); if(close) c.closePath(); };
const curve = (c, X, Y, P) => { const S = new THREE.SplineCurve(P.map((p) => new THREE.Vector2(...p))).getPoints(60); c.beginPath(); S.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p.x), Y(p.y))); return S; };
const round = (c, X, Y, P, r) => { const n = P.length, q = P.map(([z, y]) => [X(z), Y(y)]); c.beginPath(); for(let i = 0; i < n; i++){ const a = q[(i + n - 1) % n], b = q[i], d = q[(i + 1) % n], k = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]), t = Math.min(.45, r / l); return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; }, s = k(b, a), e = k(b, d); c[i ? 'lineTo' : 'moveTo'](...s); c.quadraticCurveTo(...b, ...e); } c.closePath(); };
// ขอบบนของสีน้ำเงิน
const WAIST = [[2.6, 1.06], [2.3, 1.18], [1.7, 1.3], [1.0, 1.36], [0, 1.37], [-.7, 1.4], [-1.3, 1.5], [-1.9, 1.66], [-2.4, 1.78], [-2.75, 1.82]];
/** กระจก: กระจกหน้า ประตูหน้า ประตูหลัง และกระจกใต้คาง */
const WIN = [[[1.98, 1.42], [2.02, 1.62], [1.6, 1.9], [1.2, 2.12], [.86, 2.19], [.82, 1.9], [.98, 1.47]], [[.72, 1.97], [.36, 1.97], [.3, 1.9], [.3, 1.47], [.84, 1.47]], [[.04, 1.95], [-.66, 1.95], [-.66, 1.45], [.04, 1.45]], [[2.28, 1.02], [1.9, 1.16], [1.4, 1.2], [1.28, 1.08], [1.42, .84], [1.8, .74], [2.1, .82]]];

export const bodyCanvas = (cv) => sides(cv, 2048, 676, BOX.body, (c, X, Y, k) => {
  c.fillStyle = WHITE; c.fillRect(0, 0, 2048, 700); const S = curve(c, X, Y, WAIST); c.lineTo(X(-2.75), Y(.4)); c.lineTo(X(2.65), Y(.4)); c.closePath(); const g = c.createLinearGradient(0, Y(1.8), 0, Y(.5)); g.addColorStop(0, BLUE); g.addColorStop(.45, BLUE); g.addColorStop(1, DEEP); c.fillStyle = g; c.fill(); void S;
  c.strokeStyle = WHITE; for(const [d, w, e] of [[.045, .016, .06], [.095, .018, .16], [.155, .012, .3]]){ curve(c, X, Y, WAIST.map(([z, y]) => [z, y - d - Math.max(0, -z - .4) * e])); c.lineWidth = w * k; c.stroke(); }
  // แนวต่อแผ่น หมุดย้ำ ประตู มือจับ
  c.strokeStyle = 'rgba(70,78,86,.75)'; c.lineWidth = 2.4; for(const P of [[[.92, 2.02], [.24, 2.02], [.16, 1.9], [.16, .72], [.62, .72], [.98, 1.02], [1.06, 1.4]], [[.1, 2.0], [-.76, 2.0], [-.76, .74], [.1, .74]]]){ round(c, X, Y, P, 26); c.stroke(); } for(const z of [-1.15, -1.75, -2.3]){ path(c, X, Y, [[z, .5], [z, 2.1]], false); c.stroke(); } path(c, X, Y, [[-1.15, 1.2], [-2.6, 1.34]], false); c.stroke();
  c.fillStyle = 'rgba(60,68,76,.5)'; for(const z of [-1.11, -1.19, -1.71, -1.79, -2.26, -2.34]) for(let y = .7; y < 2; y += .045) c.fillRect(X(z) - 1, Y(y) - 1, 2.4, 2.4); for(let z = -2.5; z < 2.2; z += .045) c.fillRect(X(z) - 1, Y(.7) - 1, 2.4, 2.4);
  for(const z of [.3, -.62]){ c.fillStyle = '#c3c8cb'; c.fillRect(X(z) - 24, Y(1.27) - 8, 48, 16); c.fillStyle = '#22272c'; c.fillRect(X(z) - 18, Y(1.27) - 4, 28, 8); }
  c.fillStyle = '#2a3036'; c.beginPath(); c.arc(X(-1.42), Y(1.72), 11, 0, 7); c.fill();
  // ช่องกระจก: ขอบยางเข้มแล้วเจาะโปร่ง
  for(const P of WIN){ round(c, X, Y, P, 30); c.lineWidth = 13; c.strokeStyle = '#2b3238'; c.stroke(); c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over'; }
  c.strokeStyle = '#d5d9db'; c.lineWidth = 9; path(c, X, Y, [[.04, 1.8], [-.66, 1.8]], false); c.stroke();
});
export const cowlCanvas = (cv, name) => sides(cv, 1024, 194, BOX.cowl, (c, X, Y) => { c.fillStyle = WHITE; c.fillRect(0, 0, 1024, 200);
  c.fillStyle = BLUE; path(c, X, Y, [[-1.75, 1.75], [-2.6, 1.98], [-2.6, 1.7]]); c.fill(); c.strokeStyle = LINE; c.lineWidth = 1.6; for(const z of [-.2, -.52, -1.55]){ path(c, X, Y, [[z, 1.7], [z, 2.45]], false); c.stroke(); }
  for(let i = 0; i < 5; i++){ const z = -.72 - i * .155, w = i ? .11 : .17; round(c, X, Y, [[z + w / 2 + (i ? 0 : .04), 2.2], [z - w / 2, 2.18 - i * .008], [z - w / 2, 1.99], [z + w / 2, 2.0]], 7); c.fillStyle = '#5c646a'; c.fill(); c.stroke(); c.fillStyle = 'rgba(20,24,28,.55)'; for(let y = 2.01; y < 2.17; y += .02) c.fillRect(X(z) - w * 125, Y(y), w * 250, 2.4); }
  round(c, X, Y, [[-1.68, 2.13], [-1.78, 2.1], [-1.9, 2.0], [-1.86, 1.93], [-1.68, 1.95]], 6); c.fillStyle = '#6c747a'; c.fill(); c.fillStyle = '#23282d'; for(const z of [-.27, -.38]){ path(c, X, Y, [[z + .06, 2.3], [z, 2.3], [z - .05, 2.12], [z + .01, 2.12]]); c.fill(); }
  c.fillStyle = BLUE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 40px Arial, sans-serif'; c.fillText(name, X(.09), Y(2.07)); });
export const boomCanvas = (cv, reg) => sides(cv, 1400, 252, BOX.boom, (c, X, Y) => { c.fillStyle = BLUE; c.fillRect(0, 0, 1400, 260); const g = c.createLinearGradient(0, Y(1.62), 0, Y(1.35)); g.addColorStop(0, 'rgba(12,24,52,0)'); g.addColorStop(1, 'rgba(12,24,52,.7)'); c.fillStyle = g; c.fillRect(0, 0, 1400, 260);
  c.strokeStyle = WHITE; c.lineWidth = 7; for(const z of [-3.6, -4.55]){ path(c, X, Y, [[z + .35, 1.5], [z - .35, 1.86]], false); c.stroke(); } c.fillStyle = WHITE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(X(-3.12), Y(1.56)); c.font = 'italic 700 74px Arial, sans-serif'; c.fillText(reg, 0, 3); c.restore();
  c.fillStyle = '#b3262b'; c.fillRect(X(-5.0) - 44, Y(1.6) - 13, 88, 26); c.strokeStyle = '#f2f2ee'; c.lineWidth = 2.5; c.strokeRect(X(-5.0) - 42, Y(1.6) - 11, 84, 22); c.fillStyle = '#fff'; c.font = '700 17px Arial'; c.fillText('DANGER', X(-5.0), Y(1.6) + 1); });
export const finCanvas = (cv) => sides(cv, 512, 808, BOX.fin, (c, X, Y) => { c.fillStyle = BLUE; c.fillRect(0, 0, 512, 820); c.strokeStyle = WHITE; c.lineWidth = 20; for(const y of [1.86, 1.12]){ path(c, X, Y, [[-5.1, y - .06], [-6.4, y + .16]], false); c.stroke(); } c.fillStyle = 'rgba(8,16,36,.35)'; for(let y = .6; y < 2.6; y += .05) c.fillRect(X(-5.86), Y(y), 2, 2); });

// ───────── รูปทรง ─────────
/** ผิวตัวถังจากหน้าตัดตามแนว z: [z, ครึ่งกว้าง, y ล่าง, y บน]  e = ความเหลี่ยม, off = ขยาย/หด, box = กรอบภาพข้างลำ */
function loft(S, box, e = 2.5, nz = 72, na = 56, off = 0){
  const cv = [1, 2, 3].map((k) => { const n = S.length; return (t) => { let i = Math.min(n - 2, Math.floor(t)); const f = t - i, p = (j) => S[Math.max(0, Math.min(n - 1, j))][k], m = (j) => { if(j <= 0 || j >= n - 1) return 0; const a = p(j) - p(j - 1), b = p(j + 1) - p(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }, d = p(i), h = p(i + 1), f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * d + (f3 - 2 * f2 + f) * m(i) + (3 * f2 - 2 * f3) * h + (f3 - f2) * m(i + 1); }; });
  const P = [], U = [], I = [], [z0, z1, y0, y1] = box, zs = (t) => { const i = Math.min(S.length - 2, Math.floor(t)); return S[i][0] + (S[i + 1][0] - S[i][0]) * (t - i); };
  // สองด้านแยกจุดกัน เพื่อให้ภาพซ้าย/ขวาไม่ปนกัน
  for(const s of [1, -1]){ const b = P.length / 3; for(let j = 0; j <= nz; j++){ const t = j / nz * (S.length - 1), z = zs(t), w = Math.max(.004, cv[0](t) + off), lo = cv[1](t) - off, hi = cv[2](t) + off, m = lo + (hi - lo) * .47; for(let i = 0; i <= na / 2; i++){ const a = -PI / 2 + i / (na / 2) * PI, ca = Math.cos(a), sa = Math.sin(a), x = s * w * Math.pow(Math.abs(ca), 2 / e), y = m + Math.sign(sa) * Math.pow(Math.abs(sa), 2 / e) * (sa > 0 ? hi - m : m - lo); P.push(x, y, z); const u = s > 0 ? (z1 - z) / (z1 - z0) : (z - z0) / (z1 - z0), v = Math.min(.998, Math.max(.002, (y - y0) / (y1 - y0))); U.push(u, s > 0 ? .5 + v / 2 : v / 2); } }
    const r = na / 2 + 1; for(let j = 0; j < nz; j++) for(let i = 0; i < na / 2; i++){ const q = b + j * r + i; I.push(...(s > 0 ? [q, q + r, q + 1, q + 1, q + r, q + r + 1] : [q, q + 1, q + r, q + 1, q + r + 1, q + r])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  { const N = g.attributes.normal, r = na / 2 + 1, h = P.length / 6; for(let j = 0; j <= nz; j++) for(const i of [0, r - 1]){ const a = j * r + i, b = h + a, n = V(0, N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); } }   // เชื่อมเงาที่แนวกลางลำ
  return g;
}
const BODY = [[2.53, .02, 1.0, 1.05], [2.47, .15, .9, 1.17], [2.3, .34, .78, 1.3], [2.0, .5, .67, 1.46], [1.6, .6, .6, 1.71], [1.2, .655, .56, 1.93], [.8, .68, .55, 2.05], [.3, .685, .55, 2.09], [-.4, .685, .55, 2.09], [-1.0, .66, .57, 2.07], [-1.5, .58, .64, 2.02], [-1.9, .46, .78, 1.93], [-2.25, .32, 1.02, 1.83], [-2.5, .22, 1.24, 1.75], [-2.65, .185, 1.34, 1.72]];
const COWL = [[.9, .05, 2.0, 2.06], [.74, .22, 1.94, 2.13], [.45, .34, 1.85, 2.24], [.1, .37, 1.8, 2.31], [-.5, .37, 1.8, 2.34], [-1.1, .35, 1.8, 2.3], [-1.6, .3, 1.75, 2.17], [-2.05, .22, 1.7, 1.98], [-2.45, .13, 1.6, 1.77]];
const BOOM = [[-2.5, .19, 1.345, 1.735], [-3.4, .165, 1.4, 1.735], [-4.5, .135, 1.47, 1.735], [-5.6, .105, 1.53, 1.735], [-6.0, .1, 1.54, 1.72], [-6.2, .06, 1.58, 1.68], [-6.26, .01, 1.62, 1.64]];
/** แผ่นปีกตั้ง (แพนหางดิ่ง) จากเส้นรอบรูป [z, y] */
function fin(P, th, box){ const s = new THREE.Shape(P.map(([z, y]) => new THREE.Vector2(z, y))), g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: .02, bevelSize: .025, bevelSegments: 3 }); g.translate(0, 0, -th / 2); g.rotateY(-PI / 2); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, [z0, z1, y0, y1] = box; for(let i = 0; i < p.count; i++){ const z = p.getZ(i), v = (p.getY(i) - y0) / (y1 - y0), l = n.getX(i) >= 0; u.setXY(i, l ? (z1 - z) / (z1 - z0) : (z - z0) / (z1 - z0), l ? .5 + v / 2 : v / 2); } return g; }
/** ใบพัด/แพนหางรูปแอร์ฟอยล์: ยาว L ตามแกน x (เริ่ม x0) กว้าง c หนา t  ขอบหน้าอยู่ทาง +z */
function foil(x0, L, c, t){ const s = new THREE.Shape(); s.moveTo(c * .7, 0); s.quadraticCurveTo(c * .1, t * .75, -c * .16, t * .5); s.quadraticCurveTo(-c * .3, t * .36, -c * .3, 0); s.quadraticCurveTo(-c * .3, -t * .36, -c * .16, -t * .42); s.quadraticCurveTo(c * .1, -t * .45, c * .7, 0); return new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 6 }).rotateY(PI / 2).translate(x0, 0, 0); }

/** ตัวเครื่องทั้งลำ (ไม่รวมใบพัดที่หมุน) ใส่ลงใน root */
export function buildHeli({ TF }, root){
  const q = TF.begin(); q.put('hlB', loft(BODY, BOX.body)); q.put('hlI', loft(BODY, BOX.body, 2.5, 72, 56, -.018)); q.put('hlC', loft(COWL, BOX.cowl, 2.9, 48, 40)); q.put('hlT', loft(BOOM, BOX.boom, 2, 40, 28));
  q.put('hlF', fin([[-5.28, 1.62], [-5.6, 2.46], [-5.9, 2.46], [-5.86, 1.62]], .03, BOX.fin)); q.put('hlF', fin([[-5.24, 1.64], [-5.82, 1.64], [-6.14, .78], [-5.86, .74]], .03, BOX.fin));
  // แพนหางระดับ คว่ำเหมือนรูป ไฟนำร่องแดง/เขียว ปลายปีก
  for(const s of [-1, 1]){ const g = foil(0, .92, .46, s * -.075); if(s < 0) g.rotateZ(PI); q.put('hlN', g, V(s * .1, 1.62, -4.05), Q(-.06, 0, 0)); q.rbox('hlN', Math.min(s * 1.01, s * 1.045), Math.max(s * 1.01, s * 1.045), 1.5, 1.72, -4.42, -3.88, .012); q.put(s > 0 ? 'hlr' : 'hlg', new THREE.SphereGeometry(.028, 12, 8), V(s * 1.055, 1.62, -3.98)); }
  // ปลอกแกนใบพัด เสา ก้านปรับมุมใบ
  q.put('hlW', new THREE.LatheGeometry([[.36, -.1], [.345, .02], [.3, .06], [.2, .075], [.0, .08]].map((p) => new THREE.Vector2(...p)), 32), V(0, 2.32, 0)); q.rod('hlW', V(0, 2.36, 0), V(0, 2.95, 0), .042, 16); q.rod('hlA', V(0, 2.4, 0), V(0, 2.47, 0), .13, 20); q.rod('hlA', V(0, 2.62, 0), V(0, 2.66, 0), .085, 18);
  // ท่อไอเสียคู่ ช่องลมเข้า เสาอากาศ ใบมีดตัดสายไฟ
  for(const s of [-1, 1]){ q.rod('hlA', V(s * .13, 2.24, -.92), V(s * .2, 2.46, -1.08), .085, 18, .095); q.rod('hlK', V(s * .199, 2.457, -1.078), V(s * .2005, 2.4615, -1.0815), .082, 18); q.rod('hlW', V(s * .16, 2.02, .92), V(s * .2, 2.42, .74), .011, 8, .005); }
  { const f = (P, m, th = .012) => { const g = fin(P, th, BOX.fin); q.put(m, g); }; f([[1.24, 1.92], [1.0, 2.0], [1.1, 2.07], [1.64, 2.34], [1.24, 2.02]], 'hlW'); f([[2.0, .7], [1.78, .64], [1.72, .6], [2.2, .44]], 'hlN'); } q.rod('hlA', V(0, 1.1, 2.5), V(0, 1.08, 2.68), .011, 8);
  // เสากลางกระจกหน้า ที่ปัดน้ำฝน กรอบประตู
  { const top = [[1.98, 1.475], [1.6, 1.715], [1.2, 1.935], [.86, 2.045]].map(([z, y]) => V(0, y, z)); q.wire('hlW', top, .02); } for(const s of [-1, 1]) q.wire('hlK', [V(s * .1, 1.5, 1.97), V(s * .24, 1.6, 1.73), V(s * .34, 1.7, 1.5)], .008);
  // แท่นสกี ท่อขวางโค้ง บันไดขึ้น หัวงอน
  for(const s of [-1, 1]){ q.wire('hlN', [V(s * .96, .2, 1.62), V(s * .96, .1, 1.45), V(s * .96, .048, 1.24), V(s * .96, .042, .9), V(s * .96, .042, 0), V(s * .96, .042, -.7), V(s * .96, .042, -1.32)], .042, 60); q.put('hlN', new THREE.SphereGeometry(.042, 10, 8), V(s * .96, .2, 1.62)); q.put('hlN', new THREE.SphereGeometry(.042, 10, 8), V(s * .96, .042, -1.32));
    for(const z of [.62, -.78]){ q.wire('hlN', [V(s * .3, .585, z), V(s * .56, .57, z), V(s * .76, .46, z), V(s * .89, .24, z), V(s * .955, .05, z)], .034, 40); q.rod('hlA', V(s * .93, .12, z), V(s * .952, .06, z), .045, 14); } for(const z of [1.0, .2, -.35, -1.1]) q.rod('hlA', V(s * .96, .042, z - .012), V(s * .96, .042, z + .012), .047, 14); q.span('hlK', Math.min(s * .7, s * .84), Math.max(s * .7, s * .84), .5, .525, .1, .5); q.rod('hlK', V(s * .6, .6, .3), V(s * .74, .51, .3), .014, 8); }
  for(const z of [.62, -.78]) q.span('hlK', -.36, .36, .53, .6, z - .06, z + .06);
  // โคมไฟส่องค้นหา ลำโพง กล่องอุปกรณ์ใต้ท้อง
  { const [, y, z] = HELI.lamp; q.rod('hlK', V(0, y, z - .36), V(0, y, z), .135, 28); q.rod('hlA', V(0, y, z - .004), V(0, y, z + .006), .142, 28, .142); q.rod('hlK', V(0, y, z - .42), V(0, y, z - .36), .1, 24, .135); q.rod('hlL', V(0, y, z + .004), V(0, y, z + .012), .118, 28); for(const s of [-1, 1]) q.span('hlK', s * .15 - .012, s * .15 + .012, y - .03, .6, z - .24, z - .14); q.span('hlK', -.16, .16, .57, .62, z - .26, z - .12); q.rbox('hlW', -.2, .2, .4, .56, .72, .9, .015); for(const x of [-.1, .1]) q.rod('hlK', V(x, .48, .9), V(x, .48, .906), .06, 16); }
  for(const z of [-.2, -.5]) q.rod('hlW', V(.12, .56, z), V(.12, .34, z - .06), .009, 6, .004);
  // หางกันกระแทก แท่นเฟืองใบพัดหาง
  q.wire('hlA', [V(0, .84, -5.98), V(0, .66, -6.15), V(0, .6, -6.45)], .014); q.rod('hlA', V(0, 1.63, -5.82), V(.2, 1.63, -5.82), .045, 14); q.rbox('hlN', -.08, .1, 1.54, 1.76, -5.98, -5.66, .04); q.rod('hlA', V(0, 2.45, -5.83), V(0, 2.485, -5.83), .045, 16);
  for(const s of [-1, 1]) q.rod('hlA', V(s * .3, 1.62, -2.0), V(s * .34, 1.62, -2.0), .03, 10);
  // ภายใน: พื้น ผนังหลัง เบาะหน้า 2 เบาะหลังยาว แผงหน้าปัด คอนโซล คันบังคับ
  const [sx, fy, sz] = HELI.seat; q.span('hlD', -.4, .4, fy - .04, fy, -1.0, 1.2); q.span('hlD', -.24, .24, fy + .06, fy + .08, 1.2, 1.75); { const P = []; for(let i = 0; i < 40; i++){ const a = i / 40 * 2 * PI, k = (v) => Math.sign(v) * Math.pow(Math.abs(v), .8), y = k(Math.sin(a)); P.push(new THREE.Vector2(.625 * k(Math.cos(a)), 1.275 + y * (y > 0 ? .75 : .66))); } q.put('hlD', new THREE.ShapeGeometry(new THREE.Shape(P)), V(0, 0, -.97)); } q.span('hlD', -.46, .46, 1.915, 1.93, -.96, .74); q.rbox('hlS', -.44, .44, fy, fy + .38, -.92, -.42, .05); q.rbox('hlS', -.54, .54, fy + .36, fy + .95, -.95, -.82, .05); q.span('hlD', -.05, .05, fy, 1.92, -.06, .04);
  for(const s of [-1, 1]){ const x = s * sx; q.rbox('hlD', x - .2, x + .2, fy, fy + .2, sz - .2, sz + .24, .02); q.rbox('hlS', x - .23, x + .23, fy + .2, fy + .32, sz - .2, sz + .3, .05); q.rbox('hlS', x - .23, x + .23, fy + .3, fy + .92, sz - .32, sz - .21, .05); for(const d of [-.1, .1]) q.span('hlA', x + d - .02, x + d + .02, fy + .4, fy + .9, sz - .208, sz - .203); q.wire('hlK', [V(x - .03, fy, sz + .5), V(x - .03, fy + .3, sz + .52), V(x - .04, fy + .52, sz + .4)], .013); q.rod('hlK', V(x - .04, fy + .5, sz + .4), V(x - .04, fy + .62, sz + .385), .021, 10); q.rod('hlK', V(x + .25, fy + .2, sz - .05), V(x + .25, fy + .4, sz + .24), .015, 8); for(const d of [-.1, .1]) q.rbox('hlA', x + d - .04, x + d + .04, fy + .05, fy + .17, sz + .84, sz + .86, .006); }
  q.rbox('hlK', -.14, .14, fy, fy + .46, 1.12, 1.5, .03); q.put('hlP', new THREE.PlaneGeometry(.74, .3), V(0, fy + .6, 1.36), Q(.12, PI, 0)); q.rbox('hlK', -.4, .4, fy + .42, fy + .77, 1.375, 1.5, .03); q.rbox('hlK', -.43, .43, fy + .75, fy + .79, 1.3, 1.52, .015);
  q.end(root); { const g = TF.begin(); g.put('hlV', loft(BODY, BOX.body, 2.5, 72, 56, -.007)); g.end(root); }
}
/** ใบพัดหลัก 2 ใบ ดุมขาว ก้านปรับมุม แถบแดง/ขาวโคนใบ */
export function buildRotor({ TF }, root){
  const q = TF.begin(), R = HELI.R; q.rbox('hlW', -.62, .62, -.05, .05, -.075, .075, .03); q.rod('hlA', V(0, -.1, 0), V(0, .12, 0), .06, 16); q.rod('hlA', V(0, 0, -.16), V(0, 0, .16), .045, 14); q.rod('hlA', V(0, .12, 0), V(0, .17, 0), .035, 12);
  for(const s of [-1, 1]){ const T = Q(0, s < 0 ? PI : 0, 0), p = (x, y, z) => V(x, y, z).applyQuaternion(T); q.put('hlR', foil(.95, R - 1.35, .33, .045), V(0, 0, 0), T); q.put('hlY', foil(R - .4, .4, .33, .046), V(0, 0, 0), T); q.put(s > 0 ? 'hlr0' : 'hlW', foil(1.35, .5, .334, .05), V(0, 0, 0), T);
    q.rod('hlW', p(.5, 0, 0), p(.86, 0, 0), .075, 16); q.rod('hlA', p(.84, 0, 0), p(.92, 0, 0), .088, 16); for(const z of [-.09, .09]){ q.put('hlA', new THREE.BoxGeometry(.3, .05, .035), p(1.0, 0, z * .8), T); q.rod('hlA', p(1.05, -.045, z), p(1.05, .05, z), .022, 8); } q.rod('hlW', p(.55, -.02, .17), p(.1, -.5, .1), .013, 8); q.rod('hlA', p(.55, -.01, .02), p(.55, -.01, .18), .016, 8); }
  q.end(root);
}
/** ใบพัดหาง 2 ใบ หมุนรอบแกน x */
export function buildTailRotor({ TF }, root){ const q = TF.begin(); q.rod('hlA', V(-.05, 0, 0), V(.09, 0, 0), .035, 14); q.rod('hlA', V(.02, -.14, 0), V(.02, .14, 0), .026, 12); for(const s of [-1, 1]){ q.put('hlR', new THREE.BoxGeometry(.016, .58, .13), V(.02, s * .42, 0), Q(0, .12 * s, 0)); q.put('hlr0', new THREE.BoxGeometry(.0165, .07, .131), V(.02, s * .745, 0), Q(0, .12 * s, 0)); q.put('hlW', new THREE.BoxGeometry(.0165, .07, .131), V(.02, s * .62, 0), Q(0, .12 * s, 0)); } q.end(root); }
