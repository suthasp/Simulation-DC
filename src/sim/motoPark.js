// ลานจอดมอเตอร์ไซค์ข้างจุดรวมพล แบบรูปถ่าย: โรงจอดหลังคาจั่วเมทัลชีทบนเสาคู่สีขาวค้ำยันทแยง ราวกันชนส้มดำ รั้วตะแกรงม้วนขอบบนฐานปูน รั้วสังกะสี เกาะอิฐรอบต้นไม้ และช่องจอดเส้นขาว
//   พิกัดกลุ่ม: +x = ทิศตะวันตก (ทางเดินมีหลังคา), +z = ทิศเหนือ  จุดกำเนิด = แนวรั้วหมู่บ้าน ณ ขอบทางรถแยก   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น mp)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), mix = (a, b, t) => a + (b - a) * t;
const seq = (s) => { const f = (lo = 0, hi = 1) => { s = (s * 16807) % 2147483647; return lo + (hi - lo) * s / 2147483647; }; f(); return f; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const uvs = (g, su, sv, ou = 0, ov = 0) => { const a = g.attributes.uv; for(let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * su + ou, a.getY(i) * sv + ov); return g; };
/** ผืนผิวจากแถวจุด หน้าเรียบเป็นเหลี่ยม  uv = ตามดัชนีแถว/หลัก */
const sheet = (rows, su = 1, sv = 1) => { const P = [], U = [], n = rows.length - 1, m = rows[0].length - 1; for(let i = 0; i < n; i++) for(let j = 0; j < m; j++) for(const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i, j + 1], [i + 1, j], [i + 1, j + 1]]){ P.push(...rows[a][b]); U.push(a / n * su, b / m * sv); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; };
/** ลอนสี่เหลี่ยมคางหมู: [ระยะ, ความสูงลอน] */
const ribs = (L, pitch, d) => { const o = [], n = Math.round(L / pitch), p = L / n; for(let i = 0; i < n; i++) o.push([i * p, 0], [(i + .62) * p, 0], [(i + .72) * p, d], [(i + .9) * p, d]); o.push([L, 0]); return o; };

/** ผังหลัก (เมตร): uc = กลางโรงจอด, f0/gap/n = เสาคู่แรก ระยะห่าง จำนวน, top = ระดับพื้นลาน */
export const MP = { uc: 9.2, f0: 3.7, gap: 3, n: 10, top: .08, post: .54, R: 2.7, tie: 2.42, eave: 2.56, ridge: 3.04, fence: 12.75 };
/** รถที่จอด: [ทรง, สี, z, เยื้อง x, เอียง, หันหัวไปตะวันออก]  เรียงแบบรูปถ่าย แน่นช่วงต้นแล้วบางลง */
export const BIKES = [
  ['classic', 0x040405, 4.45, .1, .06], ['naked', 0x6c0306, 6.05, .12, -.1], ['under', 0xeef0f0, 7.35, .3, .09], ['under', 0x040506, 8.2, .05, .03], ['sport', 0xe4e6e6, 9.1, .25, -.05],
  ['under', 0x050607, 10.45, -.05, .05], ['maxi', 0x4a4e52, 11.25, .1, -.04], ['under', 0x560308, 12.05, .2, .06], ['cub', 0x46606e, 13.5, .1, -.06], ['sport', 0x050607, 14.5, .15, .05], ['under', 0x1c3566, 16.75, .05, .04], ['classic', 0xe3e1da, 17.8, .2, -.07], ['maxi', 0xdcdedd, 20.1, .1, .05], ['naked', 0x050506, 22.9, .15, .08],
].map(([kind, color, z, x, a]) => ({ kind, color, z, x: MP.uc + x, a }));

