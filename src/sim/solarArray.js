// แผงโซลาร์เซลล์ตั้งพื้นใน Solar farm (เมตร)   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น sa)
//   1 โต๊ะ = แผงแนวตั้ง 2 แถวซ้อน × 9 แผง บนโครงเหล็กชุบ เอียงหันทิศใต้   จุดกำเนิด = กลางโต๊ะที่พื้น, +x = ทิศตะวันตก, +z = ทิศเหนือ (ขอบสูง)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const seq = (s) => { const f = (lo = 0, hi = 1) => { s = (s * 16807) % 2147483647; return lo + (hi - lo) * s / 2147483647; }; f(); return f; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
/** แผง W×H หนา T เว้นร่อง G, N แผงต่อแถว, มุมเอียง A, ขอบล่างสูง Y */
export const SA = { W: 1.134, H: 2.278, T: .035, G: .02, N: 9, A: 12 * PI / 180, Y: .8 };
const { W, H, T, G, N, A, Y } = SA, C = Math.cos(A), S = Math.sin(A), L = 2 * H + G, LX = N * (W + G) - G;
/** ขนาดโต๊ะตามแนวราบ */
export const SA_SIZE = { x: LX, z: L * C };

// ───────── ลายผิว ─────────
/** หน้าแผงโมโนครึ่งเซลล์ 144 เซลล์: เซลล์น้ำเงินดำมุมตัด เส้นบัสบาร์ ช่องกลางแผง ฝุ่นเกาะขอบล่าง */
export const saCellCanvas = (cv) => cv(1024, 2048, (c, w, h) => { const r = seq(8117); c.fillStyle = '#c3c9ce'; c.fillRect(0, 0, w, h);
  const mx = 26, my = 30, mid = 30, cw = (w - 2 * mx) / 6, ch = (h - 2 * my - mid) / 24, g = 3.2, k = 9;
  for(let j = 0; j < 24; j++) for(let i = 0; i < 6; i++){ const x = mx + i * cw + g / 2, y = my + j * ch + (j > 11 ? mid : 0) + g / 2, a = cw - g, b = ch - g, up = j % 2 === 0, t = r(-3, 3);
    c.fillStyle = `rgb(${15 + t},${22 + t},${42 + t * 1.6})`; c.beginPath(); if(up){ c.moveTo(x + k, y); c.lineTo(x + a - k, y); c.lineTo(x + a, y + k); c.lineTo(x + a, y + b); c.lineTo(x, y + b); c.lineTo(x, y + k); } else { c.moveTo(x, y); c.lineTo(x + a, y); c.lineTo(x + a, y + b - k); c.lineTo(x + a - k, y + b); c.lineTo(x + k, y + b); c.lineTo(x, y + b - k); } c.closePath(); c.fill();
    c.fillStyle = 'rgba(176,188,202,.5)'; for(let n = 0; n < 10; n++) c.fillRect(x + a * (n + .5) / 10 - .7, y, 1.4, b); c.fillStyle = 'rgba(120,140,172,.1)'; for(let n = 3; n < b; n += 5) c.fillRect(x, y + n, a, 1); }
  c.fillStyle = 'rgba(150,158,166,.9)'; for(let i = 0; i < 6; i++) c.fillRect(mx + i * cw + 8, my + 12 * ch + mid / 2 - 2, cw - 16, 4);
  const d = c.createLinearGradient(0, h - 190, 0, h); d.addColorStop(0, 'rgba(168,150,122,0)'); d.addColorStop(1, 'rgba(168,150,122,.34)'); c.fillStyle = d; c.fillRect(0, h - 190, w, 190);
  for(let i = 0; i < 46; i++){ const x = r(0, w), y = r(0, h * .8); c.fillStyle = `rgba(180,168,146,${r(.02, .06)})`; c.fillRect(x, y, r(2, 7), r(60, 360)); } });
