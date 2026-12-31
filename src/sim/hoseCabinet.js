// ตู้สายฉีดน้ำดับเพลิง (fire hose cabinet) แบบรูปถ่าย: ตู้เหล็กแดงเงา ประตูช่องกระจกมุมมนขอบยางดำ สายผ้าใบม้วนพร้อมหัวต่อทองเหลือง หัวฉีด กลอนโครเมียม
//   ด้านหลังตู้อยู่ที่ z=0 ก้นตู้ y=0 กึ่งกลาง x=0 หน้าตู้หันไป +z   ชื่อวัสดุ = คีย์ใน TFM
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;

/** ลายทอผ้าใบ */
export const weaveCanvas = (cv, base, dark) => cv(64, 64, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.strokeStyle = dark; c.lineWidth = 3; for(let i = -64; i < 128; i += 16){ c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 32, 32); c.lineTo(i, 64); c.stroke(); } });

function surface(P, U, I){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }

/** สายแบนม้วนเป็นขด: หน้าตัดขอบหน้ามน แต่ละชั้นหนา t กว้าง 2b  rad(a) = รัศมีที่มุม a */
function coil(rad, a0, a1, t, b, cy, z){
  const h = t * .49, S = [[h, -b], [h, b - h * 1.3], [h * .62, b - h * .35], [0, b], [-h * .62, b - h * .35], [-h, b - h * 1.3], [-h, -b]], n = Math.ceil((a1 - a0) / (2 * PI) * 36), m = S.length, P = [], U = [], I = []; let L = 0;
  for(let i = 0; i <= n; i++){ const a = a0 + (a1 - a0) * i / n, r = rad(a), dz = Math.sin(a / (2 * PI) * 2.4) * .003 + Math.sin(a * 1.7) * .0012; if(i) L += r * (a1 - a0) / n;
    S.forEach(([e, k], j) => { P.push((r + e) * Math.cos(a), cy + (r + e) * Math.sin(a), z + k + dz); U.push(L * 40, j * .5); if(i && j){ const q = i * m + j; I.push(q - m - 1, q - 1, q - m, q - m, q - 1, q); } }); }
  return surface(P, U, I);
}
/** งานกลึงหน้าตัดวงรี: เริ่มที่ p ไปทาง d,  secs = [ระยะ, รัศมีแนว n, รัศมีแนว z] */
function turned(p, d, secs, seg = 18){
  const n = V(0, 0, 1).cross(d).normalize(), z = d.clone().cross(n).normalize(), P = [], U = [], I = [], w = seg + 1;
  const ring = ([s, a, b]) => { for(let k = 0; k <= seg; k++){ const f = k / seg * 2 * PI, v = p.clone().addScaledVector(d, s).addScaledVector(n, Math.cos(f) * a).addScaledVector(z, Math.sin(f) * b); P.push(v.x, v.y, v.z); U.push(k / seg, s * 9); } };
  for(let i = 1; i < secs.length; i++){ const c = P.length / 3; ring(secs[i - 1]); ring(secs[i]); for(let k = 1; k <= seg; k++) I.push(c + k - 1, c + k, c + w + k - 1, c + w + k - 1, c + k, c + w + k); }   // ขอบแต่ละช่วงคม รอบวงเรียบ
  return surface(P, U, I);
}
/** เงาสะท้อนรอบวงของโลหะขัดเงา */
export const polishCanvas = (cv, stops) => cv(256, 8, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(0, 0, w, h); });


const rr = (S, x0, x1, y0, y1, r) => { S.moveTo(x0 + r, y0); S.lineTo(x1 - r, y0); S.absarc(x1 - r, y0 + r, r, -PI / 2, 0); S.lineTo(x1, y1 - r); S.absarc(x1 - r, y1 - r, r, 0, PI / 2); S.lineTo(x0 + r, y1); S.absarc(x0 + r, y1 - r, r, PI / 2, PI); S.lineTo(x0, y0 + r); S.absarc(x0 + r, y0 + r, r, PI, PI * 1.5); return S; };

