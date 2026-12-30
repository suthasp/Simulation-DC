// Mobile Generator 1000 kVA (Alanta Power) แบบตู้เก็บเสียง: ฐานเหล็กถังน้ำมันในตัว ผนังแผ่นพับขอบมน ประตูบานคู่มีช่องตะแกรงเจาะรู ช่องคอนโทรล ท่อไอเสียบนหลังคา และพลาสติกใสคลุมผูกเชือก
//   แต่ละด้านสร้างในแกนของตัวเอง: u = ระยะตามด้าน, y = สูงจากพื้นโลก, +z = ออกนอกตู้
import * as THREE from 'three';
import { alantaLogo } from './gen8';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), Z = V(0, 0, 1), Y = V(0, 1, 0);

// ลาย: แผ่นเจาะรู (1 ลาย = .16 ม.) และรอยยับพลาสติก
export const perfCanvas = (cv) => cv(256, 256, (g, w) => { g.fillStyle = '#e8e9e5'; g.fillRect(0, 0, w, w); for(let j = 0; j < 8; j++) for(let i = 0; i < 8; i++){ const x = i * 32 + 16, y = j * 32 + 16; g.fillStyle = '#fbfbf9'; g.beginPath(); g.arc(x, y + 2, 11.5, 0, 7); g.fill(); g.fillStyle = '#26292b'; g.beginPath(); g.arc(x, y, 10.5, 0, 7); g.fill(); } });
export const filmCanvas = (cv) => cv(512, 512, (g, w) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, 0, w, w); g.lineCap = 'round';
  for(let i = 0; i < 46; i++){ const x = r() * w, y = r() * w, a = PI / 2 + (r() - .5) * (r() < .75 ? .6 : 2.4), l = 60 + r() * 190, b = (r() - .5) * 60, W = 5 + r() * 16, al = .025 + r() * .045;   // รอยยับนุ่ม: ซ้อนเส้นกว้างไปแคบให้ขอบจาง
    for(const [k, m] of [[1, 1], [.6, 1], [.3, 1.2], [.1, 1.8]]){ g.strokeStyle = `rgba(255,255,255,${al * m})`; g.lineWidth = W * k; for(const ox of [-w, 0, w]) for(const oy of [-w, 0, w]){ g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l / 2 + b, y + oy + Math.sin(a) * l / 2, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); } } } });

// เส้นรอบตู้มุมมน: คืนจุด [x, z] และทิศออก
function around(hx, hz, r, t){ const a = 2 * (hx - r), b = 2 * (hz - r), c = PI * r / 2, L = 2 * a + 2 * b + 4 * c; let s = t * L; const seg = [[a, 0], [b, 1], [a, 2], [b, 3]]; for(const [l, k] of seg){ const nx = [0, 1, 0, -1][k], nz = [1, 0, -1, 0][k], tx = nz, tz = -nx, H = k % 2 ? hx : hz, K = l / 2; if(s <= l) return [nx * H + tx * (s - K), nz * H + tz * (s - K), nx, nz]; s -= l; if(s <= c){ const f = s / r, cx = nx * (H - r) + tx * K, cz = nz * (H - r) + tz * K, dx = nx * Math.cos(f) + tx * Math.sin(f), dz = nz * Math.cos(f) + tz * Math.sin(f); return [cx + dx * r, cz + dz * r, dx, dz]; } s -= c; } return around(hx, hz, r, 0); }

