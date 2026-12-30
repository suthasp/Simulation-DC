// เครื่องกำเนิดไฟฟ้า Cummins V16 (GEN No.1–7) แบบรูปถ่าย: หม้อน้ำโครงดำ พัดลมในกรงลวด เครื่องยนต์วีมีฝาครอบวาล์วแยกสูบ เทอร์โบหุ้มฉนวน ท่อน้ำพร้อมข้อต่อยางแดง
//   ไส้กรองขาว หม้อกรองอากาศดำ ไดชาร์จมีฝาครอบเกล็ด และฐานเหล็กเขียวรูรี
//   พิกัด: x = ตามยาว (x0 = หน้าหม้อน้ำ), y = สูงจากพื้นห้อง, z = ขวางเครื่อง (cz = กึ่งกลาง)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), X = V(1, 0, 0), Y = V(0, 1, 0), NX = V(-1, 0, 0);
const TH = .5, OY = .95;   // มุมเอียงแถวสูบ และจุดเริ่มแถวสูบ (แนวข้อเหวี่ยง)
const pipe = (q, m, pts, r, n = 40, rs = 14) => q.put(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, rs));
const lathe = (q, m, P, pos, dir, n = 28) => q.put(m, new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n), pos, new THREE.Quaternion().setFromUnitVectors(Y, dir));
const bolts = (q, c, d, R, n, r = .011, a0 = 0) => { const u = Math.abs(d.y) > .7 ? X : Y, a = u.clone().cross(d).normalize(), b = d.clone().cross(a); for(let i = 0; i < n; i++){ const t = a0 + i * 2 * PI / n; q.nut(c.clone().addScaledVector(a, Math.cos(t) * R).addScaledVector(b, Math.sin(t) * R), d, r); } };
// ข้อต่อยางแดงรัดเข็มขัดสเตนเลส
const joint = (q, p, d, r, L = .15) => { const at = (k) => p.clone().addScaledVector(d, k); q.rod('hoseR', at(-L / 2), at(L / 2), r + .009, 18); for(const s of [-1, 1]){ const c = s * L * .33; q.rod('zinc', at(c - .008), at(c + .008), r + .0125, 18); const e = at(c).add(V(0, r + .018, 0)); q.box('zinc', .022, .014, .022, e.x, e.y, e.z); } };
const flange = (q, m, p, d, r, n = 8, t = .018) => { q.rod(m, p.clone().addScaledVector(d, -t), p.clone().addScaledVector(d, t), r, 22); bolts(q, p.clone().addScaledVector(d, t), d, r * .84, n, .008); };

/** ฐานเหล็ก (อยู่นิ่ง): รางข้างมีรูรี คานขวาง หูยก */
export function buildSkid({ TF, plane, art }, root, { x0, x1, cz, w }, K = 'cu'){
  const q = TF.begin(), L = x1 - x0, y0 = .15, y1 = .42, t = .014;
  for(const s of [-1, 1]){ const z = cz + s * (w - .05), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, y1 - y0); sh.lineTo(0, y1 - y0); sh.closePath();
    for(const f of [.28, .5, .72, .92]){ const h = new THREE.Path(), c = f * L, r = .062, k = .07, m = (y1 - y0) / 2; h.moveTo(c - k, m - r); h.lineTo(c + k, m - r); h.absarc(c + k, m, r, -PI / 2, PI / 2, false); h.lineTo(c - k, m + r); h.absarc(c - k, m, r, PI / 2, PI * 1.5, false); sh.holes.push(h); }
    q.put(K, new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 8 }), V(x0, y0, z - t / 2)); for(const y of [y0, y1 - t]) q.span(K, x0, x1, y, y + t, z - (s > 0 ? .11 : .02), z + (s > 0 ? .02 : .11));
    for(let i = 0; i <= 6; i++) q.span(K, x0 + i * (L - t) / 6, x0 + i * (L - t) / 6 + t, y0, y1, Math.min(z, z - s * .1), Math.max(z, z - s * .1));
    for(const f of [.03, .17, .4, .62, .82, .97]) q.nut(V(x0 + f * L, y0 + t, z - s * .055), Y, .015);
    if(art.url) plane(root, art.url, .95, .075, x0 + L * .39, y0 + .13, z + s * (t / 2 + .003), s > 0 ? 0 : PI); }
  for(const f of [.0, .2, .42, .66, .8, 1]){ const x = x0 + .06 + f * (L - .12); q.rbox(K, x - .055, x + .055, y0 + .02, y1 - .02, cz - w + .08, cz + w - .08, .012); }
  q.span('dark', x0 + .02, x1 - .02, y0, y0 + .008, cz - w + .06, cz + w - .06); q.end(root);
}

