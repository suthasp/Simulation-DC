// อุปกรณ์แรงสูง 22 kV บนคอนสาย ขนาดจริง (เมตร): ลูกถ้วยก้านตรง (pin) ลูกถ้วยแขวน (strain) ล่อฟ้า (arrester) และลูกถ้วยแท่ง (post)
//   ใช้วัสดุชุดเดียวกับดรอปเอาต์ฟิวส์ (fuseCutout.js)  mat = วัสดุกระเบื้องอื่นแทนสีน้ำตาล เช่น สีดำ
import * as THREE from 'three';
import { Kit } from './fuseCutout';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const lathe = (P, n = 18) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n);

// ลูกถ้วยก้านตรง: ก้านเหล็กทะลุคอนมีน็อตล่าง กระเบื้องกระโปรงซ้อน 3 ชั้น คอร่องมีลวดผูกสาย (สายพาดที่สูง .245)
function pinKit(){
  const k = new Kit(); k.put('porc', lathe([[.022, .05], [.05, .058], [.058, .05], [.066, .062], [.092, .046], [.0985, .05], [.099, .056], [.088, .074], [.056, .096], [.054, .1], [.08, .098], [.0835, .103], [.077, .117], [.05, .137], [.049, .141], [.066, .14], [.069, .145], [.063, .157], [.043, .174], [.034, .183], [.033, .197], [.041, .207], [.042, .218], [.035, .2265], [.015, .2285], [0, .2285]], 12));
  k.rod('steel', V(0, -.165, 0), V(0, .07, 0), .0095, 8); k.rod('steel', V(0, 0, 0), V(0, .009, 0), .032, 12); k.rod('steel', V(0, .009, 0), V(0, .022, 0), .02, 6); k.rod('steel', V(0, -.129, 0), V(0, -.122, 0), .026, 10); k.rod('steel', V(0, -.144, 0), V(0, -.129, 0), .018, 6);
  const tie = (y, R) => k.put('silver', new THREE.TorusGeometry(R, .0032, 4, 12), V(0, y, 0), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2)); tie(.187, .0365); tie(.193, .0365); for(const s of [-1, 1]) k.wire('silver', [V(s * .036, .19, 0), V(s * .043, .212, .01), V(s * .03, .243, .012), V(s * .012, .262, -.004)], .003, 8); return k.geos();
}
// พวงลูกถ้วยแขวนตามแกน +y: ห่วงยึด ถ้วย n ใบ (ฝาเหล็ก-ก้านเหล็กร้อยต่อกัน) และแคลมป์จับสายปลายพวง
function stringKit(n, pitch, R, first){
  const k = new Kit(), c = Math.min(1, pitch / .14), end = first + (n - 1) * pitch; k.ring('steel', .024 * c, .007 * c, 0, .026 * c, 0, 0); k.strip('steel', [[0, .038 * c], [0, first - .062 * c]], .03 * c, .012 * c); k.rod('steel', V(-.026 * c, first - .078 * c, 0), V(.026 * c, first - .078 * c, 0), .007 * c, 8);
  for(let i = 0; i < n; i++){ const y = first + i * pitch, q = (r, h) => [r, y + h * c], s = R / .1;
    k.put('steel', lathe([q(0, -.066), q(.02 * c, -.066), q(.034 * c, -.056), q(.04 * c, -.03), q(.043 * c, -.012), q(.036 * c, -.01)], 14)); k.rod('steel', V(0, y, 0), V(0, y + pitch - .06 * c, 0), .0105 * c, 8);
    k.put('porc', lathe([q(.03 * c, -.02), q(.05 * s, -.015), q(.08 * s, -.004), q(.097 * s, .008), q(.1 * s, .014), q(.098 * s, .019), q(.088 * s, .017), q(.086 * s, .03), q(.08 * s, .03), q(.077 * s, .016), q(.066 * s, .015), q(.063 * s, .031), q(.057 * s, .031), q(.054 * s, .014), q(.036 * s, .013), q(.026 * s, .03), q(.01, .031)], 16)); }
  const a = end + pitch - .062 * c; k.strip('steel', [[0, a], [0, a + .05 * c]], .03 * c, .014 * c); k.strip('silver', [[-.012 * c, a + .03 * c], [0, a + .06 * c], [0, a + .15 * c]], .03 * c, .026 * c); for(const h of [.085, .125]){ k.rod('steel', V(-.024 * c, a + h * c, 0), V(.024 * c, a + h * c, 0), .006 * c, 6); k.rod('steel', V(0, a + h * c, -.026 * c), V(0, a + h * c, .026 * c), .006 * c, 6); }
  const g = k.geos(); g.len = a + .13 * c; return g;
}
const sheds = (P, y0, y1, n, core, R0, R1) => { const h = (y1 - y0) / n; for(let i = 0; i < n; i++){ const y = y0 + i * h, R = i % 2 ? R1 : R0; P.push([core, y], [R - .001, y + h * .1], [R, y + h * .24], [core + .004, y + h * .8]); } };
// ล่อฟ้า: ขายึดบนคอน ตัวกระเบื้องครีบใหญ่สลับเล็ก ฝาโลหะบน ขั้วต่อสาย และตัวปลดวงจรลงดินใต้คอน (ฐาน = ผิวบนคอน, H = สูงถึงขั้วสาย)
function arresterKit(H, n){
  const k = new Kit(), t = H - .045, P = [[0, .035], [.036, .035], [.04, .042]]; sheds(P, .05, t - .035, n, .036, .064, .053); P.push([.036, t - .03], [.034, t - .02], [0, t - .02]); k.put('porc', lathe(P, 14));
  k.rod('steel', V(0, .024, 0), V(0, .042, 0), .043, 16); k.rod('steel', V(0, t - .032, 0), V(0, t - .008, 0), .041, 16); k.rod('steel', V(0, t - .008, 0), V(0, t + .002, 0), .041, 16, .026); k.rod('steel', V(0, t, 0), V(0, H + .012, 0), .0065, 8); k.rod('steel', V(0, t + .012, 0), V(0, t + .022, 0), .013, 6); k.box('steel', .046, .008, .026, 0, H - .012, 0); k.rod('steel', V(0, H - .006, 0), V(0, H + .003, 0), .013, 6);
  k.strip('steel', [[-.075, .004], [.075, .004]], .05, .008); k.rod('steel', V(0, .006, 0), V(0, .026, 0), .02, 6); for(const s of [-1, 1]) k.rod('steel', V(0, .006, s * .058), V(0, .02, s * .058), .012, 6);
  k.rod('bore', V(0, -.175, 0), V(0, -.125, 0), .021, 12, .026); k.rod('steel', V(0, -.205, 0), V(0, -.175, 0), .006, 8); k.rod('steel', V(0, -.192, 0), V(0, -.183, 0), .012, 6); return k.geos();
}
// ลูกถ้วยแท่ง: แกน +y ยาว L กึ่งกลางที่ 0
function postKit(L, core, R, n){
  const k = new Kit(), h = L / 2, P = [[0, -h + .02], [core, -h + .02], [core, -h + .035]]; sheds(P, -h + .04, h - .04, n, core, R, R * .88); P.push([core, h - .035], [core, h - .02], [0, h - .02]); k.put('porc', lathe(P, 14));
  for(const s of [-1, 1]){ k.rod('steel', V(0, s * (h - .034), 0), V(0, s * (h - .008), 0), core * 1.14, 14); k.rod('steel', V(0, s * (h - .01), 0), V(0, s * h, 0), core * .62, 6); } return k.geos();
}

