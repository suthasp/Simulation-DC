// ตู้ Generator No.8 (Alanta Power 2000 kVA) แบบรูปถ่าย: ตู้คอนเทนเนอร์ผนังลอน แผงเกล็ดหม้อน้ำ ประตูบริการ ประตูท้ายตู้ก้านล็อก ฝาครอบหม้อน้ำโค้ง กันสาด บันไดปีน และท่อไอเสียหุ้มอะลูมิเนียม
//   แต่ละด้านสร้างในแกนของตัวเอง: u = ระยะจากปลายประตูท้ายตู้ (0..L), y = สูงจากพื้นตู้, +z = ออกนอกตู้ (ผิวนอกสุดของลอน = 0)
import * as THREE from 'three';
import { G8DOOR, doorFrame } from './gen8Engine';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const DEEP = .036;
// แผ่นพับตามเส้นตัดขวาง P = [[a, z]..] ยาวไปอีกแกน b0..b1  vert = ลอนตั้ง (a = x) ไม่งั้นลอนนอน (a = y)
//   part: 0 = ผิวนอก, 1 = ร่องและแนวลาด (ใช้สีเข้มกว่าเล็กน้อยแทนเงาในร่อง)
function fold(P, b0, b1, vert, part){
  const p = [], uv = [], ix = []; for(let i = 0; i < P.length - 1; i++){ const [a, z] = P[i], [c, w] = P[i + 1], k = p.length / 3, out = Math.max(...P.map((e) => e[1])); if((z === out && w === out ? 0 : 1) !== part) continue; if(vert) p.push(a, b0, z, c, b0, w, c, b1, w, a, b1, z); else p.push(b0, a, z, b1, a, z, b1, c, w, b0, c, w); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// เส้นตัดลอนตู้: ยอด/ร่องกว้าง f, ลาด s
function wave(a, b, f = .074, s = .066, d = DEEP){ const n = Math.max(1, Math.round((b - a - f) / (2 * f + 2 * s))), k = (b - a) / (n * (2 * f + 2 * s) + f), P = [[a, 0]]; let x = a; for(let i = 0; i < n; i++) for(const [dx, z] of [[f, 0], [s, -d], [f, -d], [s, 0]]) P.push([x += dx * k, z]); P.push([b, 0]); return P; }

// ตัดเส้นลอนเอาเฉพาะช่วง a..b (ใช้เว้นช่องประตู)
const cut = (P, a, b) => { const o = []; for(let i = 0; i < P.length - 1; i++){ const [x, z] = P[i], [u, w] = P[i + 1], f = (c) => [c, z + (w - z) * (c - x) / (u - x)], s = Math.max(x, a), e = Math.min(u, b); if(e - s < 1e-6) continue; if(!o.length) o.push(f(s)); o.push(f(e)); } return o; };
const folds = (q, P, b0, b1, vert, pos, rot) => { q.put('gw', fold(P, b0, b1, vert, 0), pos, rot); q.put('gwD', fold(P, b0, b1, vert, 1), pos, rot); };

// โลโก้ AP Alanta Power (พื้นใส อัตราส่วน 768:400)
export const alantaLogo = (cv) => cv(768, 400, (c, w, h) => { const G = c.createLinearGradient(0, 0, 0, 280); G.addColorStop(0, '#232a4e'); G.addColorStop(1, '#141b3c'); c.fillStyle = G; const P = (...a) => { c.beginPath(); a.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fill(); };   // ตัว A ไม่มีคาน + ตัว P หัวมน
    P([30, 270], [175, 30], [262, 30], [262, 60], [120, 270]); P([222, 118], [282, 30], [318, 30], [318, 270], [240, 270]); c.beginPath(); c.moveTo(372, 30); c.lineTo(590, 30); c.bezierCurveTo(700, 30, 690, 188, 560, 188); c.lineTo(470, 188); c.lineTo(440, 270); c.lineTo(360, 270); c.lineTo(408, 134); c.lineTo(556, 134); c.bezierCurveTo(600, 134, 606, 84, 566, 84); c.lineTo(354, 84); c.closePath(); c.fill();
    c.fillStyle = '#2b3036'; c.font = '66px Arial, sans-serif'; c.textAlign = 'right'; c.fillText('Alanta Power', w - 12, 366); });

export function buildGen8({ TF, cv, decal }, root, { x0, y0, z0, z1, L, H }){
  const W = z1 - z0, Y = V(0, 1, 0), Z = V(0, 0, 1);
  const frame = (x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; root.add(g); return g; };
  const web = cv(1024, 80, (c, w, h) => { c.fillStyle = '#23272c'; c.font = '900 62px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('www.alantapower.com', w / 2, h / 2 + 3, w - 20); });
  const logo = alantaLogo(cv);
  const name = cv(1024, 160, (c, w, h) => { c.fillStyle = '#1d2b55'; c.font = '900 118px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Gen8 2000kVA', w / 2, h / 2 + 4, w - 20); });
  const tag = cv(512, 176, (c, w, h) => { c.fillStyle = '#1f4672'; c.font = '900 138px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GEN.8', w / 2, h / 2 + 6, w - 24); });

  // โครงใน พื้น และหลังคาลอนขวาง
  { const g = frame(x0, y0, (z0 + z1) / 2, 0), q = TF.begin(), h = W / 2; q.span('gw', .03, 6.18, .02, H - .05, -h + .045, h - .045); q.span('gw', 11.32, L - .03, .02, H - .05, -h + .045, h - .045); for(const [c, e] of [[.02, .1], [H - .068, H - .05]]) q.span('gw', 6.18, 11.32, c, e, -h + .045, h - .045); q.span('gw', 6.18, 11.32, .1, H - .06, -h + .045, -h + .06);   // ช่วงกลางกลวง = ห้องเครื่อง (gen8Engine.js)
   
    folds(q, wave(4.0, L - .1), -h + .06, h - .06, true, V(0, H - .012, 0), Q(-PI / 2, 0, 0)); q.span('gw', .02, 4.0, H - .05, H - .01, -h + .05, h - .05);
    for(const x of [6.3, 8.6, 10.9]) for(const s of [-1, 1]) q.rbox('gw', x - .05, x + .05, H - .02, H + .035, s * h - (s > 0 ? .16 : -.06), s * h - (s > 0 ? .06 : -.16), .006);
    q.end(g); }

  // ผนังด้านยาวสองด้าน
  for(const d of [1, -1]){
    const g = frame(x0, y0, d > 0 ? z1 : z0, d > 0 ? 0 : PI), q = TF.begin(), S = (m, a, b, c, e, f, k, r) => { const [p, o] = d > 0 ? [a, b] : [-b, -a]; r === undefined ? q.span(m, p, o, c, e, f, k) : q.rbox(m, p, o, c, e, f, k, r); }, P = (u, y, z) => V(d * u, y, z);
    S('gw', 0, L, 0, .15, -.05, .004, .006); S('gw', 0, L, H - .1, H, -.05, .004, .006); S('gwS', 0, L, .145, .152, -.04, .006); for(const u of [0, L - .11]) S('gw', u, u + .11, .1, H - .08, -.05, .003, .008);   // คานล่าง/บน เสามุม
    if(d > 0){ const w = wave(4.06, L - .11), { a, b, e } = G8DOOR; folds(q, cut(w, 4.06, a - .05), .15, H - .1, true); folds(q, cut(w, b + .05, L - .11), .15, H - .1, true); folds(q, cut(w, a - .05, b + .05), e + .05, H - .1, true); } else folds(q, wave(-L + .11, -4.06), .15, H - .1, true);   // ด้านเหนือเว้นช่องประตูห้องเครื่อง
    S('gw', .11, 4.06, .15, H - .1, -.045, -.004); S('gwS', 4.03, 4.06, .15, H - .1, -.03, .002); S('dark', .11, .114, .15, H - .1, -.01, -.003);                                                                       // แผ่นเรียบข้างหม้อน้ำ
    for(const u of [0, L]) for(const y of [0, H - .118]){ const a = u ? L - .178 : 0; S('gw', a - .004, a + .182, y - .004, y + .122, -.06, .012, .008); S('dark', a + .05, a + .13, y + .035, y + .085, .008, .0128, .002); }          // มุมหล่อตู้มีรูยึด
    for(const u of [4.9, 6.9]) S('dark', u - .18, u + .18, .025, .125, -.01, .0052);                                                                                                                                     // ช่องงายก
    for(let u = .4; u < L - .2; u += .62) q.nut(P(u, .075, .004), Z, .007, 'gwS');

    // แผงเกล็ดหม้อน้ำ 2 ชุด กรอบมีหมุดรอบ ซี่ถี่เอียงลง
    const slats = (a, b, c, e, pitch, f = .045) => { S('dark', a + f, b - f, c + f, e - f, -.004, .001); for(const [m, n, o, r] of [[a, b, c, c + f], [a, b, e - f, e], [a, a + f, c, e], [b - f, b, c, e]]) S('gw', m, n, o, r, -.004, .026, .004); const n = Math.round((e - c - 2 * f) / pitch); for(let i = 0; i < n; i++) q.put('gw', new THREE.BoxGeometry(b - a - 2 * f, pitch * 1.02, .003), P((a + b) / 2, c + f + (i + .5) * pitch * (e - c - 2 * f) / (n * pitch), .012), Q(-.72, 0, 0));
      const A = []; for(let k = 0; k <= 6; k++) A.push(P(a + .02, c + .03 + k * (e - c - .06) / 6, .026), P(b - .02, c + .03 + k * (e - c - .06) / 6, .026)); for(let k = 1; k < 6; k++) A.push(P(a + k * (b - a) / 6, c + .02, .026), P(a + k * (b - a) / 6, e - .02, .026)); q.rivets('zinc', A, Z, .006); };
    slats(.3, 2.0, .32, 2.08, .046); slats(2.16, 3.86, .32, 2.08, .046); slats(6.15, 6.98, 1.86, 2.68, .062, .04);
    for(const u of [1.02, 2.94]){ S('dark', u - .068, u + .068, 2.2, 2.44, -.004, .014, .032); S('smoke', u - .045, u + .045, 2.225, 2.415, .01, .016, .02); S('zinc', u - .008, u + .008, 2.27, 2.37, .014, .024, .004); }          // มือจับฝังแผงเกล็ด

    // ประตูบริการ: บานเรียบ ร่องซีลดำ คิ้วกันฝน บานพับ และปุ่มยางดำ
    const leaf = (a, b, hinge, lip = 1) => { const c = .2, e = 2.1; S('gw', a - .05, b + .05, c - .05, e + .05, -.04, .004, .004); S('dark', a - .006, b + .006, c - .006, e + .006, 0, .0055); S('gw', a, b, c, e, .002, .03, .008);
      const u = hinge > 0 ? b : a; for(const y of [.34, 1.12, 1.94]){ S('zinc', u - .075, u + .055, y - .02, y + .02, .026, .038, .003); q.rod('dark', P(u, y - .032, .036), P(u, y + .032, .036), .011, 10); for(const k of [-.055, .036]) q.nut(P(u + k, y, .038), Z, .005); if(y !== 1.12) q.rod('dark', P(u - hinge * .075, y - (y > 1 ? .1 : -.1), .03), P(u - hinge * .075, y - (y > 1 ? .1 : -.1), .046), .019, 14); }
      if(lip){ q.put('gw', new THREE.BoxGeometry(lip, .006, .085), P((a + b) / 2, 2.17, .04), Q(.32, 0, 0)); q.put('gw', new THREE.BoxGeometry(lip, .03, .005), P((a + b) / 2, 2.145, .08)); } };
    const paddle = (u, y, s) => { S('dark', u - .1, u + .1, y - .036, y + .036, .03, .044, .012); S('zinc', u - .085, u + .085, y - .022, y + .022, .042, .058, .01); q.rod('zinc', P(u + s * .06, y, .056), P(u + s * .06, y, .066), .012, 12); };
    const pair = (a, b) => { const m = (a + b) / 2; leaf(a, m - .003, -1, 0); leaf(m + .003, b, 1, 0); q.put('gw', new THREE.BoxGeometry(b - a + .1, .006, .085), P(m, 2.17, .04), Q(.32, 0, 0)); q.put('gw', new THREE.BoxGeometry(b - a + .1, .03, .005), P(m, 2.145, .08));
      for(const s of [-1, 1]){ const u = m + s * .1; q.rod('zinc', P(u, .15, .055), P(u, 2.13, .055), .011, 12); for(const y of [.17, .62, 1.38, 1.62, 2.1]){ S('zinc', u - .028, u + .028, y - .022, y + .022, .028, .072, .005); q.nut(P(u, y, .072), Z, .006); } paddle(u + s * .1, .98, s); } };
    leaf(4.55, 5.62, -1, 1.18); { S('zinc', 5.47, 5.53, 1.05, 1.17, .028, .04, .008); q.rod('zinc', P(5.5, 1.12, .04), P(5.5, 1.12, .07), .012, 12); S('zinc', 5.33, 5.515, 1.107, 1.133, .06, .076, .008); q.rod('dark', P(5.5, 1.075, .04), P(5.5, 1.075, .043), .007, 10); }
    if(d > 0) doorFrame(q); else pair(7.35, 9.12);   // ด้านเหนือเปิดได้ (บานอยู่ที่ g8Door ใน createSimulation.js)
    if(d > 0){ pair(9.42, 11.18); S('dark', 10.62, 10.84, 1.42, 1.78, .028, .04, .035); S('smoke', 10.65, 10.81, 1.45, 1.75, .036, .043, .02); S('gw', 11.55, 11.71, 1.2, 1.44, -.036, .05, .01); S('dark', 11.6, 11.66, 1.3, 1.36, .05, .053);          // ช่องกระจก กล่องสวิตช์
      // กันสาดเหล็กขาวขอบหน้าโค้งมน เหนือประตูปลายตู้
      const sh = new THREE.Shape(), D = 1.15; sh.moveTo(0, .1); sh.lineTo(-D + .22, .01); sh.bezierCurveTo(-D + .06, -.01, -D, -.05, -D, -.13); sh.lineTo(-D + .012, -.13); sh.bezierCurveTo(-D + .012, -.06, -D + .07, -.024, -D + .22, -.006); sh.lineTo(0, .08); sh.closePath(); const u0 = 9.28, u1 = L + .1; q.put('gw', new THREE.ExtrudeGeometry(sh, { depth: u1 - u0, bevelEnabled: false, curveSegments: 6 }), V(u0, 2.36, 0), Q(0, PI / 2, 0));
      for(const u of [u0 + .02, (u0 + u1) / 2, u1 - .02]){ q.put('gw', new THREE.BoxGeometry(.012, .05, D - .1), P(u, 2.375, D / 2 - .04), Q(.092, 0, 0)); q.rod('zinc', P(u, 2.1, .01), P(u, 2.36, .62), .012, 8); }
      q.wire('dark', [P(8.55, .1, 0), P(8.55, .1, .12), P(8.95, .1, .14), P(9.12, .07, .15), P(9.15, -.13, .15)], .022, 24); q.rod('zinc', P(8.75, .1, .13), P(8.85, .1, .135), .032, 10); for(const y of [-.1, -.04]) q.rod('yellow', P(9.147, y, .15), P(9.15, y + .03, .15), .0235, 10); }   // ท่อถ่าย
    else { leaf(11.12, 11.88, 1, .86); S('zinc', 11.17, 11.23, 1.05, 1.17, .028, .04, .008); S('zinc', 11.18, 11.36, 1.107, 1.133, .06, .076, .008); q.rod('zinc', P(11.2, 1.12, .04), P(11.2, 1.12, .07), .012, 12);
      S('gwS', 9.5, 9.96, .16, H - .1, -.045, -.03); for(const u of [9.47, 9.96]) S('gw', u, u + .035, .15, H - .1, -.04, .012, .005); for(let y = .4; y < H - .2; y += .31){ S('gw', 9.5, 9.965, y - .014, y + .014, -.02, .008, .004); S('dark', 9.505, 9.96, y - .022, y - .015, -.03, -.004); } }   // บันไดปีนฝังผนัง
    q.end(g);
    decal(g, web, 1.75, .137, d * 1.86, 2.63, .001); decal(g, logo, .96, .5, d * 8.12, 2.47, .008); decal(g, name, 1.2, .1875, d * (d > 0 ? 10.4 : 10.78), 2.66, .008); if(d > 0) decal(g, tag, .2, .07, 10.86, 1.98, .0315);
  }

  // ปลายตู้ด้านประตู (หันทิศตะวันออก): บานคู่ลอนนอน ขอบยางดำ ก้านล็อก 4 เส้นพร้อมหูจับ บานพับ มุมหล่อ
  { const g = frame(x0, y0, (z0 + z1) / 2, -PI / 2), q = TF.begin(), w = W / 2; q.span('dark', -w + .06, w - .06, .1, H - .1, -.03, -.004); q.rbox('gw', -w, w, 0, .13, -.05, .012, .006); q.rbox('gw', -w, w, H - .14, H, -.05, .012, .006);
    for(const s of [-1, 1]){ const R = (m, a, b, c, e, f, k, r) => { const [p, o] = s > 0 ? [a, b] : [-b, -a]; r === undefined ? q.span(m, p, o, c, e, f, k) : q.rbox(m, p, o, c, e, f, k, r); }, a = .02, b = w - .1, c = .155, e = H - .165; R('gw', w - .075, w, .1, H - .1, -.05, .014, .008);
      for(const [m, n, o, r] of [[a, b, c, c + .06], [a, b, e - .06, e], [a, a + .055, c, e], [b - .055, b, c, e]]) R('gw', m, n, o, r, -.01, .034, .006);
      const P = [], n = 5, h0 = c + .055, step = (e - .055 - h0) / n; P.push([h0, .032]); for(let k = 0; k < n; k++){ const y = h0 + k * step; P.push([y + step * .34, .032], [y + step * .34 + .035, -.002], [y + step * .82, -.002], [y + step * .82 + .035, .032]); } P.push([e - .055, .032]); folds(q, P, s > 0 ? a + .05 : -b + .05, s > 0 ? b - .05 : -a - .05, false);   // แผ่นบานปั๊มลอนนอน
      for(const x of [.23, .72]){ const at = (y, z = .075, dx = 0) => V(s * (x + dx), y, z), o = x < .5 ? 1 : -1; q.rod('gwR', at(.06), at(H - .05), .0165, 12); for(const y of [.075, H - .075]){ q.rbox('zinc', s * x - .045, s * x + .045, y - .045, y + .045, .01, .06, .006); q.rod('zinc', at(y - .03), at(y + .03), .026, 12); q.span('zinc', s * x - .012, s * x + .04, y - .012, y + .012, .06, .11); }   // หัวล็อกบน/ล่าง
        for(const y of [.5, .92, 1.72, 2.3]){ q.rbox('gwR', s * x - .042, s * x + .042, y - .026, y + .026, .03, .056, .005); q.rod('gwR', at(y - .024), at(y + .024), .025, 12); for(const k of [-.032, .032]) q.nut(at(y, .056, k), Z, .006); }
        const hy = 1.3; q.rod('zinc', at(hy - .035), at(hy + .035), .024, 12); const h = V(s * (x + o * .2), hy - .012, .105); q.wire('zinc', [at(hy, .09), at(hy, .112, o * .05), h, V(s * (x + o * .27), hy - .02, .1)], .0105, 12); q.rbox('zinc', h.x - .028, h.x + .028, hy - .06, hy + .035, .03, .052, .005); q.rbox('zinc', h.x - .012, h.x + .012, hy - .07, hy + .04, .05, .122, .005); }   // มือโยกและหูล็อก
      for(const y of [.3, 1.02, 1.8, 2.52]){ R('gw', b - .06, w + .012, y - .05, y + .05, .012, .044, .008); q.rod('gwR', V(s * (w - .035), y - .062, .036), V(s * (w - .035), y + .062, .036), .017, 12); }
      for(const y of [0, H - .118]){ R('gw', w - .162, w + .012, y - .004, y + .122, -.02, .024, .008); R('dark', w - .115, w - .045, y + .035, y + .085, .02, .0248, .002); } R('dark', .55, .85, .02, .1, 0, .0128);
      q.rivets('zinc', [0, 1, 2, 3, 4].map((k) => V(s * (.15 + k * .22), H - .03, .012)), Z, .006); decal(g, tag, .36, .124, s * .93, H - .255, .0355); }
    q.rbox('gw', .0, .075, 1.44, 1.5, .034, .046, .004); q.end(g); }
  // ปลายตู้ด้านห้อง MDB
  { const g = frame(x0 + L, y0, (z0 + z1) / 2, PI / 2), q = TF.begin(), w = W / 2; q.rbox('gw', -w, w, 0, .15, -.05, .004, .006); q.rbox('gw', -w, w, H - .1, H, -.05, .004, .006); for(const s of [-1, 1]) q.rbox('gw', s > 0 ? w - .11 : -w, s > 0 ? w : -w + .11, .1, H - .08, -.05, .003, .008); folds(q, wave(-w + .11, w - .11), .15, H - .1, true); q.end(g); }

  // ฝาครอบหม้อน้ำ: หลังโค้งมนด้านใต้ หน้าเอียงยื่นทางเหนือ ตะแกรงถี่สีเข้ม 3 ช่องในกรอบขาว
  { const g = frame(x0, y0 + H, 0, 0), q = TF.begin(), a = z0 + .03, b = z1 - .03, u0 = .04, u1 = 3.96, ov = .92, Hh = 1.74, yb = .07, sh = new THREE.Shape();
    sh.moveTo(a, .02); sh.lineTo(b, .02); sh.lineTo(b, yb); sh.lineTo(b + ov, Hh); sh.lineTo(a + 1.15, Hh - .13); sh.bezierCurveTo(a + .5, Hh - .18, a, Hh - .6, a, Hh - 1.12); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: u1 - u0, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 20 }); q.put('gw', eg, V(u1, 0, 0), Q(0, -PI / 2, 0));
    // หน้าแปลนฐานมีครีบเสริมกับน็อต
    const um = (u0 + u1) / 2;
    q.rbox('gw', u0 - .06, u1 + .06, -.004, .022, a - .055, b + .045, .006); q.rbox('gw', u0 - .012, u1 + .012, .02, .06, a - .012, b + .008, .006); q.span('gwS', u0 - .03, u1 + .03, -.03, -.004, a - .03, b + .03);
    for(let u = u0 + .12; u < u1; u += .3) for(const z of [a - .034, b + .027]){ q.nut(V(u, .022, z), Y, .009); q.put('gw', new THREE.BoxGeometry(.006, .04, .036), V(u + .15 > u1 ? u - .1 : u + .15, .038, z)); }
    for(let z = a + .15; z < b; z += .3) for(const u of [u0 - .036, u1 + .036]){ q.nut(V(u, .022, z), Y, .009); q.put('gw', new THREE.BoxGeometry(.036, .04, .006), V(u, .038, z + .12)); }
    for(const u of [u0 + .07, u1 - .07]){ q.lug('gw', u, Hh - .012, b + ov - .16, .048); q.lug('gw', u, .02, a - .1, .04); }
    const t = Math.atan2(ov, Hh - yb), len = Math.hypot(ov, Hh - yb), c = V(0, (yb + Hh) / 2, b + ov / 2), qt = Q(t, 0, 0), at = (u, v, n) => V(u, v, n).applyQuaternion(qt).add(V(0, c.y, c.z)), bx = (m, u, v, w, h, n, dp) => q.put(m, new THREE.BoxGeometry(w, h, dp), at(u, v, n), qt);
    const e = .065, W3 = (u1 - u0 - 2 * e) / 3; bx('dark', um, 0, u1 - u0 - .06, len - .06, .009, .004); for(let k = 0; k < 3; k++){ const pg = new THREE.PlaneGeometry(W3 - .04, len - 2 * e), uv = pg.attributes.uv; for(let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W3 / .16, uv.getY(i) * len / .16); q.put('net', pg, at(u0 + e + (k + .5) * W3, 0, .014), qt); }
    for(const s of [-1, 1]){ bx('gw', um, s * (len / 2 - e / 2), u1 - u0 + .016, e, .02, .03); bx('gw', um + s * ((u1 - u0) / 2 - e / 2), 0, e, len, .02, .03); bx('gw', um + s * W3 / 2, 0, .05, len - .1, .02, .03); }
    q.end(g); }
}

// ท่อไอเสียหุ้มแผ่นอะลูมิเนียม: ตะเข็บรัดทุกช่วง ข้องอเป็นปล้องถี่  curve = แนวท่อ, r = รัศมี
export function cladding(q, curve, r){
  const n = 320, L = curve.getLength(), T = [], Pt = []; for(let i = 0; i <= n; i++){ Pt.push(curve.getPointAt(i / n)); T.push(curve.getTangentAt(i / n)); }
  let acc = .9, bend = 0; for(let i = 1; i <= n; i++){ acc += L / n; bend += T[i].angleTo(T[i - 1]); const wide = acc >= 1.1; if(wide || bend >= .16){ const p = Pt[i], d = T[i], w = bend >= .16 ? .008 : .02; q.rod('alu', p.clone().addScaledVector(d, -w), p.clone().addScaledVector(d, w), r + .005, 22); acc = 0; bend = 0; } }
}