/** hose = 'hoseW' (ผ้าใบขาว หัวทองเหลือง) หรือ 'hoseB' (สายน้ำตาลแดง หัวอะลูมิเนียม) */
export function buildHoseCabinet({ TF }, root, { w, h, d, hose = 'hoseW' }){
  const q = TF.begin(), R = 'fhR', X = w / 2, t = .012, s = w / .8, Y = V(0, 1, 0), Z = V(0, 0, 1), W = hose === 'hoseW', M = W ? 'brassP' : 'silvP';
  // ตัวตู้เปิดหน้า ด้านในสีแดงเข้ม ขอบหน้าพับ
  q.span(R, -X, X, 0, h, 0, .004); q.span('fhI', -X + t, X - t, t, h - t, .004, .008);
  for(const k of [-1, 1]){ q.span(R, Math.min(k * X, k * (X - t)), Math.max(k * X, k * (X - t)), 0, h, 0, d); }
  q.span(R, -X, X, 0, t, 0, d); q.rbox(R, -X - .006, X + .006, h - t, h + .004, -.001, d + .006, .004);
  const e = .02 * Math.min(1, s), fr = rr(new THREE.Shape(), -X, X, 0, h - t, .002); fr.holes.push(rr(new THREE.Path(), -X + e, X - e, e, h - t - e * .6, .002));
  q.put(R, new THREE.ExtrudeGeometry(fr, { depth: .012, bevelEnabled: false }), V(0, 0, d - .012));
  // บานประตูร่นในขอบ เจาะช่องมุมมน
  const dx = X - e - .003, y0 = e + .003, y1 = h - t - e * .6 - .003, wx0 = -X + w * .185, wx1 = X - w * .2, wy0 = h * .145, wy1 = h * .87, r = .045 * s;
  const dr = rr(new THREE.Shape(), -dx, dx, y0, y1, .004); dr.holes.push(rr(new THREE.Path(), wx0, wx1, wy0, wy1, r));
  q.put(R, new THREE.ExtrudeGeometry(dr, { depth: .014, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2, curveSegments: 10 }), V(0, 0, d - .018));
  const g = .011 * Math.max(.7, s), ga = rr(new THREE.Shape(), wx0 - g * .6, wx1 + g * .6, wy0 - g * .6, wy1 + g * .6, r + g * .6); ga.holes.push(rr(new THREE.Path(), wx0 + g, wx1 - g, wy0 + g, wy1 - g, r - g * .6));   // ยางขอบกระจก
  q.put('rubber', new THREE.ExtrudeGeometry(ga, { depth: .004, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 2, curveSegments: 10 }), V(0, 0, d - .002));
  q.span('fhG', wx0, wx1, wy0, wy1, d - .008, d - .005);
  for(const k of [.16, .84]) q.hinge(V(-X + e * .55, h * k, d + .006), Z, R, .1 * Math.min(1.1, s));
  // กลอนฝังโครเมียม: แผ่นฐาน ช่องนิ้ว ลิ้นกด รูกุญแจ
  { const x = (wx1 + X - e) / 2 + .004, y = h * .5, a = .019 * s, b = .062 * s, z = d - .003; q.rbox('chrome', x - a, x + a, y - b, y + b, z, z + .006, .003); q.span('dark', x - a * .7, x + a * .7, y - b * .86, y + b * .72, z + .006, z + .0065);
    q.rbox('chrome', x - a * .62, x + a * .62, y - b * .3, y + b * .66, z + .005, z + .013, .003); q.rbox('chrome', x - a * .62, x + a * .62, y - b * .8, y - b * .42, z + .005, z + .01, .003); q.rod('zinc', V(x, y + b * .1, z + .012), V(x, y + b * .1, z + .016), a * .3, 14); q.span('dark', x - .001, x + .001, y + b * .1 - a * .16, y + b * .1 + a * .16, z + .016, z + .0163); }
  // สายม้วน: ปลายนอกโค้งข้ามด้านบนไปทางซ้าย ปลายในพับเข้ากลางขด
  const RO = Math.min(w * .37, h * .325), r0 = RO * .33, th = .0128 * s, b = Math.min(.05 * s, d * .27), cy = t + RO + .012, zc = Math.max(b + .02, d * .5), a0 = PI * .8, N = Math.floor((RO - r0) / th), a1 = a0 + N * 2 * PI + ((PI * .56 - a0) % (2 * PI)), lift = .055 * s;
  const rad = (a) => { const u = Math.max(0, (a - (a1 - 1.05)) / 1.05); return r0 + (a - a0) / (2 * PI) * th + th * .09 * Math.sin(a * 2 + 1) + lift * u * u; }, at = (a, z = zc) => V(rad(a) * Math.cos(a), cy + rad(a) * Math.sin(a), z);
  q.put(hose, coil(rad, a0, a1, th, b, cy, zc));
  const coupling = (p, D, k) => { const c = .031 * k, f = (m, sec) => q.put(m, turned(p, D, sec)), rib = []; f('cuff', [[-.004 * k, th * .55, b * 1.02], [.02 * k, c * .8, b * .85], [.05 * k, c * 1.02, c * 1.08], [.075 * k, c, c]]);
    for(let i = 0; i < 9; i++){ const o = (.07 + i * .0052) * k; rib.push([o, c * 1.02, c * 1.02], [o + .0026 * k, c * 1.1, c * 1.1]); } f('silvP', rib);   // ลวดรัดหัวสาย
    f(M, [[.112 * k, c, c], [.112 * k, c * 1.12, c * 1.12], [.13 * k, c * 1.12, c * 1.12], [.132 * k, c * 1.42, c * 1.42], [.146 * k, c * 1.42, c * 1.42], [.148 * k, c * 1.16, c * 1.16], [.164 * k, c * 1.16, c * 1.16], [.166 * k, c * 1.36, c * 1.36], [.178 * k, c * 1.36, c * 1.36], [.18 * k, c * 1.05, c * 1.05], [.18 * k, .0005, .0005]]); return p.clone().addScaledVector(D, .15 * k); };
  coupling(at(a1), at(a1 + .001).sub(at(a1)).setY(at(a1 + .001).y - at(a1).y).normalize(), s * .95);
  { const k = RO / .3, p = at(a0, zc + b * .35), o = coupling(p, V(.93, -.3, .12).normalize(), k * .84), f = (sec) => q.put(M, turned(o.clone().add(V(-.004, 0, 0)), Z, sec));   // หัวในมีข้องอหันออกหน้าตู้
    f([[0, .024 * k, .024 * k], [.032 * k, .024 * k, .024 * k], [.033 * k, .03 * k, .03 * k], [.042 * k, .03 * k, .03 * k], [.043 * k, .02 * k, .02 * k], [.043 * k, .0005, .0005]]); }
  // หัวฉีดวางบนขอเกี่ยวด้านบน
  { const y = h * .815, L = w * .5, k = Math.min(s, 1.15), x0 = -L * .55, p = V(x0, y, zc), S = [[0, .001], [0, .03], [.012, .03], [.014, .023], [.028, .023], [.03, .029], [.044, .029], [.046, .022], [.06, .022], [.062, .026], [.074, .026], [.076, .02], [.1, .019], [L / k - .06, .012], [L / k - .058, .017], [L / k - .02, .017], [L / k, .014], [L / k, .001]].map(([a, c]) => [a * k, c * k, c * k]);
    q.put(M, turned(p, V(1, 0, 0), S)); for(const u of [.3, .72]){ const x = x0 + L * u; q.span('fhI', x - .008, x + .008, y - .034 * k, y - .024 * k, .006, zc + .03); q.span('fhI', x - .008, x + .008, y - .034 * k, y + .004, zc + .026, zc + .031); } }
  q.end(root); void Y;
}