// ───────── ลายผิว ─────────
/** สังกะสีเก่า 4 แผ่น: สีเทาขาว คราบสนิมไหล รอยตะปู */
export const zincCanvas = (cv) => cv(1024, 512, (c, w, h) => { const r = seq(8101); for(let k = 0; k < 4; k++){ const v = 196 + r(0, 26) | 0; c.fillStyle = `rgb(${v},${v + 3},${v + 5})`; c.fillRect(k * 256, 0, 256, h); }
  for(let i = 0; i < 420; i++){ const x = r(0, w), y = r(0, h), L = r(20, 240), d = r() < .6; c.fillStyle = d ? `rgba(96,98,98,${r(.02, .1)})` : `rgba(255,255,255,${r(.03, .14)})`; c.fillRect(x, y, r(1, 9), L); }
  for(let i = 0; i < 46; i++){ const x = r(0, w), y = r() < .5 ? r(0, 20) : r(0, h), L = r(24, 170), g = c.createLinearGradient(0, y, 0, y + L), a = r(.1, .42); g.addColorStop(0, `rgba(112,66,36,${a})`); g.addColorStop(1, 'rgba(112,66,36,0)'); c.fillStyle = g; c.fillRect(x, y, r(2, 7), L); }
  const g = c.createLinearGradient(0, h * .82, 0, h); g.addColorStop(0, 'rgba(90,78,58,0)'); g.addColorStop(1, 'rgba(90,78,58,.55)'); c.fillStyle = g; c.fillRect(0, h * .82, w, h * .18); for(const y of [.24, .68]) for(let i = 0; i < 16; i++){ c.fillStyle = '#55504a'; c.beginPath(); c.arc(i * 64 + 30, y * h, 2.6, 0, 7); c.fill(); } });