/** พัดลมหม้อน้ำ 8 ใบบิด ปลายเหลือง (หมุนรอบแกน x ในกลุ่ม f) */
export function buildFan({ TF }, f, rf){
  const q = TF.begin(), blade = (r0, r1, m, k) => { const g = new THREE.BoxGeometry(.014, r1 - r0, .34, 1, 5, 5), P = g.attributes.position; for(let i = 0; i < P.count; i++){ const y = P.getY(i) + (r0 + r1) / 2, z = P.getZ(i), x = P.getX(i) + .055 * (1 - (z / .17) ** 2), a = .95 - .5 * (y - .18) / (rf - .18), wd = .82 + .3 * (y - .18) / (rf - .18); P.setXYZ(i, x * Math.cos(a) + z * wd * Math.sin(a) * .62, y, z * wd * Math.cos(a * .8) - x * Math.sin(a)); } g.computeVertexNormals(); q.put(m, g, V(0, 0, 0), Q(k * PI / 4, 0, 0)); };
  for(let k = 0; k < 8; k++){ blade(.17, rf - .13, 'blade', k); blade(rf - .13, rf, 'yellow', k); }
  q.rod('dark', V(-.07, 0, 0), V(.07, 0, 0), .19, 28); q.rod('zinc', V(.07, 0, 0), V(.1, 0, 0), .11, 24); bolts(q, V(.07, 0, 0), X, .145, 8, .014); bolts(q, V(.1, 0, 0), X, .07, 6, .011); q.end(f);
}

