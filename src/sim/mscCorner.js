// มุมอาคาร MSC ฝั่ง TR7/TR8 แบบรูปถ่าย: สะพานรางไฟโครงท่อ บันไดภายนอก กล่องท่อร้อยสาย ช่องประตูและบานเกล็ดด้านข้าง
//   พื้นคอนกรีตพิมพ์ลาย ม้วนสายไฟ กองไม้ ป้ายเตือนความสูง   พิกัดเป็นของกลุ่มอาคาร (เมตร)  ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น co)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const FONT = 'Tahoma,"Noto Sans Thai",sans-serif';

// ───────── ลายผิว ─────────
/** คราบผนังทาสี (พื้นใส): คราบน้ำไหล สีหลุดเป็นปื้น รอยร้าว  peel = จำนวนปื้น, crack = จำนวนรอยร้าว */
export const wallStain = (cv, w, h, seed, { peel = 14, runs = 60, crack = 5 } = {}) => cv(w, h, (c) => { const r = seq(seed);
  for(let i = 0; i < 26; i++){ const x = r() * w, y = r() * h, R = 60 + r() * 220, g = c.createRadialGradient(x, y, 0, x, y, R), k = r() < .6 ? '92,104,112' : '226,232,234'; g.addColorStop(0, `rgba(${k},.13)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
  for(let i = 0; i < runs; i++){ const x = r() * w, y = r() < .45 ? 0 : r() * h * .8, L = h * (.04 + r() * r() * .3), W = 2 + r() * 12, a = .1 + r() * .24, g = c.createLinearGradient(0, y, 0, y + L); g.addColorStop(0, `rgba(66,72,74,${a})`); g.addColorStop(1, 'rgba(66,72,74,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - W / 2, y); c.lineTo(x + W / 2, y); c.lineTo(x + W * .15, y + L); c.lineTo(x - W * .15, y + L); c.fill(); }
  for(let i = 0; i < peel; i++){ const x = r() * w, y = r() * h, W = 50 + r() * 170, H = 18 + r() * 70; for(let k = 0; k < 900; k++){ const a = r() * 6.3, d = r() * r(), t = 1 - d, s = .6 + r() * r() * 5 * t; c.fillStyle = r() < .8 ? `rgba(${112 + r() * 26 | 0},${122 + r() * 24 | 0},${128 + r() * 22 | 0},${.2 + r() * .34})` : `rgba(222,228,229,${.08 + r() * .16})`; c.fillRect(x + Math.cos(a) * d * W, y + Math.sin(a) * d * H, s * (1 + r() * 2.2), s * (.5 + r() * .8)); } }
  for(let i = 0; i < crack; i++){ let x = r() * w, y = r() * h, a = r() * 6.3; c.strokeStyle = `rgba(70,76,78,${.4 + r() * .3})`; c.lineWidth = .8 + r() * 1.1; c.beginPath(); c.moveTo(x, y); for(let k = 0; k < 26; k++){ a += (r() - .5) * 1.3; x += Math.cos(a) * 11; y += Math.sin(a) * 9 + 2; c.lineTo(x, y); } c.stroke(); } });
/** พื้นคอนกรีตพิมพ์ลายหินสีชมพูอมเทา ร่องมีมอส (ปูซ้ำได้) */
export const paveCanvas = (cv) => cv(1024, 1024, (c, w, h) => { const r = seq(733), n = 8, s = w / n; c.fillStyle = '#7d736a'; c.fillRect(0, 0, w, h);
  for(let j = 0; j < n; j++) for(let i = 0; i < n; ){ const k = i < n - 1 && r() < .35 ? 2 : 1, x = i * s, y = j * s, t = r(); c.fillStyle = t < .55 ? `rgb(${168 + r() * 16 | 0},${146 + r() * 12 | 0},${136 + r() * 12 | 0})` : `rgb(${160 + r() * 16 | 0},${146 + r() * 10 | 0},${135 + r() * 10 | 0})`; c.fillRect(x + 3, y + 3, k * s - 6, s - 6);
    for(let q = 0; q < 5; q++){ c.strokeStyle = `rgba(${r() < .5 ? '96,82,76' : '206,190,180'},${.1 + r() * .16})`; c.lineWidth = 1 + r() * 3; c.beginPath(); let a = x + r() * k * s, b = y + r() * s; c.moveTo(a, b); for(let z = 0; z < 5; z++){ a = Math.min(x + k * s - 5, Math.max(x + 5, a + (r() - .5) * 60)); b = Math.min(y + s - 5, Math.max(y + 5, b + (r() - .5) * 40)); c.lineTo(a, b); } c.stroke(); } i += k; }
  for(let i = 0; i < 22000; i++){ c.fillStyle = r() < .55 ? 'rgba(58,50,44,.12)' : 'rgba(226,214,204,.12)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  for(let i = 0; i < 420; i++){ const v = r() < .5, a = Math.floor(r() * n) * s, b = r() * w; c.fillStyle = `rgba(${74 + r() * 30 | 0},${96 + r() * 30 | 0},44,${.25 + r() * .5})`; c.beginPath(); c.arc(v ? a : b, v ? b : a, 1 + r() * 4, 0, 7); c.fill(); } });
/** แผ่นพื้นรางเจาะรู มีสันพับ (ปูซ้ำได้ รูโปร่ง) */
export const deckCanvas = (cv) => cv(256, 256, (c, w, h) => { c.fillStyle = '#8f9496'; c.fillRect(0, 0, w, h); for(const y of [0, 128]){ c.fillStyle = '#c3c7c8'; c.fillRect(0, y + 6, w, 7); c.fillStyle = '#5c6163'; c.fillRect(0, y + 13, w, 12); c.fillStyle = '#7b8082'; c.fillRect(0, y + 25, w, 8); }
  c.globalCompositeOperation = 'destination-out'; for(const y of [64, 98, 192, 226]) for(let x = 16; x < w; x += 32){ c.beginPath(); c.ellipse(x, y, 9, 7, 0, 0, 7); c.fill(); } });
/** หน้าแผ่นไม้ม้วนสายไฟ พิมพ์ลายฉลุ  L = [เลขม้วน, ความยาว, น้ำหนักสุทธิ, น้ำหนักรวม] */
export const drumCanvas = (cv, seed, L) => cv(1024, 1024, (c, w) => { const r = seq(seed), n = 11, s = w / n; for(let j = 0; j < n; j++){ const b = r() * 26; c.fillStyle = `rgb(${128 + b | 0},${113 + b * .9 | 0},${92 + b * .8 | 0})`; c.fillRect(0, j * s, w, s);
    for(let i = 0; i < 46; i++){ const y = j * s + r() * s, a = .06 + r() * .16; c.strokeStyle = r() < .65 ? `rgba(74,54,34,${a})` : `rgba(206,188,154,${a})`; c.lineWidth = 1 + r() * 2.4; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + (r() - .5) * 14, w * .7, y + (r() - .5) * 14, w, y + (r() - .5) * 8); c.stroke(); }
    if(r() < .7){ const x = r() * w, y = j * s + s * .5; c.fillStyle = 'rgba(66,44,26,.55)'; c.beginPath(); c.ellipse(x, y, 12 + r() * 9, 6 + r() * 5, 0, 0, 7); c.fill(); } c.fillStyle = 'rgba(34,24,16,.85)'; c.fillRect(0, j * s - 2, w, 4); }
  for(let i = 0; i < 30; i++){ const x = r() * w, y = r() * w, R = 40 + r() * 120, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${r() < .6 ? '84,78,70' : '196,184,160'},.2)`); g.addColorStop(1, 'rgba(90,84,76,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
  if(!L) return; c.fillStyle = 'rgba(28,24,20,.86)'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const row = (t, y, z, f = 'Arial') => { c.font = `900 ${z}px ${f}`; c.fillText(t, 512, y, 620); }; row('BCC', 172, 118, '"Arial Black",Arial'); c.lineWidth = 9; c.strokeStyle = c.fillStyle; for(const q of [-1, 1]) for(let k = 0; k < 6; k++){ c.beginPath(); c.arc(512 + q * 208 + Math.cos(k * PI / 3) * 25, 172 + Math.sin(k * PI / 3) * 25, 11, 0, 7); c.fill(); }
  row('60227 IEC 02 (07V-K) 1X 240 RE/ISO.MM', 262, 33); row('BANGKOK CABLE', 305, 30); c.textAlign = 'left'; c.font = '900 42px Arial'; ['DRUM NO.', 'LENGTH', 'NET/WT', 'GROSS/WT'].forEach((t, k) => { c.fillText(t, 236, 700 + k * 54, 240); c.fillText(L[k], 520, 700 + k * 54, 290); });
  c.save(); c.translate(150, 512); c.rotate(-PI / 2); c.textAlign = 'center'; c.font = '900 46px Arial'; c.fillText('BCC2', 0, 0); c.restore(); });
/** ผ้าใบฟ้าขาว */
export const tarpCanvas = (cv) => cv(256, 256, (c, w, h) => { c.fillStyle = '#dfe6ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f74c4'; for(let k = 0; k < 2; k++) c.fillRect(k * 128, 0, 74, h); c.fillStyle = 'rgba(20,40,70,.1)'; for(let i = 0; i < 256; i += 8){ c.fillRect(i, 0, 2, h); c.fillRect(0, i, w, 2); } });
/** ป้ายส้มเตือนความสูงหม้อแปลง */
export const heightSign = (cv) => cv(768, 540, (c, w, h) => { c.fillStyle = '#e2571c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b1512'; c.lineWidth = 9; c.strokeRect(16, 16, w - 32, h - 32); c.fillStyle = '#1b1512'; for(const [a, b] of [[34, 92], [h - 34, h - 92]]){ c.beginPath(); c.moveTo(w / 2 - 62, a); c.lineTo(w / 2 + 62, a); c.lineTo(w / 2, b); c.fill(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 104px ${FONT}`; c.fillText('ระวังหม้อแปลง', w / 2, 204, w - 70); c.fillText('ความสูง 4.50m.', w / 2, 342, w - 70); });
/** ป้ายกระดาษบนประตู */
export const paperCanvas = (cv) => cv(256, 460, (c, w, h) => { c.fillStyle = '#e6ebe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fa79a'; c.fillRect(0, 0, w, 210); c.fillStyle = '#eef3ee'; c.beginPath(); c.arc(128, 52, 30, 0, 7); c.fill(); c.fillRect(24, 104, 208, 16); c.fillRect(24, 136, 208, 12); c.fillRect(24, 160, 150, 12); c.fillStyle = '#7d8d99'; for(let i = 0; i < 6; i++) c.fillRect(24, 250 + i * 32, 120 + (i * 53) % 90, 9); });

// ───────── เครื่องมือสร้าง ─────────
/** แผ่นผิวตั้ง กว้าง w สูง h กลางที่ p หันตาม ry ใช้ลายช่วง [u0,u1]×[v0,v1] */
function skin(q, m, w, h, p, ry, u0 = 0, u1 = 1, v0 = 0, v1 = 1){ const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, u0 + (u1 - u0) * U.getX(i), v0 + (v1 - v0) * U.getY(i)); q.put(m, g, p, Q(0, ry, 0)); }
/** ฐานเหล็กโคนเสาพร้อมน็อต */
function foot(q, x, y, z, s = .13){ q.span('zinc', x - s, x + s, y, y + .016, z - s, z + s); for(const a of [-1, 1]) for(const b of [-1, 1]) q.nut(V(x + a * s * .7, y + .016, z + b * s * .7), V(0, 1, 0), .013); for(const a of [0, PI / 2]) q.put('coT', new THREE.BoxGeometry(s * 1.7, .1, .01), V(x, y + .06, z), Q(0, a, 0)); }

/** สะพานรางไฟโครงท่อกลม + เสาโครงสองฝั่ง  d = {xa,xb,za,zb,yb,yt,yg,wx} (yg = ระดับทางเท้าฝั่งอาคาร, wx = ผิวผนังที่สายเลี้ยวเข้า) */
export function buildBridge({ TF }, p, { xa, xb, za, zb, yb, yt, yg, wx }){
  const q = TF.begin(), r = seq(811), xm = (xa + xb) / 2, n = 17, d = (zb - za) / n, R = (a, b, k) => q.rod('coT', a, b, k, 9);
  // เสาโครง
  const tower = (z0, z1, y0) => { const c = [[xa, z0], [xb, z0], [xb, z1], [xa, z1]], m = 5, dy = (yb - y0) / m; c.forEach(([x, z], k) => { R(V(x, y0, z), V(x, yb, z), .05); foot(q, x, y0, z); const [u, w] = c[(k + 1) % 4]; for(let i = 0; i < m; i++){ const a = y0 + i * dy + .12, b = y0 + (i + 1) * dy; R(V(x, b, z), V(u, b, w), .026); if(i % 2) R(V(x, a, z), V(u, b, w), .026); else R(V(u, a, w), V(x, b, z), .026); q.rod('coT', V(x, b - .05, z), V(x, b + .05, z), .058, 10); } }); };
  { const y = yg + .62; q.rbox('coC', xa - .32, xb + .32, yg - .1, y, zb - 1.62, zb + .32, .03); for(const s of [-1, 1]) skin(q, 'coG', xb - xa + .64, y - yg, V(xm, (y + yg) / 2, zb - .65 + s * .974), s > 0 ? 0 : PI, .1, .5, 0, .2); for(const s of [-1, 1]) skin(q, 'coG', 1.94, y - yg, V(xm + s * ((xb - xa) / 2 + .324), (y + yg) / 2, zb - .65), s * PI / 2, .5, .9, 0, .2); tower(zb - 1.3, zb, y); }
  q.rbox('coC', xa - .2, xb + .2, -.1, .16, za - .2, za + 1.5, .02); tower(za, za + 1.3, .16);
  // โครงถัก: ท่อบน/ล่าง เสาตั้ง และท่อทแยงสลับทาง
  for(const x of [xa, xb]){ for(const y of [yb, yt]) R(V(x, y, za - .06), V(x, y, zb + .06), .05); for(let i = 0; i <= n; i++){ const z = za + i * d; R(V(x, yb, z), V(x, yt, z), .032); if(i < n - (x === xa)) R(V(x, i % 2 ? yt : yb, z), V(x, i % 2 ? yb : yt, z + d), .03); } for(let i = 3; i < n; i += 5) for(const y of [yb, yt]){ const z = za + (i + .5) * d; q.rod('coT', V(x, y, z - .035), V(x, y, z - .003), .085, 14); q.rod('coT', V(x, y, z + .003), V(x, y, z + .035), .085, 14); } }
  for(let i = 0; i <= n; i++){ const z = za + i * d; q.span('coR', xa, xb, yb - .055, yb - .045, z - .035, z + .035); q.span('coR', xa, xb, yb - .055, yb + .035, z - .035, z - .027); R(V(xa, yt, z), V(xb, yt, z), .026); }   // คานขวางเหล็กฉากใต้พื้น
  for(const x of [xm + .12, xa + .1, xb - .1]) q.span('coR', x - .025, x + .025, yb - .04, yb + .03, za, zb);
  // พื้น: ฝั่งอาคารเป็นรางเจาะรูต่อเป็นแผ่น อีกฝั่งตะแกรงเหล็กฉีก  ผนังข้างด้านนอกเป็นตะแกรง
  for(let i = 0; i < 8; i++){ const L = (zb - za) / 8, z = za + (i + .5) * L; q.put('coP', new THREE.PlaneGeometry(xm + .1 - xa - .06, L - .02), V((xa + .06 + xm + .1) / 2, yb + .045 + (i % 2) * .008, z), Q(-PI / 2, 0, 0)); }
  for(const x of [xa + .07, xm + .1]) q.span('zinc', x - .012, x + .012, yb + .04, yb + .17, za, x < xm ? zb - 1.04 : zb - .08);
  q.put('coM', new THREE.PlaneGeometry(xb - xm - .1, zb - za), V((xm + .1 + xb) / 2, yb + .035, (za + zb) / 2), Q(-PI / 2, 0, 0)); q.put('coM', new THREE.PlaneGeometry(zb - za, yt - yb), V(xb - .05, (yb + yt) / 2, (za + zb) / 2), Q(0, PI / 2, 0));
  for(let k = 0; k < 13; k++){ const x = xa + .13 + (k % 9) * .073, y = yb + (k < 9 ? .085 : .14), zt = zb - .84 + (k % 9) * .073, yw = y + .035, P = []; for(let i = 0; i <= 14; i++) P.push(V(x + (r() - .5) * .035, y + r() * .014, za + .05 + (zt - .3 - za - .05) * i / 14));
    P.push(V(x, yw, zt - .12), V(x - .035, yw, zt - .035), V(x - .12, yw, zt), V(xa - .02, yw, zt), V(wx + .01, yw, zt)); q.wire('dark', P, .031 - (k % 3) * .004, 110); }   // ปลายสะพาน: สายเลี้ยวเข้าช่องผนังตึก
  { const a = zb - 1.0, b = zb - .1, c = yb + .02, e = yb + .42; q.span('dark', wx, wx + .012, c, e, a, b); for(const [y0, y1, z0, z1] of [[c - .06, c, a - .06, b + .06], [e, e + .06, a - .06, b + .06], [c, e, a - .06, a], [c, e, b, b + .06]]) q.span('zinc', wx, wx + .05, y0, y1, z0, z1);   // กรอบช่องสายเข้าตึก
    q.span('zinc', wx + .012, xa + .07, yb + .058, yb + .068, a, b); for(const z of [a, b]) q.span('zinc', wx + .012, z === b ? xm + .11 : xa + .08, yb + .058, yb + .17, z - .008, z + .008); }   // รางช่วงเลี้ยว
  // หลังคาเมทัลชีทลอนโค้ง คานโค้ง และแป
  const Rr = 1.5, A = .72, yc = yt + .54 - Rr, L0 = za - .4, L1 = zb + .4, wv = .152, nz = Math.round((L1 - L0) / wv) * 4, na = 12, P = [], U = [], I = [];
  for(let j = 0; j <= nz; j++) for(let i = 0; i <= na; i++){ const f = -A + 2 * A * i / na, k = Rr + .02 * Math.sin(j * PI / 2 + PI / 4); P.push(xm + Math.sin(f) * k, yc + Math.cos(f) * k, L0 + (L1 - L0) * j / nz); U.push(i / na, j / 4); if(i < na && j < nz){ const a = j * (na + 1) + i, b = a + na + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); q.put('coS', g);
  for(let i = 0; i <= n; i += 2){ const z = za + i * d, a = []; for(let k = 0; k <= 8; k++){ const f = -.5 + k / 8; a.push(V(xm + Math.sin(f * 1.2) * (Rr - .07), yc + Math.cos(f * 1.2) * (Rr - .07), z)); } q.wire('coT', [V(xa, yt, z), ...a, V(xb, yt, z)], .022, 22); }
  for(const f of [-.42, 0, .42]) R(V(xm + Math.sin(f) * (Rr - .045), yc + Math.cos(f) * (Rr - .045), za - .3), V(xm + Math.sin(f) * (Rr - .045), yc + Math.cos(f) * (Rr - .045), zb + .3), .018);
  q.end(p);
}

/** รายละเอียดบันไดภายนอก: ท้องชานพักเป็นช่องคาน โคมฟลูออเรสเซนต์ รูระบายน้ำ ราวจับ คราบและรอยร้าว  s = ระยะเดียวกับ building() */
export function buildStairs({ TF }, p, { bx, fx, lx, ox, oz, z0, t, f, UP, r }){
  const q = TF.begin(), W = 'coW', zm = (oz + t + z0) / 2;
  const lamp = (x, y, z) => {   // โคมฟลูออเรสเซนต์ตามแนว x
    q.rbox('ivory', x - .62, x + .62, y - .05, y, z - .045, z + .045, .008); q.rod('coL', V(x - .58, y - .07, z), V(x + .58, y - .07, z), .015, 8); for(const s of [-1, 1]) q.rbox('ivory', x + s * .59 - .014, x + s * .59 + .014, y - .092, y - .045, z - .02, z + .02, .004); };
  const scup = (x, y, z, s) => { q.rbox(W, Math.min(x, x + s * .17), Math.max(x, x + s * .17), y - .05, y + .05, z - .06, z + .06, .008); q.span('dark', Math.min(x + s * .171, x + s * .173), Math.max(x + s * .171, x + s * .173), y - .03, y + .03, z - .04, z + .04); };
  for(let k = 0; k < 4; k++){ const a = k ? k * f + UP : 1.15, c = (k + 1) * f + UP, b = (a + c) / 2;
    // คานใต้ชานพักและใต้ระเบียง แบ่งท้องพื้นเป็นช่อง
    for(const [u, v, y] of [[lx, ox - t, b], [bx + t, fx, c]]){ q.span(W, u, v, y - .45, y - .25, zm - .08, zm + .08); q.span(W, u, v, y - .45, y - .25, z0 - .12, z0 - .002); }
    q.span(W, lx - .001, lx + .17, b - .45, b - .25, oz + t, z0); q.span(W, fx - .17, fx, c - .45, c - .25, oz + t, z0);
    lamp((lx + ox) / 2 - .02, b - .452, zm); { const x = (bx + t + fx - .17) / 2, y = c - .452; q.rbox('ivory', x - .045, x + .045, y - .05, y, zm - .5, zm + .5, .008); q.rod('coL', V(x, y - .07, zm - .46), V(x, y - .07, zm + .46), .015, 8); for(const s of [-1, 1]) q.rbox('ivory', x - .02, x + .02, y - .092, y - .045, zm + s * .47 - .014, zm + s * .47 + .014, .004); }
    scup(ox, b + .05, z0 - .3, 1); scup(ox, b + .05, oz + .35, 1); scup(bx, c + .05, z0 - .35, -1);
    // ราวจับเหล็กด้านในของช่วงบน
    { const z = z0 - .1, A = V(lx, b + .95, z), B = V(fx, c + .95, z); q.wire('coT', [V(ox - .3, b + .95, z), A, A.clone().lerp(B, .5), B, V(bx + .3, c + .95, z)], .021, 40); for(let i = 0; i < 5; i++){ const h = A.clone().lerp(B, i / 4); q.rod('coT', V(h.x, h.y - .95, z), h, .014, 7); } }
    // คราบบนราวกันตกทึบ: หน้าใหญ่ตามรูปบันได และหน้าปลาย
    const Y = b - .45, H = c + r - Y, S = new THREE.Shape(); [[ox, b - .45], [ox, b + r], [lx, b + r], [fx, c + r], [bx, c + r], [bx, c - .45], [fx, c - .45], [lx, b - .45]].forEach(([x, y], i) => S[i ? 'lineTo' : 'moveTo'](-x, y)); const g = new THREE.ShapeGeometry(S), P = g.attributes.position, uv = g.attributes.uv; for(let i = 0; i < P.count; i++) uv.setXY(i, (P.getX(i) + ox) / (ox - bx) * .9 + k * .23, (P.getY(i) - Y) / H * .5 + k * .25); q.put('coG', g, V(0, 0, oz - .006), Q(0, PI, 0));
    skin(q, 'coG', z0 - oz, r + .45, V(ox + .006, b + (r - .45) / 2, (oz + z0) / 2), PI / 2, k * .3, k * .3 + .35, .1 + k * .2, .3 + k * .2);
  }
  q.end(p);
}

/** ผนังมุมหน้า: กล่องรวมท่อ ท่อ PVC โคมติดผนัง ท่อเลียบมุมตึก  x1 = ผนังข้าง, z0 = ผนังหน้า, H = ความสูงผนัง */
export function buildCornerWall({ TF }, p, { x1, z0, xl, zr, H, yg }){
  const q = TF.begin(), z = z0;
  q.rbox('coB', x1 - 1.72, x1 - .1, 2.12, 2.66, z - .34, z, .012); q.rbox('coB', x1 - 1.5, x1 - .28, 1.55, 2.115, z - .28, z, .012); q.span('coT', x1 - 1.55, x1 - .23, 1.52, 1.56, z - .31, z); q.span('coT', x1 - 1.74, x1 - .08, 2.655, 2.675, z - .36, z);
  for(const [a, y0, y1, d] of [[x1 - 1.7, 2.14, 2.64, .342], [x1 - .12, 2.14, 2.64, .342], [x1 - 1.48, 1.58, 2.09, .282], [x1 - .3, 1.58, 2.09, .282]]) for(const y of [y0 + .05, y1 - .05]) q.nut(V(a + (a < x1 - 1 ? .05 : -.05), y, z - d), V(0, 0, -1), .008);
  q.wire('zinc', [V(x1 - 1.6, 2.3, z - .345), V(x1 - 1.6, 2.33, z - .375), V(x1 - 1.6, 2.42, z - .375), V(x1 - 1.6, 2.45, z - .345)], .005, 12);
  for(let k = 0; k < 8; k++){ const x = x1 - 1.42 + k * .135 + (k > 3 ? .11 : 0), w = ((k * 37) % 5 - 2) * .006, zz = z - .12 - (k % 2) * .03; q.wire('coV', [V(x, 1.54, zz), V(x + w, 1.1, zz - .01), V(x - w, .6, zz), V(x + w, yg - .02, zz - .015)], .046, 14); q.rod('coV', V(x - w * .3, .82, zz - .004), V(x - w * .6, .95, zz - .004), .052, 14); }
  for(let k = 0; k < 2; k++) q.span('zinc', x1 - 1.47 + k * .65, x1 - .95 + k * .65, .42, .45, z - .17, z);
  q.rbox('coT', x1 - 2.02, x1 - 1.8, 1.82, 2.0, z - .13, z, .015); q.span('dark', x1 - 2.0, x1 - 1.82, 1.84, 1.98, z - .134, z - .129); q.span('ivory', x1 - 1.985, x1 - 1.835, 1.855, 1.965, z - .137, z - .133);   // โคมติดผนัง
  q.rod('coV', V(x1 - .04, yg, z - .035), V(x1 - .04, H - .2, z - .035), .022, 9); for(let y = .8; y < H - .3; y += 1.05){ q.span('zinc', x1 - .085, x1 + .004, y, y + .022, z - .06, z); }
  skin(q, 'coG', x1 - xl, H - 1.2, V((x1 + xl) / 2, H / 2 + .55, z - .016), PI, 0, .22, 0, 1); skin(q, 'coG', zr - z, H - .3, V(x1 + .016, H / 2 + .1, (zr + z) / 2), PI / 2, .1, .9, 0, 1);
  // ถังขยะ กรวยจราจร และเทปกั้นเขต
  { const x = x1 - .16, zz = z - .75, G = new THREE.CylinderGeometry(.33, .26, .78, 4, 1).rotateY(PI / 4); q.put('coK', G, V(x, yg + .43, zz)); q.rbox('coK', x - .26, x + .26, yg + .81, yg + .87, zz - .28, zz + .26, .02); q.rbox('coK', x - .2, x + .2, yg + .87, yg + .95, zz - .2, zz + .2, .03); for(const s of [-1, 1]) q.rod('rubber', V(x + s * .15, yg + .07, zz + .24), V(x + s * .2, yg + .07, zz + .24), .07, 14); }
  const cone = (x, zz, m, a = 0) => { q.rbox('coO', x - .19, x + .19, yg, yg + .04, zz - .19, zz + .19, .012); const h = .72, rr = (y) => .135 - y / h * .11; q.rod(m, V(x, yg + .04, zz), V(x + a, yg + h, zz), rr(0), 18, rr(h)); for(const [u, v] of [[.3, .42], [.52, .6]]) q.rod('white', V(x + a * u / h, yg + u, zz), V(x + a * v / h, yg + v, zz), rr(u) + .003, 18, rr(v) + .003); };
  const cx = x1 - 1.72, cz = z - .95; cone(cx, cz, 'coO'); cone(cx - .42, cz + .25, 'coO', -.03);
  { const r = seq(57), T = (a, b) => { const v = b.clone().sub(a), L = v.length(); q.put(T.k = T.k === 'red' ? 'white' : 'red', new THREE.BoxGeometry(.004, .055, L), a.clone().lerp(b, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), v.normalize())); };
    const run = (P) => { const c = new THREE.CatmullRomCurve3(P), n = Math.round(c.getLength() / .13), o = c.getSpacedPoints(n); for(let i = 0; i < n; i++) T(o[i], o[i + 1]); }; run([V(cx, yg + .7, cz), V(cx - .2, yg + .6, cz + .1), V(cx - .43, yg + .68, cz + .25)]);
    const P = []; for(let i = 0; i < 34; i++){ const a = i * 1.1, R = .19 + r() * .09; P.push(V(cx - .42 + Math.cos(a) * R, yg + .06 + r() * .25, cz + .25 + Math.sin(a) * R)); } run(P); run([V(cx - .3, yg + .03, cz), V(cx + .1, yg + .03, cz - .22), V(cx + .5, yg + .03, cz - .1), V(cx + .95, yg + .03, cz - .2)]); }
  q.end(p);
}

/** พื้นทางเท้าพิมพ์ลาย ขอบคันหินเป็นท่อน ฝาบ่อพัก และช่องรับน้ำ  A = [[x0,x1,z0,z1]..] แผ่นพื้น */
export function buildPavement({ TF }, p, { A, xe, z0, z1, xs, yg, lids, inlets }){
  const q = TF.begin(), r = seq(19), y = yg + .008; for(const [a, b, c, d] of A) q.put('coF', new THREE.PlaneGeometry(b - a, d - c), V((a + b) / 2, y, (c + d) / 2), Q(-PI / 2, 0, 0));
  const isIn = (z) => inlets.some(k => Math.abs(k - z) < .55);
  for(let z = z0 + .2; z < z1 - .1; z += 1){ const e = Math.min(z1, z + 1) - .012, in_ = isIn(z + .5); q.rbox('coC', xe - .2, xe + .012 + r() * .008, in_ ? yg - .035 : -.05, yg + .022 + r() * .01, z, e, .018); if(in_){ q.span('dark', xe - .15, xe + .006, -.04, yg - .03, z, e); for(let k = 1; k < 8; k++) q.span('rust', xe + .002, xe + .014, -.02, yg - .035, z + k * .122 - .008, z + k * .122 + .008); } }
  for(let x = xs; x < xe - .1; x += 1) q.rbox('coC', x, Math.min(xe, x + 1) - .012, -.05, yg + .022 + r() * .01, z0 - .012 - r() * .008, z0 + .2, .018);
  for(const [x, z, w, d] of lids){ q.span('dark', x - w / 2 - .02, x + w / 2 + .02, y, y + .003, z - d / 2 - .02, z + d / 2 + .02); q.rbox('coC', x - w / 2, x + w / 2, y - .05, y + .009, z - d / 2, z + d / 2, .006); for(const s of [-1, 1]) q.span('dark', x - .05, x + .05, y + .009, y + .0105, z + s * d * .28 - .01, z + s * d * .28 + .01); }
  q.end(p);
}

/** ด้านข้างอาคารหลัง TR8: เสาแผ่นกระเบื้องสีลอก บานเกล็ดอลูมิเนียม ช่องประตูห้องไฟฟ้า และฐานปูน */
export function buildSide({ TF }, p, { x1, ex, s0, d, m, f, UP, H, open, yf, gate }){
  const q = TF.begin();
  for(let i = 0; i < m; i++){ const a = s0 + i * d + .45, b = s0 + (i + 1) * d - .45;
    for(let k = 0; k < 4; k++){ if(open(i, k)) continue; const y0 = k ? k * f + .45 + UP : .9 + UP, y1 = (k + 1) * f - .4 + UP, x = ex - .36, ym = y0 + (y1 - y0) * .28, fr = (c0, c1, z0, z1, w = .1) => q.rbox('coA', x, x + w, c0, c1, z0, z1, .008);
      q.span('coD', x - .06, x - .05, y0, y1, a, b); for(let y = y0 + .1; y < y1 - .05; y += .125) if(Math.abs(y - ym) > .06) q.put('coN', new THREE.BoxGeometry(.105, .008, b - a - .06), V(x + .035, y, (a + b) / 2), Q(0, 0, -.62));
      for(const z of [a, a + (b - a) / 3, b - (b - a) / 3, b]) fr(y0, y1, z - .035, z + .035); for(const y of [y0 + .035, ym, y1 - .035]) fr(y - .035, y + .035, a, b, .104);
      if(k) q.rbox('coW', ex - .11, ex - .02, y0 - .07, y0, a, b, .01);                                                      // ธรณีใต้บานเกล็ด
      const sh = k ? .85 : 0; if(k) skin(q, 'coG', b - a, sh, V(ex - .094, y0 - .07 - sh / 2, (a + b) / 2), PI / 2, (i * .37 + k * .21) % 1, (i * .37 + k * .21) % 1 + .4, .84, 1); } }
  for(let i = 0; i <= m; i++){ const a = Math.max(s0, s0 + i * d - .45), b = Math.min(s0 + m * d, s0 + i * d + .45), z = (a + b) / 2, u = (i * .29) % 1; skin(q, 'coG', b - a, H, V(ex + .007, H / 2, z), PI / 2, u, u + .2, 0, 1); for(let y = 1.5; y < H; y += 1.22) q.span('coJ', ex, ex + .004, y - .008, y + .008, a, b); if(b - a > .6) q.span('coJ', ex, ex + .004, 1.5, H, z - .007, z + .007); }
  // ช่องล่าง 2 ช่องแรก: ฐานปูนยาวต่อเนื่อง ผนังเทาร่นเข้าไป (ช่องแรกผนังทึบ ช่องสองประตูเหล็กคู่)
  const zA = s0 + .45, zB = s0 + 2 * d - .45; q.span('coW', x1, ex - .05, 0, yf, zA, zB); skin(q, 'coG', zB - zA, yf, V(ex - .044, yf / 2, (zA + zB) / 2), PI / 2, 0, .9, 0, .16); q.span('coC', x1, ex - .02, yf - .001, yf + .02, zA, zB);
  for(let i = 0; i < 2; i++){ const a = s0 + i * d + .45, b = s0 + (i + 1) * d - .45, h = f - .4 + UP - yf; q.span('coQ', x1 + .04, x1 + .05, yf, yf + h, a, b); skin(q, 'coG', b - a, h, V(x1 + .056, yf + h / 2, (a + b) / 2), PI / 2, i * .4, i * .4 + .4, .2, .5); for(const z of [a, b]) for(const [u, v, c] of (i ? z === a : true) ? [[gate.b, ex - .35, yf], [x1 + .04, gate.a, yf], [gate.a, gate.b, gate.h]] : [[x1 + .04, ex - .35, yf]]) if(v > u) q.span('coQ', u, v, c, yf + h, z - (z === a ? 0 : .012), z + (z === a ? .012 : 0));   // เว้นช่องทางเดินจากทางลาด
   q.rod('coT', V(x1 + .06, yf + h - .5, a + .5), V(ex - .5, yf + h - .35, a + .5), .03, 9); }
  q.end(p);
  // ประตูเหล็กคู่ในช่องที่สอง (แกน +z ของกลุ่ม = หันออกถนน, -x = ซ้ายมือคนมอง)
  const g = new THREE.Group(), k = TF.begin(), h = 2.3, w = 1.06; g.position.set(x1 + .05, yf + .02, s0 + 1.5 * d - .1); g.rotation.y = PI / 2; p.add(g);
  for(const s of [-1, 1]) k.rbox('coE', s * (w + .035) - .04, s * (w + .035) + .04, 0, h + .07, 0, .1, .008); k.rbox('coE', -w - .07, w + .07, h, h + .08, 0, .1, .008);
  for(const s of [-1, 1]){ k.door('coE', s < 0 ? -w : .003, s < 0 ? -.003 : w, .01, h, .03, s, .045); const x = s * .27; k.rbox('coE', x - .09, x + .09, 1.33, 1.8, .07, .086, .006); k.span('dark', x - .062, x + .062, 1.36, 1.77, .084, .088);
    k.rbox('zinc', s * .8 - .13, s * .8 + .13, h - .13, h - .07, .075, .125, .012); k.rod('zinc', V(s * .72, h - .1, .13), V(s * .5, h + .03, .16), .008, 7); k.rod('zinc', V(s * .5, h + .03, .16), V(s * .62, h + .05, .1), .008, 7);
    k.rod('zinc', V(s * .05, .9, .11), V(s * .05, 1.28, .11), .011, 9); for(const y of [.92, 1.26]) k.rod('zinc', V(s * .05, y, .07), V(s * .05, y, .11), .009, 8); }
  k.rod('zinc', V(.08, .78, .075), V(.08, .78, .1), .026, 14); k.span('fpX', -.78, -.44, 1.6, 1.84, .076, .081); k.put('coY', new THREE.PlaneGeometry(.36, .66), V(.68, 1.55, .0775));
  for(const [x, y, a] of [[-.3, .82, .36], [-.42, .55, .28], [.5, .42, .2]]) k.span('coQ', x - a / 2, x + a / 2, y, y + .035, .0752, .0757);
  k.rbox('coT', -.33, -.16, 2.72, 2.88, 0, .09, .012); k.rod('red', V(-.245, 2.8, .09), V(-.245, 2.8, .115), .055, 18); k.rbox('coT', .02, .17, 2.72, 2.88, 0, .06, .012); k.rod('red', V(.095, 2.8, .06), V(.095, 2.8, .14), .05, 18, .035);   // กระดิ่งและไฟเตือน
  k.rbox('ivory', 1.28, 1.5, 1.2, 1.62, 0, .16, .012); k.rbox('dark', 1.31, 1.47, 1.4, 1.58, .158, .166, .006); for(let i = 0; i < 3; i++) k.rod(i ? 'dark' : 'red', V(1.33 + i * .06, 1.3, .16), V(1.33 + i * .06, 1.3, .18), .016, 12); k.rbox('dark', 1.17, 1.25, 1.36, 1.47, 0, .03, .006); k.rod('coT', V(1.39, 1.62, .06), V(1.39, 3.3, .06), .012, 8);
  k.rbox('dark', -1.62, -1.48, 1.18, 1.25, 0, .02, .004);                                                                                 // ปลั๊กผนัง
  k.rbox('coB', -1.42, -.72, 2.75, 3.45, .02, .62, .012); k.put('coD', new THREE.BoxGeometry(.56, .012, .5), V(-1.07, 2.745, .32));        // ปล่องลม
  k.put('fpM', new THREE.PlaneGeometry(.88, 3.1), V(-1.56, 1.6, .5), Q(0, PI / 2, 0)); for(const y of [.06, 1.6, 3.15]) k.rod('coT', V(-1.56, y, .06), V(-1.56, y, .94), .02, 8); for(const z of [.06, .94]) k.rod('coT', V(-1.56, .02, z), V(-1.56, 3.18, z), .022, 9);
  k.end(g);
}

/** ทางเดินลาดหลัง TR7/TR8 ขึ้นชานหน้าห้อง Battery: พื้นปูนลาด ชานพัก และกำแพงเตี้ยฝั่งถนน  x0 = ผนังเว้า, x1 = แนวผิวนอกกำแพงเตี้ย, z0..z1 = ช่วงลาด, z1..z2 = ชานพัก, y0,y1 = ระดับล่าง/บน, H = ความสูงผนัง */
export function buildRamp({ TF }, p, { x0, x1, z0, z1, z2, y0, y1, H }){
  const q = TF.begin(), xi = x1 - .2, xm = (x0 + xi) / 2, w = xi - x0, at = (z) => z > z1 ? y1 : y0 + (y1 - y0) * (z - z0) / (z1 - z0), sh = new THREE.Shape([[z0, y0 - .1], [z0, y0 + .012], [z1, y1], [z2, y1], [z2, y0 - .1]].map(([a, b]) => new THREE.Vector2(a, b)));
  q.put('coC', new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }).rotateY(-PI / 2), V(xi, 0, 0));
  for(let z = z0 + .3; z < z1 - .1; z += .3) q.put('coJ', new THREE.BoxGeometry(w - .24, .004, .018), V(xm, at(z) + .004, z), Q(-Math.atan2(y1 - y0, z1 - z0), 0, 0));   // ร่องกันลื่น
  const zp = z0 - .1, yt = y1 + .1, L = z2 - zp, zc = (zp + z2) / 2;
  q.rbox('coW', xi, x1, 0, yt, zp, z2, .012); q.rbox('coC', xi - .02, x1 + .02, yt, yt + .05, zp - .02, z2, .012);
  skin(q, 'coG', L, yt - y0, V(x1 + .006, (yt + y0) / 2, zc), PI / 2, 0, .9, 0, .16); skin(q, 'coG', L, yt - y0, V(xi - .006, (yt + y0) / 2, zc), -PI / 2, .1, 1, 0, .16);
  for(let z = zp + 2.4; z < z2 - .5; z += 2.4) for(const x of [xi - .008, x1 + .003]) q.span('coJ', x, x + .005, y0, yt, z - .007, z + .007);   // รอยต่อกำแพง
  q.end(p);
}

/** ม้วนสายไฟไม้ 4 ม้วน ผ้าใบ กองไม้  x = ขอบคันหิน, zd = จุดกลางม้วนแรก (ใกล้หม้อแปลงสุด), xw = ผนังฐาน */
export function buildDrums({ TF }, p, { x, zd, xw, yg }){
  const D = [[.7, 0, 'blue', .4], [.78, 1, 'red', 2.9], [.84, 2, 'red', 3.5], [.84, -1, 'blue', 1.2]]; let z = zd;
  D.forEach(([R, tx, col, roll], i) => { const g = new THREE.Group(), q = TF.begin(), w = .8, X = (a) => V(a, 0, 0); if(i) z += D[i - 1][0] + R + .16; g.position.set(x + .58 + (i % 2) * .05, R + .005, z); g.rotation.set(roll, [.06, -.05, .03, -.07][i], 0, 'YXZ'); p.add(g);
    for(const s of [-1, 1]){ q.rod('coH', X(s * w / 2 - .035), X(s * w / 2 + .035), R, 44); const m = s > 0 ? 'coD' + (tx + 1) : 'coD0'; q.put(m, new THREE.CircleGeometry(R - .004, 44), X(s * (w / 2 + .037)), Q(0, s * PI / 2, 0)); }
    for(let k = 0, n = Math.round(R * 2 * PI / .125); k < n; k++){ const a = k / n * 2 * PI; q.put('coH', new THREE.BoxGeometry(w - .07, .022, .112), V(0, Math.cos(a) * (R - .03), Math.sin(a) * (R - .03)), Q(a, 0, 0)); }   // ไม้หุ้มรอบม้วน
    for(const y of [-.26, .26]) q.put('zinc', new THREE.TorusGeometry(R - .014, .006, 4, 60), X(y), Q(0, PI / 2, 0));                       // สายรัด
    const F = w / 2 + .038; q.box('dark', .012, .2, .2, F, 0, 0); q.rod('coT', X(F), X(F + .012), .07, 18); q.rod('dark', X(F + .004), X(F + .014), .048, 18); for(let k = 0; k < 4; k++) q.nut(V(F + .006, Math.cos(k * PI / 2 + PI / 4) * .115, Math.sin(k * PI / 2 + PI / 4) * .115), V(1, 0, 0), .011);
    for(let k = 0; k < 6; k++){ const a = k * PI / 3 + .3, c = V(F, Math.cos(a) * R * .52, Math.sin(a) * R * .52); q.rod('dark', c, c.clone().add(V(.014, 0, 0)), .026, 12); q.nut(c.clone().add(V(.014, 0, 0)), V(1, 0, 0), .012); }
    { const a = V(F - .03, R * .16, R * .44), b = V(F - .01, R * .5, R * .7); q.put('dark', new THREE.CircleGeometry(.055, 16), V(F + .002, a.y, a.z), Q(0, PI / 2, 0)); const c = a.clone().lerp(b, .5); c.x += .09; q.wire(col === 'red' ? 'coX' : 'coU', [a, V(F + .05, a.y + .03, a.z + .02), c, V(F + .045, b.y - .03, b.z - .02), b], .021, 24); q.rod('white', c.clone().lerp(b, .55).add(V(.012, 0, 0)), c.clone().lerp(b, .75).add(V(0, 0, 0)), .026, 10); }
    q.end(g);
    const c = TF.begin(); for(const s of [-1, 1]) c.put('coH', new THREE.CylinderGeometry(.08, .08, .5, 3).rotateZ(PI / 2), V(x + .58, .04, z + s * R * .48)); c.end(p); });
  // ผ้าใบฟ้าขาวคลุมของหลังม้วนแรก ๆ
  const q = TF.begin(), r = seq(401); { const nx = 22, nz = 34, P = [], U = [], I = [], x0 = x - 1.75, W = 1.6, z0 = zd - .5, L = 2.7; for(let j = 0; j <= nz; j++) for(let i = 0; i <= nx; i++){ const u = i / nx, v = j / nz, e = Math.min(1, Math.min(u, 1 - u) * 5, Math.min(v, 1 - v) * 6), s = e * e * (3 - 2 * e); P.push(x0 + W * u, yg + .015 + s * (.98 + .16 * Math.sin(v * 9 + u * 2) + .09 * Math.sin(u * 11 - v * 5)) + (1 - s) * .03 * Math.sin(i * 1.7 + j * 2.1) + r() * .012, z0 + L * v + .05 * Math.sin(u * 7)); U.push((u * W + v * L * .5) * 1.5, v * L); if(i < nx && j < nz){ const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); q.put('coZ', g); }
  // กองไม้: แผ่นนอนซ้อนกัน และแผ่นตั้งพิงฐานปูน
  for(let i = 0; i < 26; i++){ const L = .9 + r() * 1.1, k = Math.floor(i / 6); q.put(i % 7 === 3 ? 'coZg' : 'coH', new THREE.BoxGeometry(.1 + r() * .05, .022, L), V(xw + .55 + r() * 1.15, yg + .02 + k * .04 + r() * .02, zd - 2.35 + r() * 1.1), Q((r() - .5) * .07, PI * .5 * (r() < .3) + (r() - .5) * .9, (r() - .5) * .09)); }
  for(let i = 0; i < 9; i++){ const L = .8 + r() * .55, a = .32 + r() * .12, z = zd - 1.75 + i * .1 + r() * .05; q.put('coH', new THREE.BoxGeometry(.022, L, .1), V(xw + .06 + Math.sin(a) * L / 2, yg + Math.cos(a) * L / 2, z), Q((r() - .5) * .3, 0, -a)); }
  q.end(p);
}

/** ของบนเสานั่งร้านหม้อแปลง (แกนกลุ่ม TR: +z = ออกถนน): ตู้มิเตอร์ ท่อร้อยสายขึ้นเสา และป้ายเตือนความสูง */
export function buildRackPole({ TF }, g, x, sign){
  const q = TF.begin(); q.rbox('ivory', x - .2, x + .2, 1.3, 1.86, .19, .42, .014); q.roof('ivory', x - .22, x + .22, 1.86, .18, .45, .02); q.rbox('dark', x - .11, x + .11, 1.5, 1.76, .418, .427, .01); q.put('coY', new THREE.PlaneGeometry(.07, .1), V(x, 1.4, .4215)); q.hinge(V(x - .19, 1.45, .425), V(0, 0, 1)); q.hinge(V(x - .19, 1.74, .425), V(0, 0, 1));
  for(let k = 0; k < 4; k++){ const a = x - .205 - (k % 2) * .05, z = -.08 + k * .055, b = .62 - k * .06; q.wire('coI', [V(a, 4.45, z), V(a, 3.2, z), V(a, 1.6, z), V(a, b + .3, z), V(a + .05, b + .08, z + .08), V(x - .06 + k * .04, b, .24), V(x + .04 + k * .035, b + .14, .29), V(x - .05 + k * .04, 1.02, .3), V(x - .09 + k * .06, 1.31, .3)], .021, 60); }
  for(const y of [.95, 2.05, 3.0, 3.9]) q.span('zinc', x - .29, x - .165, y, y + .035, -.12, .13);
  if(sign){ const X = x - .3, y = 2.75; q.rbox('zinc', X - .012, X, y - .45, y + .45, -.42, .86, .006); q.put('coHs', new THREE.PlaneGeometry(1.27, .89), V(X - .0145, y, .22), Q(0, -PI / 2, 0)); for(const h of [-.3, .3]) q.span('zinc', X, x + .2, y + h - .02, y + h + .02, -.21, .21); }
  q.end(g);
}