// พลาสติกใสคลุมทั้งตู้: ด้านข้างเป็นริ้ว ชายล่างรวบเข้าหาฐาน หลังคาตึงมีรอยยับ
function film(hx, hz, y0, y1){
  const N = 200, P = [], U = [], I = [], per = 4 * (hx + hz), fold = (t, k) => Math.sin(t * 2 * PI * 31 + k) * .5 + Math.sin(t * 2 * PI * 53 + 1.7 * k) * .3 + Math.sin(t * 2 * PI * 17 + 2.1) * .4, side = 9, top = 6;
  for(let j = 0; j <= side + top; j++) for(let i = 0; i <= N; i++){ const t = i / N, [x, z, nx, nz] = around(hx, hz, .07, t % 1); if(j <= side){ const v = j / side, tie = Math.exp(-(((v - .1) / .07) ** 2)), o = .045 + .016 * fold(t, v * 1.5) * (1.15 - v * .8) - .03 * tie; P.push(x + nx * o, y0 + (y1 - y0) * v + (j ? 0 : .025 * fold(t, 3)), z + nz * o); U.push(t * per / 1.4, (y1 - y0) * v / 1.4); }
    else { const f = 1 - (j - side) / top, h = .13 * Math.pow(1 - f, .5) + .008 * Math.sin(x * f * 9 + z * f * 5) * (1 - f); P.push(x * f + nx * .045 * f, y1 + h, z * f + nz * .045 * f); U.push(x * f / 1.4, z * f / 1.4); } }
  const w = N + 1; for(let j = 0; j < side + top; j++) for(let i = 0; i < N; i++){ const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/** x0..x1, z0..z1 = ตัวตู้, floor = ผิวไม้อัด, yb = ใต้ฐาน, ys = ขอบล่างตู้, yt = ขอบบนตู้ ; ปลาย z1 = ด้านบันได, +x = ทางเดินชิดตึก */
export function buildMobileGen({ TF, cv, decal, danger }, root, { x0, x1, z0, z1, floor, yb, ys, yt }){
  const L = z1 - z0, W = x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = W / 2, hz = L / 2;
  const frame = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); return g; };
  const logo = alantaLogo(cv), kva = cv(512, 128, (c, w, h) => { c.fillStyle = '#1d2b55'; c.font = '900 92px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1000 kVA', w / 2, h / 2 + 4, w - 16); });
  const ear = cv(256, 320, (c, w, h) => { c.fillStyle = '#f7f7f3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c4fa0'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#1c4fa0'; c.beginPath(); c.arc(128, 116, 92, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 122, 42, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 13; c.beginPath(); c.arc(128, 116, 58, PI, 0); c.stroke(); c.fillRect(60, 104, 24, 46); c.fillRect(172, 104, 24, 46); c.fillStyle = '#1c4fa0'; c.textAlign = 'center'; c.font = '700 27px Arial'; c.fillText('EAR PROTECTION', 128, 252, 232); c.fillText('REQUIRED', 128, 286); });
  const ctrl = cv(512, 400, (c, w, h) => { c.fillStyle = '#2a2e31'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9cdce'; c.fillRect(40, 34, 432, 236); c.fillStyle = '#16232a'; c.fillRect(66, 58, 236, 150); c.fillStyle = '#6fd0c2'; c.font = '600 26px monospace'; ['STANDBY', '400 / 230 V', '50.0 Hz', 'FUEL 92 %'].forEach((t, i) => c.fillText(t, 80, 92 + i * 34)); ['#3aa655', '#c8202a', '#e2b616', '#2f6db5', '#777', '#777'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(345 + (i % 2) * 74, 84 + (i >> 1) * 60, 19, 0, 7); c.fill(); }); c.fillStyle = '#3a4044'; for(let i = 0; i < 5; i++) c.fillRect(72 + i * 46, 226, 34, 24); c.strokeStyle = '#d9dcdd'; c.lineWidth = 3; for(const x of [110, 200, 290]){ c.fillStyle = '#eceeed'; c.beginPath(); c.arc(x, 328, 34, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#c8202a'; c.beginPath(); c.moveTo(x, 342); c.lineTo(x - 14, 308); c.stroke(); c.strokeStyle = '#d9dcdd'; } });

  { const g = frame(cx, cz, 0), q = TF.begin(), eR = .045;
    // ไม้หมอน ฐานเหล็กรูปตัว I ถังน้ำมันในฐาน หูยก
    for(const z of [-hz + .5, 0, hz - .5]){ q.rbox('wood', -hx + .02, hx - .02, floor, yb, z - .1, z + .1, .008); }
    for(const s of [-1, 1]){ const x = s * (hx - .1); q.span('base', x - .07, x + .07, yb, yb + .014, -hz + .02, hz - .02); q.span('base', x - .07, x + .07, ys - .014, ys, -hz + .02, hz - .02); q.span('base', x - .008, x + .008, yb, ys, -hz + .02, hz - .02);
      for(let k = 0; k <= 8; k++) q.span('base', x - .066, x + .066, yb, ys, -hz + .1 + k * (L - .2) / 8 - .005, -hz + .1 + k * (L - .2) / 8 + .005);
      for(const z of [-hz + .34, hz - .34]){ q.rbox('base', s * (hx - .02) - .012, s * (hx - .02) + .012, yb + .02, ys - .02, z - .09, z + .09, .004); const a = s * (hx - .006); q.put('zinc', new THREE.TorusGeometry(.038, .011, 8, 18), V(a, (yb + ys) / 2, z), Q(0, PI / 2, 0)); q.rod('dark', V(a, (yb + ys) / 2, z), V(a + s * .003, (yb + ys) / 2, z), .028, 16); } }
    for(const s of [-1, 1]) q.rbox('base', -hx + .03, hx - .03, yb, ys, s * (hz - .03) - .01, s * (hz - .03) + .01, .004);
    q.rbox('base', -hx + .24, hx - .24, yb + .03, ys - .005, -hz + .06, hz - .06, .015);
    // ตัวตู้ + หลังคาลาดออกสองข้างมีชายน้ำหยด
    q.rbox('gw', -hx, hx, ys, yt, -hz, hz, eR); q.rbox('gwS', -hx - .004, hx + .004, ys - .002, ys + .05, -hz - .004, hz + .004, .01);
    const sh = new THREE.Shape(); sh.moveTo(-hx - .045, 0); sh.lineTo(hx + .045, 0); sh.lineTo(hx + .045, .028); sh.lineTo(.25, .062); sh.lineTo(-.25, .062); sh.lineTo(-hx - .045, .028); sh.closePath(); q.put('gw', new THREE.ExtrudeGeometry(sh, { depth: L + .09, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 2 }), V(0, yt - .004, -hz - .045));
    for(const z of [-hz + 1.6, 0, hz - 1.6]) q.put('gwS', new THREE.BoxGeometry(2 * hx + .06, .003, .035), V(0, yt + .061, z));   // แถบปิดรอยต่อแผ่นหลังคา
    for(const s of [-1, 1]) for(let k = 0; k <= 12; k++) q.nut(V(s * (hx - .03), yt + .03, -hz + .12 + k * (L - .24) / 12), Y, .008);
    for(const x of [-1, 1]) for(const z of [-1, 1]) q.lug('gw', x * (hx - .32), yt + .05, z * (hz - .62), .034);
    // ช่องเป่าลมหม้อน้ำบนหลังคา และปลายท่อไอเสียมีฝากันฝน
    { const a = -hz + .18, b = -hz + 1.18; q.span('dark', -.72, .72, yt + .05, yt + .066, a, b); for(const [m, n, o, r] of [[-.76, .76, a - .04, a + .01], [-.76, .76, b - .01, b + .04], [-.76, -.71, a, b], [.71, .76, a, b]]) q.rbox('gw', m, n, yt + .05, yt + .09, o, r, .005); for(let z = a + .05; z < b; z += .048) q.span('gwS', -.71, .71, yt + .066, yt + .08, z - .004, z + .004); for(const x of [-.36, 0, .36]) q.span('gwS', x - .006, x + .006, yt + .064, yt + .078, a, b); }
    { const p = V(.35, yt + .05, .95); q.rbox('zinc', p.x - .17, p.x + .17, p.y, p.y + .018, p.z - .17, p.z + .17, .004); q.rod('zinc', p, V(p.x, p.y + .07, p.z), .1, 22); q.rod('dark', V(p.x, p.y + .07, p.z), V(p.x, p.y + .0712, p.z), .092, 22); q.put('zinc', new THREE.CylinderGeometry(.112, .112, .006, 22), V(p.x, p.y + .086, p.z + .005), Q(-.14, 0, 0)); for(const x of [-.14, .14]) for(const z of [-.14, .14]) q.nut(V(p.x + x, p.y + .018, p.z + z), Y, .009); }
    q.end(g); }

  // แผ่นตะแกรงเจาะรูในกรอบมีหมุด: กลาง (u, y)
  const perf = (q, u, y, w, h, z = 0) => { q.span('dark', u - w / 2, u + w / 2, y - h / 2, y + h / 2, z - .002, z + .001); const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for(let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / .16, uv.getY(i) * h / .16); q.put('perf', g, V(u, y, z + .0025)); const f = .02; for(const [a, b, c, e] of [[u - w / 2 - f, u + w / 2 + f, y + h / 2, y + h / 2 + f], [u - w / 2 - f, u + w / 2 + f, y - h / 2 - f, y - h / 2], [u - w / 2 - f, u - w / 2, y - h / 2, y + h / 2], [u + w / 2, u + w / 2 + f, y - h / 2, y + h / 2]]) q.rbox('gw', a, b, c, e, z - .002, z + .009, .003);
    q.rivets('zinc', [-1, 1].flatMap((a) => [-1, 0, 1].map((b) => V(u + b * (w / 2 + f / 2), y + a * (h / 2 + f / 2), z + .009))), Z, .005); };
  const seam = (q, u) => { q.span('dark', u - .002, u + .002, ys + .05, yt - .01, -.001, .0012); q.rivets('gwS', [...Array(9)].flatMap((_, k) => [V(u - .03, ys + .12 + k * (yt - ys - .2) / 8, 0), V(u + .03, ys + .12 + k * (yt - ys - .2) / 8, 0)]), Z, .007); };

  // ปลายตู้สองด้าน
  for(const s of [1, -1]){ const g = frame(cx, s > 0 ? z1 : z0, s > 0 ? 0 : PI), q = TF.begin(); for(const y of [yt - .32, yt - .66]) for(let i = -1; i < 2; i++) perf(q, i * .67, y, .54, .22);
    q.span('dark', -hx + .06, hx - .06, yt - .862, yt - .858, -.001, .0012);
    if(s > 0){ q.span('dark', -.756, .756, ys + .094, yt - .934, -.001, .003); q.rbox('gw', -.75, .75, ys + .1, yt - .94, 0, .016, .006); q.rivets('zinc', [-1, 1].flatMap((a) => [0, 1, 2, 3, 4].map((k) => V(a * .72, ys + .16 + k * (yt - ys - 1.16) / 4, .016))), Z, .008); for(const x of [-.32, .32]) q.rbox('dark', x - .07, x + .07, 1.12, 1.15, .014, .05, .008); }   // แผ่นบริการถอดได้มีมือจับ
    else for(let k = 0; k < 11; k++) q.put('gw', new THREE.BoxGeometry(1.5, .11, .004), V(0, ys + .185 + k * .116, .022), Q(-.42, 0, 0)), k || (q.span('dark', -.75, .75, ys + .13, yt - .93, -.001, .002), q.rbox('gw', -.79, -.75, ys + .1, yt - .9, 0, .05, .005), q.rbox('gw', .75, .79, ys + .1, yt - .9, 0, .05, .005), q.rbox('gw', -.79, .79, yt - .93, yt - .89, 0, .05, .005));   // เกล็ดลมเข้า
    q.end(g); if(s > 0) decal(g, danger, .2, .2, .55, 1.36, .018); }

  // ด้านยาว: ประตูบานคู่ แถบยางเข้มแบ่งช่อง ช่องคอนโทรล (ฝั่งทางเดิน) ช่องเติมน้ำมัน
  for(const s of [1, -1]){
    const g = frame(s > 0 ? x1 : x0, s > 0 ? z1 : z0, s > 0 ? PI / 2 : -PI / 2), q = TF.begin(), a = s > 0 ? L - 3.9 : 1.6, b = a + 2.3, m = (a + b) / 2, c = ys + .1, e = yt - .1;
    for(const u of [a - .14, b + .14]) q.rbox('dark', u - .022, u + .022, ys + .06, yt - .05, -.004, .012, .006);
    for(const h of [-1, 1]){ const p = h < 0 ? a : m + .003, o = h < 0 ? m - .003 : b; q.span('dark', p - .006, o + .006, c - .006, e + .006, -.002, .004); q.rbox('gw', p, o, c, e, 0, .026, .01);
      const u = (p + o) / 2; for(const y of [ys + .38, ys + .93, ys + 1.48, ys + 1.93]) perf(q, u + h * .12, y, .42, .24, .026);
      const E = h < 0 ? p : o; for(const y of [c + .2, (c + e) / 2, e - .2]){ q.rod('zinc', V(E, y - .055, .024), V(E, y + .055, .024), .0125, 12); q.rbox('zinc', E - h * .035 - .035, E - h * .035 + .035, y - .038, y + .038, .024, .031, .002); for(const k of [-.02, .02]) q.nut(V(E - h * .045, y + k, .031), Z, .006); }
      const H = m + h * .13, hy = 1.62; q.rbox('dark', H - .048, H + .048, hy - .075, hy + .075, .022, .032, .01); q.rbox('zinc', H - .032, H + .032, hy - .058, hy + .03, .03, .042, .007); q.rod('zinc', V(H, hy + .052, .03), V(H, hy + .052, .037), .011, 12); q.span('dark', H - .0015, H + .0015, hy + .046, hy + .058, .037, .0378); }
    for(const u of s > 0 ? [b + .16 + (L - b - .16) / 2] : [.75, b + .16 + (L - b - .16) / 2]) seam(q, u);
    q.rivets('gwS', [...Array(20)].map((_, k) => V(.12 + k * (L - .24) / 19, yt - .035, 0)), Z, .007);
    if(s > 0){ // ช่องคอนโทรลมีบานกระจก ปุ่มหยุดฉุกเฉิน กล่องขั้วสายออก
      q.span('dark', .47, 1.33, 1.12, 1.88, -.001, .003); q.rbox('gw', .476, 1.324, 1.126, 1.874, 0, .02, .008); q.rbox('dark', .6, 1.2, 1.28, 1.76, .016, .03, .016); for(const y of [1.25, 1.75]) q.rod('zinc', V(1.326, y - .04, .02), V(1.326, y + .04, .02), .01, 10); q.rbox('zinc', .505, .56, 1.45, 1.56, .018, .03, .006); q.rod('dark', V(.532, 1.505, .03), V(.532, 1.505, .036), .012, 12);
      q.rbox('yellow', .24, .36, 1.44, 1.56, 0, .016, .006); q.rod('dark', V(.3, 1.5, .016), V(.3, 1.5, .034), .022, 16); q.rod('red', V(.3, 1.5, .034), V(.3, 1.5, .05), .036, 20, .033);
      q.span('dark', .37, 1.43, ys + .114, .936, -.001, .003); q.rbox('gw', .376, 1.424, ys + .12, .93, 0, .03, .008); q.rivets('zinc', [.41, .65, .9, 1.15, 1.39].flatMap((u) => [V(u, ys + .15, .03), V(u, .9, .03)]), Z, .008); }
    else { const u = b + .55, y = ys + .42; q.span('dark', u - .13, u + .13, y - .13, y + .13, -.001, .003); q.rbox('gw', u - .125, u + .125, y - .125, y + .125, 0, .014, .006); q.rod('zinc', V(u, y, .014), V(u, y, .05), .05, 20); q.rod('red', V(u, y, .05), V(u, y, .064), .056, 20); q.rbox('red', u - .045, u + .045, y - .008, y + .008, .06, .078, .004); }   // ฝาเติมน้ำมัน
    q.valve(V(b + .9, yb + .12, -.03), Z); q.ground(V(a - .5, yb + .16, -.02), Z, floor, V(0, 0, .02)); q.end(g);
    decal(g, danger, .2, .2, a - .14 - .2 + (s > 0 ? 0 : -.05), 2.08, .003); decal(g, ear, .16, .2, b + .34, 1.95, .003);
    if(s > 0){ decal(g, logo, .92, .48, .86, yt - .4, .002); decal(g, kva, .48, .12, 5.44, yt - .32, .002); decal(g, ctrl, .54, .42, .9, 1.52, .0312); } else decal(g, kva, .48, .12, 5.44, yt - .32, .002);
  }

  // พลาสติกใสคลุมและเชือกแดงผูกรอบชายล่าง โยงลงไม้หมอน
  { const g = frame(cx, cz, 0), q = TF.begin(), y0 = ys + .02, y1 = yt + .055, yr = y0 + (y1 - y0) * .1; q.put('film', film(hx, hz, y0, y1));
    const P = []; for(let i = 0; i <= 320; i++){ const [x, z, nx, nz] = around(hx, hz, .07, (i / 320) % 1); P.push(V(x + nx * .04, yr + .012 * Math.sin(i * .26), z + nz * .04)); } q.put('rope', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 320, .009, 5));
    for(const x of [-1, 1]) for(const z of [-hz + .5, hz - .5]){ const X = x * (hx + .045); q.wire('rope', [V(X, yr, z), V(X + x * .012, yr - .12, z + .02), V(X, yb + .02, z + .03), V(x * (hx - .03), yb - .03, z + .02)], .008, 16); q.put('rope', new THREE.TorusGeometry(.02, .008, 6, 12), V(X + x * .008, yr - .025, z), Q(0, PI / 2, 0)); q.wire('rope', [V(X + x * .01, yr, z), V(X + x * .02, yr - .06, z - .04), V(X + x * .012, yr - .16, z - .05)], .007, 10); }
    q.end(g); }
}
