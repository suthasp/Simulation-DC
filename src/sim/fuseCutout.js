// ดรอปเอาต์ฟิวส์คัตเอาต์ 22 kV แบบ U-TAH ขนาดจริง (เมตร) ครบ 9 ส่วนตามแบบ
//   1 ตัวยึดรัดคอน  2 เหล็กยึดฝังลูกถ้วย  3 ขั้วต่อสาย  4 หน้าสัมผัสบนชุบเงิน  5 ตะขอ Load Break
//   6 ห่วงดึง  7 ท่อฟิวส์ใยแก้ว  8 บานพับล่าง  9 ลูกถ้วยพอร์ซเลนเคลือบน้ำตาล
//   พิกัดในโมเดล: +z = ด้านหน้า (ห่างจากคอน), y = แนวลูกถ้วย  ตัวลูกถ้วยเอนหัวออกหน้า 18° ให้ท่อฟิวส์ตกลงเองเมื่อฟิวส์ขาด
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TILT = 18 * Math.PI / 180, OUT = .2, DROP = -.07;
const TOP = V(0, .285, -.02), BOT = V(0, -.272, -.078);         // จุดต่อสายบน/ล่าง (ในแกนลูกถ้วย)

// กล่องรวมชิ้นส่วนแยกตามวัสดุ
export class Kit {
  constructor(){ this.by = {}; }
  put(m, g, pos, q){ g = g.index ? g.toNonIndexed() : g; const M = new THREE.Matrix4().compose(pos || V(0, 0, 0), q || new THREE.Quaternion(), V(1, 1, 1)); (this.by[m] ||= []).push(g.applyMatrix4(M)); }
  rod(m, a, b, r, n = 10, r2 = r){ this.put(m, new THREE.CylinderGeometry(r2, r, a.distanceTo(b), n), a.clone().lerp(b, .5), new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize())); }
  wire(m, pts, r, n = 20){ this.put(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.ceil(n * .6), r, 5)); }
  box(m, w, h, d, x, y, z){ this.put(m, new THREE.BoxGeometry(w, h, d), V(x, y, z)); }
  ring(m, R, r, x, y, z, ry = Math.PI / 2){ this.put(m, new THREE.TorusGeometry(R, r, 6, 14), V(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, ry)); }
  // แผ่นเหล็กพับตามจุด [z, y] กว้าง w หนา t
  strip(m, P, w, t, x = 0){ for(let i = 0; i < P.length - 1; i++){ const a = V(x, P[i][1], P[i][0]), b = V(x, P[i + 1][1], P[i + 1][0]), d = b.clone().sub(a), L = d.length(); this.put(m, new THREE.BoxGeometry(w, t, L + t * .9), a.lerp(b, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize())); } }
  // แผ่นหล่อรูปทรง [z, y] หนา t วางที่ระนาบ x
  plate(m, P, t, x){ const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(([z, y]) => new THREE.Vector2(-z, y))), { depth: t, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 1 }).translate(0, 0, -t / 2); this.put(m, g, V(x, 0, 0), new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 2)); }
  // สลักเกลียว: ก้าน หัวหกเหลี่ยม แหวน และน็อต จาก a (หัว) ไป b (ปลายเกลียว)
  bolt(a, b, r){ const d = b.clone().sub(a).normalize(), at = (p, k) => p.clone().addScaledVector(d, k); this.rod('steel', at(a, -r), b, r, 6); this.rod('steel', at(a, -r * 1.5), a, r * 1.9, 6); this.rod('steel', a, at(a, r * .4), r * 2.4, 8); this.rod('steel', at(b, -r * 4), at(b, -r * 2.2), r * 1.9, 6); this.rod('steel', at(b, -r * 4.5), at(b, -r * 4), r * 2.4, 8); }
  // ขั้วต่อสายแบบประกับ: แผ่นล่าง แผ่นบน และน็อตขัน (สายวิ่งตามแกน x)
  clamp(y, z, s){ this.box('steel', .05, .009, .034, 0, y, z); this.box('steel', .044, .011, .03, 0, y + s * .021, z); this.bolt(V(0, y - s * .012, z - .011), V(0, y + s * .056, z - .011), .0055); this.rod('steel', V(-.03, y + s * .011, z + .006), V(.03, y + s * .011, z + .006), .0065, 8); }
  geos(){ return Object.entries(this.by).map(([m, l]) => { const g = mergeGeometries(l); l.forEach((q) => q.dispose()); return [m, g]; }); }
}

