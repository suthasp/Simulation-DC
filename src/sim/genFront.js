// ผนังหน้าห้อง Generator (ฝั่งลานจอด ทิศตะวันออก) แบบรูปถ่าย: ผนังปูนเทา แผงเกล็ดขาว 3 ช่อง ประตูเหล็ก เสาโครงถักรับท่อหุ้มอะลูมิเนียม
//   หน้าจั่วหลังคาโค้งเมทัลชีท ขอบดาดฟ้าปูนมีคราบ เสาหลักส้มดำคล้องโซ่ บันไดลิงวางพิงผนัง
//   พิกัดในโมเดล (เมตร): x = ระยะไปทางทิศเหนือจากมุมผนัง, y = สูงจากพื้น, z = ยื่นออกจากผนังมาทางลานจอด   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น gf, mf, co)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก

/** ปูนเก่าขอบดาดฟ้า: คราบตะไคร่ดำไหลจากขอบบน รอยด่างขาว (ปูซ้ำแนวนอนได้) */
export const lichenCanvas = (cv) => cv(2048, 256, (c, w, h) => { const r = seq(6151); c.fillStyle = '#a9afab'; c.fillRect(0, 0, w, h);
  const blob = (x, y, R, k) => { for(const o of [-w, 0, w]){ const g = c.createRadialGradient(x + o, y, 0, x + o, y, R); g.addColorStop(0, k); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x + o - R, y - R, 2 * R, 2 * R); } };
  for(let i = 0; i < 160; i++) blob(r() * w, r() * h, 20 + r() * 70, r() < .55 ? `rgba(66,76,70,${.05 + r() * .16})` : `rgba(214,220,214,${.06 + r() * .16})`);
  for(let i = 0; i < 230; i++){ const x = r() * w, L = h * (.12 + r() * r() * .85), W = 2 + r() * 12, a = .1 + r() * .28, g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(40,48,44,${a})`); g.addColorStop(1, 'rgba(40,48,44,0)'); c.fillStyle = g; c.fillRect(x, 0, W, L); }
  for(let i = 0; i < 5200; i++){ const y = r() * r() * h; c.fillStyle = r() < .6 ? `rgba(44,54,48,${.12 + r() * .3})` : 'rgba(226,230,224,.24)'; c.fillRect(r() * w, y, 1 + r() * 4, 1 + r() * 4); } });

const rect = (S, a, b, c, d) => { S.moveTo(a, c); S.lineTo(b, c); S.lineTo(b, d); S.lineTo(a, d); S.closePath(); return S; };
const shape = (O, H) => { const S = rect(new THREE.Shape(), ...O); for(const h of H) S.holes.push(rect(new THREE.Path(), ...h)); return S; };
const card = (q, m, w, h, p, u = 1, v0 = 0) => { const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * u, v0 + U.getY(i) * (1 - v0)); q.put(m, g, p); };

/** แผงเกล็ด: กรอบ ครีบเอียง และเสาแบ่ง n ช่อง  ผิวผนังที่ z */
function louver(q, a, b, c, d, z, n = 3, pitch = .1, f = .05){ q.span('coD', a, b, c, d, .002, .012);
  for(let y = c + f + pitch * .55; y < d - f; y += pitch){ q.put('gfl', new THREE.BoxGeometry(b - a - f, pitch * .94, .007), V((a + b) / 2, y, z - .012), Q(-.5, 0, 0)); q.span('coT', a + f, b - f, y - pitch * .47, y - pitch * .38, z + .004, z + .016); }   // ขอบล่างครีบเป็นเส้นเงา
  for(const [e, g, m, o] of [[a, b, c, c + f], [a, b, d - f, d], [a, a + f, c, d], [b - f, b, c, d]]) q.span('gfL', e, g, m, o, .01, z + .028);
  for(let i = 1; i < n; i++){ const x = a + (b - a) * i / n; q.span('gfL', x - .016, x + .016, c, d, z, z + .026); } }

/** เสาโครงถัก: ท่อคู่ห่าง w มีเหล็กซิกแซก บนฐานปูน */
function lattice(q, x, z, top, w = .26){ const a = x - w / 2, b = x + w / 2, n = Math.round((top - .25) / .34); for(const u of [a, b]) q.rod('zinc', V(u, .1, z), V(u, top, z), .036, 12);
  for(let i = 0; i < n; i++){ const y = .2 + (top - .25) * i / n, y1 = .2 + (top - .25) * (i + 1) / n; q.rod('zinc', V(i % 2 ? b : a, y, z), V(i % 2 ? a : b, y1, z), .012, 6); } foot(q, x, z, .3); q.span('zinc', a - .06, b + .06, .1, .115, z - .09, z + .09); }
const foot = (q, x, z, s) => q.rbox('gfC', x - s, x + s, 0, .1, z - .17, z + .17, .012);
const post = (q, x, z, top) => { q.rod('zinc', V(x, .1, z), V(x, top, z), .048, 14); q.rod('zinc', V(x, .1, z), V(x, .115, z), .1, 14); };

/** d = {W: ความยาวผนัง, ah: ระดับหลังคา, py: ระดับชานประตู, door: [x0,x1], fz: ระยะแนวเสาจากผนัง, beam: [y0,y1] คานใต้ท่อ, x0: ปลายคานทิศใต้,
 *       exh: [[x,y,r]] ท่อไอเสียทะลุผนัง, par: [x0,x1,y0,y1] ขอบดาดฟ้า, roof: [[x,y]] แนวหลังคาโค้ง (y จากพื้น), vent: [x0,x1,y0,y1] เกล็ดหน้าจั่ว} */
export function buildGenFront({ TF }, root, d){
  const { W, ah, py, door: [d0, d1], fz } = d, LV = [[.42, d0 - .33], [6.0, 8.75], [9.6, 12.35]], y0 = py + .06, y1 = 3.5, t = .06;

  // ผนังและแผงเกล็ด (แยกชุดจากของนอกผนัง เพื่อให้ผิวด้านในสว่างเหมือนห้องตอนดูภายใน)
  { const q = TF.begin(), H = [...LV.map(([a, b]) => [a, b, y0, y1]), [d0, d1, py, py + 2.1]], O = [0, W, 0, ah];
    q.put('mfW', new THREE.ExtrudeGeometry(shape(O, H), { depth: t, bevelEnabled: false })); const g = new THREE.ShapeGeometry(shape(O, H)), P = g.attributes.position, U = g.attributes.uv; for(let i = 0; i < P.count; i++) U.setXY(i, .37 + P.getX(i) / 12, P.getY(i) / 24 + .2); q.put('mfT', g, V(0, 0, t + .003));
    for(const [a, b] of LV){ louver(q, a, b, y0, y1, t); card(q, 'mfS', b - a, .55, V((a + b) / 2, y0 - .29, t + .006), .7, .16); card(q, 'mfS', b - a - .1, y1 - y0 - .1, V((a + b) / 2, (y0 + y1) / 2, t + .03), .8, .16); }
    card(q, 'mfD', W, 1.1, V(W / 2, ah - .55, t + .008));                                                      // เงาใต้แผ่นพื้นยื่น
    // ประตูเหล็กบานเรียบ กรอบเหล็ก ใบประกาศ มือจับ ป้ายไฟเหนือประตู ช่องลมเล็ก
    q.rbox('gfD', d0 + .03, d1 - .03, py + .015, py + 2.07, .012, .05, .006); for(const [a, b, c, e] of [[d0 - .05, d0 + .03, py, py + 2.15], [d1 - .03, d1 + .05, py, py + 2.15], [d0 - .05, d1 + .05, py + 2.07, py + 2.15]]) q.rbox('gfd', a, b, c, e, .01, .085, .006);
    for(const y of [.3, 1.05, 1.8]) q.rod('zinc', V(d0 + .035, py + y - .06, .055), V(d0 + .035, py + y + .06, .055), .012, 8);
    q.span('white', d0 + .16, d0 + .44, py + 1.42, py + 1.82, .05, .053); for(let i = 0; i < 8; i++) q.span('coT', d0 + .19, d0 + (i % 3 ? .41 : .33), py + 1.47 + i * .038, py + 1.476 + i * .038, .053, .054); q.span('coO', d0 + .16, d0 + .44, py + 1.785, py + 1.82, .053, .054);
    q.rbox('zinc', d1 - .15, d1 - .09, py + .92, py + 1.12, .05, .058, .003); q.rod('zinc', V(d1 - .12, py + 1.04, .055), V(d1 - .12, py + 1.04, .11), .01, 8); q.rod('zinc', V(d1 - .12, py + 1.04, .105), V(d1 - .25, py + 1.04, .105), .01, 8);
    q.rbox('dark', d1 + .065, d1 + .125, py + 1.38, py + 1.5, t, t + .04, .006);
    q.rbox('dark', d0 + .28, d1 - .28, py + 2.22, py + 2.32, t, t + .06, .01); for(const s of [-1, 1]) q.rod('white', V((d0 + d1) / 2 + s * .1, py + 2.27, t + .05), V((d0 + d1) / 2 + s * .1, py + 2.27, t + .09), .04, 14);
    q.span('gfd', d0 + .2, d1 - .2, 3.64, 3.88, t, t + .02); for(let i = 0; i < 5; i++) q.put('dark', new THREE.BoxGeometry(d1 - d0 - .46, .02, .01), V((d0 + d1) / 2, 3.68 + i * .04, t + .022));
    for(const [x, y, r] of d.exh){ q.rod('alu', V(x, y, t), V(x, y, t + .025), r + .06, 26); q.rod('zinc', V(x, y, t + .025), V(x, y, t + .06), r + .02, 24); }   // แผ่นปิดรอบท่อไอเสียทะลุผนัง
    q.end(root); }

  const q = TF.begin(), [b0, b1] = d.beam;
  // ท่อน้ำฝนข้างประตู มีเหล็กรัด
  { const x = d0 - .18; q.rod('gfd', V(x, .05, t + .06), V(x, ah + .1, t + .06), .04, 12); for(const y of [.6, 1.9, 3.2]) q.span('zinc', x - .055, x + .055, y, y + .03, t, t + .105); }
  // เสารับท่อ: โครงถักสลับเสากลม คานใต้ท่อ และคานยึดเข้าผนัง
  for(const [x, k] of [[.18, 1], [.62, 0], [5.25, 0], [9.0, 1], [9.42, 0], [W - .2, 1]]){ if(k) lattice(q, x, fz, b0); else { post(q, x, fz, b0); foot(q, x, fz, .16); } }
  q.span('zinc', d.x0, W, b1 - .014, b1, fz - .06, fz + .06); q.span('zinc', d.x0, W, b0, b0 + .014, fz - .06, fz + .06); q.span('zinc', d.x0, W, b0, b1, fz - .008, fz + .008);
  for(const x of [d.x0 + .1, .18, 2.7, 5.25, 7.1, 9.0, 11.6, W - .2]){ q.span('zinc', x - .045, x + .045, b0, b0 + .012, 0, fz); q.span('zinc', x - .045, x + .045, b1 - .032, b1 - .02, 0, fz); q.span('zinc', x - .007, x + .007, b0, b1 - .02, 0, fz); }

  // ขอบดาดฟ้าปูนเก่ามีคราบตะไคร่
  { const [a, b, c, e] = d.par, L = b - a; q.span('gfC', a, b, e, e + .02, -.3, d.pz + .012); card(q, 'gfP', L, e - c, V((a + b) / 2, (c + e) / 2, d.pz + .006), L / 7); }
  // หน้าจั่วหลังคาโค้ง: แผ่นลอนตั้ง ครอบขอบตามโค้ง เกล็ดขาว
  { const R = d.roof, z = -.05, [a, b, c, e] = d.vent, Y = (x) => { for(let i = 1; i < R.length; i++) if(x <= R[i][0]) return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * (x - R[i - 1][0]) / Math.max(1e-4, R[i][0] - R[i - 1][0]); return R[R.length - 1][1]; }, x0 = R[0][0], x1 = R[R.length - 1][0];
    { const S = new THREE.Shape(); S.moveTo(x0, ah + .02); for(const [x, y] of R) S.lineTo(x, y); S.lineTo(x1, ah + .02); S.closePath(); q.put('gfS', new THREE.ShapeGeometry(S), V(0, 0, z + .004)); }
    for(let x = x0 + .12; x < x1 - .05; x += .17){ const y = Y(x) - .03; if(y > ah + .55) q.rbox('gfS', x - .025, x + .025, ah + .48, y, z, z + .028, .008); }
    for(let i = 1; i < R.length; i++) q.rod('gfS', V(...R[i - 1], z + .02), V(...R[i], z + .02), .035, 8);
    q.span('gfL', a - .05, b + .05, c - .05, e + .05, z, .0); const n = 3, w = (b - a) / n; for(let k = 0; k < n; k++){ const u = a + k * w + .03, v = a + (k + 1) * w - .03; q.span('coD', u, v, c, e, 0, .003); for(let y = c + .04; y < e; y += .07) q.put('gfL', new THREE.BoxGeometry(v - u, .066, .006), V((u + v) / 2, y, .018), Q(-.6, 0, 0)); } }
  // เสาล่อฟ้ามุมดาดฟ้า
  { const x = d.par[1] - .1, y = d.par[3]; q.rod('zinc', V(x, y, -.1), V(x, y + 1.7, -.1), .022, 8); q.rod('zinc', V(x, y + 1.7, -.1), V(x, y + 2.9, -.1), .011, 6); q.rod('zinc', V(x, y + 1.68, -.1), V(x, y + 1.76, -.1), .035, 8); }

  // หน้าผนัง: เสาหลักส้มดำคล้องโซ่ บันไดลิงวางตะแคง ท่อดับเพลิงแดง
  { const z = fz + .55, B = [4.95, 9.2, 12.7]; for(const x of B){ q.rod('dark', V(x, 0, z), V(x, .02, z), .11, 16); for(let i = 0; i < 6; i++) q.rod(i % 2 ? 'dark' : 'coO', V(x, .02 + i * .15, z), V(x, .17 + i * .15, z), .05, 14); }
    for(let i = 1; i < B.length; i++) q.wire('coT', Array.from({ length: 9 }, (_, k) => V(B[i - 1] + (B[i] - B[i - 1]) * k / 8, .8 - .3 * 4 * (k / 8) * (1 - k / 8), z)), .011, 30); }
  { const a = 9.9, b = 13.3; for(const [y, z] of [[.05, .42], [.42, .14]]) q.rbox('alu', a, b, y - .035, y + .035, z - .014, z + .014, .005); for(let x = a + .18; x < b; x += .3) q.rod('alu', V(x, .05, .42), V(x, .42, .14), .014, 8); }
  { const a = 13.0, b = W - .35, z = t + .09; q.rod('red', V(a, .62, z), V(b, .62, z), .032, 12); for(const x of [a, b]){ q.rod('red', V(x, 0, z), V(x, .62, z), .032, 12); q.put('red', new THREE.SphereGeometry(.036, 10, 8), V(x, .62, z)); } q.rod('red', V(b - .1, .62, z), V(b - .1, .78, z), .022, 10); q.rod('zinc', V(b - .1, .78, z), V(b - .1, .83, z), .03, 10); }
  // ท่อร้อยสายเงินโค้งลงช่องข้างผนังปลายอาคาร
  for(let i = 0; i < 4; i++){ const y = 3.55 - i * .19, x = W + .1 + i * .035; q.wire('alu', [V(x, 4.1, -.12), V(x, y + .12, -.12), V(x + .08, y, -.12), V(x + .4, y - .03, -.12), V(W + .95, y + .1, -.12)], .03, 26); }
  q.end(root);
}
