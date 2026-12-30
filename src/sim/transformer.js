// ชิ้นส่วนหม้อแปลงน้ำมัน (เมตร): แผงระบายความร้อนปั๊มลอน ครีบถังพับ ฝาถังมีน็อตรอบ ตู้ขอบมน บานประตู มือจับ บานพับ บานเกล็ด วาล์ว เกจ และสายดิน
//   ใช้งาน: const q = TF.begin(); q.radiator(...); ...; q.end(กลุ่ม)  ชื่อวัสดุ (m) = คีย์ใน mats
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit } from './fuseCutout';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function geo(P, I){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g; }

// แผงระบายความร้อน 1 แผ่น: ลอนแนวตั้งนูนสองด้าน ขอบบีบแบน มุมมน (หนาแกน x, สูงแกน y, ลึกแกน z)  hi = แผ่นนอกสุดที่เห็นเต็มหน้า
function panel(h, d, hi){
  const nf = Math.max(3, Math.round(d / .15)), nu = nf * (hi ? 6 : 2), R = hi ? [0, .025, .06, .1, .9, .94, .975, 1] : [0, .05, .1, .9, .95, 1], P = [], I = [], w = nu + 1;
  for(const s of [-1, 1]){ const b = P.length / 3; for(const v of R) for(let i = 0; i <= nu; i++){ const u = i / nu, e = Math.min(u, 1 - u) * d, cut = .035 * (1 - smooth(0, .06, e)), wave = Math.pow(.5 - .5 * Math.cos(u * nf * 2 * PI), .7), f = smooth(.02, .1, Math.min(v, 1 - v)); P.push(s * (.0022 + .0085 * wave * f), (v - .5) * (h - 2 * cut), (u - .5) * d); }
    for(let j = 0; j < R.length - 1; j++) for(let i = 0; i < nu; i++){ const q = b + j * w + i, t = [q, q + w, q + 1, q + 1, q + w, q + w + 1]; I.push(...(s > 0 ? t : t.reverse())); } }
  const n = R.length * w, edge = (a, b) => { const k = P.length / 3; for(const q of [a, b, a + n, b + n]) P.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k, k + 2, k + 1, k + 1, k + 2, k + 3); }, top = (R.length - 1) * w;
  for(let i = 0; i < nu; i += hi ? 2 : nu){ const e = Math.min(nu, i + (hi ? 2 : nu)); edge(i, e); edge(top + i, top + e); } edge(0, top); edge(nu, top + nu); return geo(P, I);
}
// ครีบถังแบบพับลอน: ปลายมน หัวท้ายลาด (ลึกออกไปทาง +z เริ่มที่ 0)
function fin(h, d, t = .0095){
  const O = [[-t, 0, 0], [-t, d - .012, .018], [-t * .55, d - .002, .03], [t * .55, d - .002, .03], [t, d - .012, .018], [t, 0, 0]], P = [], I = []; for(let i = 0; i < 5; i++){ const [a, b] = [O[i], O[i + 1]], k = P.length / 3; P.push(a[0], -h / 2 + a[2], a[1], b[0], -h / 2 + b[2], b[1], b[0], h / 2 - b[2], b[1], a[0], h / 2 - a[2], a[1]); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  for(const s of [-1, 1]){ const k = P.length / 3; for(const o of O) P.push(o[0], s * (h / 2 - o[2]), o[1]); for(let i = 1; i < 5; i++) I.push(...(s > 0 ? [k, k + i, k + i + 1] : [k, k + i + 1, k + i])); } return geo(P, I);
}

class Tr extends Kit {
  constructor(mats, cache){ super(); this.mats = mats; this.cache = cache; }
  use(key, f){ return (this.cache[key] ||= f()).clone(); }
  /** กล่องขอบมน กำหนดด้วยขอบเขต */
  rbox(m, x0, x1, y0, y1, z0, z1, r = .012){ const w = x1 - x0, h = y1 - y0, d = z1 - z0; this.put(m, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); }
  span(m, x0, x1, y0, y1, z0, z1){ this.box(m, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); }
  /** หัวน็อตหกเหลี่ยมพร้อมแหวน หันไปทาง d */
  nut(p, d, r = .011, m = 'zinc'){ const b = p.clone().addScaledVector(d, r * .3); this.rod(m, p, b, r * 1.55, 8); this.rod(m, b, p.clone().addScaledVector(d, r * 1.25), r, 6); }
  /** ชุดแผงระบายความร้อนข้างถัง: side = ±1, แผ่นแรกที่ x0 (ถังอยู่ที่ xt) จำนวน n แผ่น สูง h ลึก d กึ่งกลาง (y, z) */
  radiator(m, side, xt, x0, n, h, d, y, z, step = .062){
    const xe = x0 + (n - 1) * step, X = V(side, 0, 0); for(let i = 0; i < n; i++){ const hi = i === n - 1; this.put(m, this.use('p' + [h, d, hi], () => panel(h, d, hi)), V(side * (x0 + i * step), y, z)); }
    for(const dz of [-d * .33, d * .33]) for(const s of [-1, 1]){ const c = (x) => V(side * x, y + s * h * .43, z + dz); this.rod(m, c(xt - .02), c(xe + .018), .036, 14); this.rod(m, c(xe + .018), c(xe + .03), .036, 14, .026); this.rod('zinc', c(xe + .03), c(xe + .042), .013, 6);   // ท่อร่วม ฝาปิดปลาย จุกถ่ายอากาศ
      const f = xt + (x0 - xt) * .45; this.rod(m, c(f - .012), c(f - .001), .058, 16); this.rod(m, c(f + .001), c(f + .012), .058, 16); for(let k = 0; k < 6; k++){ const a = k * PI / 3 + .3; this.rod('zinc', c(f - .02).add(V(0, Math.cos(a) * .047, Math.sin(a) * .047)), c(f + .02).add(V(0, Math.cos(a) * .047, Math.sin(a) * .047)), .006, 6); } }   // หน้าแปลนมีน็อต
    for(const s of [-1, 1]) this.rod(m, V(side * (x0 - .012), y + s * h * .18, z + d / 2 + .003), V(side * (xe + .012), y + s * h * .18, z + d / 2 + .003), .006, 6), this.rod(m, V(side * (x0 - .012), y + s * h * .18, z - d / 2 - .003), V(side * (xe + .012), y + s * h * .18, z - d / 2 - .003), .006, 6);   // เหล็กเส้นยึดขอบแผง
    this.put(m, new THREE.TorusGeometry(.03, .008, 6, 14), V(side * (x0 + xe) / 2, y + h / 2 + .012, z), Q(0, 0, 0)); void X;
  }
  /** ผนังครีบพับ กว้าง w สูง h ลึก d เริ่มจากผิวถังที่ z0 ไปทาง dir (±1) */
  fins(m, w, h, d, y, z0, dir = 1, x = 0, axis = 0, pitch = .066){
    const n = Math.round(w / pitch), q = Q(0, axis + (dir < 0 ? PI : 0), 0), at = (a, b) => V(a, y, b).applyAxisAngle(V(0, 1, 0), axis).setY(y); for(let i = 0; i <= n; i++) this.put(m, this.use('f' + [h, d], () => fin(h, d)), at(x - w / 2 + i * w / n, z0), q);
    for(const s of [-1, 1]) this.rod(m, at(x - w / 2 - .01, z0 + dir * (d + .002)).setY(y + s * h * .39), at(x + w / 2 + .01, z0 + dir * (d + .002)).setY(y + s * h * .39), .0065, 6);
  }
  /** ฝาถังมีปะเก็นและน็อตเรียงรอบ  sides = ด้านที่วางน็อต */
  lid(m, X, y0, y1, z0, z1, gap = .115){ this.rbox(m, -X, X, (y0 + y1) / 2 + .003, y1, z0, z1, .006); this.span('dark', -X + .008, X - .008, (y0 + y1) / 2 - .003, (y0 + y1) / 2 + .003, z0 + .008, z1 - .008); this.rbox(m, -X, X, y0, (y0 + y1) / 2 - .003, z0, z1, .006);
    const U = V(0, 1, 0), D = V(0, -1, 0), one = (x, z) => { this.nut(V(x, y1, z), U, .0105); this.nut(V(x, y0, z), D, .0105); }, e = .024, nx = Math.round((2 * X - 2 * e) / gap), nz = Math.round((z1 - z0 - 2 * e) / gap); for(let i = 0; i <= nx; i++) for(const z of [z0 + e, z1 - e]) one(-X + e + i * (2 * X - 2 * e) / nx, z); for(let i = 1; i < nz; i++) for(const x of [-X + e, X - e]) one(x, z0 + e + i * (z1 - z0 - 2 * e) / nz); }
  /** คานฐานรูปตัว C ตามแนว z มีรูลากและน็อตยึดฐาน */
  skid(m, x, y0, y1, z0, z1, w = .13){ const t = .012; this.span(m, x - w / 2, x + w / 2, y1 - t, y1, z0, z1); this.span(m, x - w / 2, x + w / 2, y0, y0 + t, z0, z1); this.span(m, x - t / 2, x + t / 2, y0, y1, z0, z1); for(const z of [z0, z1]){ this.span(m, x - w / 2, x + w / 2, y0, y1, z - .006, z + .006); const d = V(0, 0, z === z1 ? 1 : -1); this.put(m, new THREE.TorusGeometry(.03, .01, 6, 14), V(x, (y0 + y1) / 2, z + d.z * .008)); this.rod('dark', V(x, (y0 + y1) / 2, z + d.z * .005), V(x, (y0 + y1) / 2, z + d.z * .0075), .024, 14); }
    for(const z of [z0 + .12, z1 - .12]) for(const s of [-1, 1]) this.nut(V(x + s * w * .36, y0 + t, z), V(0, 1, 0), .013); }
  hinge(p, d, m = 'zinc', L = .1){ this.rod(m, p.clone().add(V(0, -L / 2, 0)), p.clone().add(V(0, L / 2, 0)), .0095, 10); for(const s of [-1, 1]) this.rod('dark', p.clone().add(V(0, s * L * .16 - .001, 0)), p.clone().add(V(0, s * L * .16 + .001, 0)), .0102, 10); void d; }
  /** มือจับตู้แบบก้านโยก มีฐาน รูกุญแจ (หน้าตู้หันไป +z) */
  handle(x, y, z, L = .2){ this.rbox('zinc', x - .019, x + .019, y - L / 2, y + L / 2, z, z + .012, .008); this.rod('zinc', V(x, y + L * .3, z + .01), V(x, y + L * .3, z + .034), .014, 14); this.rbox('dark', x - .011, x + .011, y - L * .42, y + L * .4, z + .026, z + .042, .007); this.rod('zinc', V(x, y - L * .36, z + .01), V(x, y - L * .36, z + .0165), .009, 12); this.span('dark', x - .001, x + .001, y - L * .36 - .005, y - L * .36 + .005, z + .0165, z + .017); }
  /** บานประตูขอบพับ มีร่องซีลรอบบาน บานพับด้าน hs (±1) */
  door(m, x0, x1, y0, y1, z, hs, t = .024, hy = [.12, .5, .88]){ this.span('dark', x0 - .004, x1 + .004, y0 - .004, y1 + .004, z - .004, z + .003); this.rbox(m, x0 + .003, x1 - .003, y0 + .003, y1 - .003, z, z + t, .009);
    const e = .05; for(const [a, b, c, d] of [[x0 + e, x1 - e, y0 + e, y0 + e + .006], [x0 + e, x1 - e, y1 - e - .006, y1 - e], [x0 + e, x0 + e + .006, y0 + e, y1 - e], [x1 - e - .006, x1 - e, y0 + e, y1 - e]]) this.rbox(m, a, b, c, d, z + t - .003, z + t + .0022, .002);
    const X = hs > 0 ? x1 + .002 : x0 - .002; for(const k of hy) this.hinge(V(X, y0 + (y1 - y0) * k, z + t * .7)); }
  /** ช่องบานเกล็ด บนผนังที่ตั้งฉากกับแกน x (side) หรือ z: กลาง (x,y,z) กว้าง w สูง h */
  louver(m, side, x, y, z, w, h){ const n = Math.round(h / .034); this.span('dark', x - .002, x + .002, y - h / 2, y + h / 2, z - w / 2, z + w / 2); for(let i = 0; i < n; i++) this.put(m, new THREE.BoxGeometry(.003, .036, w), V(x + side * .011, y - h / 2 + (i + .5) * h / n, z), Q(0, 0, side * .62)); for(const s of [-1, 1]){ this.span(m, Math.min(x, x + side * .024), Math.max(x, x + side * .024), y - h / 2 - .012, y + h / 2 + .012, z + s * (w / 2 + .006) - .006, z + s * (w / 2 + .006) + .006); this.span(m, Math.min(x, x + side * .024), Math.max(x, x + side * .024), y + s * (h / 2 + .006) - .006, y + s * (h / 2 + .006) + .006, z - w / 2, z + w / 2); } }
  /** กรอบกระจกช่องมองบนผนังแกน x */
  window(m, side, x, y, z, w, h){ const a = (u, v) => [Math.min(u, v), Math.max(u, v)], r = (y0, y1, z0, z1) => this.rbox(m, ...a(x - side * .004, x + side * .02), y0, y1, z0, z1, .006), e = .042; r(y + h / 2 - e, y + h / 2, z - w / 2, z + w / 2); r(y - h / 2, y - h / 2 + e, z - w / 2, z + w / 2); r(y - h / 2, y + h / 2, z - w / 2, z - w / 2 + e); r(y - h / 2, y + h / 2, z + w / 2 - e, z + w / 2);
    this.span('glass', ...a(x, x + side * .008), y - h / 2 + e, y + h / 2 - e, z - w / 2 + e, z + w / 2 - e); for(const u of [-1, 0, 1]) for(const v of [-1, 1]) this.nut(V(x + side * .02, y + v * (h / 2 - e / 2), z + u * (w / 2 - e / 2)), V(side, 0, 0), .0055); }
  /** วาล์วถ่ายน้ำมัน: ท่อออกจากผิวถังทาง d มีหน้าแปลน ตัววาล์ว พวงมาลัยแดง และปลั๊ก */
  valve(p, d){ const at = (k, y = 0) => p.clone().addScaledVector(d, k).add(V(0, y, 0)); this.rod('zinc', p, at(.13), .017, 12); this.rod('brass', at(.045), at(.115), .027, 14); for(const k of [.04, .115]) this.rod('brass', at(k), at(k + .014), .034, 8); this.rod('brass', at(.08), at(.08, .06), .016, 10); this.rod('zinc', at(.08, .06), at(.08, .1), .006, 8); this.put('red', new THREE.TorusGeometry(.034, .0055, 6, 18), at(.08, .096), Q(PI / 2, 0, 0)); for(let i = 0; i < 4; i++){ const a = i * PI / 2; this.rod('red', at(.08, .096), at(.08, .096).add(V(Math.cos(a) * .034, 0, Math.sin(a) * .034)), .004, 5); } this.rod('zinc', at(.129), at(.15), .015, 6); }
  /** เกจหน้าปัดกลม (อุณหภูมิ/ระดับน้ำมัน) หันไปทาง d */
  dial(p, d, R = .055){ const at = (k) => p.clone().addScaledVector(d, k), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d); this.rod('zinc', p, at(.03), .014, 8); this.rod('dark', at(.024), at(.062), R, 24); this.rod('zinc', at(.058), at(.068), R + .004, 24); this.put('dial', new THREE.CircleGeometry(R - .003, 24), at(.0687), q); }
  /** หูยกถังแผ่นหนามีรู (แผ่นตั้งฉากกับแกน x) */
  lug(m, x, y, z, s = .05){ const g = new THREE.Shape(); g.moveTo(-s, 0); g.lineTo(s, 0); g.lineTo(s * .75, s * 1.1); g.absarc(0, s * 1.2, s * .75, 0, PI); g.closePath(); const o = new THREE.Path(); o.absarc(0, s * 1.15, s * .34, 0, 2 * PI, true); g.holes.push(o); this.put(m, new THREE.ExtrudeGeometry(g, { depth: .014, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -.007), V(x, y, z), Q(0, PI / 2, 0)); }
  eye(x, y, z){ this.nut(V(x, y, z), V(0, 1, 0), .02); this.put('zinc', new THREE.TorusGeometry(.036, .0095, 7, 16), V(x, y + .053, z)); }
  /** สายดินเขียวเหลืองจากแป้นทองแดงบนถังลงพื้น */
  ground(p, d, floor, side = V(0, 0, 0)){ const o = p.clone().addScaledVector(d, .012); this.box('copper', .03 + Math.abs(d.x) * -.02, .06, .03 + Math.abs(d.z) * -.02, o.x, o.y, o.z); this.nut(o.clone().addScaledVector(d, .004), d, .009); const a = o.clone().addScaledVector(d, .018), f = o.clone().addScaledVector(d, .07).add(side).setY(floor); this.wire('earth', [a, a.clone().addScaledVector(d, .035).add(V(0, -.03, 0)), a.clone().addScaledVector(d, .05).lerp(f, .55), f.clone().setY(floor + .03), f], .0075, 24); this.rod('zinc', f, f.clone().add(V(0, .012, 0)), .022, 10); }
  /** หน้าแปลนรับท่อร้อยสายบนผนัง หันไปทาง d */
  collar(p, d, R){ const at = (k) => p.clone().addScaledVector(d, k), u = Math.abs(d.y) > .7 ? V(1, 0, 0) : V(0, 1, 0), v = u.clone().cross(d); this.rod('zinc', at(-.004), at(.012), R * 1.65, 20); this.rod('zinc', at(.012), at(.05), R * 1.16, 18); for(let i = 0; i < 6; i++){ const a = i * PI / 3; this.nut(at(.012).addScaledVector(u, Math.cos(a) * R * 1.4).addScaledVector(v, Math.sin(a) * R * 1.4), d, .009); } }
  /** หลังคาตู้: แผ่นมีชายน้ำหยดพับลงรอบด้าน */
  roof(m, x0, x1, y, z0, z1, h = .035){ this.rbox(m, x0, x1, y, y + h, z0, z1, .01); for(const [a, b, c, d] of [[x0, x1, z0, z0 + .005], [x0, x1, z1 - .005, z1], [x0, x0 + .005, z0, z1], [x1 - .005, x1, z0, z1]]) this.span(m, a, b, y - .022, y + .012, c, d); }
  rivets(m, P, d, r = .0065){ for(const p of P) this.rod(m, p, p.clone().addScaledVector(d, r * .7), r, 6, r * .6); }
  end(p){ for(const [m, g] of this.geos()) p.add(new THREE.Mesh(g, this.mats[m] || (() => { throw Error('transformer material ' + m); })())); return p; }
}
export function createTransformerParts(mats){ const cache = {}; return { begin: () => new Tr(mats, cache) }; }
