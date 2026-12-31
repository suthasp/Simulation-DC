// ด้านข้างอาคาร MSC ฝั่งทิศตะวันตก (ถนนข้าง TR7/TR8) แบบรูปถ่าย เรียงจากมุมหลัง TR8 ไปทางลานจอด:
//   เสามุมกว้าง → 4 ช่องเสา (ชั้นล่าง: ประตูเหล็กคู่ / กรงถังแดง / เกล็ด 2 ช่อง  ชั้น 2–3: เกล็ด  ชั้น 4: ระเบียงเปิดมีท่อลม)
//   → แผงเกล็ดยื่นสูงตลอดความสูงตึก 3 แถบ → ผนังทึบมีหน้าต่างแคบ   พิกัดกลุ่มอาคาร (เมตร) ระดับจริงหลังยกอาคาร   ชื่อวัสดุ = คีย์ใน TFM
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
/** แผ่นลายคราบ: ry = PI/2 หันทิศตะวันตก, PI หันทิศใต้ */
const skin = (q, m, w, h, p, ry = PI / 2, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => { const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, u0 + U.getX(i) * (u1 - u0), v0 + U.getY(i) * (v1 - v0)); q.put(m, g, p, Q(0, ry, 0)); };

/** ราดำเป็นปื้นบนปูน (พื้นใส ขอบจาง) */
export const moldCanvas = (cv) => cv(512, 512, (c, w, h) => { let s = 7331; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; c.clearRect(0, 0, w, h);
  for(let k = 0; k < 7; k++){ const x = r() * w, y = h * (.3 + r() * .4), R = 40 + r() * 70; for(let i = 0; i < 420; i++){ const a = r() * 6.283, d = Math.sqrt(-Math.log(1 - r() * .97)) * R * .6, W = 1 + r() * r() * 9; c.fillStyle = `rgba(74,84,86,${.08 + r() * .3})`; c.fillRect(x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * .8, W * (1 + r()), W * .7); } } });

/** แผงเกล็ดอลูมิเนียม: u = แกนนอน, หน้าแผงหันไป +w   ax 'x' = หันทิศตะวันตก (u = z), 'z' = หันทิศใต้ (u = x)   mid = ระดับคานแบ่ง, n = จำนวนช่องแนวนอน */
function louver(q, ax, a, b, y0, y1, w, { n = 3, mid = null, pitch = .125, fw = .03 } = {}){
  const west = ax === 'x', s = west ? 1 : -1, S = (m, u0, u1, c, d, w0, w1) => { const [e, g] = [Math.min(w + s * w0, w + s * w1), Math.max(w + s * w0, w + s * w1)]; west ? q.span(m, e, g, c, d, u0, u1) : q.span(m, u0, u1, c, d, e, g); }, c = (a + b) / 2;
  S('coD', a, b, y0, y1, -.06, -.05); const L = b - a - .04;
  for(let y = y0 + .09; y < y1 - .05; y += pitch) if(mid === null || Math.abs(y - mid) > .06) q.put('wsL', west ? new THREE.BoxGeometry(.1, .008, L) : new THREE.BoxGeometry(L, .008, .1), west ? V(w + .03, y, c) : V(c, y, w - .03), west ? Q(0, 0, -.66) : Q(-.66, 0, 0));
  for(let i = 0; i <= n; i++){ const u = a + (b - a) * i / n; S('wsF', Math.max(a, u - fw), Math.min(b, u + fw), y0, y1, 0, .1); } for(const y of [y0 + fw, y1 - fw, ...(mid === null ? [] : [mid])]) S('wsF', a, b, y - fw, y + fw, 0, .104); }

/** ราวระเบียงเหล็กซี่นอน */
function rail(q, ax, a, b, y, w){ const west = ax === 'x', S = (u0, u1, c, d, t) => west ? q.span('coT', w - t, w + t, c, d, u0, u1) : q.span('coT', u0, u1, c, d, w - t, w + t); for(let i = 0; i < 7; i++) S(a, b, y + .1 + i * .125, y + .135 + i * .125, .011); S(a, b, y + .97, y + 1.02, .025); const n = Math.max(1, Math.round((b - a) / .95)); for(let i = 0; i <= n; i++){ const u = a + .02 + (b - a - .04) * i / n; S(u - .02, u + .02, y, y + .98, .02); } }

