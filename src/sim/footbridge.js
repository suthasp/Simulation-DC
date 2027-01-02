// สะพานลอยคนข้ามถนนรังสิต-นครนายก (ทล.305) แบบรูปถ่าย: คานคอนกรีตช่วงเดียวข้ามถนนสองฝั่ง ชานครึ่งวงกลมยื่นฝั่งตะวันตก บันไดวกกลับลงทางตะวันออก
//   ราวเหล็กซี่ เสาไฟบนสะพาน ป้ายจำกัดความสูง แบริเออร์ขาวดำและราวกันชนริมทาง
//   หน่วยเมตร ตามแนวคลอง: +x = ตะวันตก, +z = เหนือ  x=0 กลางสะพาน, z=0 กลางถนน   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น fb)
import * as THREE from 'three';
import { Leaves } from './frontFence';
import { beam } from './temfah';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const seq = (s) => { const f = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; f(); return f; };
const lin = (h) => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
/** U,Z ตำแหน่งตามแนวคลอง, H ครึ่งความยาวพื้นสะพาน, W ครึ่งกว้าง, Y ผิวทางเดินที่ปลาย, CAM โก่งกลางช่วง, SW กว้างบันได, R รัศมีชาน, C แนวเสา, N/RUN จำนวนขั้นและลูกนอน */
export const FB = { U: 20, Z: 28.5, H: 13.5, W: 1.25, Y: 6.55, CAM: .3, SW: 1.55, C: 13, N1: 14, N2: 26, RUN: .3, MID: 1.2, G: -.05 };
const SX = (() => { const a = FB.W - FB.N1 * FB.RUN, b = a - FB.MID; return { a, b, end: b - FB.N2 * FB.RUN }; })();      // แนวพักบันไดและตีนบันได

/* ── พื้นผิว ── */
const blot = (c, x, y, R, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); };
/** คอนกรีตเก่ากลางแจ้ง: คราบน้ำไหล ตะไคร่ดำ รอยแบบหล่อ รูพรุน */
const concrete = (cv, base, dark, sd) => cv(1024, 1024, (c, w, h) => { const r = seq(sd); c.fillStyle = base; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 110; i++){ const x = r() * w, y = r() * h, R = r(30, 150), q = r() < .55 ? '92,88,76' : '236,232,220', a = r(.03, .13); for(const X of [x - w, x, x + w]) for(const Y of [y - h, y, y + h]) blot(c, X, Y, R, q, a); }
  for(let i = 0; i < 150; i++){ const x = r() * w, y = r() * h, L = r(60, 420), b = r(2, 15), a = r(.05, .22) * dark; for(const Y of [y, y - h]){ const g = c.createLinearGradient(0, Y, 0, Y + L); g.addColorStop(0, `rgba(48,46,38,${a})`); g.addColorStop(1, 'rgba(48,46,38,0)'); c.fillStyle = g; c.fillRect(x, Y, b, L); } }
  c.fillStyle = 'rgba(70,66,56,.2)'; for(let y = 0; y < h; y += 256) c.fillRect(0, y, w, 2); c.fillRect(300, 0, 2, h); for(let i = 0; i < 2600; i++){ c.fillStyle = r() < .6 ? `rgba(60,56,48,${r(.1, .4)})` : `rgba(250,246,236,${r(.1, .3)})`; c.fillRect(r() * w, r() * h, r(1, 3.4), r(1, 3)); } });
