// ทางเข้าตึก Call Center แบบรูปถ่าย: กันสาดอะลูมิเนียมปลายเชิด เสากลมบนเกาะปูนเก่า ช่องประตูเว้าฝ้าดำ กระจกติดกราฟิก 4C บันไดหินขัด ทางลาดหักมุมราวสแตนเลส ผนังเซาะร่องช่องหน้าต่างลึก
//   แกนท้องถิ่น: x = ระยะจากกระจกโค้งไปทางทิศใต้  +z = ออกหาถนน (z 0 = แนวผนังเดิม)  ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น cc)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const FONT = 'Tahoma,"Noto Sans Thai",sans-serif';

/** ระยะหลัก (เมตร): skin = ความหนาผนังนอก, rec = ความลึกช่องประตู, open = ช่องประตู, e0/tr = ขอบบันไดขั้นบน/ลูกนอน, fl = พื้นอาคาร, sw = ทางเท้า, curb = ขอบทางเท้า */
export const CCE = { skin: .3, rec: 1.5, open: [1.3, 6.7], door: 4, e0: 1.2, tr: .3, n: 4, fl: .6, sw: .12, curb: 2.9, swEnd: 12.5, top: 4.1, doorH: 2.6 };

// ───────── ลายผิว ─────────
/** หินขัด/ทรายล้างสีน้ำตาลเทา (1 ภาพ = 1 ม.) */
export const washCanvas = (cv) => cv(512, 512, (c, w) => { const r = seq(619), K = ['#8f8779', '#6d665b', '#a89f8f', '#57524a', '#b9b1a2', '#7f7566']; c.fillStyle = '#827a6e'; c.fillRect(0, 0, w, w); for(let i = 0; i < 16000; i++){ c.fillStyle = K[r() * 6 | 0]; c.globalAlpha = .35 + r() * .5; const s = 1.5 + r() * 3.5; c.beginPath(); c.arc(r() * w, r() * w, s * .6, 0, 7); c.fill(); } });
/** ทางเท้าหินเทาเข้ม รอยต่อขาวจาง (1 ภาพ = 2.4 ม.) */
export const slateCanvas = (cv) => cv(1024, 1024, (c, w) => { const r = seq(83); c.fillStyle = '#6b6f70'; c.fillRect(0, 0, w, w); for(let i = 0; i < 9000; i++){ c.fillStyle = r() < .55 ? 'rgba(40,44,46,.1)' : 'rgba(190,196,196,.09)'; const q = 1 + r() * 8; c.fillRect(r() * w, r() * w, q, q * (.4 + r())); } for(let i = 0; i < 24; i++){ const x = r() * w, y = r() * w, R = 40 + r() * 130, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(38,40,40,.13)'); g.addColorStop(1, 'rgba(38,40,40,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); } c.fillStyle = 'rgba(190,194,190,.55)'; for(const k of [0, 512]){ c.fillRect(0, k, w, 4); c.fillRect(k, 0, 4, w); } });
/** ขอบปูนเก่าลอกมีคราบดำ (ปูซ้ำแนวนอน 3 ม. สูงเต็มขอบ) */
export const oldCurbCanvas = (cv) => cv(1024, 128, (c, w, h) => { const r = seq(2027); c.fillStyle = '#b3b2a8'; c.fillRect(0, 0, w, h); for(let i = 0; i < 260; i++){ const x = r() * w, y = h * (.2 + r() * .8), R = 4 + r() * r() * 46, a = .06 + r() * .28; for(const X of [x, x - w, x + w]){ const g = c.createRadialGradient(X, y, 0, X, y, R); g.addColorStop(0, r() < .75 ? `rgba(44,44,38,${a})` : `rgba(226,224,212,${a})`); g.addColorStop(1, 'rgba(90,90,80,0)'); c.fillStyle = g; c.fillRect(X - R, y - R, 2 * R, 2 * R); } } c.fillStyle = 'rgba(30,30,26,.6)'; let y = h * .84; for(let x = 0; x < w; x += 7){ y = Math.min(h - 10, Math.max(h * .72, y + (r() - .5) * 9)); c.fillRect(x, y, 8, 3 + r() * 5); } });
/** กราฟิกกระจกซ้าย (0–512): ลายสี ตัว 4C และ Rangsit Call Center / ขวา (512–1024): ค่านิยม 4 ข้อ  พื้นใส */
export const glassArt = (cv) => cv(1024, 820, (c, w, h) => { c.clearRect(0, 0, w, h); const B = (s, f) => { c.fillStyle = s; c.beginPath(); f(); c.fill(); };
  c.save(); c.beginPath(); c.rect(0, 0, 512, h); c.clip(); B('rgba(46,30,72,.96)', () => c.rect(0, 0, 150, h)); B('rgba(176,58,46,.95)', () => c.ellipse(40, 330, 130, 190, .3, 0, 7)); B('rgba(214,112,48,.95)', () => c.ellipse(20, 610, 120, 170, -.2, 0, 7)); B('rgba(98,46,122,.95)', () => c.ellipse(120, 120, 80, 150, .2, 0, 7));
  c.fillStyle = '#eef0f0'; c.font = '900 210px Arial'; c.textBaseline = 'alphabetic'; c.fillText('4C', 200, 440, 290); c.fillStyle = 'rgba(150,28,84,.93)'; c.fillRect(200, 520, 312, 220); c.fillStyle = '#f0a6c8'; c.font = '700 52px Arial'; c.fillText('Rangsit', 232, 606); c.fillText('Call Center', 232, 670, 262); c.restore();
  c.save(); c.translate(512, 0); c.beginPath(); c.rect(0, 0, 512, h); c.clip(); B('rgba(20,17,22,.95)', () => c.rect(250, 0, 262, h)); B('rgba(92,40,120,.96)', () => c.ellipse(440, 250, 74, 300, 0, 0, 7)); B('rgba(206,92,38,.96)', () => c.ellipse(470, 640, 78, 190, 0, 0, 7)); B('rgba(170,30,70,.9)', () => c.ellipse(500, 420, 40, 120, 0, 0, 7));
  c.fillStyle = 'rgba(66,24,32,.96)'; c.fillRect(20, 170, 340, 420); [['COMPASSION', 'เห็นอกเห็นใจ'], ['CREDIBILITY', 'เชื่อถือได้'], ['CO-CREATION', 'ร่วมกันสร้างสรรค์'], ['COURAGE', 'กล้าลงมือทำ']].forEach(([a, b], i) => { const y = 226 + i * 98; c.strokeStyle = '#e9dcdc'; c.lineWidth = 4; c.beginPath(); c.arc(48, y - 13, 11, 0, 7); c.stroke(); c.fillStyle = '#f3eeee'; c.font = '700 36px Arial'; c.fillText(a, 72, y, 270); c.font = `500 23px ${FONT}`; c.fillStyle = '#d9c9c9'; c.fillText(b, 150, y + 33, 200); }); c.restore(); });