/** เครื่องทั้งชุด  o: eng/engD = สีเครื่อง, water/duct = สีท่อน้ำบน/ท่ออากาศ, n = จำนวนสูบต่อแถว, round = ฝาครอบวาล์วหลังโค้ง (MTU), base = ทำแค่ฐานรองกล่องต่อสายถึงความสูงนี้ (GEN No.4) */
export function buildCummins({ TF, plane, art }, root, { x0, x1, cz, w, H, e0, e1, a0, a1, fx, fy, rf }, o = {}){
  const C = o.eng || 'cu', D = o.engD || 'cuD', WP = o.water || 'gold', n = o.n || 8;
  const q = TF.begin(), P = (x, y, z) => V(x, y, cz + z), S = (m, a, b, c, d, e, f, r = .01) => q.rbox(m, a, b, c, d, cz + e, cz + f, r), el = e1 - e0, em = (e0 + e1) / 2, xg = x0 + 1.02;   // xg = หน้ากรงพัดลม

  // ── หม้อน้ำ: ถังบน-ล่าง แผงข้างดำยึดน็อต 3 ช่อง ฝาเติมน้ำ โครงครอบพัดลมและกรงลวด
  { const xb = x0 + .5; S('rad', x0, xb, .42, H, -w + .03, w - .03, .015); S('rad', x0 - .015, xb + .03, H - .2, H + .015, -w, w, .014); S('rad', x0 - .015, xb + .03, .42, .56, -w, w, .012);
    for(const s of [-1, 1]){ const z = s * (w - .03), O = (a, b, c, d, e, f, m = 'rad', r = .004) => S(m, a, b, c, d, Math.min(z + s * e, z + s * f), Math.max(z + s * e, z + s * f), r);
      for(const x of [x0 + .005, x0 + .165, x0 + .325, xb - .03]) O(x, x + .025, .56, H - .2, 0, .045); for(const y of [.6, 1.23, 1.85, H - .24]) O(x0, xb, y, y + .02, 0, .02); for(let i = 0; i < 3; i++) for(const y of [.68, 1.15, 1.32, 1.78, 1.95, H - .3]) q.nut(P(x0 + .045 + i * .16 + .04, y, z), V(0, 0, s), .009);
      for(let i = 0; i < 9; i++) q.nut(P(x0 + .03 + i * .055, H - .12, s * w), V(0, 0, s), .008); q.lug('rad', x0 + .25, H, cz + s * (w - .16), .042); plane(root, art.warn, .09, .12, x0 + .41, 1.6, cz + s * (w + .017), s > 0 ? 0 : PI); plane(root, art.spec, .12, .1, x0 + .25, 1.6, cz + s * (w - .024), s > 0 ? 0 : PI); }
    q.rod('dark', P(x0 + .25, H, -w * .5), P(x0 + .25, H + .07, -w * .5), .06, 20); q.rod('yellow', P(x0 + .25, H + .07, -w * .5), P(x0 + .25, H + .11, -w * .5), .072, 20); q.rod('zinc', P(x0 + .3, H, w * .35), P(x0 + .3, H + .09, w * .35), .02, 10);
    // แผ่นครอบพัดลมมีช่องกลมปากบาน
    const sh = new THREE.Shape(), b = w - .04, c0 = .58 - fy, c1 = H - .06 - fy; sh.moveTo(-b, c0); sh.lineTo(b, c0); sh.lineTo(b, c1); sh.lineTo(-b, c1); sh.closePath(); const ho = new THREE.Path(); ho.absarc(0, 0, rf + .03, 0, 2 * PI, true); sh.holes.push(ho); q.put('rad', new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false, curveSegments: 28 }), P(xb + .03, fy, 0), Q(0, PI / 2, 0)); q.span('core', xb, xb + .012, .58, H - .1, cz - w + .06, cz + w - .06);
    lathe(q, 'rad', [[rf + .075, 0], [rf + .04, .03], [rf + .03, .08], [rf + .03, .17], [rf + .036, .17], [rf + .036, .08], [rf + .046, .034], [rf + .078, .006]], P(xb + .05, fy, 0), X, 40);
    const g0 = xb + .22, g1 = xg, R = rf + .055; for(let i = 0; i < 40; i++){ const a = i * PI / 20, u = V(0, Math.cos(a) * R, Math.sin(a) * R); q.rod('wireB', P(g0, fy, 0).add(u), P(g1, fy, 0).add(u), .0035, 4); if(i % 2 === 0) q.rod('wireB', P(g1, fy, 0).add(u), P(g1, fy, 0).addScaledVector(u, .24), .0035, 4); }
    for(const x of [g0, (g0 + g1) / 2, g1]) q.put('wireB', new THREE.TorusGeometry(R, x === g1 ? .009 : .006, 5, 44), P(x, fy, 0), Q(0, PI / 2, 0)); for(let k = 1; k < 9; k++) q.put('wireB', new THREE.TorusGeometry(R * (.24 + k * .085), .0035, 4, 40), P(g1, fy, 0), Q(0, PI / 2, 0));
    for(const a of [.7, 2.44, 3.84, 5.58]){ const u = V(0, Math.sin(a) * (R + .03), Math.cos(a) * (R + .03)); q.rod('wireB', P(xb + .05, fy, 0).add(u), P(g1, fy, 0).add(u), .011, 8); }
    // เหล็กค้ำหม้อน้ำเฉียงลงฐานสองข้าง
    for(const s of [-1, 1]){ const a = P(xb + .04, H - .3, s * (w - .05)), e = P(xb + 1.28, .47, s * (w - .07)), d = e.clone().sub(a), L = d.length(); q.put('rad', new THREE.BoxGeometry(L, .1, .012), a.clone().lerp(e, .5), Q(0, 0, Math.atan2(d.y, d.x))); q.put('rad', new THREE.BoxGeometry(L, .012, .055), a.clone().lerp(e, .5).add(V(.022, .042, -s * .024)), Q(0, 0, Math.atan2(d.y, d.x))); S('rad', xb + 1.14, xb + 1.42, .42, .5, s > 0 ? w - .14 : -w + .02, s > 0 ? w - .02 : -w + .14, .006); for(const k of [.03, .97]) q.nut(a.clone().lerp(e, k).add(V(0, 0, s * .006)), V(0, 0, s), .014); q.nut(P(xb + 1.37, .5, s * (w - .08)), Y, .014); }
  }

  // ── ท่อน้ำหล่อเย็น: บน (ทองหม่น) ข้ามกรงพัดลมเข้าหน้าเครื่อง / ล่าง (โครเมียม) เข้าท่อร่วมข้างเครื่อง
  for(const s of [-1, 1]){ const z = s * .56, xb = x0 + .53; flange(q, WP, P(xb + .02, H - .13, z), X, .085, 6); pipe(q, WP, [P(xb, H - .13, z), P(xb + .2, H - .12, z), P(xb + .42, H - .15, z), P(e0 + .02, 2.1, s * .4), P(e0 + .16, 1.93, s * .26), P(e0 + .34, 1.88, s * .22)], .052, 44); joint(q, P(xb + .13, H - .125, z), X, .052); joint(q, P(e0 + .025, 2.095, s * .396), V(.62, -.72, -s * .32).normalize(), .052, .14);
    const zz = s * (w - .2); flange(q, 'chrome', P(xb + .02, .7, zz), X, .09, 6); pipe(q, 'chrome', [P(xb, .7, zz), P(xb + .25, .7, zz), P(xb + .46, .8, zz), P(e0 + .0, 1.12, s * .77), P(e0 + .1, 1.32, s * .73), P(e0 + .26, 1.37, s * .72)], .06, 44); joint(q, P(xb + .14, .7, zz), X, .06); joint(q, P(e0 + .21, 1.366, s * .721), X, .06, .13); }

  // ── เสื้อสูบ อ่างน้ำมัน ฝาครอบหน้า
  S(C, e0 + .06, e1, .84, 1.46, -.4, .4, .03); S(C, e0 + .1, e1 - .06, .76, .86, -.46, .46, .012); S(D, e0 + .22, e1 - .2, .47, .77, -.31, .31, .05); for(let i = 0; i < 7; i++){ const x = e0 + .4 + i * (el - .8) / 6; S(D, x - .02, x + .02, .5, .77, -.33, .33, .012); }
  for(let i = 0; i < 16; i++) for(const s of [-1, 1]) q.nut(P(e0 + .16 + i * (el - .3) / 15, .86, s * .435), Y, .009);
  { const sh = new THREE.Shape(); sh.moveTo(-.34, -.42); sh.lineTo(.34, -.42); sh.lineTo(.5, -.05); sh.lineTo(.5, .42); sh.lineTo(.3, .72); sh.lineTo(-.3, .72); sh.lineTo(-.5, .42); sh.lineTo(-.5, -.05); sh.closePath(); q.put(C, new THREE.ExtrudeGeometry(sh, { depth: .11, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 2 }), P(e0 - .05, 1.05, 0), Q(0, PI / 2, 0)); }
  q.rod(D, P(e0 - .16, 1.0, 0), P(e0 - .06, 1.0, 0), .2, 26); q.rod('dark', P(e0 - .2, 1.0, 0), P(e0 - .16, 1.0, 0), .23, 28); bolts(q, P(e0 - .2, 1.0, 0), NX, .1, 8, .013); q.rod(D, P(xg + .01, fy, 0), P(e0 - .05, fy, 0), .1, 20); q.rod(C, P(e0 - .09, fy, 0), P(e0 - .02, fy, 0), .16, 22);
  for(const [y, z] of [[.72, .27], [1.1, .44], [1.4, .44], [1.68, .26]]) for(const s of [-1, 1]) q.nut(P(e0 - .064, y, s * z), NX, .012);

  // ── แถวสูบซ้าย-ขวา
  const pt = (el - .22) / n;
  const cover = (() => { const s = new THREE.Shape(); s.moveTo(-.165, 0); s.lineTo(.165, 0); if(o.round){ s.lineTo(.165, .05); s.bezierCurveTo(.16, .15, .09, .185, 0, .185); s.bezierCurveTo(-.09, .185, -.16, .15, -.165, .05); } else { s.lineTo(.165, .09); s.lineTo(.1, .185); s.lineTo(-.1, .185); s.lineTo(-.165, .09); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: pt * .84 - .03, bevelEnabled: true, bevelSize: .014, bevelThickness: .015, bevelSegments: 2 }).translate(0, 0, -(pt * .84 - .03) / 2); })();
  for(const s of [-1, 1]){ const R = Q(s * TH, 0, 0), at = (x, up, out) => V(x, up, out).applyQuaternion(Q(s * TH, 0, 0)).add(V(0, OY, cz)).setX(x), U = V(0, Math.cos(TH), s * Math.sin(TH)), O = V(0, -s * Math.sin(TH), Math.cos(TH)), box = (m, x, up, out, a, b, c) => q.put(m, new THREE.BoxGeometry(a, b, c), at(x, up, out), R);
    box(C, em + .03, .42, 0, el - .1, .36, .42); box(D, em + .03, .605, 0, el - .12, .012, .4);
    for(let i = 0; i < n; i++){ const x = e0 + .14 + (i + .5) * pt; box(C, x, .7, 0, pt * .92, .18, .37); q.put(C, cover.clone(), at(x, .8, 0), R.clone().multiply(Q(0, PI / 2, 0)));   // หัวสูบ + ฝาครอบวาล์วเหลี่ยมมน
      for(const [dx, o] of [[-.3, .13], [.3, .13], [-.3, -.13], [.3, -.13]]) q.nut(at(x + dx * pt, .905, o), U, .0105); q.rod('zinc', at(x, .99, 0), at(x, 1.015, 0), .021, 12); q.rod('dark', at(x, 1.0, 0), at(x, 1.045, 0), .012, 10);
      for(const o of [-1, 1]) for(const dx of [-.34, .34]) q.nut(at(x + dx * pt, .7, o * .185), O.clone().multiplyScalar(o), .009);
      // ท่อแยกจากท่อร่วมน้ำข้างเครื่องเข้าหัวสูบ และฝาเปิดข้างเสื้อสูบ
      const zo = s * .72; pipe(q, C, [P(x, 1.37, zo), P(x, 1.45, s * .69), at(x, .68, s * .19)], .032, 12, 10); q.rod(C, P(x, .98, s * .39), P(x, .98, s * .425), .115, 22); bolts(q, P(x, .98, s * .425), V(0, 0, s), .096, 6, .008);
      const a = at(x + pt * .3, .78, -s * .19), b = P(x + pt * .4, 1.9, s * .12); q.wire('rubber', [a, a.clone().lerp(b, .5).add(V(.03, .05, 0)), b], .009, 12); }
    // ท่อร่วมน้ำข้างเครื่อง รัดแหวนเป็นช่วง
    q.rod(C, P(e0 + .24, 1.37, s * .72), P(e1 - .12, 1.37, s * .72), .078, 22); q.rod(C, P(e1 - .12, 1.37, s * .72), P(e1 - .07, 1.37, s * .72), .078, 22, .03); for(let i = 1; i < n; i += 2) flange(q, C, P(e0 + .14 + i * pt, 1.37, s * .72), X, .105, 8, .014);
    pipe(q, C, [P(e0 + .3, 1.2, s * .5), P(e0 + .8, 1.19, s * .52), P(e1 - .5, 1.19, s * .52), P(e1 - .2, 1.12, s * .46)], .022, 30, 10); q.lug(C, e0 + .1, 1.72, cz + s * .3, .05); q.lug(C, e1 - .06, 1.72, cz + s * .3, .05);
    // ขาเครื่องบนยางกันสะเทือน
    for(const x of [e0 + .3, e1 - .32]){ const g = new THREE.Shape(); g.moveTo(-.15, 0); g.lineTo(.15, 0); g.lineTo(.09, .25); g.lineTo(-.09, .25); g.closePath(); for(const dz of [-.1, .088]) q.put(C, new THREE.ExtrudeGeometry(g, { depth: .012, bevelEnabled: false }), P(x, .42, s * .62 + dz)); S(C, x - .11, x + .11, .66, .682, s * .62 - .11, s * .62 + .11, .005); S(C, x - .16, x + .16, .42, .434, s * .62 - .13, s * .62 + .13, .005); q.rod('rubber', P(x, .682, s * .62), P(x, .74, s * .62), .08, 20); q.rod('zinc', P(x, .74, s * .62), P(x, .752, s * .62), .06, 18); S(C, x - .08, x + .08, .75, .79, Math.min(s * .38, s * .7), Math.max(s * .38, s * .7), .008); S(C, x - .012, x + .012, .78, .95, Math.min(s * .38, s * .6), Math.max(s * .38, s * .6), .005); q.nut(P(x, .79, s * .62), Y, .02); }
  }

  // ── กล่องไอดีกลางร่องวี + มัดสายไฟ
  S(C, e0 + .5, e1 - .1, 1.5, 1.94, -.17, .17, .03); S(D, e0 + .48, e1 - .08, 1.86, 1.885, -.195, .195, .006); for(let i = 0; i < 15; i++) for(const s of [-1, 1]) q.nut(P(e0 + .54 + i * (el - .68) / 14, 1.885, s * .182), Y, .0085); for(let i = 0; i < 6; i++) q.rod(C, P(e0 + .7 + i * (el - 1.1) / 5, 1.93, 0), P(e0 + .7 + i * (el - 1.1) / 5, 1.965, 0), .06, 18);
  for(let k = 0; k < 4; k++) pipe(q, 'rubber', [P(e0 + .2, 1.7, .3 + k * .02), P(e0 + .5, 1.93 + k * .012, .14 + k * .026), P(em, 1.95 + k * .01, .15 + k * .026), P(e1 - .35, 1.96 + k * .012, .14 + k * .026), P(e1 + .02, 2.0, .3 + k * .02), P(a0 + .22, 1.86, .4 + k * .025)], .014, 50, 6); for(const x of [e0 + .75, em, e1 - .5]) S('zinc', x - .012, x + .012, 1.93, 2.0, .11, .26, .004);

  // ── เทอร์โบ 2 ตัว: โข่งไอเสียหุ้มฉนวนเงิน ท่อออกตั้งขึ้น / โข่งไอดีอะลูมิเนียมต่อท่อจากหม้อกรอง
  for(const s of [-1, 1]){ const z = s * .36, x = e0 + .25, y = 2.13; q.put('foil', new THREE.TorusGeometry(.1, .085, 14, 26), P(x, y, z), Q(0, PI / 2, 0)); q.rod('foil', P(x - .09, y, z), P(x + .09, y, z), .1, 20); q.put('foil', new THREE.SphereGeometry(.115, 16, 10), P(x - .06, y, z)); lathe(q, 'foil', [[.13, 0], [.125, .06], [.115, .1]], P(x, y + .1, z), Y, 22); q.rod('foil', P(x, y - .05, z), P(x + .08, 1.86, s * .2), .075, 16);
    q.rod('rust', P(x, y + .18, z), P(x, y + .205, z), .16, 24); bolts(q, P(x, y + .205, z), Y, .14, 8, .011); const B = [[.118, 0]]; for(let k = 0; k < 6; k++) B.push([.142, .012 + k * .022], [.116, .023 + k * .022]); B.push([.118, .15]); lathe(q, 'chrome', B, P(x, y + .205, z), Y, 22);
    q.rod('zinc', P(x + .1, y, z), P(x + .17, y, z), .07, 18); q.put('alum', new THREE.TorusGeometry(.105, .058, 12, 26), P(x + .23, y, z), Q(0, PI / 2, 0)); q.rod('alum', P(x + .18, y, z), P(x + .28, y, z), .11, 22); q.rod('alum', P(x + .28, y, z), P(x + .36, y, z), .085, 20); bolts(q, P(x + .285, y, z), X, .1, 6, .008); q.rod('alum', P(x + .23, y - .1, z * .8), P(x + .32, 1.88, s * .1), .055, 16); joint(q, P(x + .42, y + .005, z), X, .08, .13);
    // หม้อกรองอากาศดำมีครีบ บนขาตั้ง
    const f0 = e1 - .86, f1 = e1 - .2, fyy = 2.42; pipe(q, o.duct || 'ivory', [P(x + .4, y, z), P(x + .55, y + .02, z), P(x + .75, y + .14, z), P(f0 - .3, fyy - .02, z), P(f0 - .12, fyy, z), P(f0, fyy, z)], .078, 44, 18); joint(q, P(f0 - .13, fyy, z), X, .08, .12);
    lathe(q, 'filt', [[.08, -.05], [.12, -.03], [.2, 0], [.235, .012], [.235, .06], [.225, .065], ...Array.from({ length: 22 }, (_, k) => [k % 2 ? .226 : .212, .07 + k * (f1 - f0 - .14) / 22]), [.235, f1 - f0 - .065], [.235, f1 - f0 - .012], [.2, f1 - f0], [0, f1 - f0]], P(f0, fyy, z), X, 32); for(const xx of [f0 + .16, f1 - .16]) q.rod('zinc', P(xx - .011, fyy, z), P(xx + .011, fyy, z), .231, 30); q.rod('zinc', P(f1, fyy, z), P(f1 + .02, fyy, z), .03, 6);
    for(const xx of [f0 + .16, f1 - .16]){ S('rad', xx - .03, xx + .03, 2.1, 2.2, s > 0 ? .1 : -.56, s > 0 ? .56 : -.1, .005); S('rad', xx - .03, xx + .03, 1.92, 2.18, s > 0 ? .1 : -.13, s > 0 ? .13 : -.1, .004); }
    S('rad', f0 + .1, f1 - .1, 2.165, 2.185, s > 0 ? .2 : -.52, s > 0 ? .52 : -.2, .004); }

  // ── อุปกรณ์ข้างเครื่อง: ไส้กรองน้ำมันเครื่อง 4 ลูก กรองดักน้ำ 2 ชุด สตาร์ทเตอร์ ก้านวัด สายน้ำมัน
  { const xf = em + .16; for(const s of [1, -1]){ S(D, xf - .06, xf + .5, 1.13, 1.2, Math.min(s * .42, s * .66), Math.max(s * .42, s * .66), .015); for(let i = 0; i < 4; i++){ const x = xf + i * .147, z = s * .585; lathe(q, 'white', [[0, 0], [.04, 0], [.056, .014], [.058, .03], [.058, .235], [.052, .25], [0, .25]], P(x, .88, z), Y, 20); q.rod('dark', P(x, .995, z), P(x, 1.045, z), .0586, 20); q.rod('zinc', P(x, 1.122, z), P(x, 1.132, z), .045, 14); } }
    for(let i = 0; i < 2; i++){ const x = e0 + .72 + i * .27, z = w - .16; S('rad', x - .07, x + .07, .42, .432, z - .07, z + .07, .003); S('rad', x - .02, x + .02, .42, 1.06, z - .115, z - .1, .003); q.rod('zinc', P(x, 1.0, z), P(x, 1.075, z), .062, 20); lathe(q, 'white', [[.05, 0], [.057, .01], [.057, .24], [.05, .25]], P(x, .75, z), Y, 20); lathe(q, 'bowl', [[0, 0], [.03, 0], [.05, .03], [.053, .15]], P(x, .6, z), Y, 18); q.rod('dark', P(x, .57, z), P(x, .6, z), .017, 8); q.wire('rubber', [P(x + .05, 1.04, z), P(x + .13, 1.05, z - .03), P(x + .17, 1.12, z - .2), P(x + .2, 1.15, .45)], .014, 18); }
    pipe(q, 'rubber', [P(e0 + .66, 1.03, w - .16), P(e0 + .56, .98, w - .15), P(e0 + .5, .6, w - .16), P(e0 + .6, .47, w - .2), P(em, .46, w - .2), P(e1, .46, w - .2)], .017, 50, 8);
    { const x = e1 - .62, y = .68, z = -.56; q.rod('dark', P(x, y, z), P(x + .42, y, z), .085, 20); q.rod('zinc', P(x + .42, y, z), P(x + .56, y, z), .07, 18); q.rod('dark', P(x + .08, y + .13, z), P(x + .3, y + .13, z), .042, 14); q.rod('copper', P(x + .05, y + .13, z), P(x + .08, y + .13, z), .012, 8); pipe(q, 'rubber', [P(x + .05, y + .13, z), P(x - .1, y + .12, z - .05), P(x - .2, .5, z - .16), P(x - .1, .45, z - .3)], .017, 24, 8); }
    q.wire('zinc', [P(e1 - .75, .8, .46), P(e1 - .74, 1.0, .5), P(e1 - .72, 1.26, .56)], .008, 14); q.put('yellow', new THREE.TorusGeometry(.022, .006, 6, 14), P(e1 - .72, 1.29, .56));
    // ปั๊มน้ำ/อัลเทอร์เนเตอร์หน้าเครื่อง
    q.rod(C, P(e0 + .1, .86, .52), P(e0 + .24, .86, .52), .13, 24); bolts(q, P(e0 + .24, .86, .52), X, .108, 8, .009); q.rod('alum', P(e0 - .04, 1.5, -.5), P(e0 + .16, 1.5, -.5), .09, 20); q.rod('dark', P(e0 - .09, 1.5, -.5), P(e0 - .05, 1.5, -.5), .055, 18); }

  // ── เสื้อล้อช่วยแรง และไดชาร์จ
  { const ar = Math.min(w - .3, .7), ay = .5 + ar, L = a1 - a0, at = (x) => V(x, ay, cz); lathe(q, C, [[.52, 0], [.62, 0], [.64, .02], [.64, .06], [.6, .07], [.6, .2], [ar - .04, .27], [ar + .02, .27], [ar + .02, .31], [ar - .02, .32]], at(e1 - .02), X, 40); bolts(q, at(e1 + .04), NX, .61, 20, .012); bolts(q, at(a0 + .02), X, ar, 24, .011);
    lathe(q, C, [[ar - .03, 0], [ar - .03, .3], [ar, .305], [ar, L - .42], [ar + .025, L - .415], [ar + .025, L - .37], [ar - .01, L - .365], [ar - .02, L - .1], [ar - .1, L - .02], [ar * .5, L], [0, L]], at(a0 + .02), X, 48);
    for(let k = 0; k < 28; k++){ const a = k * 2 * PI / 28; if(Math.cos(a) < -.8) continue; const u = V(0, Math.cos(a), Math.sin(a)), y = ar - .024; q.put('dark', new THREE.BoxGeometry(.2, .012, .085), at(a0 + .17).addScaledVector(u, y), Q(a, 0, 0)); q.put(C, new THREE.BoxGeometry(.2, .012, .008), at(a0 + .17).addScaledVector(u, y + .008), Q(a, 0, 0)); if(k % 2 === 0 && Math.abs(Math.cos(a)) < .95) q.put(C, new THREE.BoxGeometry(L - .78, .022, .012), at(a0 + .02 + (L - .1) / 2).addScaledVector(u, ar + .008), Q(a, 0, 0)); }   // ช่องลมหน้า และครีบตามยาว
    for(const x of [.12, .17, .22]) q.put(C, new THREE.TorusGeometry(ar - .012, .006, 5, 44), at(a0 + x), Q(0, PI / 2, 0));
    // ฝาท้าย: ช่องลมเกล็ดรอบ และฝาครอบชุดกระตุ้น
    for(let k = 0; k < 12; k++){ const a = (k + .5) * PI / 6, u = V(0, Math.cos(a), Math.sin(a)); for(const r of [.74, .8, .86]) q.put('dark', new THREE.BoxGeometry(.008, .016, .17), at(a0 + .02 + L - .016 + (.86 - r) * .06).addScaledVector(u, ar * r), Q(a, 0, 0)); } lathe(q, C, [[ar * .6, 0], [ar * .6, .06], [ar * .57, .085], [0, .09]], at(a1 + .01), X, 36); bolts(q, at(a1 + .085), X, ar * .53, 10, .011); bolts(q, at(a1 - .355), X, ar + .006, 20, .01);
    plane(root, art.brand, .62, .18, a1 + .103, ay, cz, PI / 2);
    for(const s of [-1, 1]){ S(C, a0 + .3, a1 - .4, .42, .45, s > 0 ? .3 : -.72, s > 0 ? .72 : -.3, .006); for(const x of [a0 + .4, (a0 + a1) / 2, a1 - .5]){ S(C, x - .008, x + .008, .44, .86, s > 0 ? .34 : -.66, s > 0 ? .66 : -.34, .004); q.nut(P(x + .07, .45, s * .67), Y, .016); } }
    // กล่องต่อสายบนไดชาร์จ: ฝาข้างยึดน็อตรอบ ช่องเกล็ด หูยก
    const b0 = a0 + .25, b1 = a1 - .4, y0 = ay + ar - .12, y1 = 2.6, bw = w * .5; if(o.base) S(C, b0, b1, y0, o.base, -bw, bw, .015); else { S(C, b0, b1, y0, y1, -bw, bw, .022); S(C, b0 - .02, b1 + .02, y1 - .012, y1 + .025, -bw - .02, bw + .02, .01);
    for(const s of [-1, 1]){ const f = s * bw; S(C, b0 + .05, b1 - .05, y0 + .14, y1 - .07, Math.min(f, f + s * .012), Math.max(f, f + s * .012), .004); for(let i = 0; i < 6; i++) for(const y of [y0 + .17, y1 - .1]) q.nut(P(b0 + .08 + i * (b1 - b0 - .16) / 5, y, f + s * .012), V(0, 0, s), .009); for(let i = 0; i < 5; i++) q.put(C, new THREE.BoxGeometry((b1 - b0) * .5, .03, .004), P((b0 + b1) / 2, y0 + .28 + i * .045, f + s * .022), Q(s * .6, 0, 0)); }
    for(const x of [b0 + .08, b1 - .08]) for(const s of [-1, 1]) q.nut(P(x, y1 + .025, s * (bw - .06)), Y, .012); }
    q.wire('rubber', [P(b0, y1 - .3, -.3), P(b0 - .16, y1 - .32, -.32), P(b0 - .2, 1.75, -.55), P(b0 - .15, 1.1, -w + .28), P(b0 - .1, .46, -w + .22)], .024, 30); }
  q.end(root);
}
