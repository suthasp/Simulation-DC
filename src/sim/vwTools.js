// เครื่องมือและวัสดุของรถโฟล์คคลาสสิก (beetle.js, bus.js): สีเงา โครเมียม กระจกใส ตัดช่องกระจกจริงบนผิวโค้ง และชิ้นส่วนที่ใช้ร่วมกัน
import * as THREE from 'three';
import { Bag, grid, mix, sat, PI } from './carShape';

const BLK = 0x121315, WHT = 0xffffff, V = (p) => new THREE.Vector3(...p), sp = (n, a, b) => [...Array(n + 1).keys()].map((k) => mix(a, b, k / n));

// ───────── วัสดุ ─────────
/** ภาพรอบทิศสำหรับเงาสะท้อนบนสีรถและโครเมียม: ฟ้า แนวต้นไม้ พื้นปูน และแนวหลังคาโรงจอด */
function surround(){
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), k = g.createLinearGradient(0, 0, 0, 512); for(const [t, s] of [[0, '#8c9aa8'], [.3, '#b9c4cc'], [.47, '#eceff0'], [.485, '#4a5344'], [.515, '#33382f'], [.525, '#8d8a82'], [.7, '#77736b'], [1, '#3a3834']]) k.addColorStop(t, s); g.fillStyle = k; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#3b4433'; for(let i = 0; i < 60; i++){ const x = i * 17.5, h = 12 + (i * 37 % 23); g.beginPath(); g.ellipse(x, 248, 16, h, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(70,76,84,.8)'; for(const y of [60, 108, 150]) g.fillRect(0, y, 1024, 9); g.fillStyle = 'rgba(255,255,255,.95)'; for(let i = 0; i < 8; i++) g.fillRect(i * 128 + 20, 78, 74, 13);
  // เก็บเป็นค่าแสงจริง: จุดขาวสว่างกว่าปกติหลายเท่า เงาบนสีรถจึงคม
  const D = g.getImageData(0, 0, 1024, 512).data, F = new Float32Array(1024 * 512 * 4); for(let y = 0; y < 512; y++) for(let x = 0; x < 1024; x++){ const i = ((511 - y) * 1024 + x) * 4, o = (y * 1024 + x) * 4, k = D[i] > 246 && D[i + 2] > 246 ? 7 : 1; for(let j = 0; j < 3; j++) F[o + j] = (D[i + j] / 255) ** 2.2 * k; F[o + 3] = 1; }
  const t = new THREE.DataTexture(F, 1024, 512, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** coat = สีรถเคลือบเงา, chrome = โครเมียม, clear = กระจกใส  night(k) หรี่เงาสะท้อนตามความมืด */
export function vwMats(){
  const env = surround(), own = (m, noLamp) => { m.vertexColors = true; m.envMap = env; Object.assign(m.userData, { ownEnv: true, noLamp }); return m; };   // noLamp = ไม่รับแสงไฟลานแบบผิวด้าน (โลหะ/แก้วมีแต่เงาสะท้อน)
  const coat = own(new THREE.MeshStandardMaterial({ roughness: .09, metalness: 0 })), chrome = own(new THREE.MeshStandardMaterial({ roughness: .07, metalness: 1, side: THREE.DoubleSide }), true), clear = own(new THREE.MeshStandardMaterial({ roughness: .03, metalness: 0, transparent: true, opacity: .26, depthWrite: false }), true);
  // worn = สีเก่า: ซีด ลอกเห็นรองพื้น และสนิมตามขอบล่าง รอยต่อ รางน้ำ (คำนวณจากตำแหน่งบนตัวรถ จึงคมทุกระยะ)
  const worn = own(new THREE.MeshStandardMaterial({ roughness: .42, metalness: 0 })); worn.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec3 vLp;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLp; float wR=0.;
      float wh(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float wn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float wf(vec3 p){ return wn(p)*.5+wn(p*2.1+3.)*.27+wn(p*4.3+7.)*.15+wn(p*9.1+1.)*.08; }`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p=vLp+20.; float a=wf(p*2.1), b=wf(p*7.), c=wn(p*70.), y=vLp.y, bump=step(2.02,abs(vLp.x))*step(y,.545);
        float seam=exp(-pow((y-1.13)*26.,2.))*.6+exp(-pow((y-1.655)*24.,2.))*.7+smoothstep(.62,.38,y)*.55+smoothstep(1.7,1.9,y)*.25+bump*.75, nose=step(1.9,vLp.x)*step(y,.86)*smoothstep(.13,.02,abs(vLp.z+.03*sin(y*30.)));
        float m=b*.72+a*.38+(c-.5)*.05+smoothstep(.72,.8,wn(p*31.))*.07+seam*.135; vec3 old=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*1.15+.02,.12+.4*smoothstep(.45,.7,a)); old*=.86+.28*wf(p*vec3(3.,.7,3.));
        old=mix(old,vec3(.27,.285,.3),smoothstep(.47,.6,a+(.66-y)*.9)*step(y,.86)*.8*(1.-bump));                                 // รองพื้นเทาช่วงล่าง
        if(vLp.z<0.) old=mix(old,vec3(.012),smoothstep(.03,.0,abs(vLp.x-.66)-.17+(b-.5)*.16)*smoothstep(.74,.7,y+(c-.5)*.02)*(1.-bump));   // แผ่นปะสีดำหลังซุ้มล้อหน้า
        float chip=smoothstep(.655,.668,m), rr=smoothstep(.682,.71,m); vec3 ru=mix(vec3(.05,.018,.009),vec3(.2,.07,.026),wf(p*19.)); old=mix(old,vec3(.33,.32,.29),chip*.7); old=mix(old,ru,rr*.95);
        old=mix(old,vec3(.36,.17,.06),nose*.6*smoothstep(.35,.6,wf(p*vec3(9.,2.,9.)))*smoothstep(.5,.62,y)); wR=max(rr,chip*.5); diffuseColor.rgb=old; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,wR);'); }; worn.onBeforeCompile.key = 'vwworn';
  const tint = own(new THREE.MeshStandardMaterial({ color: 0x0a0e10, roughness: .03, metalness: 0, transparent: true, opacity: .72, depthWrite: false }), true), gloss = [worn, coat]; let dark = 0;   // tint = กระจกติดฟิล์ม
  const paint = (col) => { const m = own(new THREE.MeshStandardMaterial({ color: col, roughness: .1, metalness: .06 })); m.color.multiply(new THREE.Color(.93, 1, 1.13)); m.envMapIntensity = mix(.62, .07, dark); gloss.push(m); return m; };   // สีรถเงาแบบเดียวกับ coat กำหนดสีได้ (ปรับเย็นลงเล็กน้อย ให้สีขาวไม่อมเหลืองกลางแดด)
  const night = (k) => { dark = k; for(const m of gloss) m.envMapIntensity = mix(.62, .07, k); tint.envMapIntensity = mix(.85, .2, k); chrome.envMapIntensity = mix(1, .36, k); clear.envMapIntensity = mix(1.5, .3, k); }; night(0); return { mats: { coat, chrome, clear, tint, worn }, paint, night };
}

// ───────── เครื่องมือตัดช่อง ─────────
/** รูปหลายเหลี่ยมมุมมน pts = [[u, v, รัศมี], ...] → เส้นปิดละเอียด */
export const rpoly = (pts, m = 8) => { const o = [], n = pts.length; pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], cut = (q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.min(.5, p[2] / L); return [mix(p[0], q[0], t), mix(p[1], q[1], t)]; }, A = cut(a), B = cut(b); for(let j = 0; j <= m; j++){ const t = j / m; o.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * p[0] + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * p[1] + t * t * B[1]]); } }); return o.flatMap((a, i) => { const b = o[(i + 1) % o.length], k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .045) || 1; return [...Array(k).keys()].map((j) => [mix(a[0], b[0], j / k), mix(a[1], b[1], j / k)]); }); };
/** ระยะถึงขอบรูป (ในรูป = ลบ) */
export const sdf = (P) => { const n = P.length, x = new Float64Array(n), y = new Float64Array(n), e = new Float64Array(n), f = new Float64Array(n), k = new Float64Array(n); P.forEach((p, i) => { const q = P[(i + n - 1) % n]; x[i] = p[0]; y[i] = p[1]; e[i] = q[0] - p[0]; f[i] = q[1] - p[1]; k[i] = 1 / (e[i] ** 2 + f[i] ** 2 || 1); }); const b = [Math.min(...x) - .08, Math.max(...x) + .08, Math.min(...y) - .08, Math.max(...y) + .08];
  return (u, v) => { if(u < b[0] || u > b[1] || v < b[2] || v > b[3]) return .08; let d = 81, c = false; for(let i = 0; i < n; i++){ const p = u - x[i], q = v - y[i]; let s = (p * e[i] + q * f[i]) * k[i]; s = s < 0 ? 0 : s > 1 ? 1 : s; const g = p - e[i] * s, h = q - f[i] * s, D = g * g + h * h; if(D < d) d = D; if((q < 0) !== (q < f[i]) && p < e[i] * q / f[i]) c = !c; } d = Math.sqrt(d); return c ? -d : d; }; };
/** ตัดผิวตามเส้น f = 0 คืน [ส่วนนอก, ส่วนใน] ขอบคมตามเส้นจริง ไม่เป็นขั้นบันได */
export function carve(g, f){
  const P = g.attributes.position, N = g.attributes.normal, I = g.index, O = [[], []], vert = (i) => { const p = [P.getX(i), P.getY(i), P.getZ(i)]; return { p, n: [N.getX(i), N.getY(i), N.getZ(i)], f: f(...p) }; }, lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const all = [...Array(P.count).keys()].map(vert), cut = (a, b) => { let l = 0, h = 1; for(let i = 0; i < 9; i++){ const t = (l + h) / 2; (f(...lerp(a.p, b.p, t)) < 0) === (a.f < 0) ? l = t : h = t; } return { p: lerp(a.p, b.p, l), n: lerp(a.n, b.n, l), f: 0 }; };
  for(let i = 0; i < I.count; i += 3){ const T = [0, 1, 2].map((k) => all[I.getX(i + k)]), s = T.map((v) => v.f < 0); if(s[0] === s[1] && s[1] === s[2]){ O[+s[0]].push(...T); continue; } const k = s[0] === s[1] ? 2 : s[1] === s[2] ? 0 : 1, a = T[k], b = T[(k + 1) % 3], c = T[(k + 2) % 3], d = cut(a, b), e = cut(a, c); O[+s[k]].push(a, d, e); O[+!s[k]].push(d, b, c, d, c, e); }
  return O.map((T) => { const M = new Map(), L = [], ix = T.map((v) => { let i = M.get(v); if(i === undefined){ M.set(v, i = L.length); L.push(v); } return i; }), q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap((v) => v.p), 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(L.flatMap((v) => v.n), 3)); q.setIndex(ix); return q; });
}
export const shift = (g, d) => { const q = g.clone(), P = q.attributes.position, N = q.attributes.normal; for(let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * d, P.getY(i) + N.getY(i) * d, P.getZ(i) + N.getZ(i) * d); return q; };

// ───────── ชิ้นส่วน ─────────
export function tools(hi){
  const to = { paint: new Bag(), glass: new Bag(), trim: new Bag(), shine: new Bag(), coat: new Bag(), chrome: new Bag(), clear: new Bag(), tint: new Bag(), worn: new Bag() };
  const add = (bag, col, g) => { const B = to[bag], o = B.c.length; B.add(g, typeof col === 'function' ? 0xffffff : col); if(typeof col === 'function') for(let k = o; k < B.c.length; k += 3){ const c = col(B.p[k], B.p[k + 1], B.p[k + 2]); B.c[k] = c[0]; B.c[k + 1] = c[1]; B.c[k + 2] = c[2]; } };
  /** ผืนผิวจากแถวจุด หันหน้าออกจากจุดอ้างอิง c เสมอ */
  const sheet = (bag, col, rows, c = [0, .8, 0]) => { let d = 0; for(let i = 0; i < rows.length - 1; i++) for(let j = 0; j < rows[0].length - 1; j++){ const a = rows[i][j], b = rows[i + 1][j], e = rows[i][j + 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], k = typeof c === 'function' ? c(a) : c; d += (u[1] * w[2] - u[2] * w[1]) * (a[0] - k[0]) + (u[2] * w[0] - u[0] * w[2]) * (a[1] - k[1]) + (u[0] * w[1] - u[1] * w[0]) * (a[2] - k[2]); } add(bag, col, grid(rows, d < 0)); };
  const box = (bag, col, x, y, z, a, b, c, rz, ry) => { const g = new THREE.BoxGeometry(a, b, c); if(rz) g.rotateZ(rz); if(ry) g.rotateY(ry); g.translate(x, y, z); add(bag, col, g); };
  const ell = (bag, col, x, y, z, a, b, c, ry, t0 = 0, t1 = PI) => { const g = new THREE.SphereGeometry(1, hi ? 20 : 8, hi ? 12 : 5, 0, PI * 2, t0, t1 - t0); g.scale(a, b, c); if(ry) g.rotateY(ry); g.translate(x, y, z); add(bag, col, g); };
  const tube = (bag, col, pts, r, seg, closed) => add(bag, col, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V), !!closed, 'centripetal'), hi ? seg || pts.length * 4 : Math.max(2, pts.length), r, hi ? r < .0065 ? 5 : 8 : 4, !!closed));
  const rod = (bag, col, a, b, r, r2 = r, seg = 12) => { const A = V(a), D = V(b).sub(A), L = D.length(), g = new THREE.CylinderGeometry(r2, r, L, hi ? seg : 6); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())); g.translate(...a); add(bag, col, g); };
  const ring = (bag, col, x, y, z, R, r) => { const g = new THREE.TorusGeometry(R, r, hi ? 8 : 4, hi ? 30 : 12); g.rotateY(PI / 2); g.translate(x, y, z); add(bag, col, g); };
  const lathe = (bag, col, x, y, z, sd, prof, seg) => { const g = new THREE.LatheGeometry(prof.map((q) => new THREE.Vector2(...q)), seg); g.rotateX(PI / 2); if(sd < 0) g.rotateY(PI); g.translate(x, y, z); add(bag, col, g); };
  /** ตราวงกลม V บน W หันหน้าไปทาง +x (dir=1) หรือ -x */
  const emblem = (bag, col, x, y, z, R, dir = 1) => { ring(bag, col, x, y, z, R, R * .085); const S = (a) => { for(let i = 1; i < a.length; i++) rod(bag, col, [x + dir * .004, y + a[i - 1][1] * R, z + a[i - 1][0] * R], [x + dir * .004, y + a[i][1] * R, z + a[i][0] * R], R * .08, R * .08, 6); }; S([[-.42, .86], [0, .14], [.42, .86]]); S([[-.84, .42], [-.44, -.8], [0, -.02], [.44, -.8], [.84, .42]]); };
  /** กันชน: เส้นกวาดตามแปลน P(t) = [x,z] ด้วยหน้าตัด prof = [ยื่นออก, สูง] */
  const bumper = (bag, col, P, y, prof, N = hi ? 36 : 12) => { const rows = sp(N, -1, 1).map((t) => { const e = 1e-3, a = P(t - e), b = P(t + e), [x, z] = P(t); let nx = b[1] - a[1], nz = a[0] - b[0]; const L = Math.hypot(nx, nz) * Math.sign(nx * x + nz * z || 1); nx /= L; nz /= L; return prof.map(([o, dy]) => [x + nx * o, y + dy, z + nz * o]); }); const x0 = P(0)[0]; sheet(bag, col, rows, (p) => [p[0] - Math.sign(x0) * .15, y, p[2] * .9]); };
  const oriented = (rows, c) => { const g = grid(rows), P = g.attributes.position, N = g.attributes.normal; let d = 0; for(let i = 0; i < P.count; i++){ const q = c([P.getX(i), P.getY(i), P.getZ(i)]); d += N.getX(i) * (P.getX(i) - q[0]) + N.getY(i) * (P.getY(i) - q[1]) + N.getZ(i) * (P.getZ(i) - q[2]); } return d < 0 ? grid(rows, true) : g; };
  /** วางชิ้นงานที่จุด p ให้แกน +x ชี้ตาม n */
  const put = (bag, c, g, p, n, up = [0, 1, 0]) => { const X = V(n).normalize(), Z = new THREE.Vector3().crossVectors(X, V(up)).normalize(), Y = new THREE.Vector3().crossVectors(Z, X); g.applyMatrix4(new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(...p)); add(bag, c, g); };
  const turn = (bag, c, p, n, prof, seg = hi ? 36 : 12) => put(bag, c, new THREE.LatheGeometry(prof.map(([q, h]) => new THREE.Vector2(q, h)), seg).rotateZ(-PI / 2), p, n), ball = (a, b, c, t0 = 0, t1 = PI) => new THREE.SphereGeometry(1, hi ? 24 : 8, hi ? 16 : 6, 0, PI * 2, t0, t1 - t0).scale(a, b, c), donut = (R, q, sy = 1) => new THREE.TorusGeometry(R, q, hi ? 10 : 4, hi ? 40 : 12).rotateY(PI / 2).scale(1, sy, 1);
  /** เบาะ: ก้อนสี่เหลี่ยมมุมมน */
  const pad = (c, x, y, z, a, b, d, rz = 0) => { const g = new THREE.SphereGeometry(1, 20, 14), P = g.attributes.position, w = (v) => Math.sign(v) * Math.abs(v) ** .42; for(let i = 0; i < P.count; i++) P.setXYZ(i, w(P.getX(i)) * a, w(P.getY(i)) * b, w(P.getZ(i)) * d); g.computeVertexNormals(); g.rotateZ(rz); g.translate(x, y, z); add('trim', c, g); };
  /** ยาง: แก้มมน ร่องดอกยาง เส้นนูนรอบแก้ม  R = รัศมี, w = ครึ่งกว้าง, ri = ขอบใน */
  const tyre = (p, n, R, w, ri) => { const seg = hi ? 48 : 16; turn('trim', 0x17181a, p, n, [[ri, -w * .9], [(ri + R) / 2 - .01, -w * 1.02], [R - .025, -w * .92], [R - .007, -w * .72], ...(hi ? [[R, -w * .5], [R - .007, -w * .48], [R - .007, -w * .4], [R, -w * .38], [R, -w * .06], [R - .007, -w * .04], [R - .007, w * .04], [R, w * .06], [R, w * .38], [R - .007, w * .4], [R - .007, w * .48], [R, w * .5]] : []), [R - .007, w * .72], [R - .025, w * .92], [(ri + R) / 2 - .01, w * 1.02], [ri + .019, w * .98], [ri, w * .86]], seg);
    if(hi) for(const [q, h] of [[R - .035, .955], [ri + .029, .995]]) put('trim', 0x202225, donut(q, .0022), p.map((c, i) => c + n[i] * w * h), n); };
  /** ล้อกระทะเหล็กมีรูระบาย ขอบและฝาครอบดุมโครเมียม  rc = สีกระทะ */
  const steel = (p, n, R, w, rc) => { const seg = hi ? 48 : 16, d = R - .32, at = (h) => p.map((c, i) => c + n[i] * w * h); tyre(p, n, R, w, .196 + d); turn('chrome', WHT, p, n, [[.2 + d, w * .8], [.199 + d, w * .93], [.192 + d, w * .95], [.186 + d, w * .8]], seg); turn('coat', rc, p, n, [[.187 + d, w * .8], [.18 + d, w * .35], [.166, w * .2], [.15, w * .3], [.13, w * .42], [.1, w * .5]], seg); turn('trim', 0x0d0e0f, p, n, [[.19 + d, -w * .2], [0, -w * .2]], 12);
    if(hi) for(let i = 0; i < 8; i++) put('trim', BLK, ball(.0035, .009, .021).translate(0, .158, 0).rotateX(i / 8 * PI * 2), at(.28), n); turn('chrome', WHT, p, n, [[.122, w * .42], [.126, w * .5], [.12, w * .66], [.098, w * .92], [.062, w * 1.1], [.03, w * 1.17], [0, w * 1.18]], seg); };
  /** โคมไฟหน้า: ขอบโครเมียม จานสะท้อน หลอด เลนส์แก้วลายลอน  p = กลางขอบโคม, n = ทิศที่ส่อง */
  const headlamp = (p, n) => { put('chrome', WHT, donut(.111, .0135), p, n); turn('chrome', 0xd4dadf, p, n, [[0, -.024], [.045, -.02], [.08, -.009], [.102, .002]]);
    if(hi){ put('shine', 0xf4efdc, ball(.014, .013, .013), p.map((c, i) => c - n[i] * .008), n); put('clear', WHT, ball(.036, .101, .101, 0, PI), p.map((c, i) => c - n[i] * .002), n); for(let i = -6; i <= 6; i++){ const z = i * .0145, h = Math.sqrt(Math.max(0, .098 ** 2 - z * z)), c = new THREE.CatmullRomCurve3(sp(8, -1, 1).map((u) => new THREE.Vector3(.036 * Math.sqrt(Math.max(0, 1 - (z * z + (u * h) ** 2) / .0102)) + .001, u * h, z))); put('clear', WHT, new THREE.TubeGeometry(c, 14, .0028, 5), p, n); } } else put('shine', 0xc3ccd2, ball(.036, .101, .101), p, n); };
  return { hi, to, add, oriented, put, turn, ball, donut, pad, tyre, steel, headlamp, sheet, box, ell, tube, rod, ring, lathe, emblem, bumper };
}
