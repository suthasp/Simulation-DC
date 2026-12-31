// เสาไฟฟ้าคอนกรีตอัดแรง คอนสาย และสายไฟ (เมตร)   ชื่อวัสดุ = คีย์ใน TFM
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, U = V(0, 1, 0), Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

/** ผิวคอนกรีตหล่อแบบเหล็ก: คราบน้ำไหลแนวตั้ง ฟองอากาศ เม็ดทราย (ปูซ้ำได้) */
export const poleCanvas = (cv) => cv(1024, 1024, (c, w, h) => { const r = seq(5077); c.fillStyle = '#a8a49a'; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 260; i++){ const x = r() * w, y = r() * h, L = 120 + r() * 520, W = 3 + r() * 16, k = r() < .6 ? '66,62,54' : '205,202,192', a = .05 + r() * .13; for(const dy of [0, -h]){ const g = c.createLinearGradient(0, y + dy, 0, y + dy + L); g.addColorStop(0, `rgba(${k},0)`); g.addColorStop(.25, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x, y + dy, W, L); } }
  for(let i = 0; i < 26000; i++){ c.fillStyle = r() < .55 ? 'rgba(52,48,42,.13)' : 'rgba(232,229,220,.13)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } for(let i = 0; i < 420; i++){ c.fillStyle = `rgba(46,42,36,${.25 + r() * .35})`; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 2.6, 0, 7); c.fill(); } });
/** คราบดำหัวเสาและตะไคร่โคนเสา (พื้นใส) บน = หัวเสา */
export const grimeCanvas = (cv) => cv(256, 1024, (c, w, h) => { const r = seq(91); for(let i = 0; i < 70; i++){ const x = r() * w, L = 40 + r() * r() * 420, g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, 'rgba(38,36,32,.42)'); g.addColorStop(1, 'rgba(38,36,32,0)'); c.fillStyle = g; c.fillRect(x, 0, 4 + r() * 18, L); }
  const b = c.createLinearGradient(0, h - 150, 0, h); b.addColorStop(0, 'rgba(58,54,42,0)'); b.addColorStop(1, 'rgba(50,46,36,.6)'); c.fillStyle = b; c.fillRect(0, h - 150, w, 150); for(let i = 0; i < 40; i++){ const x = r() * w, y = h - r() * r() * 190, R = 10 + r() * 30, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, i % 2 ? 'rgba(70,82,44,.34)' : 'rgba(44,40,34,.34)'); g.addColorStop(1, 'rgba(50,50,40,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); } });
/** ป้ายเตือนไฟฟ้าแรงสูง */
export const hvSign = (cv) => cv(256, 340, (c, w, h) => { const F = 'Tahoma,"Noto Sans Thai",sans-serif'; c.fillStyle = '#f0c312'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 9; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#111'; c.beginPath(); c.moveTo(128, 28); c.lineTo(212, 170); c.lineTo(44, 170); c.fill(); c.fillStyle = '#f0c312'; c.beginPath(); [[136, 58], [108, 116], [128, 116], [116, 158], [150, 100], [130, 100], [148, 58]].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.fill(); c.fillStyle = '#c3161c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 54px ${F}`; c.fillText('อันตราย', 128, 208); c.fillStyle = '#111'; c.font = `700 32px ${F}`; c.fillText('ไฟฟ้าแรงสูง', 128, 258); c.font = '900 34px Arial'; c.fillText('22 kV', 128, 302); });

// แท่งสี่เหลี่ยมลบมุม ปลายสอบได้: ครึ่งความกว้างล่าง a บน b  uv: u รอบตัว 0..4, v 0..1
function taper(a, b, h, ch, open){
  const P = [], uv = [], ring = (s, k) => [[-s + k, -s], [s - k, -s], [s, -s + k], [s, s - k], [s - k, s], [-s + k, s], [-s, s - k], [-s, -s + k]], A = ring(a, ch), B = ring(b, ch * .8);
  for(let i = 0; i < 8; i++){ const j = (i + 1) % 8, p = [A[i][0], 0, A[i][1]], q = [A[j][0], 0, A[j][1]], r = [B[i][0], h, B[i][1]], s = [B[j][0], h, B[j][1]], u = Math.floor(i / 2), u0 = i % 2 ? u + .96 : u, u1 = i % 2 ? u + 1 : u + .96; for(const [v, t] of [[p, [u0, 0]], [r, [u0, 1]], [q, [u1, 0]], [q, [u1, 0]], [r, [u0, 1]], [s, [u1, 1]]]){ P.push(...v); uv.push(...t); } if(!open){ P.push(0, h, 0, ...s, ...r); uv.push(0, 1, 0, 1, 0, 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
const hole = (() => { let g; return () => (g ||= (() => { const s = new THREE.Shape(); s.absarc(0, .022, .017, 0, PI); s.absarc(0, -.022, .017, PI, 2 * PI); return new THREE.ShapeGeometry(s, 5); })()).clone(); })();

/** เสา: rb/rt = รัศมีถึงมุมที่โคน/ปลาย  o.sign = [ทิศป้าย มุม ry, ความสูง], o.plain = เสาเรียวไม่มีสายดิน */
export function buildPole({ TF }, root, x, z, h, rb = .21, rt = .13, o = {}){
  const q = TF.begin(), O = V(x, 0, z), a = rb * .7071, b = rt * .7071, s = (y) => a + (b - a) * y / h, F = [0, PI / 2, PI, -PI / 2], at = (ry, u, y, d) => V(x + Math.cos(ry) * u + Math.sin(ry) * d, y, z - Math.sin(ry) * u + Math.cos(ry) * d);
  q.put('poleC', taper(a, b, h, .02), O); q.put('poleG', taper(a + .0015, b + .0015, h, .02, true), O);
  for(let i = 0, y = .75; y < h - .5; i++, y += .5){ const k = i % 2; for(const f of [k, k + 2]){ const w = s(y) + .0025, r = Q(0, F[f], 0); q.put('dark', hole(), at(F[f], 0, y, w), r); } }
  for(const u of [-1, 1]) for(const v of [-1, 1]) q.rod('rust', V(x + u * b * .55, h - .01, z + v * b * .55), V(x + u * b * .55, h + .035, z + v * b * .55), .005, 6);   // ปลายลวดอัดแรง
  q.put('poleC', new THREE.CylinderGeometry(a * 1.75, a * 2.25, .2, 14), V(x, .1, z));                             // ปูนพอกโคนเสา
  if(o.plain) return q.end(root);
  // สายดินทองแดงแนบเสาจากหัวเสาลงหลักดิน มีเหล็กรัด
  { const ry = o.gnd ?? PI, u = .045; q.wire('earth', Array.from({ length: 9 }, (_, i) => { const y = h - .7 - i * (h - .9) / 8; return at(ry, u + (i % 2 ? .006 : -.004), y, s(y) + .008); }), .0055, 44); for(let y = 1.1; y < h - 1; y += 1.45){ const w = s(y) + .004; for(const f of F){ const p = at(f, 0, y, w), n = Math.abs(Math.sin(f)) > .5; q.box('zinc', n ? .003 : 2 * w, .02, n ? 2 * w : .003, p.x, p.y, p.z); } q.nut(at(ry, -.05, y, w), V(Math.sin(ry), 0, Math.cos(ry)), .006); } }
  if(o.sign){ const [ry, y] = o.sign, w = s(y) + .006, r = Q(0, ry, 0); q.put('zinc', new THREE.BoxGeometry(.21, .28, .003), at(ry, 0, y, w), r); q.put('poleS', new THREE.PlaneGeometry(.2, .27), at(ry, 0, y, w + .0022), r); for(const v of [-.12, .12]) q.nut(at(ry, 0, y + v, w + .002), V(Math.sin(ry), 0, Math.cos(ry)), .005); }
  q.end(root);
}

/** คอนคอนกรีตลบมุมยาว L ตามแกน z ของกลุ่ม (หมุน ry): กลาง (x,y,z) หนา w สูง h  brace = ค้ำแผ่นเหล็กรูปตัว V ลงเสา */
export function buildArm({ TF }, root, x, y, z, L, { w = .11, h = .12, ry = 0, brace = true, bolt = true } = {}){
  const q = TF.begin(), G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = ry; root.add(G);
  { const c = .012, S = new THREE.Shape(), a = w / 2, b = h / 2; S.moveTo(-a + c, -b); S.lineTo(a - c, -b); S.lineTo(a, -b + c); S.lineTo(a, b - c); S.lineTo(a - c, b); S.lineTo(-a + c, b); S.lineTo(-a, b - c); S.lineTo(-a, -b + c); S.closePath(); q.put('poleA', new THREE.ExtrudeGeometry(S, { depth: L, bevelEnabled: false }), V(0, 0, -L / 2)); }
  for(let i = -1; i <= 1; i += 2) for(const k of [.2, .5, .72]) for(const s of [-1, 1]) q.put('dark', new THREE.CircleGeometry(.011, 8), V(s * (w / 2 + .0015), 0, i * k * L / 2), Q(0, s * PI / 2, 0));   // รูร้อยน็อต
  if(bolt){ for(const s of [-1, 1]){ q.box('zinc', .006, .085, .085, s * .118, 0, 0); q.nut(V(s * .121, 0, 0), V(s, 0, 0), .014); } q.rod('zinc', V(-.15, 0, 0), V(.15, 0, 0), .008, 8); }
  if(brace){ const zt = Math.min(.68, L * .27), yb = -.62; for(const s of [-1, 1]){ const a = V(w / 2 + .005, -h * .1, s * zt), b = V(w / 2 + .005, yb, s * .085), d = b.clone().sub(a), l = d.length(); q.put('zinc', new THREE.BoxGeometry(.006, l + .05, .04), a.clone().lerp(b, .5), new THREE.Quaternion().setFromUnitVectors(U, d.normalize())); q.nut(a.clone().add(V(.003, 0, 0)), V(1, 0, 0), .011); } q.box('zinc', .05, .07, .2, .085, yb, 0); q.nut(V(.11, yb, 0), V(1, 0, 0), .014); }
  q.end(G);
}

/** สายอากาศตกท้องช้าง a→b มีลวดพันเสริม (armor rod) ที่จุดยึดสองปลาย */
export function buildSpan(q, a, b, sag, r = .0155, { m = 'wireC', arm = .38, seg } = {}){
  const L = a.distanceTo(b), f = (t) => { const v = a.clone().lerp(b, t); v.y -= sag * 4 * t * (1 - t); return v; }, n = seg || Math.min(30, Math.max(10, Math.round(L * 1.1)));
  q.put(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => f(i / n))), n, r, 6));
  if(arm && L > 2) for(const k of [0, 1]){ const t = (d) => k ? 1 - d / L : d / L; q.put('wireA', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([f(t(0)), f(t(arm * .5)), f(t(arm))]), 4, r * 1.45, 7)); q.rod('wireC', f(t(arm)), f(t(arm + .035)), r * 1.45, 7, r); }
}

/** สายแรงต่ำ 4 เส้นบนแร็คลูกรอก และสายสื่อสารมัดรวมของแนวเสาริมถนน  L = [{x,z,nx,nz}] n = ทิศออกจากถนน */
export function buildStreetLines({ TF }, root, L){
  const q = TF.begin(), r = seq(1234), off = (p, d, y) => V(p.x + p.nx * d, y, p.z + p.nz * d), LV = [8.75, 8.5, 8.25, 8.0], Yc = 6.35;
  L.forEach((p, k) => { const n = V(p.nx, 0, p.nz), ry = Math.atan2(p.nx, p.nz), rot = Q(0, ry, 0);
    q.put('zinc', new THREE.BoxGeometry(.05, 1.0, .008), off(p, .13, 8.38), rot); for(const y of LV){ for(const s of [-.05, .05]) q.put('zinc', new THREE.BoxGeometry(.045, .006, .1), off(p, .175, y + s), rot); q.rod('ivory', off(p, .185, y - .036), off(p, .185, y - .006), .036, 14, .026); q.rod('ivory', off(p, .185, y - .006), off(p, .185, y + .03), .026, 14, .036); q.rod('zinc', off(p, .185, y - .07), off(p, .185, y + .07), .007, 8); }
    q.put('zinc', new THREE.BoxGeometry(.3, .04, .008), off(p, .13, Yc + .06), rot); q.put('zinc', new THREE.BoxGeometry(.05, .05, .2), off(p, .2, Yc + .06), rot); q.nut(off(p, .134, Yc + .06), n, .012);
    if(k % 2 === 1){ const c = off(p, .27, Yc - .45); for(let i = 0; i < 6; i++) q.put(i % 3 ? 'wireC' : 'dark', new THREE.TorusGeometry(.26 + i * .013 * (i % 2 ? 1 : -1), .008, 5, 30), c.clone().addScaledVector(n, i * .012), Q(0, ry + (i - 3) * .05, (i % 2) * .1)); for(const f of [.4, 2.5, 4.6]) q.put('zinc', new THREE.TorusGeometry(.045, .004, 5, 12), c.clone().add(V(Math.cos(f) * .26 * Math.cos(ry), Math.sin(f) * .26, -Math.cos(f) * .26 * Math.sin(ry))), rot); }   // สายสำรองม้วนแขวนเสา
    if(!k) return; const o = L[k - 1]; for(const y of LV) buildSpan(q, off(o, .222, y), off(p, .222, y), .42 + r() * .05, .0085, { arm: .16 });
    for(let i = 0; i < 9; i++){ const d = .25 + (i % 3) * .035, y = Yc - Math.floor(i / 3) * .045; buildSpan(q, off(o, d, y), off(p, d, y), .42 + (i > 5 ? r() * .38 : r() * .07), [.015, .008, .006, .011, .006, .0085, .005, .0065, .005][i], { m: i % 4 === 3 ? 'dark' : 'wireC', arm: 0 }); }
    { const f = (t) => { const v = off(o, .28, Yc - .03).lerp(off(p, .28, Yc - .03), t); v.y -= .45 * 4 * t * (1 - t); return v; }, a = f(.07), b = f(.088); q.rod('dark', a, b, .075, 14); q.rod('dark', b, f(.093), .075, 14, .03); q.rod('dark', f(.065), a, .03, 14, .075); for(let t = .12; t < .95; t += .055) q.rod('zinc', f(t), f(t + .0008), .044, 8); }   // กล่องต่อสายใยแก้ว และลวดรัดมัดสาย
  });
  q.end(root);
}