function porcelain(){   // ลูกถ้วย: ปลายเรียบ ครีบล่าง 8 ชั้น ช่วงกลางเรียบ ครีบบน 9 ชั้น
  const P = [[0, -.233], [.036, -.233], [.0405, -.228], [.0405, -.19]], shed = (y) => P.push([.041, y], [.073, y - .001], [.0745, y + .002], [.046, y + .0115]);
  for(let i = 0; i < 8; i++) shed(-.184 + i * .0178); P.push([.044, -.036], [.05, -.029], [.05, .052], [.044, .059]); for(let i = 0; i < 9; i++) shed(.064 + i * .0163); P.push([.0405, .213], [.0405, .228], [.036, .233], [0, .233]);
  return new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 15);
}

function body(){
  const k = new Kit(); k.put('porc', porcelain());                                                                                  // 9
  // ปลายบน: ฝาเหล็ก รางเหล็กพับ (channel) ยื่นออกหน้า ขั้วต่อสาย
  k.rod('steel', V(0, .232, 0), V(0, .244, 0), .03, 16); k.strip('steel', [[-.045, .247], [.03, .25], [.235, .287]], .054, .005); for(const s of [-1, 1]) k.strip('steel', [[.03, .24], [.235, .277]], .004, .022, s * .027);
  k.bolt(V(0, .262, .012), V(0, .222, .012), .006); k.clamp(.262, -.026, 1);                                                          // 3
  // หน้าสัมผัสบน: แหนบชุบเงินกดหัวท่อฟิวส์
  k.strip('silver', [[.06, .247], [.1, .24], [.15, .222], [.185, .2115], [.205, .2085], [.225, .2125], [.24, .228]], .03, .0028); k.strip('silver', [[.075, .25], [.13, .245], [.19, .226], [.215, .224]], .022, .0022); k.bolt(V(0, .272, .082), V(0, .232, .082), .005);   // 4
  // ตะขอ Load Break สองข้าง
  for(const s of [-1, 1]) k.wire('steel', [V(s * .029, .262, .15), V(s * .034, .232, .165), V(s * .04, .204, .2), V(s * .041, .194, .245), V(s * .038, .204, .272), V(s * .034, .226, .276), V(s * .032, .24, .266)], .0052, 24);
  k.box('steel', .062, .024, .005, 0, .243, .145);                                                                                    // 5
  // ท่อฟิวส์ หัวทองเหลือง ห่วงดึง
  const z = .205; k.rod('tube', V(0, -.268, z), V(0, .17, z), .0158, 18); k.rod('bore', V(0, -.2685, z), V(0, -.267, z), .0115, 14);
  k.put('label', new THREE.CylinderGeometry(.0162, .0162, .036, 12, 1, true, -.9, 1.8), V(0, -.085, z)); k.put('label', new THREE.CylinderGeometry(.0162, .0162, .012, 18, 1, true), V(0, .1, z));   // 7
  k.rod('brass', V(0, .145, z), V(0, .186, z), .0212, 18); k.rod('brass', V(0, .186, z), V(0, .195, z), .0212, 18, .015); k.rod('silver', V(0, .195, z), V(0, .206, z), .0135, 16, .0095); k.rod('brass', V(0, .1445, z), V(0, .151, z), .0232, 18);
  k.plate('brass', [[.215, .184], [.238, .176], [.246, .168], [.243, .158], [.22, .15]], .009, 0); k.ring('brass', .0205, .0045, 0, .147, .258);   // 6
  // ปลอกล่างและแขนบานพับ
  k.rod('brass', V(0, -.246, z), V(0, -.19, z), .0222, 18); for(const y of [-.246, -.194]) k.rod('brass', V(0, y, z), V(0, y + .006, z), .0245, 18); k.box('brass', .03, .036, .02, 0, -.222, .184);
  k.plate('brass', [[.19, -.206], [.172, -.212], [.148, -.262], [.143, -.282], [.155, -.291], [.168, -.284], [.192, -.24]], .02, 0); k.rod('brass', V(-.046, -.279, .154), V(.046, -.279, .154), .0075, 12);
  // บานพับล่าง: แก้มหล่อสองข้างมีร่องรับสลัก คานเชื่อม หน้าสัมผัส ห่วงดีดสายฟิวส์
  for(const s of [-1, 1]) k.plate('brass', [[.018, -.245], [.075, -.245], [.105, -.256], [.138, -.254], [.143, -.268], [.146, -.288], [.156, -.292], [.164, -.284], [.166, -.262], [.177, -.262], [.18, -.287], [.166, -.306], [.142, -.309], [.1, -.292], [.06, -.268], [.018, -.262]], .006, s * .031);
  k.box('brass', .066, .009, .062, 0, -.2495, .046); k.box('brass', .06, .026, .006, 0, -.281, .1); k.strip('silver', [[.07, -.258], [.115, -.27], [.139, -.268], [.143, -.258]], .024, .0025);
  k.ring('brass', .0145, .0035, .02, -.236, .142); k.strip('brass', [[.148, -.25], [.17, -.268], [.198, -.274]], .012, .004, .02);                    // 8
  k.wire('copper', [V(0, -.262, z), V(.003, -.284, .204), V(.012, -.303, .188), V(.024, -.302, .165), V(.03, -.282, .13), V(.024, -.268, .098)], .0026, 18);   // หางสายฟิวส์ลิงก์
  // ปลายล่าง: ฝาเหล็ก แผ่นยึด ขั้วต่อสาย
  k.rod('steel', V(0, -.244, 0), V(0, -.232, 0), .03, 16); k.strip('steel', [[.06, -.243], [-.035, -.243], [-.055, -.25], [-.1, -.25]], .042, .005); k.bolt(V(0, -.24, .012), V(0, -.282, .012), .006); k.clamp(-.258, -.082, -1);
  const T = new THREE.Matrix4().makeRotationX(TILT); return k.geos().map(([m, g]) => [m, g.applyMatrix4(T)]);
}
// ตัวยึด: แผ่นเหล็กประกบหน้า-หลังคอน รัดด้วยสลักเกลียวยาว 2 ตัว แล้วต่อกับเหล็กที่ฝังในลูกถ้วย (hd, hh = ครึ่งความหนา/ความสูงของคอน)
function bracket(hd, hh){
  const k = new Kit(), f = hd + .004, y = hh + .03, jy = -hh - .055, jz = hd + .085, M = V(0, -.012, -.046).applyAxisAngle(V(1, 0, 0), TILT).add(V(0, DROP, hd + OUT));
  k.strip('steel', [[f, y], [f, -hh - .02], [f + .02, jy + .004], [jz + .022, jy]], .04, .0075); k.strip('steel', [[-f, y], [-f, -y]], .04, .0075); for(const s of [-1, 1]) k.bolt(V(0, s * (hh + .012), f + .005), V(0, s * (hh + .012), -f - .045), .0065);   // 1
  k.strip('steel', [[jz - .024, jy + .0085], [jz + .022, jy + .0085], [M.z - .022, M.y - .004], [M.z + .01, M.y]], .032, .008); k.bolt(V(0, jy + .013, jz), V(0, jy - .038, jz), .0075);   // 2
  return k.geos();
}

