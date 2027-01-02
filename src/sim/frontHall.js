// ประตูกระจกทางเข้าชั้น 1 และโถงด้านใน (MSC) แบบรูปถ่าย: บานอะลูมิเนียมกระจกเขียวเทา มือจับโค้งโครเมียม ประกาศติดบาน พื้นแกรนิตขัดเงา
//   ฝ้าเรียบมีโคมตะแกรง 60×60 หัวจ่ายแอร์ ดาวน์ไลต์ในทางเดิน บัวพื้นสีเทาเข้ม ป้าย 1 Floor รถเข็น ถังดับเพลิงปลายทางเดิน   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น qh)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const TH = 'Tahoma,"Noto Sans Thai",sans-serif';

/** โคมในโถงและทางเดิน (พิกัดกลุ่มอาคาร): sx = [x ดวงแรก, ระยะห่าง, จำนวน] ของโคมตะแกรง ที่แนว sz / dx, dz = ดาวน์ไลต์  ใช้ทั้งวางโคมและคำนวณเงาสะท้อนบนพื้น */
export const HALL = { sx: [-12.3, 3.1, 4], sz: [60.1, 62.7], dx: [.3, 2.3, 8], dz: 61.09, up: 3.3 };

/** แผ่นรวมป้าย (พิกเซลบนภาพ 1024×1024) */
const ART = { safety: [0, 0, 300, 400], f1: [310, 0, 250, 400], f2: [570, 0, 200, 400], f3: [780, 0, 200, 400], foam: [0, 410, 380, 280], cctv: [390, 410, 170, 330], toc: [570, 410, 440, 330], one: [0, 700, 160, 220], plan: [170, 750, 380, 210], fire: [560, 750, 160, 160], mat: [730, 750, 290, 270], air: [560, 915, 105, 105] };
export const hallCanvas = (cv) => cv(1024, 1024, (c) => { const r = seq(1999), R = (s, x, y, w, h) => { c.fillStyle = s; c.fillRect(x, y, w, h); }, T = (t, x, y, f, s, m) => { c.font = f; c.fillStyle = s; c.fillText(t, x, y, m); };
  const at = (k, f) => { const [x, y, w, h] = ART[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); };
  const fan = (x, y, s, col) => { c.fillStyle = col; for(const a of [-2.3, -1.2, .3]){ c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(s * .55, 0, s * .5, s * .2, 0, 0, 7); c.fill(); c.restore(); } };
  c.textAlign = 'center'; c.textBaseline = 'middle';
  at('safety', (w, h) => { R('#f4f5f3', 0, 0, w, h); c.strokeStyle = '#3d6fa8'; c.lineWidth = 4; c.strokeRect(13, 13, w - 26, h - 26); c.fillStyle = '#1d2c44'; c.beginPath(); c.arc(w / 2, 112, 78, 0, 7); c.fill(); c.fillStyle = '#f4f5f3'; c.beginPath(); c.arc(w / 2, 112, 48, 0, 7); c.fill(); R('#1f3b3a', w / 2 - 13, 76, 26, 72); R('#1f3b3a', w / 2 - 36, 99, 72, 26);
    const arc = (t, rad, a0, a1, f, flip) => { const L = [...t]; c.font = f; c.fillStyle = '#f4f5f3'; L.forEach((g, i) => { const a = a0 + (a1 - a0) * i / (L.length - 1); c.save(); c.translate(w / 2 + Math.cos(a) * rad, 112 + Math.sin(a) * rad); c.rotate(a + (flip ? -PI / 2 : PI / 2)); c.fillText(g, 0, 0); c.restore(); }); }; arc('SAFETY FIRST', 62, 2.75, .4, '800 20px Arial', true); arc('★ ★ ★ ★ ★', 62, -2.6, -.55, '14px Arial');
    fan(w - 48, 56, 22, '#2b8ed0'); R('#1583c4', 20, 208, w - 40, h - 228); R('#ffffff', 50, 246, 24, 88); R('#ffffff', 20 + 7, 278, 70, 24); T('ปลอดภัยไว้ก่อน', 190, 268, `700 33px ${TH}`, '#fff', 172); T('SAFETY FIRST', 190, 326, '800 30px Arial', '#fff', 172); });
  const flow = (k, red, n) => at(k, (w, h) => { R('#f6f6f5', 0, 0, w, h); if(red) T(red, w / 2, 26, '700 13px Arial', '#c0392b', w - 20); let y = red ? 52 : 40; c.lineWidth = 3; for(let i = 0; i < n; i++){ const a = w * (.12 + (i % 3) * .06), b = w * (.3 + r() * .12), q = 16 + r() * 12; R(red ? '#fbfbfb' : '#e6dda4', a, y, b, q); c.strokeStyle = red ? '#8f979c' : '#b9ad66'; c.lineWidth = 1; c.strokeRect(a, y, b, q); for(let j = 0; j < 3; j++) R('#7e8588', a + 4, y + 4 + j * 5, b * (.5 + r() * .35), 1.6);
      R('#3d87b8', a + b / 2 - 2, y + q, 4, 11); if(r() < .7){ const x = w * (.62 + r() * .08); R(r() < .5 ? '#c8473d' : '#3d87b8', a + b + 6, y + q / 2 - 1.5, x - a - b - 12, 3); R(['#8a5a44', '#c8473d', '#e6dda4', '#5f7a68'][r() * 4 | 0], x, y - 4, 16 + r() * 34, q + 8); } y += q + 14; if(y > h - 46) break; } fan(w - 18, h - 20, 9, '#2b8ed0'); });
  flow('f1', '', 11); flow('f2', 'Fire suppression Condition 1', 11); flow('f3', 'Fire suppression Condition 2', 11);
  at('foam', (w, h) => { R('#f6f6f6', 0, 0, w, h); c.strokeStyle = '#3f6aa6'; c.lineWidth = 3; c.strokeRect(18, 44, w - 36, h - 60); c.strokeRect(25, 51, w - 50, h - 74); fan(w - 86, 24, 15, '#2b8ed0'); T('dtac', w - 50, 25, '700 20px Arial', '#5d6a72'); T('TOC Building did not allow place', w / 2, 82, '700 20px Arial', '#b3394a', w - 70); T('flammable material in Switching Room', w / 2, 108, '700 20px Arial', '#b3394a', w - 70);
    for(const [x, y, s] of [[62, 196, 44], [104, 204, 34], [72, 164, 32], [134, 176, 44]]){ R('#c9a13c', x, y, s, s * .8); R('#a98327', x, y + s * .62, s, s * .18); R('#e0bd62', x, y, s, 5); } c.strokeStyle = '#d2333a'; c.lineWidth = 7; c.beginPath(); c.arc(122, 158, 19, 0, 7); c.moveTo(109, 145); c.lineTo(135, 171); c.stroke(); c.textAlign = 'left'; ['such as foam,', 'plastic wrapping,', 'paper / wood box', 'etc.'].forEach((t, i) => T(t, 208, 150 + i * 25, '700 18px Arial', '#54512f')); c.textAlign = 'center'; });
  at('cctv', (w, h) => { R('#1b93cd', 0, 0, w, h); R('#e9f3f8', 0, 0, w, 3); c.save(); c.translate(44, 62); c.rotate(.5); R('#f4f6f6', -26, -14, 56, 26); R('#3c2f22', 22, -8, 12, 15); c.restore(); fan(w - 58, 26, 13, '#e9f6fd'); T('dtac', w - 28, 27, '700 16px Arial', '#e9f6fd'); T('บริษัทฯ ได้ติดตั้ง', w / 2, 122, `700 17px ${TH}`, '#fff', w - 16); T('กล้องวงจรปิด', w / 2, 150, `800 24px ${TH}`, '#f3e04a', w - 12); T('เพื่อบันทึกและตรวจสอบ', w / 2, 176, `13px ${TH}`, '#e6f4fb', w - 16); T('ความปลอดภัยภายในพื้นที่', w / 2, 194, `13px ${TH}`, '#e6f4fb', w - 16); T('CCTV', w / 2, 234, '800 30px Arial', '#f3e04a'); ['is installed for recording', 'and security purposes', 'within this area'].forEach((t, i) => T(t, w / 2, 262 + i * 18, '700 13px Arial', '#e6f4fb', w - 14)); });
  at('toc', (w, h) => { R('#f5f5f8', 0, 0, w, h); c.strokeStyle = '#d5d6dc'; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4); const g = c.createLinearGradient(0, 50, 0, 290); g.addColorStop(0, '#3f78b4'); g.addColorStop(1, '#d2493f'); c.fillStyle = g; c.fillRect(13, 46, 6, 240); T('true', w - 110, 56, '800 20px Arial', '#c23a3a'); fan(w - 76, 56, 14, '#2b8ed0'); T('dtac', w - 44, 57, '700 19px Arial', '#5d6a72'); c.save(); c.scale(1, 1.12); T('TOC', 118, 156, '900 88px Arial', '#c6473c', 200); T('-', 226, 152, '900 88px Arial', '#8a5a78'); T('RST', 332, 156, '900 88px Arial', '#3b83bd', 190); c.restore();
    R('#9aa0a6', 26, 266, 230, 3); R('#9aa0a6', 26, 274, 180, 3); for(const [x, y] of [[8, 8], [w - 42, 8], [8, h - 20], [w - 46, h - 20]]) R('#a9834e', x, y, 34, 11); c.globalAlpha = .5; R('#fff', 230, 196, 96, 12); c.globalAlpha = 1; });
  at('one', (w, h) => { R('#17734a', 0, 0, w, h); T('1', w / 2, 82, '800 122px Arial', '#f2f6f2'); T('Floor', w / 2, 178, '800 46px Arial', '#f2f6f2'); });
  at('plan', (w, h) => { R('#eeeeea', 0, 0, w, h); R('#8f979c', 10, 9, 170, 9); fan(w - 26, 18, 11, '#2b8ed0'); c.strokeStyle = '#3b4246'; c.lineWidth = 3; c.strokeRect(20, 34, w - 40, h - 52); for(let i = 0; i < 26; i++){ const x = 24 + r() * (w - 110), y = 38 + r() * (h - 90); c.lineWidth = 1 + r() * 1.6; c.strokeRect(x, y, 14 + r() * 56, 10 + r() * 30); if(r() < .4) R('#7c858a', x + 3, y + 3, 10 + r() * 16, 7); } R('#c8473d', w * .44, h * .62, 9, 9); });
  at('fire', (w, h) => { R('#8f1f26', 0, 0, w, h); c.strokeStyle = '#f2e9e6'; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12); c.beginPath(); c.moveTo(w / 2, 8); c.lineTo(w / 2, h - 8); c.moveTo(8, 100); c.lineTo(w - 8, 100); c.stroke(); for(const x of [42, 118]){ R('#f2e9e6', x - 9, 36, 18, 50); R('#f2e9e6', x - 4, 24, 8, 12); } T('FIRE', 42, 128, '800 24px Arial', '#f2e9e6', 62); T('EXT.', 118, 128, '800 24px Arial', '#f2e9e6', 62); });
  at('mat', (w, h) => { R('#4a4039', 0, 0, w, h); for(let j = 0; j < 14; j++) for(let i = 0; i < 15; i++){ c.save(); c.translate(i * 20 + 10, j * 20 + 10); c.rotate((i + j) % 2 ? .78 : -.78); R('#2c2622', -9, -2, 18, 6); R('#8b7b6c', -9, -4, 18, 5); c.restore(); } });
  at('air', (w) => { R('#5c5852', 0, 0, w, w); for(let i = 0; i < 6; i++){ const k = 6 + i * 8; c.strokeStyle = i % 2 ? '#1d1b19' : '#8a857c'; c.lineWidth = 5; c.strokeRect(k, k, w - 2 * k, w - 2 * k); } R('#8a857c', w / 2 - 5, w / 2 - 5, 10, 10); });
});
/** โคมตะแกรงสะท้อนแสง 60×60: หลอด 3 แนว ครีบขวาง */
export const louvreCanvas = (cv) => cv(256, 256, (c, w) => { c.fillStyle = '#9c8f76'; c.fillRect(0, 0, w, w); for(let i = 0; i < 3; i++){ const x = 10 + i * 81, g = c.createLinearGradient(x, 0, x + 74, 0); g.addColorStop(0, '#c9a878'); g.addColorStop(.3, '#fff0d2'); g.addColorStop(.5, '#ffffff'); g.addColorStop(.7, '#fff0d2'); g.addColorStop(1, '#c9a878'); c.fillStyle = g; c.fillRect(x, 8, 74, w - 16); for(let j = 0; j < 8; j++){ c.fillStyle = 'rgba(150,126,92,.85)'; c.fillRect(x, 14 + j * 31, 74, 7); c.fillStyle = 'rgba(255,250,238,.9)'; c.fillRect(x, 21 + j * 31, 74, 3); } } });