// ───────── เครื่องมือสร้าง ─────────
const poly = (P) => new THREE.Shape(P.map(p => new THREE.Vector2(...p)));
const hole = ([a, b, c, d]) => new THREE.Path([[a, c], [a, d], [b, d], [b, c]].map(p => new THREE.Vector2(...p)));
const pic = (q, m, w, h, p, rot, u0 = 0, u1 = 1) => { const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setX(i, u0 + (u1 - u0) * U.getX(i)); q.put(m, g, p, rot); };
/** แผ่นระนาบราบ (มองจากบน) P = [x,z] จาก y0 ถึง y1 */
const slab = (q, m, P, y0, y1) => q.put(m, new THREE.ExtrudeGeometry(poly(P.map(([x, z]) => [x, -z])), { depth: y1 - y0, bevelEnabled: false, curveSegments: 14 }), V(0, y0, 0), Q(-PI / 2, 0, 0));
/** ขอบปูนเก่าตามแนวจุด P หน้าตั้งสูง h (ลายปูซ้ำ) */
function skirt(q, m, P, y0, y1){ const pos = [], uv = [], I = []; let L = 0; P.forEach(([x, z], i) => { if(i) L += Math.hypot(x - P[i - 1][0], z - P[i - 1][1]); pos.push(x, y0, z, x, y1, z); uv.push(L / 3, 0, L / 3, 1); if(i){ const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); q.put(m, g); }
/** ทางลาดตามแกน x หรือ z (ผิวบนเอียงจาก y0 ไป y1) */
function wedge(q, m, ax, s0, y0, s1, y1, a, b){ const g = new THREE.ExtrudeGeometry(poly([[s0, 0], [s1, 0], [s1, y1], [s0, y0]]), { depth: b - a, bevelEnabled: false }); if(ax === 'x') q.put(m, g, V(0, 0, a)); else q.put(m, g, V(b, 0, 0), Q(0, -PI / 2, 0)); }
/** ราวสแตนเลส: ราวบนที่จุด P มีราวกลางลดหลั่นตาม drops เสาห่าง gap ความสูงราว h */
function rail(q, P, h, drops = [.3, .55], gap = 1.15){ for(let i = 1; i < P.length; i++){ const a = P[i - 1], b = P[i], n = Math.max(1, Math.round(a.distanceTo(b) / gap)); q.rod('ccR', a, b, .025, 12); q.put('ccR', new THREE.SphereGeometry(.025, 10, 8), b); for(const d of drops) q.rod('ccR', a.clone().setY(a.y - d), b.clone().setY(b.y - d), .012, 8); for(let j = i > 1 ? 1 : 0; j <= n; j++){ const p = a.clone().lerp(b, j / n); q.rod('ccR', p.clone().setY(p.y - h), p, .019, 10); q.rod('ccR', p.clone().setY(p.y - h), p.clone().setY(p.y - h + .012), .04, 12); } } }

/** wins = ช่องหน้าต่าง [x0,x1,y0,y1], len = ความยาวผนัง, H = ความสูง */
export function buildCallCenterEntrance({ TF }, root, { wins, len, H }){
  const q = TF.begin(), { skin: F, rec, open: [a, b], door, e0, tr, n, fl, sw, curb, swEnd, top, doorH } = CCE, G = -rec;
  // ── ผนังนอกหนา 30 ซม. เจาะช่องหน้าต่างลึก เซาะร่อง ──
  { const S = poly([[0, 0], [a, 0], [a, top], [b, top], [b, 0], [len, 0], [len, H], [0, H]]); for(const h of wins) S.holes.push(hole(h)); q.put('ccW', new THREE.ExtrudeGeometry(S, { depth: F, bevelEnabled: false }), V(0, 0, 0));
    const cut = [...wins, [a, b, 0, top]], seg = (lo, hi, H) => { let s = [[lo, hi]]; for(const [p, r] of H) s = s.flatMap(([u, v]) => [[u, Math.min(v, p)], [Math.max(u, r), v]].filter(([u, v]) => v - u > .01 )); return s; }, e = .012;
    for(const y of [top + .06, 7.35, 10.5, 13.65]) for(const [u, v] of seg(0, len, cut.filter(h => h[2] < y && h[3] > y).map(h => [h[0], h[1]]))) q.span('ccJ', u, v, y - e, y + e, F - .004, F + .003);
    for(const x of [8.6, 11.3]) for(const [u, v] of seg(0, H, cut.filter(h => h[0] < x && h[1] > x).map(h => [h[2], h[3]]))) q.span('ccJ', x - e, x + e, u, v, F - .004, F + .003); for(const x of [.02]) q.span('ccJ', x, x + .02, 0, H, F - .004, F + .002);
    for(const [u, v, c, d] of wins){ const w = .025; q.span('cnA', u, u + w, c, d, .04, .075); q.span('cnA', v - w, v, c, d, .04, .075); q.span('cnA', u, v, c, c + w, .04, .075); q.span('cnA', u, v, d - w, d, .04, .075); }
    q.rbox('ccW', 11.9, 12.2, 3.55, 3.72, F, F + .26, .05); q.span('gbK', 11.93, 12.17, 3.535, 3.552, F + .03, F + .23); }   // ครอบท่อหายใจ
  // ── ช่องประตูเว้า: ฝ้าดำ ผนังข้างเทา กรอบคานเหนือประตู กระจกและกราฟิก ──
  q.span('ccK', a, b, top, top + .03, G - .2, F); for(const [u, v] of [[a - .15, a + .008], [b - .008, b + .15]]) q.span('ccS', u, v, 0, top + .02, G, F - .004); q.span('ccB', a, b, 3.3, top, G - .12, G + .05); q.span('cnA', a, b, 3.24, 3.33, G - .1, G + .07); q.span('gbK', door - .16, door + .16, 3.34, 3.4, G + .05, G + .08);
  for(const x of [2.1, 4, 5.9]) q.rod('coL', V(x, top, -.55), V(x, top - .008, -.55), .055, 16);
  for(const [u, v] of [[a, door - 1], [door + 1, b]]){ pic(q, 'ccV', v - u, 3.26 - fl, V((u + v) / 2, (fl + 3.26) / 2, G + .01), Q(0, 0, 0)); for(const x of [u, v]) q.span('gbK', x - .022, x + .022, fl, 3.26, G - .02, G + .04); q.span('gbK', u, v, fl, fl + .05, G - .02, G + .04); }
  q.span('gbK', door - 1, door + 1, fl + doorH + .02, 3.26, G - .02, G + .035); pic(q, 'ccA', door - 1 - a, 3.26 - fl, V((a + door - 1) / 2, (fl + 3.26) / 2, G + .018), Q(0, 0, 0), 0, .5); pic(q, 'ccA', b - door - 1, 3.26 - fl, V((door + 1 + b) / 2, (fl + 3.26) / 2, G + .018), Q(0, 0, 0), .5, 1);
  { const x = b - .42, z = -.85; q.rbox('gbK', x - .27, x + .27, fl, fl + .1, z - .25, z + .25, .02); q.rbox('gbK', x - .22, x + .22, fl + .1, fl + .62, z - .18, z + .18, .02); q.rbox('gbK', x - .15, x + .15, fl + .6, fl + 1.35, z - .13, z + .13, .02); q.rod('gbK', V(x, fl + 1.3, z), V(x, fl + 2.05, z), .045, 12); q.rbox('gbK', x - .16, x + .16, fl + 1.98, fl + 2.12, z - .08, z + .1, .02); for(const s of [-1, 0, 1]) q.span('ccL', x + s * .06 - .012, x + s * .06 + .012, fl + .2, fl + 1.2, z + .182, z + .186); }   // ตู้คีออสก์ไฟเส้น
  { const x = a + .012; q.span('white', x, x + .015, 1.75, 2.45, -1.0, -.55); q.span('ccS', x + .014, x + .018, 1.85, 2.2, -.93, -.62); }
  // ── บันไดทรายล้างอ้อมมุมเหนือ ชานประตู ──
  q.span('ccG', a, b, fl - .1, fl + .006, G - .05, 0); const re = b + 1.7, N = (k) => Math.max(.12, a - .3 - k * .28);
  for(let k = 0; k < n; k++){ const y = fl - k * (fl - sw) / n, z = e0 + k * tr; q.span('ccG', N(k), k === n - 1 ? re + .5 : b + .05, 0, y + .006, -.02, z); q.span('ccg', N(k), k === n - 1 ? re + .5 : b + .05, y - .012, y + .0075, z - .05, z + .004); }
  // ── ทางลาดเลียบผนัง หักมุมออกถนน: ฐานทรายล้างช่วงบน ผนังขาวช่วงล่าง ──
  const ro = e0 + (n - 1) * tr - .08, c0 = 12.45, c1 = len - .06, ym = .28; q.span('ccG', b, re, 0, fl + .006, -.02, ro); wedge(q, 'ccP', 'x', re, fl - .03, c0, ym - .03, F - .02, ro - .03); wedge(q, 'ccG', 'x', re, fl + .006, c0, ym + .006, F - .02, ro); q.span('ccG', c0, c1, 0, ym + .006, F - .02, ro); wedge(q, 'ccG', 'z', ro, ym + .006, 3.55, .015, c0 + .02, c1);
  q.put('ccP', (() => { const g = new THREE.ShapeGeometry(poly([[re + .5, 0], [c0, 0], [c0, ym - .07], [re, fl - .07], [re, .0]])); return g; })(), V(0, 0, ro + .004));
  { const h = .92, z = ro - .07, x0 = b + .08; rail(q, [V(x0, fl + h, e0 + .03), V(x0, fl + h, z), V(re, fl + h, z), V(c0 + .1, ym + h, z), V(c0 + .1, .1 + h, 3.35)], h); rail(q, [V(re, fl + h, F + .1), V(c1 - .12, ym + h, F + .1)], h, [.3, .55], 1.6); }
  // ── ทางเท้าหินเทาเข้ม ขอบปูนเก่ามน ฝาท่อกลม ──
  { const E = curb, P = [[.12, -.02], [.12, E - .75]]; for(let i = 1; i <= 6; i++){ const t = i / 6 * PI / 2; P.push([.12 + .75 * (1 - Math.cos(t)), E - .75 + .75 * Math.sin(t)]); } P.push([10.2, E]); for(let i = 1; i <= 8; i++){ const t = i / 8; P.push([10.2 + 2.25 * t, E + .38 * t * t]); } const out = P.slice(1), inn = (d) => out.map(([x, z], i) => { const p = out[Math.max(0, i - 1)], r = out[Math.min(out.length - 1, i + 1)], L = Math.hypot(r[0] - p[0], r[1] - p[1]); return [x + (r[1] - p[1]) / L * d, z - (r[0] - p[0]) / L * d]; });
    slab(q, 'ccF', [...P, [swEnd - .05, -.02]], -.05, sw); const I = inn(.16); slab(q, 'ccU', [...out, ...I.reverse()], 0, sw + .025); skirt(q, 'ccO', out.map(([x, z], i) => { const c = inn(-.006)[i]; return c; }), 0, sw + .022); for(let x = 1.6; x < 12.3; x += 1.2) q.span('ccJ', x - .006, x + .006, sw + .02, sw + .0275, E - .17, E + .01); }
  for(const [x, z] of [[10.8, 2.4], [11.5, 2.55]]){ q.rod('gbK', V(x, sw, z), V(x, sw + .008, z), .27, 26); q.rod('ccJ', V(x, sw + .004, z), V(x, sw + .0095, z), .2, 24); }
  // ── เกาะเสา: ปูนเก่าปลายมน ผิวมีร่องและฝาบ่อ ──
  const ix = 8.05, iw = 1.2, il = 4.6, isl = (d) => { const P = [], w = iw - d, L = il - d; for(let i = 0; i <= 14; i++){ const t = PI + i / 14 * PI; P.push([door - L + w + w * Math.sin(t), ix + w * Math.cos(t)]); } for(let i = 0; i <= 14; i++){ const t = i / 14 * PI; P.push([door + L - w + w * Math.sin(t), ix + w * Math.cos(t)]); } return P; };
  slab(q, 'ccU', isl(0), 0, .215); slab(q, 'ccI', isl(.13), 0, .228); { const P = isl(-.006); skirt(q, 'ccO', [...P, P[0]].reverse(), 0, .214); } for(const x of [door - 2.2, door, door + 2.2]) q.span('ccJ', x - .005, x + .005, .226, .2295, ix - iw + .14, ix + iw - .14); for(const s of [-1, 1]) q.span('ccJ', door + s * 1.1 - .4, door + s * 1.1 + .4, .226, .23, ix + .1, ix + .11), q.span('ccJ', door + s * 1.1 - .4, door + s * 1.1 + .4, .226, .23, ix + .75, ix + .76);

  // ── กันสาดอะลูมิเนียมคอมโพสิต: ท้องเรียบถึงแนวเสา แล้วเชิดขึ้นปลายมน ──
  const y0 = 4.2, y1 = 4.95, zb = 8.35, zt = 11.3, yt = 4.76, C0 = .02, C1 = 8, cz = 7.55;
  q.put('ccM', new THREE.ExtrudeGeometry(poly([[-F, y0 + .012], [-zb, y0 + .012], [-zt, yt + .012], [-zt, y1], [-F, y1]]), { depth: C1 - C0, bevelEnabled: false }), V(C0, 0, 0), Q(0, PI / 2, 0));
  q.rod('ccM', V(C0, (yt + y1) / 2 + .004, zt), V(C1, (yt + y1) / 2 + .004, zt), (y1 - yt) / 2 + .004, 20); for(const x of [C0 + 1.6, C0 + 3.2, C0 + 4.8, C0 + 6.4]) q.rod('ccJ', V(x - .006, (yt + y1) / 2 + .004, zt), V(x + .006, (yt + y1) / 2 + .004, zt), (y1 - yt) / 2 + .007, 20);
  const yu = (z) => z < zb ? y0 : y0 + (z - zb) / (zt - zb) * (yt - y0), under = (m, u0, u1, z0, z1, d, h = .012) => { const g = new THREE.BufferGeometry(), A = yu(z0) - d, B = yu(z1) - d; g.setAttribute('position', new THREE.Float32BufferAttribute([u0, A, z0, u1, A, z0, u1, B, z1, u0, B, z1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u1 - u0, 0, u1 - u0, z1 - z0, 0, z1 - z0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); q.put(m, g); void h; };
  under('ccD', C0, C1, F, zb, 0); under('ccD', C0, C1, zb, zt, 0); under('ccC', C0 + 1.25, C1 - 1.25, 1.55, 6.75, .006);
  for(const x of [C0 + 1.25, C0 + 2.6, C0 + 4, C0 + 5.4, C1 - 1.25]) for(const [u, v] of [[F, 1.55], [6.75, zb], [zb, zt]]) under('ccJ', x - .008, x + .008, u, v, .008); for(const z of [1.55, 3.3, 5.05, 6.75, zb, 9.8]) for(const [u, v] of z > 1.6 && z < 6.7 ? [[C0, C0 + 1.25], [C1 - 1.25, C1]] : [[C0, C1]]) under('ccJ', u, v, z - .008, z + .008, .008);
  for(const x of [2.3, 4, 5.7]) for(const z of [2.9, 5.4]){ q.rod('cnA', V(x, y0 - .004, z), V(x, y0 - .016, z), .085, 20); q.rod('coL', V(x, y0 - .01, z), V(x, y0 - .019, z), .055, 16); }
  for(const x of [C0, C1]){ const o = x === C0 ? -1 : 1; for(let z = 1.65; z < zt - .3; z += 1.37) q.span('ccJ', Math.min(x, x + o * .004), Math.max(x, x + o * .004), yu(z) + .012, y1, z - .009, z + .009); }
  for(const s of [-1, 1]){ const x = door + s * 2.9; q.rod('ccN', V(x, .22, cz), V(x, y0, cz), .29, 40); q.rod('ccR', V(x, .22, cz), V(x, .42, cz), .297, 40); for(const y of [.425, 2.55, y0 - .05]) q.rod('ccJ', V(x, y, cz), V(x, y + .012, cz), .2925, 40); for(const t of [0, PI]) q.span('ccJ', x - .004, x + .004, .42, y0, cz + Math.cos(t) * .2905 - .003, cz + Math.cos(t) * .2905 + .003); }
  q.end(root);
}

// ───────── แผงกันแดดลอนตั้งสีขาวข้างกระจกโค้ง ─────────
/** เหล็กทาสีขาวเก่า มีสนิมไหลเป็นทาง (1 ภาพ = 2 ม.) */
export const rustPaintCanvas = (cv) => cv(512, 512, (c, w) => { const r = seq(4409); c.fillStyle = '#d9d6cc'; c.fillRect(0, 0, w, w); for(let i = 0; i < 150; i++){ const x = r() * w, y = r() * w, h = 14 + r() * r() * 190, b = 1.5 + r() * 7, a = .1 + r() * .4; for(const Y of [y, y - w]){ const g = c.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, `rgba(${r() < .6 ? '128,78,42' : '150,112,72'},${a})`); g.addColorStop(1, 'rgba(150,116,80,0)'); c.fillStyle = g; c.fillRect(x, Y, b, h); } } });
/** root: จุดกำเนิด = ศูนย์กลางกระจกโค้ง +z = หันออกตามแนวแผง +x = ปลายฝั่งทางเข้า  R = รัศมีกระจก, y0..y1 = ช่วงสูง, floors = ระดับแขนยึด [y, รัศมีผิวที่ยึด] */
export function buildSunScreen({ TF }, root, { R, y0, y1, floors }){
  const q = TF.begin(), W = 1.75, z = R + .82, P = .2, D = .055, T = .012, seg = (y1 - y0) / 4;
  // แผ่นลอนสี่เหลี่ยมคางหมู ต่อกัน 4 ท่อนตามความสูง
  const line = []; for(let x = -W + .05; x < W - .06; x += P) line.push([x, 0], [x + .05, 0], [x + .075, D], [x + .16, D], [x + .185, 0]); line.push([W - .05, 0]);
  const S = poly([...line.map(([x, d]) => [x, -d]), ...line.slice().reverse().map(([x, d]) => [x, T - d])]);
  for(let i = 0; i < 4; i++) q.put('ccX', new THREE.ExtrudeGeometry(S, { depth: seg - .03, bevelEnabled: false }), V(0, y0 + i * seg + .015, z + .03), Q(-PI / 2, 0, 0));
  // กรอบ: เสาข้าง คานนอนตามรอยต่อ (อยู่หลังแผ่นลอน)
  for(const s of [-1, 1]) q.span('ccY', s * W - .05, s * W + .05, y0 - .04, y1 + .04, z - .09, z + .1);
  for(let i = 0; i <= 4; i++){ const y = y0 + i * seg; q.span('ccY', -W + .05, W - .05, y - .04, y + .04, z - .07, z + .012); q.span('ccJ', -W + .05, W - .05, y - .012, y + .012, z + .012, z + .02); }
  // แขนยึดคู่ไปหาแนวพื้นแต่ละชั้น ปลายมีแผ่นเพลตและโบลต์
  for(const [y, r] of floors) for(const x of [-W, 0, W]) for(const d of [-.24, .24]){ const g = Math.sqrt(r * r - x * x); q.span('ccY', x - .035, x + .035, y + d - .04, y + d + .04, g - .06, z - .07); q.span('ccY', x - .09, x + .09, y + d - .09, y + d + .09, g - .02, g + .03); for(const u of [-.06, .06]) for(const v of [-.06, .06]) q.rod('ccJ', V(x + u, y + d + v, g + .03), V(x + u, y + d + v, g + .045), .012, 6); }
  q.end(root);
}