/** สีทาแบริเออร์: ซีด ลอก คราบเขม่าล่าง */
const paint = (cv, base, chip, sd) => cv(512, 512, (c, w, h) => { const r = seq(sd); c.fillStyle = base; c.fillRect(0, 0, w, h); for(let i = 0; i < 46; i++) blot(c, r() * w, r() * h, r(20, 110), '96,90,78', r(.05, .2)); for(let i = 0; i < 230; i++){ c.fillStyle = `rgba(${chip},${r(.25, .7)})`; c.beginPath(); c.ellipse(r() * w, r() * h, r(1, 9), r(1, 5), r() * 3, 0, 7); c.fill(); } });
/** สีราวเหล็กเทาขาว มีสนิมเป็นจุด */
const rail = (cv) => cv(256, 256, (c, w, h) => { const r = seq(91); c.fillStyle = '#c9cdcb'; c.fillRect(0, 0, w, h); for(let i = 0; i < 90; i++) blot(c, r() * w, r() * h, r(4, 26), r() < .45 ? '132,84,50' : '150,154,152', r(.1, .45)); });
const limit = (cv) => cv(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = '#c8242c'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#f2f2ec'; c.beginPath(); c.arc(128, 128, 98, 0, 7); c.fill(); c.fillStyle = '#17181a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 74px Arial,sans-serif'; c.fillText('5.00', 128, 124, 176); c.font = '900 34px "Noto Sans Thai",Tahoma,sans-serif'; c.fillText('ม.', 128, 172); for(const s of [-1, 1]){ c.beginPath(); c.moveTo(128 - 20, 128 + s * 90); c.lineTo(128 + 20, 128 + s * 90); c.lineTo(128, 128 + s * 66); c.fill(); } });

export function footbridgeMats({ cv, tex, std, glow }){
  const o = { fbC: std(0xe0dbcf, .94, 0, tex(concrete(cv, '#b9b4a6', 1, 11), true), 4), fbD: std(0xffffff, .96, 0, tex(concrete(cv, '#8d897c', 1.9, 23), true), 3), fbT: std(0xa9a69c, .95, 0, tex(concrete(cv, '#c6c2b6', .5, 37), true), 3), fbW: std(0xffffff, .8, 0, tex(paint(cv, '#e6e5df', '120,116,104', 41), true), 1.6), fbK: std(0xffffff, .8, 0, tex(paint(cv, '#26282a', '150,146,136', 43), true), 1.6), fbR: std(0xffffff, .5, .3, tex(rail(cv), true), .8), fbZ: std(0xa4abaf, .38, .7), fbS: std(0xffffff, .5, 0, tex(limit(cv)), 0, { transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), fbL: glow(std(0xf6f2e4, .25, 0), 1.6) };
  o.fbS.userData.noCast = true; return o;
}

/* ── รูปทรง ── */
const flat = (P) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
/** แผ่นหนา: เส้นรอบรูป pts [x,y] ดึงตามแกน z จาก z0 ถึง z1 */
const slab = (q, m, pts, z0, z1) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: z1 - z0, bevelEnabled: false }); q.put(m, g, V(0, 0, z0)); };
/** หน้าตัด pts [z,y] ดึงตามแกน x */
const along = (q, m, pts, x0, x1) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y))), { depth: x1 - x0, bevelEnabled: false }); g.rotateY(PI / 2); q.put(m, g, V(x0, 0, 0)); };
/** พื้นผิวที่ปลายสะพาน z ใด ๆ (โก่งขึ้นกลางช่วง) */
const deckY = (z) => FB.Y + FB.CAM * (1 - Math.min(1, (z / FB.H) ** 2));
/** คานสะพาน: กวาดหน้าตัดไปตามความยาว */
function sweep(q, m, prof, z0, z1, n){ const P = [], at = (k, i) => { const z = z0 + (z1 - z0) * k / n, [x, y] = prof[i % prof.length]; return [x, deckY(z) + y, z]; }, tri = (...v) => v.forEach((p) => P.push(...p)); for(let k = 0; k < n; k++) for(let i = 0; i < prof.length; i++){ const a = at(k, i), b = at(k, i + 1), c = at(k + 1, i + 1), d = at(k + 1, i); tri(a, c, b, a, d, c); }
  for(const k of [0, n]){ const f = THREE.ShapeUtils.triangulateShape(prof.map(([x, y]) => new THREE.Vector2(x, y)), []); for(const [a, b, c] of f) k ? tri(at(k, a), at(k, b), at(k, c)) : tri(at(k, a), at(k, c), at(k, b)); } q.put(m, flat(P), V(0, 0, 0)); }
const ring = (L, close) => L.slice(1).map((p, i) => [L[i], p]).concat(close ? [[L[L.length - 1], L[0]]] : []);
/** ราวซี่เหล็กตามแนวจุด L (จุดอยู่บนผิวพื้น) */
function fence(q, L, { step = .13, H = 1.05, post = 2 } = {}){ for(const h of [.1, H - .16, H]) for(const [a, b] of ring(L)) q.rod('fbR', a.clone().setY(a.y + h), b.clone().setY(b.y + h), h === H ? .027 : .016, 7);
  let s = 0, next = 0, np = 0; for(const [a, b] of ring(L)){ const l = a.distanceTo(b); while(next <= s + l + 1e-4){ const p = a.clone().lerp(b, (next - s) / l), big = next >= np - 1e-4; if(big){ np += post; q.rod('fbR', p, p.clone().setY(p.y + H), .024, 8); q.rod('fbR', p, p.clone().setY(p.y + .012), .055, 8); } else q.rod('fbR', p.clone().setY(p.y + .1), p.clone().setY(p.y + H - .16), .0075, 5); next += step; } s += l; } const e = L[L.length - 1]; q.rod('fbR', e, e.clone().setY(e.y + H), .024, 8);
  for(const [a, b] of ring(L)) wall(q, a, b); }