const face = (p, x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
/** แผ่นป้าย k กว้าง w สูง h กลางที่ p */
function pic(q, k, w, h, p, rot = Q(0, 0, 0)){ const [a, b, c, d] = ART[k], g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, (a + c * U.getX(i)) / 1024, 1 - (b + d * (1 - U.getY(i))) / 1024); q.put('qhN', g, p, rot); }

/** บานประตูทางเข้า: ขอบบาน lo..hi ตามแกน z (หันออก -x)  s = -1 บานซ้ายเมื่อมองจากนอก (บานพับที่ lo), 1 บานขวา */
export function buildHallLeaf({ TF }, root, lo, hi, y0, y1, s){
  const g = face(root, 0, y0, lo, -PI / 2), q = TF.begin(), W = hi - lo, H = y1 - y0, st = .078, R = [[0, .115], [.36, .415], [1.74, 1.795], [H - .085, H]], A = 'coA';
  for(const [a, b] of [[0, st], [W - st, W]]) q.rbox(A, a, b, 0, H, -.026, .026, .005); for(const [a, b] of R) q.rbox(A, st - .002, W - st + .002, a, b, -.022, .022, .004);
  for(let i = 0; i < 3; i++){ const a = R[i][1], b = R[i + 1][0]; q.span('qhX', st, W - st, a, b, -.004, .004); for(const z of [-.012, .007]){ q.span('gbK', st, W - st, a, a + .006, z, z + .005); q.span('gbK', st, W - st, b - .006, b, z, z + .005); q.span('gbK', st, st + .006, a, b, z, z + .005); q.span('gbK', W - st - .006, W - st, a, b, z, z + .005); } }
  q.span('gbK', s < 0 ? W - .001 : -.008, s < 0 ? W + .008 : .001, .01, H - .01, -.008, .008);   // ยางกันลมที่รอยบานชนกัน
  // มือจับโค้งโครเมียมสองด้าน และกุญแจ
  const u = s < 0 ? W - .04 : .04; for(const k of [1, -1]){ const P = []; for(let i = 0; i <= 18; i++){ const t = i / 18, a = PI * t; P.push(V(u - s * 0 + (s < 0 ? -1 : 1) * .022 * Math.sin(a), 1.335 - .5 * t, k * (.024 + .078 * Math.pow(Math.sin(a), .42)))); } q.wire('chrome', P, .0145, 40); for(const y of [1.335, .835]) q.rod('chrome', V(u, y, k * .02), V(u, y, k * .034), .024, 20); q.rod('chrome', V(u, .74, k * .02), V(u, .74, k * .031), .017, 18); q.rod('dark', V(u, .74, k * .031), V(u, .74, k * .0315), .006, 10); }
  for(const y of [.05, H - .05]) q.rod('zinc', V(s < 0 ? .03 : W - .03, y - .06, 0), V(s < 0 ? .03 : W - .03, y + .06, 0), .03, 12);   // จุดหมุน
  const note = (k, x, y, w, h, t = 0, d = 0) => { pic(q, k, w, h, V(x, y, .0075 + d), Q(0, 0, t)); q.put('white', new THREE.PlaneGeometry(w, h), V(x, y, -.006 - d), Q(0, PI, -t)); };
  if(s < 0){ note('safety', .245, 1.5, .27, .36); note('f1', .205, 1.13, .2, .33, 0, .0005); note('f2', .4, 1.135, .165, .32); note('f3', .575, 1.14, .165, .315, 0, .0005); note('foam', .27, .8, .31, .235, .05, .001); note('cctv', .515, .8, .15, .3, .045, .002); }
  else note('toc', W * .53, 1.52, .4, .3);
  q.end(g);
}

