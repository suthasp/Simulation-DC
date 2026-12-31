// ด้านทิศใต้อาคาร MSC (ฝั่งลานหม้อแปลง TR1–TR6) แบบรูปถ่าย: แนวเสายื่นคั่นช่องหน้าต่างเป็นร่องลึกตลอดความสูง ชั้น 2–3 บานเกล็ด
//   ชั้น 4 กระจกติดฟิล์มเก่าลอก มีบานกระทุ้งเปิดค้าง แถวเกล็ดใต้ขอบหลังคา ช่องวางคอยล์ร้อน ประตูตะแกรงสูง ชานปูนขอบแดงสีลอก และฐานปูนร้าว
//   พิกัดในโมเดล (เมตร): x = ไปทางขวามือคนมอง (ทิศตะวันออก = -x ของอาคาร), y = ระดับจริงหลังยกอาคาร, z = ยื่นออกจากผนังมาทางถนน   ชื่อวัสดุ = คีย์ใน TFM
import * as THREE from 'three';
import { condenser } from './facade';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก

// ───────── ลายผิว ─────────
/** ขอบชานทาสีแดงลอกเห็นปูน: ซ้ายแดงมาก ขวาลอกเกือบหมดมีคราบสนิม */
export const peelRedCanvas = (cv) => cv(2048, 96, (c, w, h) => { const r = seq(9173); c.fillStyle = '#b9b7b0'; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 2600; i++){ c.fillStyle = r() < .5 ? 'rgba(92,88,80,.13)' : 'rgba(226,224,216,.16)'; c.fillRect(r() * w, r() * h, 2 + r() * 14, 1 + r() * 5); }
  for(let k = 0; k < 64; k++){ const x = Math.pow(r(), 1.25) * w * .93, R = 24 + r() * 62, y = h * (.15 + r() * .7), n = 900 * (1.12 - x / w); for(let i = 0; i < n; i++){ const a = r() * 6.283, d = Math.sqrt(r()) * R; c.fillStyle = r() < .82 ? `rgba(${88 + r() * 26},${16 + r() * 14},${24 + r() * 12},.72)` : 'rgba(150,84,80,.45)'; c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * .62, 1 + r() * 3.5, 1.5 + r() * 5); } }
  for(let i = 0; i < 90; i++){ const x = w * (.72 + r() * .26), L = h * (.2 + r() * .7), g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, 'rgba(156,104,42,.34)'); g.addColorStop(1, 'rgba(156,104,42,0)'); c.fillStyle = g; c.fillRect(x, 0, 2 + r() * 9, L); }
  c.fillStyle = 'rgba(60,54,48,.5)'; c.fillRect(0, 0, w, 3); c.fillRect(0, h - 4, w, 4); });