/** แผ่นกันเดินทะลุราว (มองไม่เห็น) */
function wall(q, a, b){ const t = .03, n = V(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(t), P = []; for(const s of [-1, 1]){ const A = a.clone().addScaledVector(n, s), B = b.clone().addScaledVector(n, s), C = B.clone().setY(b.y + 1.5), D = A.clone().setY(a.y + 1.5); for(const v of [A, B, C, A, C, D]) P.push(v.x, v.y, v.z); } q.put('mpH', flat(P), V(0, 0, 0)); }
/** ราวท่อขนานบันได 3 เส้น */
function stairRail(q, L){ for(const h of [.38, .72, 1.05]) for(const [a, b] of ring(L)) q.rod('fbR', a.clone().setY(a.y + h), b.clone().setY(b.y + h), h > 1 ? .027 : .018, 8); for(const [a, b] of ring(L)){ const n = Math.max(1, Math.round(a.distanceTo(b) / 1.25)); for(let k = 0; k <= n; k++){ const p = a.clone().lerp(b, k / n); q.rod('fbR', p.clone().setY(p.y - .05), p.clone().setY(p.y + 1.05), .022, 8); } wall(q, a, b); } }

/** ปลายสะพานหนึ่งฝั่ง  s = -1 ฝั่งคลอง (ใต้), +1 ฝั่งเหนือ */
function side(q, s, lf, r){
  const { W, H, Y, SW, C, N1, N2, RUN, MID, G } = FB, X = W, Z = (w) => s * w, zz = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], RI = (Y - G) / (N1 + N2);
  // เสา หัวเสาผายรับคาน ฐาน
  const [c0, c1] = zz(C - .3, C + .3), yb = deckY(C) - 1.15; q.rbox('fbC', -.4, .4, -.4, yb - .62, c0, c1, .05); slab(q, 'fbC', [[-.4, yb - .63], [.4, yb - .63], [.86, yb - .16], [.86, yb], [-.86, yb], [-.86, yb - .16]], c0 - .03, c1 + .03); q.rbox('fbD', -.62, .62, -.4, .03, ...zz(C - .5, C + .5), .03);
  // ชานครึ่งวงกลม: ขอบบาง โคนหนา
  { const R = SW, n = 22, P = [], tri = (...v) => v.forEach((p) => P.push(p.x, p.y, p.z)), at = (k, t) => { const a = -PI / 2 + PI * k / n; return V(X + Math.cos(a) * R * t, 0, Z(H) + Math.sin(a) * R * t); }, lo = (p) => p.clone().setY(Y - .2 - .42 * (1 - Math.min(1, (p.x - X) / R)) ** 1.5), up = (p) => p.clone().setY(Y);
    for(let k = 0; k < n; k++) for(let j = 0; j < 5; j++){ const [a, b, c, d] = [at(k, j / 5), at(k + 1, j / 5), at(k + 1, (j + 1) / 5), at(k, (j + 1) / 5)]; tri(up(a), up(b), up(c), up(a), up(c), up(d)); tri(lo(a), lo(c), lo(b), lo(a), lo(d), lo(c)); if(j === 4) tri(up(d), up(c), lo(c), up(d), lo(c), lo(d)); } for(let j = 0; j < 5; j++) for(const k of [0, n]){ const a = at(k, j / 5), b = at(k, (j + 1) / 5); k ? tri(up(a), lo(b), up(b), up(a), lo(a), lo(b)) : tri(up(a), up(b), lo(b), up(a), lo(b), lo(a)); }
    q.put('fbC', flat(P), V(0, 0, 0)); const rim = (o, y) => Array.from({ length: n + 1 }, (_, k) => { const p = at(k, 1 - o / R); p.y = y; return p; }); for(const [a, b] of ring(rim(.06, Y + .03))) beam(q, 'fbD', a, b, .13, .1);
    fence(q, [V(X - .02, Y + .08, Z(H) - R + .07), ...rim(.07, Y + .08), V(X - .02, Y + .08, Z(H) + R - .07)], { post: 1.1 }); }
  // คานรับชานและพื้นปลายสะพาน
  q.rbox('fbC', W - .5, W + .12, Y - .62, Y - .02, ...zz(H - SW + .06, H - .02), .02); q.rbox('fbC', W - .2, W + .1, Y - .5, Y - .06, ...zz(H, H + SW - .05), .02);
  // บันได: แม่บันไดและขั้น ท้องเรียบ พักหนึ่งช่วง
  const top = [[X, Y]], nose = [V(X, Y, 0)]; let x = X, y = Y; for(let k = 0; k < N1 + N2; k++){ y -= RI; top.push([x, y]); x -= k === N1 - 1 ? RUN + MID : RUN; top.push([x, y]); if(k === N1 - 1) nose.push(V(SX.a, y, 0), V(SX.b, y, 0)); } nose.push(V(SX.end, G, 0));
  const yl = Y - N1 * RI, bot = [[SX.end, G - .15], [SX.end + .55, G - .15], [SX.b + .12, yl - .3], [SX.a + .1, yl - .3], [X, Y - .42]], [w0, w1] = zz(H + .1, H + SW - .1); slab(q, 'fbT', [...top, ...bot], w0, w1);
  const lip = [[X, Y + .1], [SX.a, yl + .12], [SX.b, yl + .12], [SX.end - .1, G + .1], [SX.end - .1, G - .2], [SX.end + .5, G - .2], [SX.b + .12, yl - .36], [SX.a + .1, yl - .36], [X, Y - .5]]; for(const e of [0, SW - .11]) slab(q, 'fbC', lip, ...zz(H + e, H + e + .11));
  for(let k = 0, a = X, b = Y; k < N1 + N2; k++){ b -= RI; const t = a; a -= k === N1 - 1 ? RUN + MID : RUN; q.span('fbD', t - .035, t - .002, b + .001, b + .004, w0, w1); void a; }   // คราบในซอกขั้น
  for(const e of [.055, SW - .055]) stairRail(q, nose.map((p) => p.clone().setY(p.y + .1).setZ(Z(H + e))));
  q.rbox('fbT', SX.end - 1.5, SX.end + .1, -.3, G + .012, ...zz(H - .1, H + SW + .1), .01);
  // หญ้าขึ้นโคนเสาและตีนบันได
  const GR = [0x5f8a34, 0x4b7428, 0x86a04a, 0xa9a860].map(lin); for(let i = 0; i < 260; i++){ const k = r() < .4, px = k ? r(-.9, .9) : r(SX.end, -1), pz = k ? C + (r() < .5 ? -1 : 1) * r(.36, .62) : H + r() * SW, L = r(.12, .42); if(!k && px > -4 && L > .3) continue; const a = r(0, 7), D = V(Math.cos(a) * .35, 1, Math.sin(a) * .35).normalize(), N = V(Math.cos(a), -.35, Math.sin(a)).normalize(); lf.add(V(px, -.08, Z(pz)), D, N, L, .014, GR[i & 3]); }
}