/** รอบประตูด้านนอก: เครื่องอ่านบัตร สติกเกอร์กล้องวงจรปิด ธรณีประตูอะลูมิเนียม แผ่นยางกันลื่น  gx1 = ระนาบผนัง, va..vb = ช่องประตู, ly = พื้น */
export function buildHallPorch({ TF }, root, { gx1, va, vb, ly, dh }){
  const g = face(root, gx1, ly, va, -PI / 2), q = TF.begin(), W = vb - va;
  q.rbox('gbK', -.235, -.145, 1.12, 1.3, .002, .028, .008); q.span('dark', -.23, -.15, 1.125, 1.295, .028, .0285); q.span('coI', -.2, -.18, 1.222, 1.23, .0285, .029); q.rbox('coA', -.137, -.118, 1.13, 1.29, .002, .02, .003); pic(q, 'cctv', .1, .195, V(-.19, 1.425, .004));
  q.rbox('coA', .05, W - .05, 0, .016, -.24, .06, .004); for(let z = -.21; z < .05; z += .028) q.rbox('coA', .06, W - .06, .014, .022, z, z + .012, .003); q.span('gbK', .05, W - .05, .001, .012, .06, .075);
  q.rbox('rubber', .3, W + .08, .002, .014, .2, 1.0, .005); const m = (x0, x1) => pic(q, 'mat', x1 - x0, .78, V((x0 + x1) / 2, .0146, .6), Q(-PI / 2, 0, 0)); m(.31, W / 2 + .19); m(W / 2 + .19, W + .07);
  q.rbox('dark', W / 2 - .28, W / 2 + .26, dh + .06, dh + .11, -.2, -.14, .006); q.rod('gbRL', V(W / 2 - .2, dh + .085, -.14), V(W / 2 - .2, dh + .085, -.136), .007, 10); q.rod('dark', V(W / 2, dh + .01, .03), V(W / 2, dh + .01, .05), .016, 16);   // ชุดแม่เหล็กไฟฟ้าเหนือบาน
  q.end(g);
}