/** ดินปรับหน้าบดอัด: สีด่าง กรวดเล็ก รอยแตกแห้ง ต่อลายได้ (1 ภาพ = 8 ม.) */
export const saSoilCanvas = (cv) => cv(1024, 1024, (c, w, h) => { const r = seq(3391); c.fillStyle = '#8c7153'; c.fillRect(0, 0, w, h);
  const wrap = (x, y, R, f) => { for(const a of [0, -w, w]) for(const b of [0, -h, h]) if(x + a > -R && x + a < w + R && y + b > -R && y + b < h + R) f(x + a, y + b); };
  for(let i = 0; i < 130; i++){ const R = r(40, 170), col = r() < .5 ? '66,48,33' : '178,152,118', al = r(.05, .17); wrap(r(0, w), r(0, h), R, (x, y) => { const q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${col},${al})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  for(let i = 0; i < 26000; i++){ c.fillStyle = r() < .5 ? `rgba(58,42,29,${r(.08, .3)})` : `rgba(196,172,138,${r(.08, .3)})`; const s = r(1, 2.6); c.fillRect(r(0, w), r(0, h), s, s); }
  for(let i = 0; i < 1300; i++){ const s = r(1.4, 4.2), v = r(112, 176) | 0, a = r(0, 3); wrap(r(0, w), r(0, h), 8, (x, y) => { c.fillStyle = 'rgba(40,28,18,.45)'; c.beginPath(); c.ellipse(x + 1, y + 1.4, s, s * .7, a, 0, 7); c.fill(); c.fillStyle = `rgb(${v},${v - 9},${v - 24})`; c.beginPath(); c.ellipse(x, y, s, s * .7, a, 0, 7); c.fill(); }); }
  c.strokeStyle = 'rgba(52,37,24,.28)'; for(let i = 0; i < 60; i++){ let x = r(0, w), y = r(0, h), a = r(0, 6); c.lineWidth = r(.7, 1.6); c.beginPath(); c.moveTo(x, y); for(let k = 0; k < 7; k++){ a += r(-.7, .7); x += Math.cos(a) * 11; y += Math.sin(a) * 11; c.lineTo(x, y); } c.stroke(); } });

// ───────── โต๊ะแผง ─────────
/** จุดบนระนาบแผง: x ตามแนวโต๊ะ, t = ระยะขึ้นตามลาดจากขอบล่าง, n = ตั้งฉากออกด้านหน้าแผง */
const P = (x, t, n = 0) => V(x, Y + t * S + n * C, -L * C / 2 + t * C - n * S), TILT = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -A);
const FACE = TILT.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, PI, 'YXZ'))), BACK = TILT.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)));