/** cutout(p, x, y, z, ry, hd, hh): ยึดกับคอนที่ (x,y,z) หันหน้าไป ry (0 = +z) → {a, b} จุดต่อสายบน/ล่างในพิกัดของ p */
export function createCutouts(std){
  const mat = { porc: std(0x43190f, .13, .02), steel: std(0xbfc4c6, .36, .75), brass: std(0xa98a4c, .4, .72), silver: std(0xe2e4e4, .2, .9), tube: std(0x8b98a3, .42, .03), bore: std(0x101214, .9, 0), label: std(0xe8791c, .55, 0), copper: std(0xb8714a, .4, .75) }, cache = {}; let main;
  const place = (p, x, y, z, ry = 0, hd = .06, hh = .06) => {
    main ||= body(); const br = cache[hd + '|' + hh] ||= bracket(hd, hh), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
    for(const [list, oy, oz] of [[main, DROP, hd + OUT], [br, 0, 0]]) for(const [m, q] of list){ const o = new THREE.Mesh(q, mat[m]); o.position.set(0, oy, oz); g.add(o); }
    const at = (v) => v.clone().applyAxisAngle(V(1, 0, 0), TILT).add(V(0, DROP, hd + OUT)).applyAxisAngle(UP, ry).add(g.position); return { a: at(TOP), b: at(BOT) };
  };
  place.mat = mat; return place;
}