export function createInsulators(mats){
  const cache = {}, get = (key, f) => cache[key] ||= f();
  const put = (p, geos, pos, dir, mat) => { const g = new THREE.Group(); g.position.copy(pos); if(dir) g.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); p.add(g); for(const [m, q] of geos) g.add(new THREE.Mesh(q, m === 'porc' && mat || mats[m])); return g; };
  return {
    /** ลูกถ้วยก้านตรง ฐานที่ผิวคอน (x,y,z) ตั้งขึ้นหรือชี้ตาม dir */
    pin(p, x, y, z, dir){ put(p, get('pin', pinKit), V(x, y, z), dir); },
    /** ลูกถ้วยแขวนจากจุดยึดไปตาม dir → จุดเริ่มสาย, drop = ความสูงเหนือผิวคอน (ใส่เสาเหล็กฉากรับ) */
    strain(p, x, y, z, dir, { drop = 0, n = 4, pitch = .14, R = .1, first = .16, mat } = {}){ const k = get('s' + [n, pitch, R, first], () => stringKit(n, pitch, R, first)), d = dir.clone().normalize(), a = V(x, y, z); put(p, k, a, d, mat);
      if(drop) put(p, get('drop' + drop, () => { const q = new Kit(); for(const s of [-1, 1]) q.box('steel', .008, drop + .06, .05, s * .02, -drop / 2 + .02, 0); q.box('steel', .1, .01, .09, 0, -drop + .005, 0); q.rod('steel', V(-.034, 0, 0), V(.034, 0, 0), .009, 8); return q.geos(); }), a).rotation.y = Math.abs(d.x) > .7 ? Math.PI / 2 : 0;
      return a.addScaledVector(d, k.len); },
    /** ล่อฟ้าบนผิวคอน (x,y,z) → จุดต่อสายบน */
    arrester(p, x, y, z, { H = .36, n = 9, ry = 0, mat } = {}){ put(p, get('a' + H + n, () => arresterKit(H, n)), V(x, y, z), null, mat).rotation.y = ry; return V(x, y + H - .004, z); },
    /** ลูกถ้วยแท่งยาว L กึ่งกลาง (x,y,z) ตามแกน dir */
    post(p, x, y, z, dir, L, core, R, n, mat){ put(p, get('p' + [L, core, R, n], () => postKit(L, core, R, n)), V(x, y, z), dir, mat); },
  };
}