/** สร้างโต๊ะแผง 1 ชุดลงใน root */
export function buildSolarTable({ TF }, root){
  const q = TF.begin(), box = (m, x, t, n, w, h, l) => q.put(m, new THREE.BoxGeometry(w, h, l), P(x, t, n), TILT), X0 = -LX / 2, PT = [.48, 1.8, H + G + .48, H + G + 1.8], RX = [-4.35, -1.45, 1.45, 4.35], F = .05;
  for(let i = 0; i < N; i++) for(const t0 of [0, H + G]){ const x = X0 + W / 2 + i * (W + G), t = t0 + H / 2, f = .011;
    // กรอบอะลูมิเนียม กระจกหน้า แผ่นหลังขาว กล่องต่อสาย 3 ตัว สาย MC4 ไปแผงถัดไป
    for(const s of [-1, 1]){ box('saA', x + s * (W / 2 - f / 2), t, -T / 2, f, T, H); box('saA', x, t + s * (H / 2 - f / 2), -T / 2, W - 2 * f, T, f); box('saA', x + s * (W / 2 - .016), t, -T + .001, .032, .002, H); }
    q.put('saP', new THREE.PlaneGeometry(W - 2 * f, H - 2 * f), P(x, t, -.0025), FACE); q.put('saB', new THREE.PlaneGeometry(W - 2 * f, H - 2 * f), P(x, t, -.008), BACK);
    for(const s of [-1, 0, 1]) box('sak', x + s * .36, t, -.017, .062, .017, .09);
    for(const s of [-1, 1]) q.wire('sak', [P(x + s * .36, t, -.022), P(x + s * .43, t + .05, -.07), P(x + s * .5, t + .03, -.1), P(x + s * (W + G) / 2, t, -.085)], .0035, 10); }
  // แปรางตัว C 4 แนว ตัวหนีบแผงกลาง/ปลาย
  for(const t of PT){ const n = -T - .031; box('saG', 0, t - .019, n, LX + .16, .062, .003); for(const s of [-1, 1]) box('saG', 0, t, n + s * .0295, LX + .16, .003, .041); box('saG', 0, t + .019, n + .025, LX + .16, .012, .003); box('saG', 0, t + .019, n - .025, LX + .16, .012, .003);
    for(let i = 0; i <= N; i++){ const e = i === 0 || i === N, x = X0 - G / 2 + i * (W + G); box('saA', x, t, .0025, e ? .03 : .042, .005, .06); box('saA', x, t, -T / 2, .012, T, .05); q.rod('zinc', P(x, t, .005), P(x, t, .012), .0065, 6); } }
  // โครงรับ 4 ชุด: จันทันรางตัว C เสาหน้า-หลัง ค้ำเฉียง แผ่นฐาน ตอม่อคอนกรีต
  const rn = -T - .062 - .05, tf = .82, tb = L - .82;
  for(const x of RX){ box('saG', x - .024, L / 2, rn, .004, .1, L - .36); for(const s of [-1, 1]) box('saG', x, L / 2, rn + s * .048, .05, .004, L - .36);
    for(const t of PT) for(const s of [-1, 1]) q.rod('zinc', P(x + .012, t + s * .035, rn + .046), P(x + .012, t + s * .035, rn + .068), .007, 6);
    const foot = [tf, tb].map((t) => { const p = P(x + .03, t, rn), z = p.z; q.span('saG', x + .028, x + .033, F + .2, p.y + .03, z - .04, z + .04); for(const s of [-1, 1]) q.span('saG', x + .028, x + .073, F + .2, p.y - .03, z + s * .038 - .0025, z + s * .038 + .0025);
      for(const d of [-.022, .022]) q.nut(V(x + .033, p.y - .01, z + d), V(1, 0, 0), .008);
      q.rod('saC', V(x + .05, -.1, z), V(x + .05, F + .19, z), .19, 16); q.rod('saC', V(x + .05, F + .19, z), V(x + .05, F + .2, z), .19, 16, .18); q.span('saG', x - .05, x + .15, F + .2, F + .212, z - .1, z + .1); for(const a of [-1, 1]) for(const b of [-1, 1]) q.nut(V(x + .05 + a * .075, F + .212, z + b * .075), V(0, 1, 0), .009); return p; });
    const bar = (m, a, b, w, h) => q.put(m, new THREE.BoxGeometry(w, h, a.distanceTo(b)), a.clone().lerp(b, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), b.clone().sub(a).normalize()));
    bar('saG', V(x + .02, F + .36, foot[1].z), P(x + .02, L * .47, rn - .03), .005, .05); }
  // ค้ำกากบาทด้านหลังช่วงริม ยึดเสาหลัง
  { const z = P(0, tb).z + .046, y1 = P(0, tb, rn).y - .12, y0 = F + .32; for(const [a, b] of [[0, 1], [2, 3]]) for(const s of [0, 1]) q.rod('saG', V(RX[a] + .05, s ? y0 : y1, z), V(RX[b] + .05, s ? y1 : y0, z), .008, 6); }
  // สายสตริงมัดใต้แปตัวบน ลงท่อ HDPE ข้างเสาริมตะวันตกเข้าดิน
  { const t = PT[2] + .05, xe = RX[3] + .1, z = P(0, tb).z; for(let k = 0; k < 4; k++) q.wire('sak', [P(X0 + .5, t, -.07 - k * .009), P(-1.5, t, -.082 - k * .009), P(1.6, t, -.076 - k * .009), P(xe - .3, t, -.08 - k * .009), P(xe - .02, t + .2, -.14), V(xe + .02, 1.1, z - .03 + k * .012), V(xe + .02, .8, z - .03 + k * .012)], .0042, 60);
    q.rod('sak', V(xe + .02, -.05, z), V(xe + .02, .85, z), .032, 14); q.rod('sao', V(xe + .02, .42, z), V(xe + .02, .47, z), .0325, 14); for(const y of [.42, .72]) q.span('saG', xe - .04, xe + .054, y, y + .025, z - .036, z + .036);
  }
  // ป้ายเตือนไฟฟ้าหัวโต๊ะ และสายดินทองแดงลงหลักดิน
  { const p = P(RX[3], tf, rn), x = RX[3] + .078; q.span('saG', x - .003, x, .5, .78, p.z - .09, p.z + .09); q.put('shW', new THREE.PlaneGeometry(.16, .22), V(x + .0015, .64, p.z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 2));
    q.wire('copper', [V(x - .02, .44, p.z + .05), V(x + .05, .3, p.z + .1), V(x + .16, .12, p.z + .2), V(x + .18, .05, p.z + .24)], .005, 20); q.rod('copper', V(x + .18, -.1, p.z + .24), V(x + .18, .14, p.z + .24), .008, 8); }
  q.end(root); return root;
}
/** วางโต๊ะแผงซ้ำตามแถว zs (กลางโต๊ะ) ที่ x เดียวกัน ด้วย InstancedMesh */
export function plantSolarRows(kit, scene, x, zs){ const src = buildSolarTable(kit, new THREE.Group()), g = new THREE.Group(), M = new THREE.Matrix4(); g.name = 'solar-rows';
  for(const o of src.children){ const m = new THREE.InstancedMesh(o.geometry, o.material, zs.length); zs.forEach((z, i) => m.setMatrixAt(i, M.makeTranslation(x, 0, z))); m.castShadow = !o.material.userData.noCast; m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); }
  const q = kit.TF.begin(); for(const z of zs) q.span('mpH', x - LX / 2, x + LX / 2, 0, 1.1, z - L * C / 2, z + L * C / 2); q.end(g);   // กันคนเดินทะลุใต้แผง (มองไม่เห็น): ตัวเดินไม่นับ InstancedMesh
  scene.add(g); return g; }