/** ตะแกรงเหล็กเส้น ช่อง 5×15 ซม. (1 ภาพ = 60×60 ซม.) */
export const meshCanvas = (cv) => cv(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const bar = (x, y, W, H, v) => { const g = v ? c.createLinearGradient(x, 0, x + W, 0) : c.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, '#6c7275'); g.addColorStop(.4, '#c9ced0'); g.addColorStop(1, '#62686b'); c.fillStyle = g; c.fillRect(x, y, W, H); }; for(let j = 0; j < 4; j++) bar(0, j * 128 + 60, w, 8, 0); for(let i = 0; i < 12; i++) bar(i * 42.667 + 17, 0, 8, h, 1); });
/** ฝาตะแกรงระบายน้ำพลาสติกขาว */
export const grateCanvas = (cv) => cv(512, 352, (c, w, h) => { const r = seq(8209); c.fillStyle = '#cfcdc4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d8a80'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#dedcd3'; c.fillRect(22, 22, w - 44, h - 44); for(let i = 0; i < 12; i++) for(let j = 0; j < 8; j++){ const x = 30 + i * 38, y = 30 + j * 37; c.fillStyle = '#3c3a34'; c.fillRect(x, y, 28, 26); c.fillStyle = '#77746a'; c.fillRect(x, y + 17, 28, 9); c.fillStyle = `rgba(120,98,66,${r(0, .35)})`; c.fillRect(x - 5, y - 5, 38, 37); } });
/** เส้นจราจรเก่าซีดลอก */
export const fadeCanvas = (cv) => cv(128, 512, (c, w, h) => { const r = seq(8311); c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(226,222,210,.5)'; c.fillRect(6, 4, w - 12, h - 8); c.globalCompositeOperation = 'destination-out'; for(let i = 0; i < 620; i++){ c.fillStyle = `rgba(0,0,0,${r(.1, .8)})`; c.beginPath(); c.ellipse(r(0, w), r(0, h), r(1, 9), r(1, 14), r(0, 3), 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; });

/**
 * สร้างลานทั้งหมดในกลุ่ม root
 * W(z) = ขอบทางเดินมีหลังคา (x) ณ ระดับ z, len = ความยาวลาน, lamp(x,y,z,R,low) = จุดแสงกลางคืน
 */
export function buildMotoPark({ TF }, root, { W, len, lamp }){
  const q = TF.begin(), r = seq(8501), { uc, f0, gap, n, top, post: a, R, tie, eave, ridge, fence } = MP, U = V(0, 1, 0), z1 = f0 + gap * (n - 1), ks = 1.9;
  const flat = (m, x0, x1, z0, z2, y, su = 1, sv = 1) => q.put(m, uvs(new THREE.PlaneGeometry(x1 - x0, z2 - z0), su, sv), V((x0 + x1) / 2, y, (z0 + z2) / 2), Q(-PI / 2, 0, 0)), line = (x0, x1, z0, z2) => q.span('mpp', x0, x1, top, top + .006, z0, z2), joint = (x0, x1, z0, z2) => q.span('mpj', x0, x1, top, top + .004, z0, z2);

  // ── พื้น: ทางลาดจากถนน ลานเดิม และทางปูนใหม่สีอ่อนข้างรั้วตะแกรง ──
  const kerb = (z) => z < 10.1 ? 15.3 : Math.max(fence + .35, Math.min(15.3, W(z) - 2.7)), wall = (z) => W(z) - 1.1;
  for(const [m, x0, x1] of [['asC', .35, fence + .1], ['mpr', fence + .1, 15]]) q.put(m, sheet([[[x0, .012, -.02], [x1, .012, -.02]], [[x0, top, 1.6], [x1, top, 1.6]]]));
  for(let z = 1.55; z < len; z += 1.5){ const e = Math.min(len, z + 1.5); q.span('asC', .35, fence + .1, -.2, top, z, e + .01); q.span('mpr', fence + .1, z < 2.2 ? 15 : z < 10.1 ? 17.2 : Math.max(fence + .2, kerb(z)), -.2, top, z, e + .01); }
  for(const x of [1.95, 6.4, uc + 1.75, fence + .1]) joint(x - .011, x + .011, 1.6, len); for(let z = 4.6; z < len; z += 6) joint(.4, fence, z - .011, z + .011); for(let z = 7.4; z < len; z += 5) joint(fence + .1, kerb(z), z - .01, z + .01);
  for(const [x, z] of [[uc + 2.55, 2.55], [uc + 2.5, 7.1], [uc + 2.5, 13.2], [uc + 2.5, 20]]){ flat('mpG', x - .47, x + .47, z - .33, z + .33, top + .006); q.span('mpj', x - .5, x + .5, top, top + .003, z - .36, z + .36); }
  // ช่องจอดเส้นขาวฝั่งพุ่มไม้ 3 แถว มีเส้นขวางกลางช่อง และเส้นเก่าซีด
  for(const z of [1.9, 5.1, 8.3]){ for(let i = 0; i < 5; i++) line(2.2 + i - .045, 2.2 + i + .045, z, z + 2.1); line(2.2, 6.2, z + .95, z + 1.03); } line(2.2, 6.2, 10.36, 10.44);
  for(let z = 2.4; z < len - 3; z += 3) for(const x of [uc - 2.9, uc - 1.75]) flat('mpF', x - .07, x + .07, z, z + 1.25, top + .004);

  // ── โรงจอด ──
  const roofY = (x) => mix(ridge, eave, Math.abs(x - uc) / R), y0 = top + .36, P = .062, beam = (m, A, B, w, h) => { const d = B.clone().sub(A), L = d.length(); q.put(m, new THREE.BoxGeometry(w, h, L), A.clone().lerp(B, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize())); };
  for(let i = 0; i < n; i++){ const z = f0 + i * gap; for(const s of [-1, 1]){ const x = uc + s * a; q.rod('asC', V(x, top - .05, z), V(x, y0, z), .145, 20); q.rbox('mpW', x - .1, x + .1, y0, y0 + .012, z - .1, z + .1, .003); for(const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q.nut(V(x + dx * .078, y0 + .012, z + dz * .078), U, .008); q.rbox('mpW', x - P, x + P, y0 + .01, tie + .02, z - P, z + P, .008); }
    const X = (s, k = P) => uc + s * (a - k), bar = (h) => q.rbox('mpW', X(-1) - .004, X(1) + .004, h - .045, h + .045, z - .04, z + .04, .006), dia = (ya, yb) => beam('mpW', V(X(1, .03), ya, z), V(X(-1, .03), yb, z), .05, .09); bar(y0 + .11); bar(1.46); dia(y0 + .17, 1.4); dia(1.52, tie - .08);   // ค้ำยันขึ้นไปทางตะวันออกทั้งสองช่วง
    q.rbox('mpW', uc - R + .28, uc + R - .28, tie - .05, tie + .05, z - .035, z + .035, .006); q.rbox('mpW', uc - .05, uc + .05, tie + .05, ridge - .1, z - .035, z + .035, .005); for(const s of [-1, 1]){ beam('mpW', V(uc, ridge - .11, z), V(uc + s * (R - .08), eave - .09, z), .05, .09); const e = uc + s * 1.35; q.rbox('mpW', e - .025, e + .025, tie + .04, roofY(e) - .12, z - .025, z + .025, .004); } }
  const ra = f0 - .62, rb = z1 + .62; for(const [x, h] of [[uc, .12], ...[-1, 1].flatMap((s) => [[uc + s * .9, .07], [uc + s * 1.78, .07], [uc + s * 2.58, .07]])]) q.rbox('mpW', x - .03, x + .03, roofY(x) - .05 - h * .6, roofY(x) - .028, ra + .05, rb - .05, .005);   // แป
  const rb2 = ribs(rb - ra, .19, .024); for(const s of [-1, 1]) q.put('mpR', sheet(rb2.map(([t, d]) => { const e = [[uc, ridge + d, ra + t], [uc + s * (R + .06), eave - .012 + d, ra + t]]; return s > 0 ? e : e.reverse(); }), 1, 1));
  for(const s of [-1, 1]) q.put('mpR', sheet([[[uc, ridge + .05, ra], [uc + s * .22, ridge + .012, ra]], [[uc, ridge + .05, rb], [uc + s * .22, ridge + .012, rb]]].map((e) => s > 0 ? e : e.reverse())));   // ครอบสัน
  // แผ่นปิดหน้าจั่ว ปลายตัดมน มีสกรู
  for(const [z, d] of [[ra, -1], [rb, 1]]) for(const s of [-1, 1]){ const E = (t, o) => [uc + s * (R + .16) * t, mix(ridge + .055, eave - .03, t) - o, z + d * .012], rows = [...Array(13).keys()].map((i) => { const t = i / 12, c = t > .95 ? .09 : 0; return [E(t, 0), E(t, .2 - c)]; }); q.put('mpS', sheet(rows, 6, .5)); q.put('mpS', sheet(rows.map(([p]) => [p, [p[0], p[1] - .012, p[2] - d * .16]]), 6, .4)); for(let i = 1; i < 9; i++){ const p = E(i / 9, .165); q.nut(V(...p), V(0, 0, d), .006); } }
  // รางน้ำ/แผ่นพับชายคาฝั่งตะวันออก
  for(const s of [-1, 1]) q.put('mpS', sheet([[[uc + s * (R + .03), eave + .015, ra], [uc + s * (R + .05), eave - .1, ra]], [[uc + s * (R + .03), eave + .015, rb], [uc + s * (R + .05), eave - .1, rb]]], 30, .3));
  // โคมหลอดยาวขวางใต้ขื่อ สองฝั่ง
  for(let i = 0; i < n; i++) for(const s of [-1, 1]){ const z = f0 + i * gap + (i < n - 1 ? .22 : -.22), x = uc + s * 1.55; q.rbox('mpW', x - .32, x + .32, tie - .12, tie - .07, z - .03, z + .03, .006); q.rod('asL', V(x - .29, tie - .137, z), V(x + .29, tie - .137, z), .0135, 10); for(const e of [-1, 1]) q.span('mpW', x + e * .305 - .012, x + e * .305 + .012, tie - .155, tie - .1, z - .018, z + .018); q.wire('mpk', [V(x - s * .32, tie - .09, z), V(x - s * .5, tie - .04, z - .05), V(x - s * .7, tie - .052, z - .16)], .006, 8); if(i % 2 === 0) lamp(x, tie - .16, z, 5.5, true); }
  // ราวกันชนท่อส้มสลับดำหัวแถว หักมุมกลับไปทางเหนือที่ปลายตะวันตก
  { const z = f0 - .34, hi = 1.0, c = .1, rail = (pts) => { const k = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = k.getLength(), m = Math.max(1, Math.round(L / .24)); for(let i = 0; i < m; i++){ const e = new THREE.Curve(); e.getPoint = (t) => k.getPointAt(Math.min(1, (i + t) / m)); q.put(i % 2 ? 'mpk' : 'mpO', new THREE.TubeGeometry(e, 12, .043, 16)); } }, leg = (x, zz) => { q.rbox('mpO', x - .08, x + .08, top, top + .012, zz - .08, zz + .08, .004); for(const [i, j] of [[-1, -1], [1, 1]]) q.nut(V(x + i * .06, top + .012, zz + j * .06), U, .008); };
    const xw = uc + .92, xe = uc - .92, zk = z + .55; rail([V(xe, top, z), V(xe, hi - c, z), V(xe + c * .3, hi - c * .3, z), V(xe + c, hi, z), V(uc, hi, z), V(xw - c, hi, z), V(xw - c * .3, hi, z + c * .3), V(xw, hi, z + c), V(xw, hi, zk - c), V(xw, hi - c * .3, zk - c * .3), V(xw, hi - c, zk), V(xw, top, zk)]); rail([V(xw, top, z), V(xw, hi - .03, z)]); rail([V(xe, .38, z), V(xw, .38, z)]); rail([V(xw, .38, z), V(xw, .38, zk)]); leg(xe, z); leg(xw, z); leg(xw, zk); }

  // ── รั้วตะแกรงเหล็กม้วนขอบบน/ล่าง บนฐานปูน ──
  const mesh = (pts) => { pts.forEach(([x, z], i) => { q.rbox('mpB', x - .14, x + .14, top - .02, top + .24, z - .14, z + .14, .012); q.rod('galv', V(x, top + .2, z), V(x, top + 1.86, z), .038, 14); q.rod('galv', V(x, top + 1.86, z), V(x, top + 1.875, z), .042, 14, .03); if(!i) return; const [X, Z] = pts[i - 1], L = Math.hypot(x - X, z - Z), ux = (x - X) / L, uz = (z - Z) / L, o = .045;
      q.span('mpH', Math.min(x, X) - .03, Math.max(x, X) + .03, top, top + 1.8, Math.min(z, Z) - .03, Math.max(z, Z) + .03);   // กล่องมองไม่เห็น กันคนเดินทะลุตะแกรง
      const prof = [[.17, 0], [.13, .075], [.06, .0], [.17, 0], [1.62, 0], [1.73, 0], [1.68, .085], [1.6, 0]], pt = (t, [y, d]) => [X + ux * t + uz * d, top + .1 + y, Z + uz * t - ux * d]; let v = 0; prof.forEach((p, j) => { if(!j) return; const b = prof[j - 1], h = Math.hypot(p[0] - b[0], p[1] - b[1]); q.put('mpM', uvs(sheet([[pt(o, b), pt(o, p)], [pt(L - o, b), pt(L - o, p)]]), (L - 2 * o) / .6, h / .6, 0, v)); v += h / .6; });
      for(const y of [.42, 1.0, 1.6]) for(const [cx, cz, d] of [[X, Z, 1], [x, z, -1]]) q.span('zinc', cx + ux * d * .03 - .03, cx + ux * d * .03 + .03, top + y, top + y + .03, cz + uz * d * .03 - .03, cz + uz * d * .03 + .03); }); };
  mesh([0, 1, 2, 3, 4].map((i) => [fence, .55 + i * 2.4])); mesh([[fence, 10.15], [15.3, 10.15], [17.1, 10.15]]); mesh([[17.1, 10], [17.1, 7.4], [17.1, 4.85], [17.1, 2.35], [15.05, 2.35]]);
  q.wire('mpk', [V(16.9, 1.72, 2.4), V(16.2, 1.5, 2.42), V(15.5, 1.62, 2.38), V(15.1, 1.8, 2.36)], .008, 20);

  // เสาไฟสูงเหล็กชุบในคอก กิ่งคู่ ฐานปูนเข้ม เทปเหลืองดำ
  { const x = 16.3, z = 4.6, H = 9.4; q.rbox('asC', x - .36, x + .36, top - .05, top + .2, z - .36, z + .36, .03); q.rbox('mpg', x - .19, x + .19, top + .2, top + .225, z - .19, z + .19, .004); for(const i of [-1, 1]) for(const j of [-1, 1]) q.nut(V(x + i * .14, top + .225, z + j * .14), U, .016);
    for(let k = 0; k < 5; k++) q.rod('galv', V(x, top + .22 + k * (H - .4) / 5, z), V(x, top + .22 + (k + 1) * (H - .4) / 5, z), .098 - k * .009, 18); q.rod('mpk', V(x, 1.62, z), V(x, 1.72, z), .1, 18); for(let k = 0; k < 4; k++) q.put('mpO', new THREE.CylinderGeometry(.1015, .1015, .1, 6, 1, true, k * 1.57, .8), V(x, 1.67, z));
    for(const [s, y] of [[-1, H], [1, H - 1.5]]){ q.wire('galv', [V(x, y - .5, z), V(x + s * .08, y - .1, z), V(x + s * .5, y + .12, z), V(x + s * 2, y + .2, z)], .034, 24); q.put('mpg', new THREE.BoxGeometry(.62, .06, .24), V(x + s * 2.25, y + .22, z), Q(0, 0, s * .06)); q.put('asL', new THREE.BoxGeometry(.5, .012, .19), V(x + s * 2.25, y + .187, z), Q(0, 0, s * .06)); } }

  // ── รั้วสังกะสีเก่าเลียบทางเดินมีหลังคา: แผ่นสูงต่ำไม่เท่ากัน โครงเหล็กอยู่ฝั่งลาน ──
  const zEnd = 24.5; for(let z = 2.1; z < zEnd; z += .72){ const e = z + .78, x0 = wall(z), x1 = wall(e), h = r(1.98, 2.16) + (z > 17 ? .16 : 0), tl = r(-.02, .035), y = .02, p = ribs(1, .25, .02); q.put('mpZ', uvs(sheet(p.map(([t, d]) => { const X = mix(x0, x1, t) + d, Z = mix(z, e, t); return [[X + .012, y, Z], [X + .012 + tl, y + h, Z]]; })), .25, 1, (r() * 4 | 0) / 4)); }
  for(let z = 2.2; z < zEnd; z += 2.35){ const x = wall(z) - .05; q.span('mpg', x - .03, x + .03, 0, 2.22 + r(0, .1), z - .03, z + .03); const e = Math.min(zEnd, z + 2.35), X = wall(e) - .05; for(const h of [.62, 1.55]) beam('mpg', V(x + .02, h, z), V(X + .02, h, e), .035, .05); }
  // ขอบปูนคั่นแถบหญ้ากับทางปูนใหม่
  for(let z = 10.15; z < 27; z += 1){ const e = z + 1, x = kerb(z), X = kerb(e); beam('mpB', V(x + .08, top + .07, z), V(X + .08, top + .07, e + .01), .16, .22); }

  // ── เกาะต้นไม้มุมทางเข้า: ขอบปูน อิฐแดงเขียว กองใบไม้แห้ง ขดสายไฟ ──
  { const x0 = 15, x1 = W(1) + .25, y = .2; q.span('mpB', x0, x1, -.1, y, .1, .3); q.span('mpB', x0 - .0, x0 + .18, -.1, y, .1, 2.2); q.span('mpB', x0, x1, -.1, y - .01, 2.04, 2.2); q.span('soil', x0 + .15, x1, -.1, y - .035, .28, 2.06); const g = new THREE.PlaneGeometry(x1 - x0 - .75, .82), uv = g.attributes.uv; for(let i = 0; i < uv.count; i++){ const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v * .5, u * (x1 - x0) / 2); } q.put('asD', g, V((x0 + .75 + x1) / 2, y - .02, .71), Q(-PI / 2, 0, 0));
    for(let i = 0; i < 520; i++){ const x = r(x0 + .3, x1 - .1), z = r(1.0, 2.0), s = r(.018, .04); q.put(i % 3 ? 'mpl' : 'mpL', new THREE.PlaneGeometry(s, s * 2.1), V(x, y - .02 + r(0, .035), z), Q(-PI / 2 + r(-.7, .7), r(-.6, .6), r(0, 6))); } for(let i = 0; i < 22; i++){ const x = r(x0 + .5, x1 - .5), z = r(1.1, 1.9), t = r(0, 6), l = r(.1, .32); q.rod('mpl', V(x, y + .0, z), V(x + Math.cos(t) * l, y + r(0, .05), z + Math.sin(t) * l), .006, 5); }
    const coil = [...Array(40)].map((_, i) => { const t = i * .62; return V(15.95 + Math.cos(t) * (.24 + r(-.03, .03)), y + .01 + r(0, .04), 1.5 + Math.sin(t) * (.16 + r(-.02, .02))); }); q.wire('mpk', coil, .008, 150); }

  // ── แนวพุ่มไม้ฝั่งรั้วหมู่บ้าน: ขอบปูน ดิน และเสาไฟขาว (ใบไม้สร้างโดยผู้เรียก) ──
  q.span('mpB', ks - .16, ks, -.1, .22, 11, len); q.span('mpB', .35, ks, -.1, .22, 11, 11.16); q.span('soil', .35, ks - .15, -.1, .14, 11.1, len); q.span('mpB', .32, .5, -.1, .2, 1.5, 11.05); q.rbox('mpB', 2.05, 2.6, top, top + .2, 13.4, 13.7, .03);
  for(const z of [4.2, 15.4, 26.4]){ const x = .2; q.rbox('mpW', x - .05, x + .05, 0, 4.1, z - .05, z + .05, .008); q.wire('mpW', [V(x, 4.05, z), V(x + .1, 4.22, z), V(x + .5, 4.36, z), V(x + .95, 4.44, z)], .026, 20); q.put('asG', new THREE.BoxGeometry(.52, .05, .18), V(x + 1.15, 4.49, z), Q(0, 0, .16)); q.put('asL', new THREE.BoxGeometry(.4, .012, .14), V(x + 1.16, 4.462, z), Q(0, 0, .16)); lamp(x + 1.16, 4.4, z, 9, false); }

  // ── หมวกกันน็อกและถุงที่แขวนกับรถ ──
  const on = (b, f) => { const m = new THREE.Matrix4().compose(V(b.x, top, b.z), Q(0, b.a, 0), V(1, 1, 1)); f((x, y, z) => V(x, y, z).applyMatrix4(m), b.a); }, cap = (m, p, s, a, t1 = PI, rz = 0) => q.put(m, new THREE.SphereGeometry(1, 28, 18, 0, 2 * PI, 0, t1).scale(...s), p, Q(0, a, rz));
  on(BIKES[0], (p, e) => { const c = p(.34, 1.16, -.3); cap('mph', c, [.145, .135, .125], e, PI * .62, -.12); cap('mpk', c.clone().add(V(0, -.008, 0)), [.136, .125, .117], e, PI * .7, -.12); q.put('mpv', new THREE.SphereGeometry(1, 20, 10, 2.2, 1.9, 1.1, .9).scale(.165, .16, .145), c, Q(0, e, -.1)); q.wire('mpk', [p(.33, 1.13, -.42), p(.33, .98, -.4), p(.33, .88, -.31), p(.33, 1.1, -.2)], .007, 20);
    q.put('mpw', new THREE.SphereGeometry(1, 20, 16).scale(.085, .15, .12), p(.24, .5, 0), Q(0, e, 0)); q.wire('mpw', [p(.24, .62, .06), p(.27, .76, .02), p(.24, .62, -.06)], .008, 12); });
  on(BIKES[2], (p, e) => { const c = p(.7, .8, .02); cap('mpw', c, [.15, .135, .125], e, PI, .5); q.put('mpq', new THREE.SphereGeometry(1, 24, 8, 0, 2 * PI, .5, .35).scale(.153, .138, .128), c, Q(0, e, .5)); q.put('mph', new THREE.SphereGeometry(1, 24, 8, 0, 2 * PI, 1.0, .18).scale(.153, .138, .128), c, Q(0, e, .5)); q.put('mpv', new THREE.SphereGeometry(1, 20, 10, 2.5, 1.3, 1.0, .75).scale(.158, .143, .133), c, Q(0, e, .2)); });
  q.end(root);
  return { hedge: [.5, 1.45, 11.6, len - .4, 1.2] };
}