/** แบริเออร์คอนกรีต ยาว x0..x1 ที่แนว z  striped = ทาขาวดำสลับเมตรละสี */
function barrier(q, x0, x1, z, striped){ const P = [[-.27, -.2], [-.27, .08], [-.15, .3], [-.09, .86], [.09, .86], [.15, .3], [.27, .08], [.27, -.2]].map(([a, y]) => [z + a, y]), n = Math.round((x1 - x0) / (striped ? .8 : 2)), w = (x1 - x0) / n; for(let k = 0; k < n; k++) along(q, striped ? (k % 2 ? 'fbK' : 'fbW') : 'fbC', P, x0 + k * w + (striped ? 0 : .008), x0 + (k + 1) * w - (striped ? 0 : .008)); }
/** ราวกันชนเหล็กลอน W บนเสาเหล็ก หันหน้าเข้าถนนทาง f */
function wbeam(q, x0, x1, z, f){ const O = [[0, .72], [.05, .69], [.06, .64], [0, .58], [0, .54], [.06, .48], [.05, .43], [0, .4]], P = []; for(let i = 1; i < O.length; i++){ const [a, b] = [O[i - 1], O[i]], v = (x, [o, y], t) => [x, y, z + f * (o + t)]; for(const t of [0, -.006]){ const A = v(x0, a, t), B = v(x1, a, t), C = v(x1, b, t), D = v(x0, b, t); for(const p of (t === 0) === (f > 0) ? [A, D, C, A, C, B] : [A, C, D, A, B, C]) P.push(...p); } } q.put('fbZ', flat(P), V(0, 0, 0));
  for(let x = x0 + .3; x <= x1; x += 2){ q.rod('fbZ', V(x, -.3, z - f * .1), V(x, .74, z - f * .1), .057, 12); q.rod('fbZ', V(x, .74, z - f * .1), V(x, .76, z - f * .1), .057, 12, .02); q.rbox('fbZ', x - .05, x + .05, .48, .64, Math.min(z, z - f * .06), Math.max(z, z - f * .06), .004); for(const y of [.64, .48]) q.nut(V(x, y, z + f * .06), V(0, 0, f), .012); } }