/** โถงและทางเดินชั้น 1 (ระดับจริง)  d = {x0,xj,x1, za,zb,zc, fl, yc, doorsS, doorsN, hallN}
 *   x0 = หลังประตู, xj = ผิวผนังช่องบันได, x1 = ผนังปลายทางเดิน / za = ผนังใต้, zb = ผนังเหนือของโถง, zc = ผนังเหนือของทางเดิน / xv, zv = ผนังทึบข้างประตู, xw, zw = ผิวผนังที่ยื่นออกมาทางใต้ของทางเดิน / doors* = [[x0,x1]] ช่องประตูบนผนัง */
export function buildHall({ TF, extin }, root, d){
  const { xv, zv, x0, xj, x1, za, zb, zc, zw, xw, fl, yc, doorsS, doorsW, doorsN, hallN } = d, q = TF.begin(), flat = (m, a, b, c, e, y, up) => q.put(m, new THREE.PlaneGeometry(b - a, e - c), V((a + b) / 2, y, (c + e) / 2), Q(up ? -PI / 2 : PI / 2, 0, 0));
  // พื้นแกรนิตขัดเงา ฝ้าเรียบ
  flat('qhF', x0, xj, za, zb, fl + .018, 1); flat('qhF', xj, x1, za, zc, fl + .018, 1); flat('qhC', x0, xj, za, zb, yc, 0); flat('qhC', xj, x1, za, zc, yc, 0);
  // บัวพื้นสีเทาเข้ม เว้นช่องประตู
  const skirt = (a, b, z, s, D) => { let u = a; for(const [c, e] of [...D, [b, b]]){ if(c - u > .02){ q.span('qhK', u, c, fl + .016, fl + .13, Math.min(z, z + s * .012), Math.max(z, z + s * .012)); } u = e; } };
  skirt(xv, xw, za, 1, doorsS); skirt(xw - .012, x1, zw, 1, doorsW); q.span('qhK', xw - .012, xw, fl + .016, fl + .13, za, zw); q.span('qhK', xv, xv + .012, fl + .016, fl + .13, za, zv); q.span('qhC', xv, xv + .004, fl, yc, za, zv); skirt(x0, xj, zb, -1, hallN); skirt(xj, x1, zc, -1, doorsN); q.span('qhK', xj - .012, xj, fl + .016, fl + .13, zc, zb); q.span('qhK', x1 - .032, x1 - .02, fl + .016, fl + .13, zw, zc);
  // วงกบสีเทาน้ำเงินรอบช่องประตูในทางเดิน (ติดผิวผนัง ไม่ลดความกว้างช่อง)
  for(const [D, z, s] of [[doorsS, za, 1], [doorsW, zw, 1], [doorsN, zc, -1]]) for(const [a, b] of D){ const c = Math.min(z, z + s * .016), e = Math.max(z, z + s * .016); q.span('qhJ', a - .055, a, fl + .016, fl + 2.25, c, e); q.span('qhJ', b, b + .055, fl + .016, fl + 2.25, c, e); q.span('qhJ', a, b, fl + 2.2, fl + 2.25, c, e); }
  // โคมตะแกรง ดาวน์ไลต์ หัวจ่ายแอร์ หัวสปริงเกลอร์ เครื่องตรวจจับควัน
  for(const z of HALL.sz) for(let i = 0; i < HALL.sx[2]; i++){ const x = HALL.sx[0] + i * HALL.sx[1]; q.put('qhL', new THREE.PlaneGeometry(.59, .59), V(x, yc - .008, z), Q(PI / 2, 0, 0)); for(const [a, b, c, e] of [[-.315, .315, -.315, -.293], [-.315, .315, .293, .315], [-.315, -.293, -.293, .293], [.293, .315, -.293, .293]]) q.span('white', x + a, x + b, yc - .014, yc, z + c, z + e); }
  for(let i = 0; i < HALL.dx[2]; i++){ const x = HALL.dx[0] + i * HALL.dx[1], z = HALL.dz; q.rod('white', V(x, yc, z), V(x, yc - .012, z), .085, 24); q.rod('qhD', V(x, yc - .011, z), V(x, yc - .014, z), .066, 22); if(i % 2) q.rod('dark', V(x + 1.1, yc, z), V(x + 1.1, yc - .03, z), .018, 12); else q.rod('ivory', V(x + 1.1, yc, z + .5), V(x + 1.1, yc - .035, z + .5), .055, 20, .045); }
  for(const x of [HALL.sx[0] + 1.55, HALL.sx[0] + 7.75]){ const z = (HALL.sz[0] + HALL.sz[1]) / 2; pic(q, 'air', .5, .5, V(x, yc - .01, z), Q(PI / 2, 0, 0)); q.rod('ivory', V(x + .75, yc, z), V(x + .75, yc - .04, z), .06, 22, .048); for(const s of [-1, 1]){ q.rod('dark', V(x, yc, z + s * 1.3), V(x, yc - .02, z + s * 1.3), .03, 14); q.rod('dark', V(x, yc - .02, z + s * 1.3), V(x, yc - .05, z + s * 1.3), .01, 8); q.rod('zinc', V(x, yc - .05, z + s * 1.3), V(x, yc - .054, z + s * 1.3), .022, 12); } }
  // ผนังปลายทางเดิน: ผิวขาว กรอบป้ายถังดับเพลิง
  q.span('qhC', x1 - .02, x1, fl, yc, za, zc); q.end(root);
  const zm = (zw + zc) / 2; { const g = face(root, x1 - .022, fl, zm, -PI / 2), k = TF.begin(); pic(k, 'fire', .26, .26, V(0, 1.72, .004)); k.end(g); extin(root, x1 - .022, fl + .62, zm, -PI / 2, { hang: true }); }
  // หน้าผนังที่ยื่นออกมา (หันไปทางประตูทางเข้า): ป้าย 1 Floor และผังชั้น
  { const g = face(root, xw, fl, za + .02, -PI / 2), k = TF.begin(); k.rbox('white', .42, .66, 1.63, 1.96, 0, .008, .002); pic(k, 'one', .235, .325, V(.54, 1.795, .0095)); pic(k, 'plan', .46, .255, V(.54, 1.46, .004)); k.rbox('ivory', .86, .94, 1.08, 1.2, 0, .012, .004); k.end(g); }
  // กล้องวงจรปิดต้นทางเดิน และกระดิ่งเตือนไฟไหม้บนผนังใต้
  { const k = TF.begin(), x = xw + 1.5, y = fl + 2.75, z = zw; k.rbox('dark', x - .04, x + .04, y - .05, y + .05, z, z + .03, .006); k.rod('dark', V(x, y, z + .03), V(x, y - .04, z + .13), .012, 10); k.rod('gbK', V(x + .09, y - .05, z + .15), V(x - .1, y - .08, z + .17), .038, 18); k.rod('dark', V(x - .1, y - .08, z + .17), V(x - .112, y - .082, z + .1713), .03, 18); k.wire('gbK', [V(x, y - .05, z + .012), V(x + .05, y - .22, z + .03), V(x + .1, y - .12, z + .09), V(x + .08, y - .05, z + .15)], .006, 20);
    const b = xj - 4.6; k.rbox('coX', b - .07, b + .07, fl + 2.08, fl + 2.22, za, za + .05, .006); k.rod('coX', V(b, fl + 2.15, za + .05), V(b, fl + 2.15, za + .1), .062, 24, .05); k.rod('dark', V(b, fl + 2.15, za + .1), V(b, fl + 2.15, za + .104), .012, 12); k.end(root); }
  // รถเข็นพื้นเรียบมีถาดดำซ้อน จอดชิดมุมผนัง
  { const g = face(root, xj - .62, fl + .018, zb - .42, .07), k = TF.begin(), r = seq(77); k.rbox('ivory', -.45, .45, .17, .2, -.28, .28, .01); for(const a of [-.36, .36]) for(const b of [-.21, .21]){ k.rod('rubber', V(a, .065, b - .018), V(a, .065, b + .018), .065, 20); k.rod('zinc', V(a, .065, b - .02), V(a, .065, b + .02), .025, 12); k.span('zinc', a - .03, a + .03, .12, .17, b - .035, b + .035); for(const s of [-1, 1]) k.span('zinc', a - .012, a + .012, .05, .13, b + s * .03 - .003, b + s * .03 + .003); }
    k.wire('ivory', [V(-.43, .19, -.23), V(-.45, .78, -.23), V(-.455, .86, -.15), V(-.455, .87, 0), V(-.455, .86, .15), V(-.45, .78, .23), V(-.43, .19, .23)], .014, 40); k.rod('ivory', V(-.443, .5, -.23), V(-.443, .5, .23), .011, 10);
    for(let i = 0; i < 9; i++){ const a = (r() - .5) * .02, b = (r() - .5) * .016, y = .2 + i * .058; k.rbox('gbK', -.3 + a, .36 + a, y, y + .034, -.24 + b, .24 + b, .005); k.rbox('dark', -.315 + a, .375 + a, y + .034, y + .052, -.255 + b, .255 + b, .005); for(const x of [-.2, 0, .2]) k.span('dark', x + a - .05, x + a + .05, y + .008, y + .026, .24 + b, .2415 + b); } k.rbox('enC', -.31, .37, .722, .734, -.25, .25, .003); k.end(g); }
}
