// หลังคาโรงจอดรถติดแผงโซลาร์เซลล์ แบบรูปถ่าย (เมตร)   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น cp)   +x = ทิศตะวันตก, +z = ทิศเหนือ
//   เมทัลชีทลอนโค้งสีขาวอมเขียว แผงแนวตั้ง 2 แถวต่อฝั่ง เว้นร่องที่สันโค้ง ปลายฝั่งตะวันออกเปลือย เห็นปลายรางอะลูมิเนียมยื่น
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, AX = V(1, 0, 0);
const seq = (s) => { const f = (lo = 0, hi = 1) => { s = (s * 16807) % 2147483647; return lo + (hi - lo) * s / 2147483647; }; f(); return f; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
/** รัศมีโค้ง R, ชายคาสูง EY, ลอนห่าง PB สูง RB   แผง W×H หนา T ร่อง G, BARE = ช่วงไม่มีแผงที่ปลายตะวันออก */
export const CPT = { R: 14, EY: 3.05, PB: .192, RB: .028, W: 1.134, H: 2.278, T: .035, G: .02, BARE: 3.1 };
/** ความสูงผิวหลังคาที่ระยะ dz จากสันโค้ง (hw = ครึ่งความกว้าง) */
export const carportY = (hw, dz) => CPT.EY - Math.sqrt(CPT.R ** 2 - hw * hw) + Math.sqrt(CPT.R ** 2 - dz * dz);

// ───────── ลายผิว ─────────
/** แผงโมโนน้ำเงินเทาเข้ม: เซลล์ 6 แถวคั่นเส้นขาวบาง เส้นกลางแผง ริ้วเซลล์ถี่ ฝุ่นจาง */
export const cpCellCanvas = (cv) => cv(512, 1024, (c, w, h) => { const r = seq(6211), m = 8, cw = (w - 2 * m) / 6, ch = (h - 2 * m) / 24; c.fillStyle = '#171a24'; c.fillRect(0, 0, w, h);
  for(let j = 0; j < 24; j++) for(let i = 0; i < 6; i++){ const t = r(0, 5); c.fillStyle = `rgb(${35 + t},${36 + t},${43 + t})`; c.fillRect(m + i * cw, m + j * ch, cw, ch); }
  for(let y = m; y < h - m; y += 7){ c.fillStyle = `rgba(122,130,156,${r(.1, .2)})`; c.fillRect(m, y, w - 2 * m, 1.3); }
  c.fillStyle = 'rgba(10,11,16,.5)'; for(let j = 1; j < 24; j++) c.fillRect(m, m + j * ch - .8, w - 2 * m, 1.6);
  c.fillStyle = 'rgba(232,236,240,.95)'; for(let i = 1; i < 6; i++) c.fillRect(m + i * cw - 1.5, m, 3, h - 2 * m); c.fillStyle = 'rgba(206,212,220,.62)'; c.fillRect(m, h / 2 - 1.5, w - 2 * m, 3);
  c.fillStyle = 'rgba(245,247,250,.95)'; for(let i = 1; i < 6; i++) c.fillRect(m + i * cw - 15, h / 2 - 1.8, 30, 3.6);
  for(let i = 0; i < 90; i++){ c.fillStyle = `rgba(214,210,200,${r(.08, .4)})`; c.beginPath(); c.arc(r(0, w), r(0, h), r(.5, 1.5), 0, 7); c.fill(); }
  const q = c.createLinearGradient(0, h - 120, 0, h); q.addColorStop(0, 'rgba(150,142,126,0)'); q.addColorStop(1, 'rgba(150,142,126,.16)'); c.fillStyle = q; c.fillRect(0, h - 120, w, 120); });
/** เมทัลชีทขาวอมเขียวซีด คราบน้ำไหลตามลอน (แกน v = ตามลอน 1 ภาพ = 3.84 ม. = 20 ลอน) */
export const cpSheetCanvas = (cv) => cv(512, 512, (c, w, h) => { c.scale(.5, .5); w *= 2; h *= 2; const r = seq(9173); c.fillStyle = '#d3dad0'; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 20; i++){ c.fillStyle = r() < .5 ? `rgba(244,248,242,${r(.05, .3)})` : `rgba(150,162,150,${r(.04, .16)})`; c.fillRect(i * w / 20, 0, w / 20, h); }
  for(let i = 0; i < 520; i++){ const x = r(0, w), y = r(0, h), L = r(40, 420), t = r(1, 7); c.fillStyle = r() < .5 ? `rgba(122,132,118,${r(.03, .13)})` : `rgba(250,252,248,${r(.05, .2)})`; for(const o of [-h, 0]) c.fillRect(x, y + o, t, L); }
  for(let i = 0; i < 9000; i++){ c.fillStyle = r() < .55 ? 'rgba(112,120,106,.13)' : 'rgba(255,255,252,.16)'; c.fillRect(r(0, w), r(0, h), r(1, 3), r(1, 3)); }
  for(let i = 0; i < 26; i++){ c.fillStyle = `rgba(96,92,74,${r(.1, .3)})`; c.beginPath(); c.ellipse(r(0, w), r(0, h), r(1, 3), r(1, 4), 0, 0, 7); c.fill(); } });