/** เสาไฟกิ่งเดี่ยวเกาะขอบสะพาน ยื่นออกทาง e (±x) */
function lampOn(q, z, e, lamp){ const y = deckY(z), x = e * (FB.W + .07), H = 3.5; q.rbox('fbC', Math.min(x - e * .14, x + e * .14), Math.max(x - e * .14, x + e * .14), y - .34, y + .03, z - .17, z + .17, .02); q.rbox('fbZ', x - .11, x + .11, y + .03, y + .05, z - .11, z + .11, .004); for(const a of [-.075, .075]) for(const b of [-.075, .075]) q.nut(V(x + a, y + .05, z + b), V(0, 1, 0), .011);
  q.rod('fbZ', V(x, y + .05, z), V(x, y + H * .82, z), .05, 12, .038); q.wire('fbZ', [V(x, y + H * .8, z), V(x + e * .04, y + H * .95, z), V(x + e * .28, y + H + .18, z), V(x + e * .8, y + H + .36, z)], .03, 18);
  const p = V(x + e * 1.05, y + H + .42, z), R = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, e * .25)); q.put('fbZ', new THREE.SphereGeometry(1, 18, 10, 0, 2 * PI, 0, PI / 2).scale(.34, .12, .15), p, R); q.put('fbL', new THREE.SphereGeometry(1, 18, 8, 0, 2 * PI, PI / 2, PI / 2).scale(.27, .09, .12), p, R); lamp(p.x, p.y - .1, z, 9); }

/** สร้างสะพาน  lamp(x,y,z,R) = ดวงไฟกลางคืน   คืน mesh หญ้า */
export function buildFootbridge({ TF, std, lamp }, g){
  const { W, H, SW } = FB, q = TF.begin(), lf = new Leaves(), r = seq(8117), n = 16, L = Array.from({ length: n + 1 }, (_, k) => -H + 2 * H * k / n);
  sweep(q, 'fbC', [[-W, 0], [-W, -.15], [-.93, -.3], [-.84, -1.15], [.84, -1.15], [.93, -.3], [W, -.15], [W, 0]].reverse(), -H, H, n); sweep(q, 'fbT', [[-W + .13, .004], [-W + .13, -.01], [W - .13, -.01], [W - .13, .004]].reverse(), -H, H, n);
  // ขอบกันตกคราบดำ ราวสองข้าง (ฝั่งตะวันตกเว้นช่วงต่อชาน)
  const o = H - SW, edge = (x, a, b) => { const Z = [a, ...L.filter((z) => z > a + .2 && z < b - .2), b].map((z) => V(x, deckY(z) + .03, z)); for(const [s, e] of ring(Z)) beam(q, 'fbD', s, e, .14, .14); fence(q, Z.map((p) => p.clone().setY(p.y + .07))); };
  edge(-W + .06, -H, H); edge(W - .06, -o, o); for(const s of [-1, 1]){ beam(q, 'fbD', V(-W + .1, FB.Y + .03, s * (H - .07)), V(W, FB.Y + .03, s * (H - .07)), .14, .14); fence(q, [V(-W + .08, FB.Y + .1, s * (H - .07)), V(W - .02, FB.Y + .1, s * (H - .07))], { post: 1.2 }); side(q, s, lf, r); }
  for(const [z, e] of [[-9.6, 1], [-3.4, -1], [3.6, 1], [9.8, -1]]) lampOn(q, z, e, lamp);
  // ป้ายจำกัดความสูง 5.00 ม. หันหารถที่วิ่งเข้ามา
  for(const [z, s] of [[7, 1], [-7, -1]]){ const y = deckY(z) - .7, x = s * .905; q.rod('fbZ', V(x - s * .02, y, z), V(x + s * .025, y, z), .31, 32); q.put('fbS', new THREE.PlaneGeometry(.62, .62), V(x + s * .03, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * PI / 2, 0))); }
  for(const z of L.slice(1, -1)) for(const s of [-1, 1]) q.rod('fbZ', V(s * (W - .03), deckY(z) - .1, z), V(s * (W + .07), deckY(z) - .13, z), .022, 8);      // ท่อระบายน้ำ
  // แบริเออร์และราวกันชนริมทาง
  barrier(q, SX.end + .4, 4.4, -12.38, true); wbeam(q, 4.3, 24.4, -12.4, 1); barrier(q, 1.2, 15.6, 12.42, true); barrier(q, SX.end + .4, 1.2, 12.42, false);
  q.end(g); const m = lf.mesh(std(0xffffff, .8, 0, null, 0, { vertexColors: true, side: THREE.DoubleSide })); m.name = 'footbridge-green'; return m;
}