/** ท่อลมสี่เหลี่ยมสังกะสีสีเทาเข้ม มีหน้าแปลนรัดเป็นช่วง */
function duct(q, x0, x1, z0, z1, y0, y1){ q.span('wsD', x0, x1, y0, y1, z0, z1); for(let y = y0 + .35; y < y1; y += .72) q.span('coK', x0 - .025, x1 + .025, y - .02, y + .02, z0 - .025, z1 + .025); }

/** d = {xw: ผนังในหลังเกล็ด, ex: ผิวนอก, sx: ผนังเว้าหลัง TR, s0: มุมผนัง, ZN: ปลายทิศเหนือ, d: ระยะเสา, nb: จำนวนช่องเสา, cp: ขอบเสามุม (นับจาก s0), f, UP, H: ขอบกันตก, yf: ระดับชาน, gate: ช่องทางเดิน, cz: จุดเริ่มกันสาด} */
export function buildWest({ TF }, p, { xw, ex, sx, s0, ZN, d, nb, cp, f, UP, H, yf, gate, cz }){
  const q = TF.begin(), lo = (k) => k * f + .45 + UP, hi = (k) => (k + 1) * f - .4 + UP, zE = s0 + nb * d, A = (i) => i ? s0 + i * d + .45 : s0 + cp, B = (i) => s0 + (i + 1) * d - .45;
  const joint = (y, a, b) => q.span('wsJ', ex, ex + .005, y - .009, y + .009, a, b), vj = (z, a, b) => q.span('wsJ', ex, ex + .005, a, b, z - .008, z + .008);

  // เสามุมกว้างสองแผ่น และช่องเสา
  q.span('coW', ex - .36, ex - .002, 0, H - .02, s0 + .44, s0 + cp);
  for(let i = 0; i < nb; i++){ const a = A(i), b = B(i), w = b - a, c = (a + b) / 2;
    for(let k = 0; k < 4; k++){ const y0 = lo(k), y1 = hi(k);
      if(k){ skin(q, 'mfS', w, .85, V(ex - .096, y0 - .425, c), PI / 2, i * .37 + k * .21, i * .37 + k * .21 + w / 4, .1, 1); q.span('wsJ', ex - .1, ex - .094, y0 - .74, y0 - .7, a, b); q.span('coW', ex - .12, ex - .03, y0 - .06, y0, a, b); }   // คานหน้า: ร่องและคราบน้ำไหล
      if(k === 1 || k === 2) louver(q, 'x', a, b, y0, y1, ex - .36, { mid: y0 + (y1 - y0) * .27 });
      if(!k && i > 1){ louver(q, 'x', a, b, 1.3, y1, ex - .36, { pitch: .15 }); skin(q, 'mfS', w, 1.1, V(ex - .096, .72, c), PI / 2, i * .3, i * .3 + w / 4, .1, 1); }
      if(k === 3){ rail(q, 'x', a, b, y0, ex - .2); skin(q, 'mfR', w, y1 - y0, V(xw + .035, (y0 + y1) / 2, c));
        if(i < 3){ duct(q, xw + .06, ex - .5, a + .12, a + w * .56, y0, y1); duct(q, xw + .06, ex - .72, a + w * .64, b - .1, y0, y1); }
        else { const R = .3; q.wire('alu', [V(xw + .35, y1 - .3, a - .1), V(xw + .4, y1 - .75, a + .9), V(xw + .45, y1 - 1.35, b - .9), V(xw + .45, y1 - 1.7, b + .1)], R, 40); q.wire('alu', [V(xw + .35, y0 + .9, a - .1), V(xw + .4, y0 + .7, c), V(xw + .4, y0 + .45, b + .1)], .22, 40); } } } }
  for(let i = 0; i <= nb; i++){ const a = i ? s0 + i * d - .45 : s0, b = i ? s0 + i * d + .45 : s0 + cp, z = (a + b) / 2, u = (i * .29) % 1; skin(q, 'coG', b - a, H, V(ex + .008, H / 2, z), PI / 2, u, u + .22); for(let y = 1.5; y < H; y += 1.22) joint(y, a, b); if(!i) vj(z, 1.5, H - .3);
    skin(q, 'mfT', b - a, 5, V(ex + .009, i % 2 ? 7 : 9.4, z), PI / 2, u, u + .16, .1, .5); skin(q, 'mfS', b - a, 1.2, V(ex + .01, H - .6, z), PI / 2, u, u + .25, .1, 1); for(const y of [4.9, 9.2]) skin(q, 'wsM', b - a, 2.6, V(ex + .011, y + (i * 1.7) % 1.4, z), PI / 2, u, u + .5); }   // คราบราดำบนเสา
  for(let i = 0; i < nb; i++) skin(q, 'mfS', B(i) - A(i), 1.0, V(ex + .008, H - .5, (A(i) + B(i)) / 2), PI / 2, i * .23, i * .23 + .8, .1, 1);

  // ช่องล่าง 2 ช่องแรก: ฐานปูน ผนังเทาร่นเข้าไป เว้นช่องทางเดินจากทางลาดถึงประตู
  const zA = s0 + .45, zB = B(1); q.span('coW', xw, ex - .05, 0, yf, zA, zB); skin(q, 'coG', zB - zA, yf, V(ex - .044, yf / 2, (zA + zB) / 2), PI / 2, 0, .9, 0, .16); q.span('coC', xw, ex - .02, yf - .001, yf + .02, zA, zB);
  for(let i = 0; i < 2; i++){ const a = s0 + i * d + .45, b = B(i), h = hi(0) - yf; q.span('coQ', xw + .04, xw + .05, yf, yf + h, a, b); skin(q, i ? 'mfR' : 'coG', b - a, h, V(xw + .056, yf + h / 2, (a + b) / 2), PI / 2, i ? 0 : .2, i ? 1 : .6, i ? 0 : .2, i ? 1 : .5);
    for(const z of [a, b]) for(const [u, v, c] of (i && z === b) ? [[xw + .04, ex - .35, yf]] : [[gate.b, ex - .35, yf], [xw + .04, gate.a, yf], [gate.a, gate.b, gate.h]]) if(v > u) q.span('coQ', u, v, c, yf + h, z - (z === a ? 0 : .012), z + (z === a ? .012 : 0)); }
  // กรงตาข่ายเหล็กเก็บถังแดง (ช่องที่สอง)
  { const a = A(1), b = B(1), x = ex - .42, y1 = hi(0), c = a + (b - a) * .42; for(const z of [a + .03, c, b - .03]) q.rod('coT', V(x, yf, z), V(x, z === c ? yf + 2.15 : y1, z), .026, 10); for(const y of [yf + .06, yf + 1.05, yf + 2.15, yf + 2.75]) q.rod('coT', V(x, y, a), V(x, y, b), .02, 9);
    { const g = new THREE.PlaneGeometry(b - a, 2.1), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * 3.4, U.getY(i) * .7); q.put('fpM', g, V(x, yf + 1.1, (a + b) / 2), Q(0, PI / 2, 0)); }
    for(let j = 0; j < 2; j++) for(let k = 0; k < 5 - j; k++){ const z = b - .3 - k * .31 - j * .15, X = xw + .28 + j * .27; q.rod('red', V(X, yf + .03, z), V(X, yf + 1.38, z), .125, 18); q.put('red', new THREE.SphereGeometry(.125, 16, 8, 0, PI * 2, 0, PI / 2), V(X, yf + 1.38, z)); q.rod('zinc', V(X, yf + 1.48, z), V(X, yf + 1.62, z), .03, 10); q.rod('dark', V(X, yf + 1.62, z), V(X, yf + 1.65, z), .055, 12); }
    q.rod('coT', V(xw + .2, yf + 1.75, a + .2), V(xw + .2, yf + 1.75, b), .02, 8); }

  // ผิวผนังช่วงปลายทิศเหนือ: แผงเกล็ดยื่นสูงเต็มตึก 3 แถบ
  const P0 = zE + .62, PW = 2.35, PG = .5, yB = 1.5, yT = H + .12, seg = [yB, ...[1, 2, 3].map((k) => k * f + UP + .1), yT];
  for(let i = 0; i < 3; i++){ const a = P0 + i * (PW + PG), b = a + PW, w = ex + .24;
    for(let k = 0; k < 4; k++){ louver(q, 'x', a + .04, b - .04, seg[k] + .03, seg[k + 1] - .03, w, { pitch: .14 }); q.span('wsF', ex, w + .15, seg[k] - .03, seg[k] + .03, a, b); }
    q.span('wsF', ex, w + .15, yT - .03, yT + .03, a, b); for(const z of [a, b]) q.span('coA', ex - .02, w + .14, yB, yT, z - .02, z + .02); for(const y of [3.2, 7.4, 11.6, 15.8]) q.span('coT', ex, w + .02, y, y + .05, b, b + .06);
    q.span('coD', ex, ex + .004, yB - .22, yB, a, b); for(let j = 0; j < 2; j++) for(let n = 0; n < 9; n++) q.span('coD', ex, ex + .006, .72 + j * .1, .78 + j * .1, a + .35 + n * .19, a + .48 + n * .19);   // ช่องใต้แผง และอิฐช่องลมที่ฐาน
    skin(q, 'mfS', PW, .7, V(ex + .007, 1.0, (a + b) / 2), PI / 2, i * .4, i * .4 + .6, .1, 1); }
  // ผนังทึบระหว่างแผง และผนังมีหน้าต่างแคบ
  const zS = P0 + 3 * PW + 2 * PG; skin(q, 'coG', ZN - zE - .45, H, V(ex + .003, H / 2, (ZN + zE + .45) / 2), PI / 2, .05, 1.1); skin(q, 'mfT', ZN - zS, H, V(ex + .006, H / 2, (ZN + zS) / 2), PI / 2, .4, .72); for(let y = 1.5; y < H; y += 1.22) for(let i = 0; i < 2; i++) joint(y, P0 + i * (PW + PG) + PW, P0 + (i + 1) * (PW + PG));
  const wz = (zS + ZN) / 2 + .1, ww = .55; for(const k of [0, 1, 2, 3]){ const y0 = k ? k * f + UP + 1.0 : 1.5, y1 = y0 + 1.9;
    q.span('coD', ex, ex + .004, y0, y1, wz - ww, wz + ww); skin(q, 'wsG', 2 * ww, y1 - y0, V(ex + .012, (y0 + y1) / 2, wz)); for(const z of [wz - ww, wz, wz + ww]) q.span('wsF', ex, ex + .05, y0, y1, z - .028, z + .028); for(const y of [y0, y0 + .62, y1]) q.span('wsF', ex, ex + .055, y - .028, y + .028, wz - ww - .028, wz + ww + .028);
    q.span('coW', ex, ex + .07, y0 - .09, y0 - .03, wz - ww - .06, wz + ww + .06); skin(q, 'mfS', 2 * ww, .9, V(ex + .01, y0 - .54, wz), PI / 2, k * .3, k * .3 + .3, .1, 1); for(const y of [y0 - .1, y1 + .06]){ joint(y, zS, wz - ww - .06); joint(y, wz + ww + .06, ZN); if(y > y1) joint(y, wz - ww - .06, wz + ww + .06); } }
  // ขอบกันตกยกสูงเหนือผนังหน้าต่าง และโครงเหล็กบนดาดฟ้า
  { const a = zS + .1, y = H + 1.15; q.span('coW', ex - .3, ex, H - .02, y, a, ZN); skin(q, 'mfS', ZN - a, 1.1, V(ex + .006, y - .55, (a + ZN) / 2), PI / 2, 0, .8, .1, 1); joint(H, a, ZN);
    for(const z of [a + .2, ZN - .2]) for(const x of [ex - .15]) q.rod('coT', V(x, y, z), V(x, y + .85, z), .035, 9); for(const z of [a + .2, ZN - .2]) q.span('coT', ex - 1.7, ex, y + .82, y + .9, z - .04, z + .04); for(const x of [ex - .15, ex - 1.6]) q.span('coT', x - .04, x + .04, y + .82, y + .9, a, ZN); }

  // ผิวมุมด้านทิศใต้ (หันเข้าหลัง TR8): เกล็ด 2 ช่องชั้น 2–3 ระเบียงและท่อลมชั้น 4
  { const a = sx + .2, b = ex - .28, c = (a + b) / 2, w = s0 - .08; for(const k of [1, 2]){ for(const u of [a, b]) q.span('coA', u - .015, u + .015, lo(k), hi(k), w - .1, s0); louver(q, 'z', a, b, lo(k), hi(k), w, { n: 2, mid: lo(k) + (hi(k) - lo(k)) * .3 }); skin(q, 'mfS', b - a, .8, V(c, lo(k) - .43, s0 - .012), PI, k * .3, k * .3 + .5, .1, 1); }
    const y0 = lo(3), y1 = 16.85; skin(q, 'mfR', b - a, y1 - y0, V(c, (y0 + y1) / 2, s0 - .012), PI); q.span('wsD', a + .75, b - .1, y0 + .05, y1, s0 - .3, s0 - .02); for(let y = y0 + .5; y < y1; y += .72) q.span('coK', a + .72, b - .07, y, y + .04, s0 - .33, s0 - .02); rail(q, 'z', a, b, y0, s0 - .42); q.span('coW', a - .05, b + .05, y0 - .12, y0, s0 - .47, s0);
    skin(q, 'coG', ex - sx, H, V((ex + sx) / 2, H / 2, s0 - .006), PI, .3, .7); }
  // ผนังเว้าหลัง TR7/TR8: คราบใต้กันสาด กล่องระบายอากาศ
  { const L = s0 - cz, m = (s0 + cz) / 2; for(const [y, h, o] of [[17.9, 2.0, 1.306], [14.1, .8, 1.306]]) skin(q, 'mfS', L, h, V(sx + o, y, m), PI / 2, 0, L / 4, .1, 1); skin(q, 'mfT', L, 9, V(sx + .02, 8.6, m), PI / 2, .1, .9, 0, .6); for(const y of [16.88, 13.68]) skin(q, 'mfD', L, 1.3, V(sx + .024, y - .65, m));
    const vy = 15.6, vz = s0 - 2.6; q.rbox('coW', sx, sx + .3, vy - .22, vy + .22, vz - .24, vz + .24, .01); q.span('coD', sx + .3, sx + .303, vy - .18, vy + .18, vz - .2, vz + .2); for(let i = 0; i < 3; i++) q.span('coT', sx + .3, sx + .312, vy - .12 + i * .11, vy - .1 + i * .11, vz - .2, vz + .2); }
  q.end(p);

  // ประตูเหล็กคู่ในช่องแรกติดเสามุม (แกน +z ของกลุ่ม = หันออกถนน, -x = ซ้ายมือคนมอง)
  const g = new THREE.Group(), k = TF.begin(), h = 2.3, w = 1.06; g.position.set(xw + .05, yf + .02, s0 + 2.38); g.rotation.y = PI / 2; p.add(g);
  for(const s of [-1, 1]) k.rbox('coE', s * (w + .035) - .04, s * (w + .035) + .04, 0, h + .07, 0, .1, .008); k.rbox('coE', -w - .07, w + .07, h, h + .08, 0, .1, .008);
  for(const s of [-1, 1]){ k.door('coE', s < 0 ? -w : .003, s < 0 ? -.003 : w, .01, h, .03, s, .045); const x = s * .27; k.rbox('coE', x - .09, x + .09, 1.33, 1.8, .07, .086, .006); k.span('dark', x - .062, x + .062, 1.36, 1.77, .084, .088);
    k.rbox('zinc', s * .8 - .13, s * .8 + .13, h - .13, h - .07, .075, .125, .012); k.rod('zinc', V(s * .72, h - .1, .13), V(s * .5, h + .03, .16), .008, 7); k.rod('zinc', V(s * .5, h + .03, .16), V(s * .62, h + .05, .1), .008, 7);
    k.rod('zinc', V(s * .05, .9, .11), V(s * .05, 1.28, .11), .011, 9); for(const y of [.92, 1.26]) k.rod('zinc', V(s * .05, y, .07), V(s * .05, y, .11), .009, 8); }
  k.rod('zinc', V(.08, .78, .075), V(.08, .78, .1), .026, 14); k.span('fpX', -.78, -.44, 1.6, 1.84, .076, .081); k.put('coY', new THREE.PlaneGeometry(.36, .66), V(.68, 1.55, .0775));
  for(const [x, y, a] of [[-.3, .82, .36], [-.42, .55, .28], [.5, .42, .2]]) k.span('coQ', x - a / 2, x + a / 2, y, y + .035, .0752, .0757);
  k.rbox('coT', -.33, -.16, 2.72, 2.88, 0, .09, .012); k.rod('red', V(-.245, 2.8, .09), V(-.245, 2.8, .115), .055, 18); k.rbox('coT', .02, .17, 2.72, 2.88, 0, .06, .012); k.rod('red', V(.095, 2.8, .06), V(.095, 2.8, .14), .05, 18, .035);   // กระดิ่งและไฟเตือน
  k.rbox('ivory', 1.28, 1.5, 1.2, 1.62, 0, .16, .012); k.rbox('dark', 1.31, 1.47, 1.4, 1.58, .158, .166, .006); for(let i = 0; i < 3; i++) k.rod(i ? 'dark' : 'red', V(1.33 + i * .06, 1.3, .16), V(1.33 + i * .06, 1.3, .18), .016, 12); k.rbox('dark', 1.17, 1.25, 1.36, 1.47, 0, .03, .006); k.rod('coT', V(1.39, 1.62, .06), V(1.39, 3.3, .06), .012, 8);
  k.end(g);
}
