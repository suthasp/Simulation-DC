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

/** ผิวทางลาดปูนเก่า: ร่องก้างปลาชี้ขึ้นทางลาด ร่องกลาง คราบชื้นและดินตามขอบ  (ซ้าย = ปลายบน, ขวา = ตีนทางลาด) */
export const rampCanvas = (cv) => cv(4096, 640, (c, w, h) => { const r = seq(6121); c.fillStyle = '#807b70'; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 260; i++){ const x = r() * w, y = r() * h, R = 40 + r() * 190, d = r() < .6, g = c.createRadialGradient(x, y, 0, x, y, R), a = .08 + r() * .18; g.addColorStop(0, d ? `rgba(48,45,39,${a})` : `rgba(182,176,160,${a})`); g.addColorStop(1, d ? 'rgba(48,45,39,0)' : 'rgba(182,176,160,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
  for(let i = 0; i < 52000; i++){ c.fillStyle = r() < .55 ? `rgba(46,40,32,${.08 + r() * .14})` : `rgba(206,194,166,${.06 + r() * .12})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
  const m = h / 2, k = 190, groove = (P, a, t) => { for(const [o, s, lw] of [[2.5, `rgba(198,186,156,${a * .5})`, 2], [0, `rgba(44,38,30,${a})`, t]]){ c.strokeStyle = s; c.lineWidth = lw; c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + o, y + o * .4)); c.stroke(); } };
  for(let x = -k; x < w + 10; x += 88) for(const s of [-1, 1]){ const P = [], j = (r() - .5) * 10; for(let i = 0; i <= 8; i++) P.push([x + j + k * i / 8 + (r() - .5) * 2.4, m + s * (m - 16) * i / 8]); groove(P, .28 + r() * .34, 2.4 + r() * 1.6); }   // ก้างปลา
  { const P = []; for(let i = 0; i <= 60; i++) P.push([w * i / 60, m + (r() - .5) * 3]); groove(P, .85, 5); }
  for(const s of [0, 1]){ const g = c.createLinearGradient(0, s ? h : 0, 0, s ? h - 90 : 90); g.addColorStop(0, 'rgba(36,32,24,.55)'); g.addColorStop(1, 'rgba(36,32,24,0)'); c.fillStyle = g; c.fillRect(0, s ? h - 90 : 0, w, 90); }
  for(let i = 0; i < 500; i++){ const e = r() < .5, y = e ? r() * r() * 26 : h - r() * r() * 26; c.fillStyle = `rgba(${64 + r() * 34},${84 + r() * 34},38,${.2 + r() * .45})`; c.beginPath(); c.arc(w * (1 - r() * r()), y, 1 + r() * 5, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(212,204,184,.55)'; c.lineWidth = 2; for(let i = 0; i < 5; i++){ const x = w * (.1 + r() * .7), y = h * (.55 + r() * .3); c.beginPath(); c.arc(x, y, 30 + r() * 60, r() * 3, 3 + r() * 2); c.stroke(); } });

/** ทางลาดปลายตะวันออกขึ้นชานหน้าประตูตะแกรง: เริ่มที่มุมตึก ลาดยาวชิดผนัง กำแพงปูนกั้นฝั่งถนน แผ่นปูนตีนทางลาด ทางเท้าอิฐชมพู ฝาบ่อ คันหิน
 *  แกนเดียวกับ buildSouth   xt = ปลายบน, xc = มุมตึก, xw = ต้นกำแพงฝั่งชาน, w = ความลึกรวมกำแพง, yg,yb = ระดับทางเท้า/ชาน, zk = แนวขอบถนน, xe = สุดทางเท้า */
export function buildSouthRamp({ TF }, root, { xt, xc, xw, w, yg, yb, zk, xe }){
  const q = TF.begin(), zi = w - .15, L = xc - xt, a = Math.atan2(yb - yg, L), at = (x) => yb - (yb - yg) * Math.max(0, x - xt) / L, yt = yb + .07, r = seq(2207);
  // เนื้อทางลาด + ผิวร่องก้างปลา
  { const s = new THREE.Shape([[xw, 0], [xc, 0], [xc, yg], [xt, yb], [xw, yb]].map(([x, y]) => new THREE.Vector2(x, y))); q.put('coC', new THREE.ExtrudeGeometry(s, { depth: zi, bevelEnabled: false }));
    const g = new THREE.PlaneGeometry(Math.hypot(L, yb - yg), zi); q.put('soS', g, V((xt + xc) / 2, (yb + yg) / 2 + .005, zi / 2), Q(0, 0, -a).multiply(Q(-PI / 2, 0, 0))); }
  // กำแพงกั้นฝั่งถนน บนเรียบเสมอกันตลอด หัวกำแพงปูนเปลือย
  q.span('soB', xw, xc, 0, yt, zi, w); q.span('coW', xw, xc - .004, yt, yt + .008, zi - .004, w + .002); q.span('coC', xc, xc + .012, 0, yt + .006, zi - .002, w + .002);
  { const g = new THREE.PlaneGeometry(xc - xw, yt), P = (m, z, u0, u1, v0, v1) => { const k = g.clone(), U = k.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, u0 + U.getX(i) * (u1 - u0), v0 + U.getY(i) * (v1 - v0)); q.put(m, k, V((xw + xc) / 2, yt / 2, z), Q(0, PI, 0)); }; P('coG', zi - .004, .2, .8, 0, .12); P('wsM', zi - .006, 0, 1.6, .3, .8); }
  for(let i = 0; i < 16; i++){ const y = .1 + r() * (yt - .15); q.span('coK', xc + .011, xc + .0135, y, y + .006 + r() * .02, zi + .01 + r() * .1, zi + .02 + r() * .115); }                 // รูพรุนหัวกำแพง
  // โคนผนังตึก: สีพองลอก คราบชื้นตามแนวลาด
  q.span('wsJ', xt, xc, yb - .011, yb + .011, 0, .014); card(q, 'coG', xt, xc, yg, yb, .006, .1, .7, 0, .12);
  for(let i = 0; i < 46; i++){ const x = xt + .3 + r() * (L - .5), y = at(x) + .04 + r() * r() * .42, s = .03 + r() * .1, S = new THREE.Shape(), n = 9; for(let k = 0; k < n; k++){ const t = k / n * 2 * PI, R = s * (.45 + r() * .6); S[k ? 'lineTo' : 'moveTo'](Math.cos(t) * R * 1.4, Math.sin(t) * R); } q.put(r() < .6 ? 'coC' : 'coJ', new THREE.ShapeGeometry(S), V(x, y, .015 + i * .0001)); }
  for(let x = xt; x < xc - .6; x += 1.5){ const e = Math.min(xc, x + 1.5), g = new THREE.PlaneGeometry(e - x, .5), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, x / 5 + U.getX(i) * .3, .2 + U.getY(i) * .5); q.put('wsM', g, V((x + e) / 2, at((x + e) / 2) + .24, .0135), Q(0, 0, -a)); }

  // แผ่นปูนตีนทางลาด และทางเท้าอิฐพิมพ์ลาย
  const xa = xc + .85, y = yg + .008; q.rbox('coC', xc, xa, yg - .05, yg + .014, -.35, zk - .22, .006);
  q.put('coF', new THREE.PlaneGeometry(xe - xa, zk - .2), V((xa + xe) / 2, y, (zk - .2) / 2), Q(-PI / 2, 0, 0));
  // คันหินเป็นท่อน เว้นช่องทางลาดลงถนน
  const cut = [xa + 1.25, xa + 2.75]; for(let x = xw - 21.9; x < xe - .1; x += 1){ const e = Math.min(xe, x + 1) - .012; if(e > cut[0] && x < cut[1]) continue; q.rbox('coC', x, e, -.05, yg + .024 + r() * .01, zk - .2, zk + .014 + r() * .008, .03); }
  { const [b, c] = [Math.floor(cut[0] - xw - .1) + xw + .1, Math.ceil(cut[1] - xw - .1) + xw + .1], zo = zk + .75, P = [[b, yg + .012, zk - .2], [c, yg + .012, zk - .2], [c + .1, .006, zo], [b - .1, .006, zo], [b, -.02, zk - .2], [c, -.02, zk - .2]].map(p => V(...p)), g = new THREE.BufferGeometry();
    const T = [0, 3, 2, 0, 2, 1, 0, 4, 3, 1, 2, 5], F = []; for(const i of T) F.push(P[i].x, P[i].y, P[i].z); g.setAttribute('position', new THREE.Float32BufferAttribute(F, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T.flatMap(i => [P[i].x / 1.8, P[i].z / 1.8]), 2)); g.computeVertexNormals(); q.put('soY', g);
    const on = (x, z) => V(x, yg + .014 - (yg + .006) * (z - zk + .2) / (zo - zk + .2), z); for(let k = 0; k < 6; k++){ const x = b + .1 + k * (c - b) / 6; q.rod('coK', on(x, zo - .03), on(Math.min(c, x + .55), zk - .17), .006, 4); } }   // ทางลาดลงถนนสีเหลืองซีด ร่องเฉียง
  // ฝาบ่อพักปูนมีกรอบ
  for(const [x, z, a1, b1] of [[xa + .62, zk - .68, .85, .62], [xa + 1.5, .1, .95, .7], [xa + 3.6, zk - .85, 1.1, .8]]){ q.rbox('coC', x - a1 / 2 - .1, x + a1 / 2 + .1, yg - .04, y + .01, z - b1 / 2 - .1, z + b1 / 2 + .1, .006); q.span('dark', x - a1 / 2 - .012, x + a1 / 2 + .012, y + .009, y + .0125, z - b1 / 2 - .012, z + b1 / 2 + .012); q.rbox('soK', x - a1 / 2, x + a1 / 2, y, y + .02, z - b1 / 2, z + b1 / 2, .005); for(const s of [-1, 1]) q.span('dark', x - .06, x + .06, y + .0195, y + .0215, z + s * .09 - .012, z + s * .09 + .012); }
  // หญ้าตามรอยต่อ และก้อนปูนหน้ากำแพง
  const tuft = (x, z, h) => { for(let j = 0; j < 4; j++) q.put('mfP', new THREE.PlaneGeometry(.011, h), V(x + (r() - .5) * .06, yg + h / 2, z + (r() - .5) * .05), Q(0, r() * PI, (r() - .5) * .9)); };
  for(let i = 0; i < 34; i++) tuft(xc + .02 + r() * .02, .1 + r() * zi, .015 + r() * .035); for(let i = 0; i < 60; i++) tuft(xc - 3 + r() * (xe - xc + 2), zk - .21 - r() * .03, .03 + r() * .09); for(let i = 0; i < 30; i++) tuft(xa + r() * .02, r() * (zk - .3), .02 + r() * .04);
  q.rod('coC', V(xc + .13, yg + .075, zi - .04), V(xc + .15, yg + .075, w + .13), .065, 9);
  q.end(root);
}

/** สีลูกระนาดเหลือง-ขาวเก่าลอกเห็นปูน (ยาว L ม. แถบละ s ม. เริ่มด้วยเหลืองที่ซ้าย) บนล่าง = ขอบหน้า/หลัง */
export const humpCanvas = (cv, L, s) => cv(3072, 256, (c, w, h) => { const r = seq(4409), N = 256, T = Float32Array.from({ length: N * N }, () => r());
  const n1 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), g = (p, q) => T[(q & 255) * N + (p & 255)]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  const D = c.createImageData(w, h), d = D.data, k = w / L; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const e = Math.abs(y / h - .5) * 2, big = n1(x / 150, y / 90 + 7), mid = n1(x / 30, y / 15 + 40), fine = n1(x / 7, y / 4 + 90), g = n1(x / 1.6, y / 1.6), u = x / k + (n1(y / 34, 3) - .5) * .03, i = Math.floor(u / s), m = x / k, tr = Math.max(0, 1 - Math.abs((m % 6.1) - 2.2) / .5) + Math.max(0, 1 - Math.abs((m % 6.1) - 3.9) / .5);
      const wear = big * .42 + mid * .34 + fine * .24 + Math.max(0, e - .72) * 1.1 + tr * .1 + (i % 2 ? .03 : 0) - (i ? 0 : .1), base = 92 + g * 34 - big * 26, on = wear < .56, thin = on ? Math.min(1, (.56 - wear) * 14) * .3 + .7 : 0, C = i % 2 ? [186, 184, 174] : [190, 132, 34], dirt = .8 + g * .14 + mid * .1, o = (y * w + x) * 4;
      for(let q = 0; q < 3; q++) d[o + q] = base * [1, .96, .87][q] * (1 - thin) + C[q] * dirt * thin; if(!on && wear < .58) for(let q = 0; q < 3; q++) d[o + q] *= .72; d[o + 3] = 255; }
  c.putImageData(D, 0, 0); c.strokeStyle = 'rgba(30,27,22,.6)'; for(let q = 0; q < 7; q++){ let x = r() * w, y = h * (.3 + r() * .6); c.lineWidth = 1 + r() * 1.4; c.beginPath(); c.moveTo(x, y); for(let i = 0; i < 9; i++){ x += 10 + r() * 24; y += (r() - .5) * 16; c.lineTo(x, y); } c.stroke(); } });

/** ลูกระนาดปูนหลังโค้งขวางถนน  x = กึ่งกลาง, w = กว้างตามแนวรถวิ่ง, z0..z1 = ช่วงขวางถนน, h = สูง */
export function buildHump({ TF }, root, { x, w, z0, z1, h }){
  const q = TF.begin(), r = seq(318), nx = 14, nz = 120, P = [], U = [], I = [], edge = Array.from({ length: nz + 1 }, () => [r() * .035, r() * .02]);
  for(let j = 0; j <= nz; j++){ const v = j / nz, z = z0 + (z1 - z0) * v, e = Math.min(1, Math.min(z - z0, z1 - z) / .16), k = .25 + .75 * Math.sqrt(e * (2 - e)); for(let i = 0; i <= nx; i++){ const t = i / nx * 2 - 1, o = i === nx ? edge[j][0] : i ? 0 : -edge[j][1]; P.push(x + t * w / 2 + o, .012 + (h - .012) * k * (1 - Math.pow(Math.abs(t), 2.3)), z); U.push(v, i / nx); if(j < nz && i < nx){ const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); q.put('soH', g);
  { const E = (s, j) => V(x + s * w / 2 + (s > 0 ? edge[j][0] : -edge[j][1]), .005, z0 + (z1 - z0) * j / nz); for(const s of [-1, 1]) for(let j = 0; j < nz; j++) q.rod('rubber', E(s, j), E(s, j + 1), .0085, 5); }   // รอยแตกดำตามขอบที่ติดผิวถนน
  for(let i = 0; i < 26; i++){ const a = .05 + r() * .13; for(let j = 0; j < 4; j++) q.put('mfP', new THREE.PlaneGeometry(.012, a), V(x - w * .7 + r() * w * 1.4, a / 2, z0 - .012 + r() * .03), Q(0, r() * PI, (r() - .5) * .9)); }   // หญ้าชิดคันหิน
  q.end(root);
}

/** รางระบายน้ำขวางถนน ฝาตะแกรงเหล็กเป็นท่อน ๆ ละ 1 ม.  x = กึ่งกลาง, w = กว้างช่องราง, z0..z1 = ช่วงขวางถนน (ผิวถนน y = 0 ฝาเสมอผิว) */
export function buildDrain({ TF }, root, { x, w, z0, z1 }){
  const q = TF.begin(), r = seq(733), a = x - w / 2, b = x + w / 2, n = Math.round(z1 - z0), L = (z1 - z0) / n, top = .016;
  q.span('coC', a - .13, b + .2, .001, .0085, z0, z1); q.span('coD', a, b, .008, .0095, z0, z1);                                   // ปูนรอบราง และความมืดในราง
  for(const s of [a, b]){ q.span('coR', s - .012, s + .012, .001, top + .001, z0, z1); q.span('rust', s - .02, s - .012, .001, .0092, z0, z1); q.span('rust', s + .012, s + .02, .001, .0092, z0, z1); }   // เหล็กฉากรับฝา คราบสนิม
  for(let k = 0; k < n; k++){ const c = z0 + k * L + .008, e = z0 + (k + 1) * L - .008, dy = (r() - .5) * .003, m = 'coR', m2 = Math.round((e - c) / .042);
    q.span(m, a + .014, b - .014, .009, top + dy, c, c + .012); q.span(m, a + .014, b - .014, .009, top + dy, e - .012, e);
    for(let i = 1; i < m2; i++) q.put(m, new THREE.BoxGeometry(w - .03, .006, .009), V(x, top - .004 + dy, c + (e - c) * i / m2), Q(0, (r() - .5) * .03, 0));                 // ซี่ตะแกรง
    for(const s of [-1, 1]) q.span(m, x + s * w * .2 - .004, x + s * w * .2 + .004, .009, top + dy - .002, c, e); }
  for(let i = 0; i < 34; i++){ const z = z0 + r() * (z1 - z0), R = .02 + r() * .05; q.put(r() < .8 ? 'soK' : 'coH', new THREE.CircleGeometry(R * .8, 7), V(a + R + r() * (w - 2 * R), .0102, z), Q(-PI / 2, 0, r() * 6)); }   // ดินและใบไม้ค้างในราง
  for(let i = 0; i < 46; i++){ const z = r() < .45 ? z0 + r() * .5 : z0 + r() * (z1 - z0), X = r() < .5 ? a + .03 : a + r() * w, h = .025 + r() * .06; for(let j = 0; j < 4; j++) q.put('mfP', new THREE.PlaneGeometry(.01, h), V(X + (r() - .5) * .05, .008 + h / 2, z + (r() - .5) * .05), Q(0, r() * PI, (r() - .5) * 1.1)); }   // หญ้าแทรก
  q.end(root);
}