/** ขาตั้งเหล็กฉากพร้อมแป้นยึดพื้น และท่อน้ำเข้าข้างตู้ (side = ±1)  ตู้ก้นสูงจากพื้น y0 */
export function buildHoseStand({ TF }, root, { w, d, y0, side, py }){
  const q = TF.begin(), R = 'fhR', X = w / 2, U = V(0, 1, 0), px = side * (X + .45), z = d / 2;
  for(const x of [-1, 1]) for(const k of [0, 1]){ const cx = x * (X - .03), zz = k ? d - .03 : .03, i = k ? -1 : 1; q.span(R, cx - .025, cx + .025, -y0, 0, zz - .003 - i * .022, zz + .003 - i * .022); q.span(R, cx + x * .022 - .003, cx + x * .022 + .003, -y0, 0, zz - .025, zz + .025);
    q.span(R, cx - .05, cx + .05, -y0, -y0 + .008, zz - .045, zz + .045); q.nut(V(cx - x * .034, -y0 + .008, zz + i * .02), U, .009); }
  for(const zz of [.03, d - .03]) q.span(R, -X + .03, X - .03, -y0 + .1, -y0 + .14, zz - .004, zz + .004);
  for(const x of [-1, 1]) q.span(R, x * (X - .03) - .004, x * (X - .03) + .004, -y0 + .1, -y0 + .14, .03, d - .03);
  // ท่อเหล็กแดง ข้องอ ข้อต่อร่องแบบประกับ หน้าแปลนพื้น
  const e = .12, r = .042, P = []; for(let i = 0; i <= 8; i++){ const a = i / 8 * PI / 2; P.push(V(px - side * e + side * e * Math.sin(a), py - e + e * Math.cos(a), z)); }
  q.rod(R, V(side * X, py, z), P[0], r, 20); q.put(R, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 10, r, 20)); q.rod(R, P[8], V(px, -y0, z), r, 20);
  const D = V(side, 0, 0); q.collar(V(side * X, py, z), D, r);
  for(const [p, n] of [[P[0].clone().addScaledVector(D, -.035), D], [V(px, py - e - .035, z), V(0, -1, 0)]]){ q.rod(R, p.clone().addScaledVector(n, -.025), p.clone().addScaledVector(n, .025), r * 1.3, 20); for(const k of [-1, 1]){ const c = p.clone().add(V(0, 0, k * r * 1.45)); q.box(R, .034, .034, .03, c.x, c.y, c.z); const v = Math.abs(n.x) > .5 ? U : V(1, 0, 0); q.nut(c.clone().addScaledVector(v, .017), v, .008); q.nut(c.clone().addScaledVector(v, -.017), v.clone().negate(), .008); } }
  q.rod(R, V(px, -y0, z), V(px, -y0 + .016, z), .095, 24); q.rod(R, V(px, -y0 + .016, z), V(px, -y0 + .05, z), .06, 20, .046); for(let i = 0; i < 6; i++){ const a = i * PI / 3; q.nut(V(px + Math.cos(a) * .076, -y0 + .016, z + Math.sin(a) * .076), U, .009); }
  q.end(root);
}
