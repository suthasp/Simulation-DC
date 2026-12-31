// ถังดับเพลิงมือถือ (ผงเคมีแห้ง ABC) และแถวถังแก๊สดับเพลิงอัตโนมัติในห้อง Server   ชื่อวัสดุ = คีย์ใน TFM
//   ถังมือถือ: ก้นถัง y=0 หลังชิดผนังที่ z=0 หน้าถังหันไป +z
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), TH = 'Tahoma,"Noto Sans Thai",sans-serif';
const lathe = (P, n) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n);

/** ฉลากหน้าถัง: ชนิดถัง ขั้นตอนใช้ 4 ช่อง และประเภทไฟ A B C */
export const labelCanvas = (cv) => cv(640, 560, (c, w, h) => { const T = (t, x, y, f, col, al = 'center') => { c.font = f; c.fillStyle = col; c.textAlign = al; c.fillText(t, x, y); }; c.textBaseline = 'middle';
  c.fillStyle = '#f4f3ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#14407f'; c.fillRect(0, 0, w, 118); T('ถังดับเพลิง', w / 2, 40, `700 58px ${TH}`, '#fff'); T('FIRE EXTINGUISHER', w / 2, 92, '700 34px Arial', '#ffe14a');
  T('ผงเคมีแห้ง  DRY CHEMICAL', w / 2, 146, `700 30px ${TH}`, '#b01218');
  ['ดึงสลัก', 'ปลดสาย', 'กดคันบีบ', 'ส่ายหัวฉีด'].forEach((t, i) => { const x = 22 + i * 151, y = 172; c.fillStyle = '#fff'; c.fillRect(x, y, 143, 172); c.strokeStyle = '#14407f'; c.lineWidth = 4; c.strokeRect(x, y, 143, 172); c.fillStyle = '#14407f'; c.beginPath(); c.arc(x + 22, y + 22, 15, 0, 7); c.fill(); T(String(i + 1), x + 22, y + 23, '700 22px Arial', '#fff');
    c.fillStyle = '#c3161c'; c.fillRect(x + 46, y + 52, 34, 76); c.beginPath(); c.arc(x + 63, y + 52, 17, PI, 0); c.fill(); c.fillStyle = '#222'; c.fillRect(x + 57, y + 24, 12, 14); c.lineWidth = 7; c.strokeStyle = '#222'; c.beginPath();
    if(i === 0){ c.arc(x + 98, y + 30, 11, 0, 7); c.moveTo(x + 70, y + 30); c.lineTo(x + 87, y + 30); } else { c.moveTo(x + 69, y + 32); c.quadraticCurveTo(x + 104, y + 32, x + 106, y + (i === 1 ? 84 : 66)); } c.stroke();
    if(i > 1){ c.fillStyle = '#e8a21a'; c.beginPath(); c.moveTo(x + 106, y + 66); c.lineTo(x + 138, y + 92 - (i - 2) * 14); c.lineTo(x + 122, y + 122); c.fill(); } T(t, x + 71, y + 151, `700 23px ${TH}`, '#222'); });
  [['A', '#2c8a3c', 'ไม้ ผ้า กระดาษ'], ['B', '#c3161c', 'น้ำมัน แก๊ส'], ['C', '#1c5fb0', 'ไฟฟ้า']].forEach(([a, k, t], i) => { const x = 116 + i * 204; c.fillStyle = k; c.fillRect(x - 38, 362, 76, 76); T(a, x, 402, '900 60px Arial', '#fff'); T(t, x, 458, `700 22px ${TH}`, '#222'); });
  c.fillStyle = '#c3161c'; c.fillRect(0, 482, w, 78); T('ตรวจสอบเข็มเกจให้อยู่ในช่องสีเขียวเสมอ', w / 2, 508, `700 26px ${TH}`, '#fff'); T('15 LBS  •  ABC', w / 2, 540, '700 24px Arial', '#ffe14a'); });