/** หลังคา 1 หลัง: xa..xb (ตะวันออก..ตะวันตก), za..zb, posts = ตำแหน่ง x ของเสา, lamps = โคมไฟ [[x, z], …] ที่ความสูง 3.08 */
export function buildCarport({ TF }, p, { xa, xb, za, zb, posts, lamps, rust }){
  const q = TF.begin(), r = seq(3331 + Math.round(za * 10)), { R, EY, PB, RB, W, H, T, G, BARE } = CPT, zc = (za + zb) / 2, hw = (zb - za) / 2, cy = EY - Math.sqrt(R * R - hw * hw), SE = R * Math.asin(hw / R) + .12, X0 = xa - .3, X1 = xb + .3;
  const at = (x, s, n = 0) => V(x, cy + (R + n) * Math.cos(s / R), zc + (R + n) * Math.sin(s / R)), turn = (s) => new THREE.Quaternion().setFromAxisAngle(AX, s / R);
  /** กล่องวางแนบโค้งที่ระยะ s จากสัน */
  const slab = (m, x0, x1, s0, s1, n0, n1) => { const s = (s0 + s1) / 2; q.put(m, new THREE.BoxGeometry(x1 - x0, n1 - n0, s1 - s0), at((x0 + x1) / 2, s, (n0 + n1) / 2), turn(s)); };
  /** แถบยาวตามโค้งตลอดความกว้าง */
  const band = (m, x0, x1, n0, n1, K = 14, a = -SE, b = SE) => { for(let i = 0; i < K; i++) slab(m, x0, x1, a + (b - a) * i / K - .004, a + (b - a) * (i + 1) / K + .004, n0, n1); };

  // ───── เมทัลชีทลอนเหลี่ยมจริง ดัดโค้ง ─────
  const XF = X0 + .62;                                                 // ครอบปลายฝั่งตะวันออกเป็นแผ่นเรียบ
  { const N = Math.round((X1 - XF) / PB), d = (X1 - XF) / N, prof = [], K = 16, P = [], NN = [], U = []; for(let i = 0; i < N; i++) prof.push([XF + i * d, 0], [XF + (i + .6) * d, 0], [XF + (i + .7) * d, RB], [XF + (i + .9) * d, RB]); prof.push([X1, 0]);
    for(let i = 1; i < prof.length; i++){ const [a, na] = prof[i - 1], [b, nb] = prof[i], L = Math.hypot(b - a, nb - na), nx = -(nb - na) / L, nn = (b - a) / L;
      for(let k = 0; k < K; k++){ const s0 = -SE + 2 * SE * k / K, s1 = -SE + 2 * SE * (k + 1) / K; for(const [x, n, s] of [[a, na, s0], [a, na, s1], [b, nb, s1], [a, na, s0], [b, nb, s1], [b, nb, s0]]){ const v = at(x, s, n); P.push(v.x, v.y, v.z); NN.push(nx, nn * Math.cos(s / R), nn * Math.sin(s / R)); U.push((x - XF) / (20 * d), s / 3.84); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.put('cpR', g);
    // สกรูยึดหลังคาตามแนวแป
    for(let i = 0; i < N; i++) for(const s of [-SE + .22, -SE * .62, -SE * .3, SE * .3, SE * .62, SE - .22]) if(XF + i * d < xa + BARE + .4 || Math.abs(s) > SE - .5) q.put('dark', new THREE.BoxGeometry(.016, .007, .016), at(XF + (i + .8) * d, s + r(-.02, .02), RB + .003), turn(s));
    // ลอนริมตะวันออกมีสนิมเป็นช่วง
    if(rust) for(const i of [2, 7]) for(let s = -SE * .8; s < SE * .7; s += .09) if(r() < .3 + .3 * Math.sin(s * 2.3 + i)){ const o = r(.7, .8), e = r(.04, .1); slab(r() < .5 ? 'cpO' : 'cpo', XF + (i + o) * d, XF + (i + o + e) * d, s, s + r(.05, .16), RB, RB + .0012); } }
  for(let k = 0, n = 9; k < n; k++){ const a = -SE + 2 * SE * k / n, b = a + 2 * SE / n; for(const [u, v] of [[a, (a + b) / 2], [(a + b) / 2, b]]) slab('cpF', X0 - .02, XF + .04, u - .003, v + .003, RB, RB + .008); if(k) slab('cpF', X0 - .02, XF + .05, a - .07, a + .07, RB + .008, RB + .017); for(const x of [X0 + .1, XF - .05]) q.put('dark', new THREE.BoxGeometry(.018, .008, .018), at(x, a + .1, RB + .012), turn(a)); }
  band('cpF', X0 - .025, X0 - .012, -.16, RB + .008); band('cpF', X1 + .002, X1 + .016, -.16, RB + .008);

  // ───── โครงเหล็ก: แปยาว จันทันโค้ง เสา ค้ำยัน ─────
  for(let k = 0; k <= 8; k++){ const s = -SE + .07 + (2 * SE - .14) * k / 8, e = k === 0 || k === 8; slab('cpS', X0 + .03, X1 - .03, s - .03, s + .03, e ? -.17 : -.11, -.004); }
  for(const x of posts){ const top = cy + R - .4; band('cpS', x - .06, x + .06, -.4, -.11, 12, -SE + .4, SE - .4); q.span('cpS', x - .1, x + .1, .3, top, zc - .1, zc + .1); q.span('cpS', x - .17, x + .17, .3, .318, zc - .17, zc + .17); for(const a of [-.13, .13]) for(const b of [-.13, .13]) q.nut(V(x + a, .318, zc + b), V(0, 1, 0), .014);
    for(const s of [-1, 1]) q.rod('cpS', V(x, top - 1.15, zc + s * .1), at(x, s * 2.5, -.38), .05, 10); }
  q.span('cpS', xa, xb, cy + R - .6, cy + R - .38, zc - .07, zc + .07);
  for(const [x, z] of lamps) for(const e of [-.5, .5]) q.rod('cpS', V(x + e, 3.07, z), V(x + e, cy + Math.sqrt(R * R - (z - zc) ** 2) - .06, z), .007, 6);

  // ───── แผง: ฝั่งละ 2 แถว เรียงจากตะวันตกไปตะวันออก ─────
  const step = W + G, N = Math.floor((xb + .05 - xa - BARE) / step), XW = xb + .05, rail = RB + .075, top = rail + T, S0 = Math.min(.36, (SE - 2 * H - G) * .32); let count = 0;   // S0 = ครึ่งร่องที่สันโค้ง
  const xe = XW - N * step + G;
  for(const s of [-1, 1]) for(let k = 0; k < 2; k++){ const sc = s * (S0 + H / 2 + k * (H + G)), up = s > 0 && k === 0 ? .11 : .03, Q = turn(sc), put = (m, g, x, ds, n) => q.put(m, g, at(x, sc, 0).add(V(0, n, ds).applyQuaternion(Q)), Q);   // แผงตรง วางบนผิวโค้ง: ขอบลอยจากหลังคาเล็กน้อย แถวหลังสันยกสูงกว่า
    for(let i = 0; i < N; i++){ const x = XW - i * step - W / 2, b = rail + up; count++;
      for(const e of [-1, 1]){ put('cpA', new THREE.BoxGeometry(.018, T, H), x + e * (W / 2 - .009), 0, b + T / 2); put('cpA', new THREE.BoxGeometry(W - .036, T, .018), x, e * (H / 2 - .009), b + T / 2); }
      put('cpP', new THREE.PlaneGeometry(W - .036, H - .036).rotateX(-PI / 2), x, 0, b + T - .002); put('dark', new THREE.PlaneGeometry(W - .036, H - .036).rotateX(PI / 2), x, 0, b + .006); }
    for(const ds of [-.56, .56]){ const b = rail + up; put('cpA', new THREE.BoxGeometry(XW + .1 - xe + .38, .04, .036), (XW + .1 + xe - .38) / 2, ds, b - .021);   // รางยื่นพ้นแผงสุดท้าย
      for(let x = xe - .22; x < XW; x += 1.344){ const f = at(x, sc + ds, RB), t = at(x, sc, 0).add(V(0, b - .03, ds).applyQuaternion(Q)); q.rod('cpA', f, t, .011, 6); slab('cpA', x - .03, x + .03, sc + ds - .03, sc + ds + .03, RB, RB + .006); }
      for(let i = 0; i <= N; i++){ const x = i === 0 ? XW + .012 : XW - i * step + G / 2; put('cpA', new THREE.BoxGeometry(.04, .006, .05), x, ds, b + T + .002); } } }

  // สาย DC แดง/ดำ เลื้อยในร่องสันโค้ง ออกไปทางปลายตะวันออก
  for(const [m, o, e] of [['rsr', -.1, .5], ['rsk', -.02, .9], ['rsr', .08, 1.3]]){ const a = []; for(let x = xe - e; x < XW; x += .55) a.push(at(x, o + r(-.1, .1), RB + r(.006, .03))); q.wire(m, a, .006, Math.round(a.length * 3)); }
  q.end(p); return count;
}