/** กระจกติดฟิล์มดำเก่า ฟิล์มแตกลายเป็นริ้ว */
export const oldFilmCanvas = (cv) => cv(512, 512, (c, w, h) => { const r = seq(5501), g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#20262a'); g.addColorStop(.5, '#2b3236'); g.addColorStop(1, '#1b2023'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for(let k = 0; k < 34; k++){ const x = r() * w, y = r() * h, R = 20 + r() * 60; for(let i = 0; i < 26; i++){ c.fillStyle = `rgba(${150 + r() * 60},${158 + r() * 55},${158 + r() * 50},${.12 + r() * .4})`; c.fillRect(x + (r() - .5) * R * 2, y + (r() - .5) * R * .5, 2 + r() * 13, 1 + r() * 1.6); } } });
/** ตะแกรงลวดตาถี่คลุมช่องมืด */
export const wireCanvas = (cv) => cv(256, 256, (c, w) => { const r = seq(377); c.fillStyle = '#23282b'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(150,160,162,.42)'; c.lineWidth = 1.2; for(let i = 0; i <= w; i += 8){ c.beginPath(); c.moveTo(i, 0); c.lineTo(i, w); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } });

// ───────── เครื่องมือสร้าง ─────────
const rect = (S, [a, b, c, d]) => { S.moveTo(a, c); S.lineTo(b, c); S.lineTo(b, d); S.lineTo(a, d); S.closePath(); return S; };
const card = (q, m, a, b, c, d, z, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => { const g = new THREE.PlaneGeometry(b - a, d - c), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, u0 + U.getX(i) * (u1 - u0), v0 + U.getY(i) * (v1 - v0)); q.put(m, g, V((a + b) / 2, (c + d) / 2, z)); };
const drip = (q, a, b, top, h, z, u = 0, m = 'mfS') => card(q, m, a, b, top - h, top, z, u, u + (b - a) / 4, .1, 1);
/** ครีบเกล็ดเอียงในช่อง */
function slats(q, a, b, c, d, z, pitch = .1){ q.span('coD', a, b, c, d, z - .055, z - .045); for(let y = c + pitch * .6; y < d - .02; y += pitch) q.put('soL', new THREE.BoxGeometry(b - a, .007, .085), V((a + b) / 2, y, z), Q(.62, 0, 0)); }
/** กรอบตาราง X, Y */
const grid = (q, m, X, Y, z0, z1, w = .026) => { const a = X[0], b = X[X.length - 1], c = Y[0], d = Y[Y.length - 1]; for(const x of X) q.span(m, Math.max(a, x - w), Math.min(b, x + w), c, d, z0, z1); for(const y of Y) q.span(m, a, b, Math.max(c, y - w), Math.min(d, y + w), z0, z1 + .003); };

/** d = {f, UP, H: ขอบกันตก, xl,xr: ขอบซ้าย/ขวาผนัง, yb: ระดับชาน, bays: กึ่งกลางช่องหน้าต่าง, hw: ครึ่งกว้างช่อง, dock: [ซ้าย,ขวา] แนวชานขอบแดง, door: [ซ้าย,ขวา,ยอดบาน], lift: ขอบขวากรอบประตูลิฟต์} */
export function buildSouth({ TF }, root, d){
  const { f, UP, H, xl, xr, yb, bays, hw, dock, door, lift } = d, q = TF.begin(), T = .24, A = bays[0] - hw - .9, B = bays[2] + hw + 1.05, top = 17.35, yl = 5.4, n0 = bays[0] + hw;
  const lo = (k) => k * f + .55 + UP, hi = (k) => k * f + 3.6 + UP;

  // แนวเสายื่น เจาะเป็นร่องตลอดความสูง 3 ช่อง (ช่องขวาล่างกว้างขึ้นรับประตูตะแกรง)
  const ch = (i, c) => [bays[i] - hw, bays[i] + hw, c, hi(3)], dr = [bays[2] - hw, door[1] + .24];
  const S = new THREE.Shape(); [[n0, yb], [B, yb], [B, top], [A, top], [A, yl], [n0, yl]].forEach(([x, y], i) => S[i ? 'lineTo' : 'moveTo'](x, y)); S.closePath();
  S.holes.push(rect(new THREE.Path(), ch(0, yl + .06)), rect(new THREE.Path(), ch(1, yb + .02))); { const h = new THREE.Path(); [[dr[0], yb + .02], [dr[1], yb + .02], [dr[1], 5.3], [bays[2] + hw, 5.3], [bays[2] + hw, hi(3)], [dr[0], hi(3)]].forEach(([x, y], i) => h[i ? 'lineTo' : 'moveTo'](x, y)); h.closePath(); S.holes.push(h); }
  q.put('soB', new THREE.ExtrudeGeometry(S, { depth: T, bevelEnabled: false })); { const g = new THREE.ShapeGeometry(S), P = g.attributes.position, U = g.attributes.uv; for(let i = 0; i < P.count; i++) U.setXY(i, .2 + P.getX(i) / 13, P.getY(i) / 24); q.put('mfT', g, V(0, 0, T + .003)); }
  q.span('soB', bays[0] - hw, n0, yl - .3, yl + .06, 0, T - .06);                                                    // ท้องคานเหนือช่องวางคอยล์ร้อน

  // ร่องแผ่นผนัง: แนวนอนทุก 1.05 ม. แนวตั้งเป็นตาราง
  const J = (a, b, c, e, z) => q.span('wsJ', a, b, c, e, z, z + .014), piers = [[A, bays[0] - hw], [n0, bays[1] - hw], [bays[1] + hw, bays[2] - hw], [bays[2] + hw, B]];
  for(let y = yb + 1.05; y < H - .1; y += 1.05){ J(xl, A, y - .011, y + .011, 0); J(B, xr, y - .011, y + .011, 0); if(y > top) J(A, B, y - .011, y + .011, 0); else piers.forEach(([a, b], i) => { if(!i && y < yl + .1) return; J(i === 3 && y < 5.3 ? dr[1] : a, b, y - .011, y + .011, T); }); if(y < 5) J(bays[1] - hw, bays[1] + hw, y - .011, y + .011, 0); }
  for(let x = B + 1.35; x < xr - .3; x += 1.35) J(x - .009, x + .009, yb, H, 0); for(let x = A - 1.35; x > xl + .3; x -= 1.35) J(x - .009, x + .009, x > lift - 3.4 ? yl : yb, H, 0); for(let x = A + .9; x < B; x += 1.35) J(x - .009, x + .009, top, H, 0);

  // ร่องเงาดำแนวตั้ง: ขอบซ้ายทุกช่อง และสองริมแนวเสา
  for(const [x, a, z] of [...bays.map((c, i) => [c - hw, i ? yb : yl + .06, .02]), [B + .035, yb, 0]]) q.span('coK', x - .001, x + .036, a, x > B ? top : hi(3), z ? .0 : -.002, z ? T - .012 : .012); q.span('coK', A - .04, A, yl, top, 0, .012);
  q.span('soG', B + 2.7, xr, yb, 17.4, .0005, .003);                                                                  // ช่วงขวาสีเก่ากว่า เทากว่า

  // หน้าต่างในร่อง
  bays.forEach((cx, i) => { const a = cx - hw, b = cx + hw, w = (b - a) / 3, X = [a, a + w, a + 2 * w, b];
    for(let k = 1; k < 4; k++){ const y0 = lo(k), y1 = hi(k), z = .1;
      if(k < 3){ const ym = y0 + (y1 - y0) * .27, yo = [ym + (y1 - ym) * .33, ym + (y1 - ym) * .7], open = k === 2 && i > 0;
        for(let j = 0; j < 3; j++){ const p0 = X[j], p1 = X[j + 1]; if(open && j < 2){ slats(q, p0, p1, yo[1], y1, z); slats(q, p0, p1, ym, yo[0], z); for(const [c, e] of [[y0, ym], yo]){ q.span('coD', p0, p1, c, e, .002, .012); q.span('soI', p0 + .1, p1 - .08, c + .03, e - .08, .012, .02); const R = Math.min(e - c, w) * .36; q.put('coK', new THREE.TorusGeometry(R, .02, 6, 24), V((p0 + p1) / 2, (c + e) / 2, .024)); q.rod('coK', V((p0 + p1) / 2, (c + e) / 2, .02), V((p0 + p1) / 2, (c + e) / 2, .03), R * .28, 14); q.span('coA', p0, p1, e - .012, e + .012, z - .03, z + .05); } }   // ช่องถอดเกล็ดออก เห็นคอยล์ร้อนข้างใน
          else { slats(q, p0, p1, ym, y1, z); slats(q, p0, p1, y0, ym, z); } }
        grid(q, 'coA', X, [y0, ym, y1], z - .04, z + .055); }
      else { const Y = [y0, y0 + (y1 - y0) * .26, y0 + (y1 - y0) * .55, y1], out = [[2], [0, 2], [0, 1]][i], z1 = .07; card(q, 'soF', a, b, y0, y1, z1, i * .3, i * .3 + 1); grid(q, 'coA', X, Y, z1 - .03, z1 + .04, .02);
        for(const j of out){ const short = i === 2 && !j, h = (y1 - Y[2]) * (short ? .62 : 1), c = X[j] + w / 2, t = .5, L = h * 1.02, G = (m, g, x, y, zz = 0) => { const v = V(x, -y, zz).applyQuaternion(Q(-t, 0, 0)); q.put(m, g, V(c + v.x, y1 - .03 + v.y, z1 + .06 + v.z), Q(-t, 0, 0)); };   // บานกระทุ้ง: บานพับบน ปลายล่างเปิดออก
          q.span('coD', X[j] + .03, X[j + 1] - .03, y1 - h, y1 - .02, z1 + .002, z1 + .008); G('soF', new THREE.BoxGeometry(w - .06, L, .008), 0, L / 2); for(const s of [-1, 1]) G('coT', new THREE.BoxGeometry(.035, L, .035), s * (w / 2 - .035), L / 2); for(const y of [.015, L]) G('coT', new THREE.BoxGeometry(w - .03, .035, .035), 0, y);
          for(const s of [-1, 1]) q.rod('coT', V(c + s * (w / 2 - .05), y1 - h * .62, z1 + .02), V(c + s * (w / 2 - .05), y1 - .03 - Math.cos(t) * L * .75, z1 + .06 + Math.sin(t) * L * .75), .008, 6); } }
      // แผ่นปูนใต้หน้าต่าง ร่องเงาเหนือช่องล่าง คราบน้ำไหล
      const c0 = k > 1 ? hi(k - 1) + .05 : i ? 5.02 : yl + .06, z2 = .12; q.span('soB', a, b, c0, y0 - .03, 0, z2); q.span('coK', a, b, c0 + .1, c0 + .135, z2 - .01, z2 + .003); q.span('coW', a, b, y0 - .06, y0, 0, z2 + .05); drip(q, a, b, y0 - .06, y0 - .06 - c0, z2 + .004, i * .37 + k * .23); if(i) drip(q, a, b, y0 - .06, y0 - .1 - c0, z2 + .006, i * .61 + k * .4, 'soR'); } });
  for(const i of [1]) drip(q, bays[i] - hw, bays[i] + hw, 5.0, 1.5, .006, .3);

  // แถวเกล็ดระบายอากาศใต้ขอบหลังคา และคราบสนิมใต้เกล็ด
  for(let x = A - .1, i = 0; x < xr - 1.6; x += 4.7, i++){ const n = Math.min(4, Math.floor((xr - .35 - x) / .98)), b = x + n * .98, X = Array.from({ length: n + 1 }, (_, j) => x + j * .98); slats(q, x, b, 17.56, 18.02, .06, .085); grid(q, 'coA', X, [17.56, 18.02], .0, .11, .022); q.span('coW', x - .05, b + .05, 17.5, 17.545, 0, .13); drip(q, x, b, 17.5, 1.7, x + 1 > A && b < B + 1 ? T + .007 : .008, i * .3); drip(q, x, b, 17.5, 1.1, x + 1 > A && b < B + 1 ? T + .009 : .01, i * .45 + .2, 'soR'); }

  // คราบผนังเรียบสองข้าง ปื้นราดำ และรอยร้าว
  const st = (a, b, u, v) => { card(q, 'coG', a, b, yb, H, .006, u, u + (b - a) / 16); card(q, 'mfT', a, b, yb, H, .009, v, v + (b - a) / 13); }; st(B, xr, .1, .35); st(xl, lift - 3.35, .5, .6); st(lift - 3.35, A, .7, .2);
  for(const [a, b, y, u] of [[B + 3, xr - .2, 15.2, .1], [B + 4, xr - .4, 12.3, .45], [B + 3.4, xr - .6, 9.4, .7], [B + 4.5, xr - 2, 3.4, .25]]) card(q, 'wsM', a, b, y - 1.1, y + 1.1, .012, u, u + (b - a) / 5); card(q, 'wsM', A, B, top - .1, H, .012, 0, 3); piers.forEach(([a, b], i) => { for(const y of [15.4, 11.4]) card(q, 'wsM', a, b, y - 1.2, y + 1.2, T + .008, i * .3, i * .3 + .35); }); drip(q, xl, xr, H - .02, 1.0, .014, .1);
  { const r = seq(83), line = (x, y, dx, dy, n, z, w) => { const P = [V(x, y, z)]; for(let i = 0; i < n; i++) P.push(V(P[i].x + dx * (.6 + r() * .8), P[i].y + dy + (r() - .5) * .12, z)); for(let i = 1; i < P.length; i++) q.rod('coK', P[i - 1], P[i], w, 4); return P[n]; };
    let e = line(dock[1] + .02, .98, .36, -.13, 3, 1.504, .017); e = line(e.x, e.y, .3, .06, 3, 1.504, .015); line(e.x, e.y, .34, -.024, 20, 1.504, .012); line(dock[1] + 2.6, .8, .3, .03, 5, 1.502, .004);        // รอยร้าวยาวบนฐานปูน
    line(xl + 2.2, 7.7, .3, .03, 8, .004, .004); line(xl + 1.4, 11.1, .3, -.03, 7, .004, .004); }
  card(q, 'coG', dock[1], xr, 0, yb, 1.503, .1, .7, 0, .12); card(q, 'wsM', dock[1] + .5, xr, .1, yb, 1.505, 0, 1.4, .25, .75);

  // ช่องวางคอยล์ร้อนข้างประตูลิฟต์
  { const a = lift + .14, b = n0, w = Math.min(.8, (b - a) / 1.75); card(q, 'mfR', a, b, yb, yl - .3, .012); q.span('coT', a, b, 2.52, 2.56, .02, .5); for(const x of [a + .04, b - .04]) q.rod('coT', V(x, 2.52, .46), V(x, 2.15, .03), .014, 7);
    condenser(q, a + w * .5 + .02, yb, .1, w, .62, .34); condenser(q, b - w * .42, yb, .16, w * .92, .62, .34); condenser(q, b - w * .5 - .03, 2.57, .1, w, .62, .34);
    for(const [x, r] of [[b - .1, .04], [b - .22, .04], [b - .33, .025], [a + .2, .03]]) q.rod('coV', V(x, yb, .06), V(x, yl - .3, .06), r, 9); for(let k = 0; k < 3; k++) q.wire('rubber', [V(a + .3 + k * .3, 1.6 + k * .1, .45), V(a + .4 + k * .25, 1.9, .12), V(a + .22, 2.6 + k * .3, .1)], .013, 14);
    q.rbox('coT', a + .25, a + .62, 4.15, 4.4, .02, .24, .02); q.span('coL', a + .29, a + .58, 4.19, 4.36, .24, .245); q.rbox('coT', a + .85, a + 1.3, 4.75, 4.85, .02, .18, .01); }

  // ประตูตะแกรงสูง: กรอบ และช่องแสงบน 3 ช่อง (บานเปิดปิดสร้างแยก)
  { const [a, b, y] = door, X = [a, a + (b - a) * .38, a + (b - a) * .57, b], t = 4.98; card(q, 'soV', a, b, y + .08, t, .03, 0, 6, 0, 3); grid(q, 'coA', X, [y + .05, t], .02, .1, .035); for(const x of [a - .035, b + .035]) q.span('coA', x - .04, x + .04, yb, t + .035, 0, .11); q.span('coA', a - .075, b + .075, t, t + .05, 0, .11);
    q.span('soB', dr[0], a - .075, yb, 5.02, 0, .06); q.span('soB', b + .075, dr[1], yb, 5.3, 0, .06); q.span('soB', a - .075, dr[1], t + .05, 5.3, 0, .06); card(q, 'wsM', a - .5, b, yb, 2.2, .062, 0, .1, .2, .3); }
  // เกล็ดแคบสูงข้างแนวเสา
  { const a = B + .22, b = a + 1.0, c = yb + .04, e = 4.4; slats(q, a, b, c, e, .07, .12); grid(q, 'coT', [a, b], [c, e], 0, .13, .055); }
  // โคมส่องผนัง
  { const x = B + 5, y = 2.35; q.rbox('coT', x - .05, x + .05, y - .04, y + .04, 0, .12, .008); q.put('ivory', new THREE.BoxGeometry(.42, .2, .16), V(x, y, .2), Q(.35, 0, 0)); q.put('coD', new THREE.BoxGeometry(.36, .14, .01), V(x, y - .03, .283), Q(.35, 0, 0)); }

  // ชานปูนขอบแดงสีลอก: ผิวหน้า ใต้ชาน ตอม่อ ท่อฟ้า และหญ้า
  { const [a, b] = dock, z = 1.565; card(q, 'soP', a, b, .62, 1.16, z); q.span('coC', a, b, 1.15, 1.165, 1.44, 1.57); for(let x = a + .5; x < b - .4; x += 2.05){ q.rbox('coW', x - .16, x + .16, .12, .4, 1.0, 1.3, .01); q.span('coH', x - .06, x + .06, .4, .95, 1.09, 1.21); }
    q.rod('coZg', V(a + 5.2, .22, 1.55), V(a + 6.2, .2, 1.62), .05, 14); q.span('dark', a, b, .15, .95, .1, .11);
    const r = seq(41); for(let i = 0; i < 70; i++){ const x = a + r() * (b - a + 6), h = .05 + r() * .14, zz = 1.5 + r() * .22; for(let j = 0; j < 3; j++) q.put('mfP', new THREE.PlaneGeometry(.012, h), V(x + (r() - .5) * .07, .15 + h / 2, zz), Q(0, r() * PI, (r() - .5) * .8)); } }
  q.end(root);
}