/** หน้าปัดเกจแรงดัน แดง/เขียว/แดง */
export const gaugeCanvas = (cv) => cv(128, 128, (c) => { c.fillStyle = '#f5f5f0'; c.fillRect(0, 0, 128, 128); c.lineWidth = 20; for(const [a, b, k] of [[.8, 1.25, '#c81e22'], [1.25, 1.75, '#2c9a44'], [1.75, 2.2, '#c81e22']]){ c.strokeStyle = k; c.beginPath(); c.arc(64, 68, 40, a * PI, b * PI); c.stroke(); } c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 72); c.lineTo(68, 28); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(64, 72, 8, 0, 7); c.fill(); });
/** การ์ดตรวจสอบประจำเดือน */
export const cardCanvas = (cv) => cv(160, 240, (c, w, h) => { c.fillStyle = '#fbf6d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c3161c'; c.fillRect(0, 26, w, 38); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `700 22px ${TH}`; c.fillText('บัตรตรวจสอบ', w / 2, 46); c.strokeStyle = '#777'; c.lineWidth = 2; for(let i = 0; i < 7; i++){ c.beginPath(); c.moveTo(10, 78 + i * 24); c.lineTo(150, 78 + i * 24); c.stroke(); } for(const x of [10, 58, 104, 150]){ c.beginPath(); c.moveTo(x, 78); c.lineTo(x, 222); c.stroke(); } c.strokeStyle = '#1d3f9a'; c.lineWidth = 3; for(let i = 0; i < 5; i++){ c.beginPath(); c.moveTo(114, 90 + i * 24); c.lineTo(122, 96 + i * 24); c.lineTo(138, 82 + i * 24); c.stroke(); } c.fillStyle = '#333'; c.beginPath(); c.arc(w / 2, 13, 6, 0, 7); c.fill(); });
/** ป้ายติดผนังเหนือถัง */
export const signCanvas = (cv) => cv(384, 512, (c, w, h) => { c.fillStyle = '#c0141b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 9; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(150, 128, 92, 212, 22); c.fill(); c.fillRect(180, 92, 32, 40); c.beginPath(); c.moveTo(176, 88); c.lineTo(262, 58); c.lineTo(268, 74); c.lineTo(214, 100); c.fill(); c.lineWidth = 14; c.beginPath(); c.moveTo(182, 104); c.quadraticCurveTo(108, 100, 112, 236); c.stroke(); c.beginPath(); c.moveTo(103, 232); c.lineTo(121, 232); c.lineTo(130, 280); c.lineTo(94, 280); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 60px ${TH}`; c.fillText('ถังดับเพลิง', w / 2, 396); c.font = '700 31px Arial'; c.fillText('FIRE EXTINGUISHER', w / 2, 456); });
/** ฉลากถังแก๊ส */
export const gasCanvas = (cv) => cv(256, 320, (c, w, h) => { c.fillStyle = '#f2f3f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d6b3a'; c.fillRect(0, 0, 256, 70); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 32px Arial'; c.fillText('CLEAN AGENT', 128, 37); c.fillStyle = '#222'; c.font = `700 27px ${TH}`; c.fillText('ถังแก๊สดับเพลิง', 128, 102); c.fillStyle = '#f0c419'; c.beginPath(); c.moveTo(128, 132); c.lineTo(178, 218); c.lineTo(78, 218); c.fill(); c.fillStyle = '#111'; c.fillRect(123, 160, 10, 32); c.fillRect(123, 199, 10, 10); c.fillStyle = '#777'; for(let i = 0; i < 4; i++) c.fillRect(30, 240 + i * 18, 196 - i % 2 * 50, 6); });

/** o: hang = แขวนผนัง (มีขายึด), sign = ความสูงกึ่งกลางป้ายเหนือก้นถัง */
export function buildExtinguisher({ TF }, root, o = {}){
  const q = TF.begin(), R = .08, z = .1, C = (x, y, k = 0) => V(x, y, z + k), Z = V(0, 0, 1);
  q.put('rubber', lathe([[.0, 0], [.07, 0], [.076, .006], [.076, .03], [.07, .034]], 28), V(0, 0, z));
  q.put('fhR', lathe([[.07, .026], [.077, .03], [R, .042], [R, .37], [.078, .388], [.071, .408], [.058, .426], [.042, .438], [.03, .444], [.026, .456]], 32), V(0, 0, z));
  q.put('exL', new THREE.CylinderGeometry(R + .0008, R + .0008, .205, 28, 1, true, -1.45, 2.9), V(0, .235, z));
  // คอถัง วาล์วทองเหลือง เกจแรงดัน
  q.rod('silvP', C(0, .45), C(0, .468), .029, 24); q.rod('brassP', C(0, .466), C(0, .5), .02, 6); q.rod('brassP', C(0, .498), C(0, .536), .0165, 16);
  q.rod('silvP', C(0, .5, .012), C(0, .5, .034), .0185, 22); q.put('exG', new THREE.CircleGeometry(.0158, 22), C(0, .5, .0345)); q.rod('brassP', C(-.012, .496), C(-.042, .496), .0105, 12); q.rod('silvP', C(-.036, .496), C(-.052, .492), .0125, 6);
  // คันถือและคันบีบเหล็กพับ สลักนิรภัยห่วงกลม ซีลพลาสติกเหลือง
  const arm = (x0, y0, x1, y1, w, m) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), p = V((x0 + x1) / 2, (y0 + y1) / 2, z), r = Q(0, 0, a); q.put(m, new THREE.BoxGeometry(L, .003, w), p, r); for(const s of [-1, 1]) q.put(m, new THREE.BoxGeometry(L, .012, .0025), p.clone().add(V(Math.sin(a) * .005, -Math.cos(a) * .005, s * w / 2)), r); };
  arm(-.02, .513, .04, .513, .03, 'rad'); arm(.038, .513, .125, .494, .026, 'rad'); arm(-.022, .54, .036, .548, .034, 'rad'); arm(.034, .548, .13, .575, .028, 'rad');
  q.rod('zinc', C(-.012, .531, -.022), C(-.012, .531, .022), .004, 8); q.rod('silvP', C(.02, .53, -.022), C(.02, .53, .034), .0024, 8); q.put('silvP', new THREE.TorusGeometry(.0135, .0018, 6, 20), C(.02, .5165, .036), Q(0, .5, 0)); q.put('yellow', new THREE.TorusGeometry(.011, .0012, 5, 14), C(.028, .522, .022), Q(.3, 1, .4)); q.box('yellow', .012, .016, .002, .034, .507, z + .029);
  // สายฉีดและหัวฉีด รัดข้างถังด้วยแถบยาง
  q.wire('rubber', [C(-.05, .4925), C(-.082, .478, .004), C(-.104, .43, .008), C(-.106, .33, .008), C(-.101, .24, .004), C(-.0975, .17)], .0095, 44);
  q.put('rubber', lathe([[.001, .062], [.0145, .062], [.0165, .068], [.0125, .11], [.0115, .15], [.0135, .154], [.0135, .172], [.0095, .176]], 16), V(-.0975, 0, z)); q.rod('silvP', C(-.103, .405, .008), C(-.1055, .375, .008), .0112, 12);
  q.put('rad', new THREE.CylinderGeometry(R + .0016, R + .0016, .016, 32, 1, true), V(0, .118, z)); q.put('rad', new THREE.TorusGeometry(.0165, .003, 6, 18), V(-.0975, .118, z), Q(PI / 2, 0, 0));
  // บัตรตรวจสอบห้อยคอถัง
  q.wire('ivory', [C(.02, .456, .02), C(.04, .452, .045), C(.05, .43, .067)], .001, 8); q.put('exC', new THREE.PlaneGeometry(.05, .075), C(.052, .394, .078), Q(-.34, .5, -.08));
  if(o.hang){ q.span('rad', -.018, .018, .06, .47, .001, .005); for(const y of [.09, .44]) q.nut(V(0, y, .005), Z, .006); for(const y of [.13, .33]) q.span('rad', -.03, .03, y, y + .02, .004, z - R + .006); q.put('zinc', new THREE.CylinderGeometry(R + .002, R + .002, .014, 32, 1, true), V(0, .345, z)); q.rbox('zinc', -.012, .012, .335, .355, z + R, z + R + .009, .002); }
  if(o.sign){ q.rbox('white', -.152, .152, o.sign - .202, o.sign + .202, .001, .007, .003); q.put('exS', new THREE.PlaneGeometry(.3, .4), V(0, o.sign, .0078)); }
  q.end(root);
}

/** แถวถังแก๊สดับเพลิง: ก้นถังสูง y, แนว z, ผนังอยู่ทาง s (±1) ของแกน z  ท่อรวมแดงเหนือแถว */
export function buildGasRow({ TF }, root, xs, y, z, s){
  const q = TF.begin(), F = V(0, 0, -s), f = s > 0 ? PI : 0, a = Math.min(...xs), b = Math.max(...xs), my = y + 1.8, mz = z + s * .07;
  for(const x of xs){ const P = (dx, dy, dz = 0) => V(x + dx, y + dy, z - s * dz);
    q.put('rubber', lathe([[.112, 0], [.116, .004], [.116, .028]], 20), P(0, 0)); q.put('fhR', lathe([[.112, .02], [.12, .04], [.12, 1.16], [.116, 1.2], [.1, 1.245], [.072, 1.278], [.046, 1.292], [.042, 1.31]], 22), P(0, 0));
    q.put('exN', new THREE.CylinderGeometry(.1208, .1208, .24, 14, 1, true, -.8, 1.6), P(0, .83), Q(0, f, 0));
    q.rod('silvP', P(0, 1.305), P(0, 1.33), .044, 18); q.rod('brassP', P(0, 1.328), P(0, 1.42), .027, 14); q.rod('brassP', P(0, 1.42), P(0, 1.435), .034, 6); q.rod('dark', P(0, 1.435), P(0, 1.475), .024, 14);
    q.rod('silvP', P(0, 1.375, .02), P(0, 1.375, .05), .02, 16); q.put('exG', new THREE.CircleGeometry(.017, 16), P(0, 1.375, .0505), Q(0, f, 0)); q.rod('brassP', P(.02, 1.385), P(.055, 1.385), .014, 10);
    q.wire('rubber', [P(.05, 1.385), P(.085, 1.42, -.01), P(.085, 1.6, -.05), V(x + .05, my - .1, mz), V(x + .045, my - .03, mz)], .011, 18); q.rod('zinc', V(x + .045, my - .05, mz), V(x + .045, my, mz), .016, 8); }
  q.rod('fhR', V(a - .14, my, mz), V(b + .2, my, mz), .032, 16); for(const x of [a - .14, b + .2]) q.rod('zinc', V(x - .012, my, mz), V(x + .012, my, mz), .04, 12);
  for(const h of [.42, 1.06]){ q.span('zinc', a - .15, b + .15, y + h, y + h + .035, ...[z - s * .121, z - s * .127].sort((m, n) => m - n)); for(const x of [a - .144, b + .144]){ q.rod('zinc', V(x, y + h + .018, z - s * .14), V(x, y + h + .018, z + s * .12), .005, 6); q.nut(V(x, y + h + .018, z - s * .127), F, .009); } }
  q.end(root);
}
