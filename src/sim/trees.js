// ต้นไม้: ปั้นแยกชนิด (ไม้ใหญ่ทรงพุ่ม หูกระจง ปาล์ม อโศกอินเดีย ราชพฤกษ์ ชมพูพันธุ์ทิพย์ หางนกยูง ลีลาวดี โมก ไม้ตัดแต่งกิ่ง)
//   ลำต้นและกิ่งเป็นท่อเรียวมีเปลือกไม้ ใบเป็นแผ่นช่อใบจากภาพรวมแผ่นเดียว ทั้งหมดใช้วัสดุเดียว
//   แต่ละแบบมีแบบละเอียด (ใกล้กล้อง) และแบบเบา (ไกล) วางซ้ำด้วย InstancedMesh
import * as THREE from 'three';
import { liteData } from './lite';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const random = (s) => { let a = s * 2654435761 >>> 0; const f = (lo = 0, hi = 1) => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return lo + (hi - lo) * ((t ^ t >>> 14) >>> 0) / 4294967296; }; return f; };

// ── ภาพรวมใบ 4×2 ช่อง ──
const T = { SPRIG: 0, DENSE: 1, FINE: 2, FLOWER: 3, HANG: 4, ROSE: 5, FROND: 6, BARK: 7 }, TILE = 512, AW = TILE * 4, AH = TILE * 2;
/** มุมของช่องภาพ (u, v = 0..1, v = 0 คือโคนช่อใบ) */
export const tileUV = (t, u, v) => { const e = .012; return [(t % 4 + lerp(e, 1 - e, u)) / 4, 1 - ((t >> 2) + lerp(1 - e, e, v)) / 2]; };
export const TILES = T;

function atlas(){
  const c = document.createElement('canvas'); c.width = AW; c.height = AH; const g = c.getContext('2d', { willReadFrequently: true }), r = random(11);
  const at = (t, f) => { g.save(); g.beginPath(); g.rect(t % 4 * TILE, (t >> 2) * TILE, TILE, TILE); g.clip(); g.translate(t % 4 * TILE, (t >> 2) * TILE); f(); g.restore(); };
  // ใบเดี่ยวปลายแหลม: โคนที่ (x,y) ทิศ a (0 = ขึ้น) ครึ่งใบสองข้างสว่างไม่เท่ากัน มีเส้นกลางใบ
  const leaf = (x, y, a, L, W, h, s, l, vein = 1) => { l *= .74; s *= .92; h += 3; g.save(); g.translate(x, y); g.rotate(a);
    for(const q of [-1, 1]){ g.fillStyle = `hsl(${h},${s}%,${l + q * 3}%)`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(q * W, -L * .22, q * W * .9, -L * .7, 0, -L); g.lineTo(0, 0); g.fill(); }
    if(vein){ g.strokeStyle = `hsl(${h - 8},${s - 6}%,${l + 15}%)`; g.lineWidth = Math.max(1, W * .09); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * .92); g.stroke();
      if(W > 15){ g.lineWidth = .8; g.globalAlpha = .5; for(let k = 1; k < 7; k++) for(const q of [-1, 1]){ g.beginPath(); g.moveTo(0, -L * k * .12); g.lineTo(q * W * .62, -L * (k * .12 + .13)); g.stroke(); } } }
    g.restore(); };
  const twig = (pts, w, col = '#6d5a3c') => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[0]); for(const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
  at(T.SPRIG, () => { twig([[256, 510], [250, 380], [262, 250], [256, 120]], 6); const b = [[250, 390, -.85, 150], [256, 330, .85, 150], [260, 260, -.7, 120], [258, 200, .7, 100]], ends = [[256, 125, 0]];
    for(const [x, y, a, L] of b){ const ex = x + Math.sin(a) * L, ey = y - Math.cos(a) * L; twig([[x, y], [ex, ey]], 4); ends.push([ex, ey, a]); for(const q of [-1, 1]) leaf(x + Math.sin(a) * L * .5, y - Math.cos(a) * L * .5, a + q * r(.7, 1.1), r(86, 108), r(17, 22), r(84, 102), r(36, 46), r(25, 33)); }
    for(const [x, y, a] of ends){ const n = 7; for(let k = 0; k < n; k++){ const q = (k % 2 ? 1 : -1) * (n - k) * .24; leaf(x, y, a + q + r(-.12, .12), r(88, 118), r(17, 23), r(80, 100), r(36, 48), 24 + k * 2.2 + r(-2, 3)); } } });
  at(T.DENSE, () => { for(let k = 0; k < 9; k++) twig([[256, 300], [256 + r(-190, 190), 256 + r(-190, 190)]], 3);
    for(let i = 0; i < 330; i++){ const a = r(0, TAU), q = Math.sqrt(r()) * 205 * (1 + .12 * Math.sin(a * 5 + 1)), x = 256 + Math.cos(a) * q, y = 262 + Math.sin(a) * q; leaf(x, y, r(-1.9, 1.9), r(32, 52), r(8, 12), r(82, 104), r(34, 46), 23 + i / 330 * 16 + r(-3, 3)); } });
  at(T.FINE, () => { const F = [[256, 505, 0, 440], [256, 440, -.8, 300], [256, 440, .8, 300], [256, 330, -.75, 240], [256, 330, .75, 240], [250, 500, -1.25, 230], [262, 500, 1.25, 230]];   // ใบประกอบขนนก
    for(const [x, y, a, L] of F){ g.save(); g.translate(x, y); g.rotate(a); twig([[0, 0], [0, -L]], 3, '#5f6a34'); const n = L / 13 | 0; for(let k = 2; k < n; k++) for(const q of [-1, 1]) leaf(0, -k * 13, q * r(.95, 1.2), 50 * Math.sin(clamp(k / n * .8 + .15) * Math.PI) + 10, 8.5, r(80, 98), r(36, 48), r(25, 37), 0); g.restore(); } });
  at(T.FLOWER, () => { for(let i = 0; i < 150; i++){ const a = r(0, TAU), q = Math.sqrt(r()) * 208, x = 256 + Math.cos(a) * q, y = 256 + Math.sin(a) * q, R = r(17, 27), l = 58 + i / 150 * 36, t = r(0, 6); for(let k = 0; k < 5; k++){ g.fillStyle = `hsl(40,12%,${l + r(-5, 5)}%)`; g.beginPath(); g.ellipse(x + Math.cos(t + k * 1.257) * R * .55, y + Math.sin(t + k * 1.257) * R * .55, R * .55, R * .38, t + k * 1.257, 0, TAU); g.fill(); } g.fillStyle = `hsl(42,45%,${l * .62}%)`; g.beginPath(); g.arc(x, y, R * .17, 0, TAU); g.fill(); } });
  at(T.HANG, () => { twig([[256, 505], [250, 330], [258, 60]], 5); for(let k = 0; k < 15; k++) for(const q of [-1, 1]) leaf(254, 480 - k * 27, q * r(.28, .75), r(135, 185) * (1 - k * .028), r(15, 20), r(92, 112), r(38, 48), r(20, 33)); });
  at(T.ROSE, () => { for(let k = 0; k < 17; k++) leaf(256, 262, k * 2.4, r(195, 240) * (1 - k * .02), r(33, 41), r(88, 104), r(36, 46), 23 + k * .9);
    for(let i = 0; i < 9; i++){ const a = i * 2.4, q = 16 * Math.sqrt(i) + 4, x = 256 + Math.cos(a) * q * 1.4, y = 256 + Math.sin(a) * q * 1.4; for(let k = 0; k < 5; k++){ const b = a + k * 1.257; g.fillStyle = k % 2 ? '#fbf8ee' : '#efeadc'; g.beginPath(); g.ellipse(x + Math.cos(b) * 13, y + Math.sin(b) * 13, 14, 8.5, b, 0, TAU); g.fill(); } g.fillStyle = '#f0c23a'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } });
  at(T.FROND, () => { twig([[256, 512], [256, 90]], 9, '#8a9150'); for(let k = 0; k < 62; k++) for(const q of [-1, 1]){ const t = k / 62, L = 236 * Math.pow(Math.sin(clamp(t * .86 + .13) * Math.PI), .55); leaf(256, 506 - k * 6.7, q * lerp(1.32, .5, t) + r(-.07, .07), L, 9.5, r(82, 98), r(34, 46), r(23, 36)); } });
  at(T.BARK, () => { g.fillStyle = '#9b9387'; g.fillRect(0, 0, TILE, TILE); for(let i = 0; i < 90; i++){ g.fillStyle = `rgba(${r() < .5 ? '60,52,42' : '205,200,188'},${r(.03, .1)})`; g.beginPath(); g.ellipse(r(0, 512), r(0, 512), r(20, 80), r(20, 90), 0, 0, TAU); g.fill(); }
    for(let i = 0; i < 520; i++){ let x = r(0, 512), y = r(-40, 512); const n = 3 + r() * 6 | 0, d = r(.12, .5), P = [[x, y]]; for(let k = 0; k < n; k++){ x += r(-7, 7); y += r(9, 24); P.push([x, y]); } twig(P, r(1, 4.5), `rgba(52,44,36,${d})`); twig(P.map(([a, b]) => [a + 3.5, b]), 1.4, `rgba(222,216,204,${d * .55})`); }
    for(let i = 0; i < 16; i++){ g.fillStyle = `rgba(150,165,140,${r(.08, .2)})`; g.beginPath(); g.ellipse(r(0, 512), r(0, 512), r(10, 38), r(8, 30), 0, 0, TAU); g.fill(); } });
  // พื้นที่โปร่งใสใส่สีใบเฉลี่ย: ขอบใบไม่ดำเมื่อย่อภาพ
  const d = g.getImageData(0, 0, AW, AH).data;
  for(let t = 0; t < 8; t++){ const x0 = t % 4 * TILE, y0 = (t >> 2) * TILE, s = [0, 0, 0]; let n = 0; for(let y = 0; y < TILE; y += 3) for(let x = 0; x < TILE; x += 3){ const i = ((y0 + y) * AW + x0 + x) * 4; if(d[i + 3] > 200){ n++; for(let k = 0; k < 3; k++) s[k] += d[i + k]; } }
    for(let y = 0; y < TILE; y++) for(let x = 0; x < TILE; x++){ const i = ((y0 + y) * AW + x0 + x) * 4; if(d[i + 3] < 40) for(let k = 0; k < 3; k++) d[i + k] = s[k] / n; } }
  const flip = new Uint8Array(d.length), row = AW * 4; for(let y = 0; y < AH; y++) flip.set(d.subarray(y * row, y * row + row), (AH - 1 - y) * row);
  const m = new THREE.DataTexture(flip, AW, AH, THREE.RGBAFormat); m.colorSpace = THREE.SRGBColorSpace; m.generateMipmaps = true; m.minFilter = THREE.LinearMipmapLinearFilter; m.magFilter = THREE.LinearFilter; m.anisotropy = 4; m.needsUpdate = true; return liteData(m);
}

const wind = { value: 0 };
/** วัสดุใบไม้และเปลือกไม้: ใช้ normal ของทรงพุ่ม แสงลอดใบ ไหวลมเบา ๆ (attribute lf: 0 = ไม้, >0 = ใบ) */
export function leafMaterial(){
  const m = new THREE.MeshStandardMaterial({ map: atlas(), alphaTest: .42, alphaToCoverage: true, side: THREE.DoubleSide, vertexColors: true, roughness: .85 }); m.envMapIntensity = .55; m.userData.uv = 0;
  m.onBeforeCompile = (s) => { s.uniforms.wT = wind;
    s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute float lf; varying float vLf; uniform float wT;\n#include <common>').replace('#include <begin_vertex>', `#include <begin_vertex>
      vLf=lf; if(lf>0.){ vec4 wq=vec4(position,1.);
      #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
      #endif
      float wa=wT*1.4+dot(wq.xz,vec2(.31,.23)), wb=wT*3.7+dot(wq.xyz,vec3(1.7,2.3,1.9));
      transformed+=lf*vec3(sin(wa)*.045+sin(wb)*.016,sin(wb*1.13)*.014,cos(wa*.83)*.035+cos(wb)*.014); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying float vLf;\n#include <common>')
      .replace('#include <map_fragment>', `vec4 lfC=texture2D(map,vMapUv); if(vLf>0.){ vec2 lx=dFdx(vMapUv)*vec2(${AW}.,${AH}.), ly=dFdy(vMapUv)*vec2(${AW}.,${AH}.); lfC.a*=1.+.24*max(0.,.5*log2(max(dot(lx,lx),dot(ly,ly)))); } diffuseColor*=lfC;`)   // ใบไม่บางลงเมื่ออยู่ไกล
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.35; material.specularF90*=.3;')
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
        if(vLf>0.){ vec3 lD=directionalLights[0].direction; float bk=pow(max(0.,dot(-geometryViewDir,lD)),3.);
          reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.2,.55)*directionalLights[0].color*.318*(.1+.75*bk); }
      #endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      if(vLf>0.){ float un=smoothstep(-.75,.35,dot(normal,geometryViewDir)); reflectedLight.directDiffuse*=mix(.42,1.,un); reflectedLight.indirectDiffuse*=mix(.5,1.,un); float sp=.6*smoothstep(.05,.7,dot(normal,geometryViewDir)); reflectedLight.directSpecular*=sp; reflectedLight.indirectSpecular*=sp; }`); };   // มองจากใต้พุ่ม: ใบมืดกว่าด้านโดนแดด
  return m;
}

// ── ตัวสร้างรูปทรง ──
class Plant {
  constructor(hi, seed, lite){ this.hi = hi; this.lite = lite;   // lite = เบามากสำหรับระยะกลางบนมือถือ: ช่อใบน้อยแต่ใหญ่ ไม่มีกิ่ง
    this.r = random(seed); this.P = []; this.N = []; this.U = []; this.C = []; this.L = []; this.I = []; }
  // แผ่นช่อใบ: โคนที่ p ชี้ไปทาง d ขนาด s (กว้าง s*w), nr = normal ของทรงพุ่ม, c = สี, mid = ยึดกลางแผ่น, sd = แกนข้างที่กำหนดเอง
  card(p, d, s, tile, nr, c, o = {}){
    const r = this.r, side = (o.sd ? o.sd.clone() : V(r(-1, 1), r(-1, 1), r(-1, 1)).cross(d)).normalize().multiplyScalar(s * (o.w || 1) / 2), b = this.P.length / 3, k0 = o.mid ? -.5 : -.06, u = r() < .5 ? 0 : 1;
    for(const [a, k] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]){ const q = (k0 + k) * s; this.P.push(p.x + side.x * a + d.x * q, p.y + side.y * a + d.y * q, p.z + side.z * a + d.z * q); this.N.push(nr.x, nr.y, nr.z); this.U.push(...tileUV(tile, a > 0 ? 1 - u : u, k)); const e = .86 + .14 * k; this.C.push(c[0] * e, c[1] * e, c[2] * e); this.L.push(o.sway ?? 1); }
    this.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  // ลำต้น/กิ่ง: ท่อเรียวตามจุด รัศมี rad[] ต่อจุด
  tube(pts, rad, n, c, o = {}){
    const R = typeof rad === 'function' ? pts.map((_, i) => rad(i / (pts.length - 1))) : rad, b0 = this.P.length / 3, t = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0); let v = this.r(0, 1), u0 = null;
    pts.forEach((p, i) => { t.subVectors(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); if(!u0) u0 = Math.abs(t.y) > .9 ? V(1, 0, 0) : V(0, 1, 0); a.crossVectors(t, u0).normalize(); b.crossVectors(a, t); if(i) v += p.distanceTo(pts[i - 1]) / Math.max(.5, R[0] * 5);
      for(let j = 0; j <= n; j++){ const q = j / n * TAU, w = o.lobe ? 1 + o.lobe * Math.sin(q * 3 + i * .35) * (1 - i / pts.length) : 1, cx = Math.cos(q), sx = Math.sin(q), nx = a.x * cx + b.x * sx, ny = a.y * cx + b.y * sx, nz = a.z * cx + b.z * sx; this.P.push(p.x + nx * R[i] * w, p.y + ny * R[i] * w, p.z + nz * R[i] * w); this.N.push(nx, ny, nz);
        const vv = Math.abs(v % 2 - 1); this.U.push(...tileUV(T.BARK, 1 - Math.abs(j / n * 2 - 1), vv)); const k = o.shade ? o.shade(i / (pts.length - 1)) : 1; this.C.push(c[0] * k, c[1] * k, c[2] * k); this.L.push(0); } });
    const m = n + 1; for(let i = 0; i < pts.length - 1; i++) for(let j = 0; j < n; j++){ const q = b0 + i * m + j; this.I.push(q, q + 1, q + m, q + 1, q + m + 1, q + m); }
    if(o.cap){ const e = b0 + (pts.length - 1) * m, k = this.P.length / 3; for(let j = 0; j < n; j++){ this.P.push(this.P[(e + j) * 3], this.P[(e + j) * 3 + 1], this.P[(e + j) * 3 + 2]); this.N.push(t.x, t.y, t.z); this.U.push(...tileUV(T.BARK, .5, .5)); this.C.push(...o.cap); this.L.push(0); } for(let j = 1; j < n - 1; j++) this.I.push(k, k + j, k + j + 1); }
  }
  // กิ่งโค้งจาก a ไป b แอ่นขึ้น/ลงตาม sag
  limb(a, b, r0, r1, n, c, sag = 0, seg = 5){ const L = a.distanceTo(b), pts = [], r = this.r; for(let i = 0; i <= seg; i++){ const t = i / seg, p = a.clone().lerp(b, t); p.y += Math.sin(t * Math.PI) * sag * L; if(i && i < seg) p.add(V(r(-1, 1), r(-1, 1), r(-1, 1)).multiplyScalar(L * .035)); pts.push(p); } this.tube(pts, (t) => lerp(r0, r1, t), n, c); return pts; }
  trunk(H, r0, r1, lean, c, bend = .012){ const n = this.hi ? 12 : 5, S = this.hi ? 9 : 4, r = this.r, pts = [], a = r(0, TAU), dx = Math.cos(a) * lean, dz = Math.sin(a) * lean, w = r(0, 6); for(let i = 0; i <= S; i++){ const t = i / S; pts.push(V(dx * t * t + Math.sin(t * 5 + w) * bend * H * t, lerp(-.15, H, t ** 1.35), dz * t * t + Math.cos(t * 4 + w) * bend * H * t)); }
    this.tube(pts, (t) => lerp(r0, r1, t) * (1 + .75 * Math.max(0, 1 - t * 5.5) ** 2), n, c, { lobe: .07, shade: (t) => .78 + .22 * clamp(t * 4) }); return (t) => { const y = t * H; let k = 1; while(k < S && pts[k].y < y) k++; return pts[k - 1].clone().lerp(pts[k], clamp((y - pts[k - 1].y) / (pts[k].y - pts[k - 1].y))); }; }
  geometry(){ const g = new THREE.BufferGeometry(); for(const [n, a, k] of [['position', this.P, 3], ['normal', this.N, 3], ['uv', this.U, 2], ['color', this.C, 3], ['lf', this.L, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
}

const BROWN = [.52, .45, .37], GREY = [.72, .69, .63], DARK = [.4, .34, .28];
/** ทรงพุ่มจากก้อนใบหลายก้อน: lobes = [ศูนย์กลาง, รัศมี], พุ่มมืดด้านในและด้านล่าง */
function crown(k, lobes, from, o){
  const { hi, r } = k, mid = V(0, 0, 0); let lo = 1e9, top = -1e9; for(const [c, R] of lobes){ mid.add(c); lo = Math.min(lo, c.y - R); top = Math.max(top, c.y + R); } mid.multiplyScalar(1 / lobes.length); mid.y = lerp(lo, top, .38); let far = 0; for(const [c, R] of lobes) far = Math.max(far, c.distanceTo(mid) + R);
  const flat = o.flat || .78, sq = (c, R) => (p) => Math.hypot(p.x - c.x, (p.y - c.y) / flat, p.z - c.z) / R;
  lobes.forEach(([c, R], i) => {
    const s = from(c, i), rl = o.limb * (.75 + .5 * R / lobes[0][1]), pts = k.lite ? null : k.limb(s, c, rl, rl * .3, hi ? 7 : 3, o.bark, o.sag ?? .1, hi ? 6 : 2);
    if(hi) for(let j = 0; j < 6; j++){ const a = r(0, TAU), e = c.clone().add(V(Math.cos(a) * R * .72, r(-.3, .65) * R, Math.sin(a) * R * .72)); k.limb(pts[3 + j % 3], e, rl * .32, rl * .08, 4, o.bark, .06, 3); }
    const n = Math.round((hi ? o.n : o.n * (k.lite ? .085 : .27)) * (R / lobes[0][1]) ** 2), size = hi ? o.s : o.s * (k.lite ? 3.1 : 1.95), inO = lobes.filter((_, j) => j !== i).map(([a, b]) => sq(a, b)), ln = r(.9, 1.1);
    for(let j = 0; j < n; j++){
      const d = V(r(-1, 1), r(-.85, 1), r(-1, 1)).normalize(), q = R * (hi ? lerp(.55, 1.06, Math.sqrt(r())) : lerp(.62, .92, r())), p = V(c.x + d.x * q, c.y + d.y * q * flat, c.z + d.z * q); if(inO.some((f) => f(p) < .62)) continue;
      const out = p.clone().sub(mid), dep = clamp(out.length() / far), yy = clamp((p.y - lo) / (top - lo)), ao = lerp(.36, 1.1, clamp(dep * .55 + yy * .35 + d.y * .22)) * ln * r(.88, 1.12); out.normalize();
      const nr = d.clone().multiplyScalar(.55).addScaledVector(out, .5).addScaledVector(UP, .25).add(V(r(-.25, .25), r(-.2, .2), r(-.25, .25))).normalize();
      const fl = o.flower && r() < o.flower.p * (o.flower.top ? clamp(.25 + d.y * 1.3) : 1), col = fl ? o.flower.c : o.col, y = r(.9, 1.14), cc = [col[0] * ao * y, col[1] * ao, col[2] * ao * (fl ? 1 : r(.8, 1.1))], sz = size * r(.75, 1.2) * (fl ? o.flower.s || .8 : 1);
      if(fl) k.card(p, d.clone().add(V(r(-.4, .4), o.flower.hang ? -1.5 : r(0, .6), r(-.4, .4))).normalize(), sz, T.FLOWER, nr, cc, { mid: 1, w: o.flower.w || 1 });
      else if(hi) k.card(p.addScaledVector(d, -.3 * sz), d.clone().add(V(r(-.7, .7), r(-.55, .65) + (o.up || 0), r(-.7, .7))).normalize(), sz, o.tile, nr, cc);
      else k.card(p, V(r(-1, 1), r(-1, 1), r(-1, 1)).normalize(), sz, T.DENSE, nr, cc, { mid: 1 });
    }
  });
}
const ring = (r, n, y, rad, R, a0 = 0, j = .12) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU + r(-.25, .25), q = rad * r(1 - j, 1 + j); return [V(Math.cos(a) * q, y * r(1 - j * .6, 1 + j * .6), Math.sin(a) * q), R * r(.86, 1.12)]; });
const GRN = [1, 1, .95];

// แต่ละชนิด: h, w = ขนาดมาตรฐาน (สูง, รัศมีพุ่ม), v = จำนวนแบบ, t = รัศมีลำต้นที่กันคนเดินทะลุ
const KINDS = {
  broad: { h: 7, w: 4, v: 3, t: .24, make(k, v){ const { r } = k, tr = k.trunk(3.1, .25, .17, .3, BROWN, .02), a = r(0, 6), L = [[V(r(-.3, .3), 5.25, r(-.3, .3)), 1.75], ...ring(r, 6 + v % 2, 4.0, 2.3, 1.55, a), ...ring(r, 3, 5.1, 1.35, 1.45, a + .4)]; crown(k, L, (c, i) => tr(i > 6 ? .98 : r(.72, .97)), { n: 210, s: .82, tile: T.SPRIG, col: [[1, 1, .95], [1.12, 1.04, .8], [.86, .95, .9]][v], bark: BROWN, limb: .1 }); } },
  tall: { h: 12, w: 4, v: 3, t: .27, make(k, v){ const { r } = k, tr = k.trunk(8.2, .29, .1, .4, GREY, .012), a = r(0, 6), L = [[V(0, 10.2, 0), 1.65], ...ring(r, 5, 5.3, 2.3, 1.5, a), ...ring(r, 5, 7.2, 2.35, 1.6, a + .6), ...ring(r, 4, 9.0, 1.5, 1.5, a + .2)]; crown(k, L, (c) => tr(clamp(c.y / 8.2 - .24, .35, 1)), { n: 185, s: .86, tile: v === 1 ? T.HANG : T.SPRIG, col: [[.92, 1, .9], [.9, .96, .85], [1.1, 1.05, .8]][v], bark: GREY, limb: .085, flat: .85 }); } },
  slim: { h: 8, w: 1.9, v: 2, t: .16, make(k){ const { r } = k, tr = k.trunk(7, .16, .05, .25, GREY, .012), L = [[V(0, 7.4, 0), .8]]; for(let b = 0; b < 9; b++){ const a = b * 2.4, q = r(.7, 1.2); L.push([V(Math.cos(a) * q, 4.6 + b * .3, Math.sin(a) * q), r(.6, .8)]); } crown(k, L, (c) => tr(clamp(c.y / 7 - .1, 0, 1)), { n: 75, s: .62, tile: T.FINE, col: [1.05, 1.08, .85], bark: GREY, limb: .04 }); } },
  golden: { h: 5, w: 2.1, v: 1, t: .12, make(k){ bloomTree(k, 5, 2.1, { p: .62, c: [.98, .66, .02], s: .85, hang: 1, w: .55 }, T.SPRIG, GREY); } },
  pink: { h: 5, w: 2.1, v: 2, t: .13, make(k){ bloomTree(k, 5, 2.1, { p: .74, c: [.9, .36, .6], s: .82 }, T.SPRIG, BROWN); } },
  flame: { h: 5, w: 3.6, v: 1, t: .18, make(k){ const { r } = k, tr = k.trunk(2.3, .2, .15, .25, GREY, .02), a = r(0, 6), L = [[V(0, 4.1, 0), 1.35], ...ring(r, 7, 3.5, 2.25, 1.25, a), ...ring(r, 4, 3.95, 1.15, 1.2, a + .5)]; crown(k, L, () => tr(r(.8, .98)), { n: 170, s: .8, tile: T.FINE, col: [1.02, 1.05, .8], bark: GREY, limb: .085, flat: .55, sag: .14, flower: { p: .75, c: [.88, .11, .025], s: .72, top: 1 } }); } },
  plumeria: { h: 4, w: 2, v: 1, t: .12, make(k){ const { hi, r } = k, bark = [.86, .84, .78], tr = k.trunk(1.1, .15, .12, .08, bark, .02);   // ลีลาวดี: กิ่งอวบแตกสองง่าม ใบเป็นกระจุกปลายกิ่ง
    const go = (p, d, L, rad, n) => { const e = p.clone().addScaledVector(d, L); k.limb(p, e, rad, rad * .82, hi ? 7 : 4, bark, 0, hi ? 3 : 1); if(!n){ const y = clamp(e.y / 4), nr = V(e.x * .4, 1, e.z * .4).normalize(); for(let j = 0; j < (hi ? 5 : 2); j++){ const c = r(.72, 1.05) * (.6 + .45 * y), a = r(0, TAU), q = V(Math.cos(a), r(-.25, .35), Math.sin(a)).normalize(); k.card(e.clone().add(V(0, r(-.1, .1), 0)), q, r(.85, 1.1), T.ROSE, nr, [c, c, c * .92], { mid: 1, sd: V(-q.z, r(-.3, .3), q.x) }); } return; }
      const m = n > 2 ? 3 : 2, a0 = r(0, TAU); for(let j = 0; j < m; j++){ const a = a0 + j / m * TAU, f = d.clone().multiplyScalar(.75).add(V(Math.cos(a) * .72, .22, Math.sin(a) * .72)).normalize(); go(e, f, L * r(.72, .88), rad * .74, n - 1); } };
    for(let i = 0; i < 3; i++){ const a = i / 3 * TAU + r(-.3, .3); go(tr(.97), V(Math.cos(a) * .7, .75, Math.sin(a) * .7).normalize(), .82, .095, 3); } } },
  bush: { h: 3.2, w: 1.6, v: 1, t: .1, make(k){ const { r } = k, L = [[V(0, 2.3, 0), .85], ...ring(r, 5, 1.35, .75, .85), ...ring(r, 3, 2.1, .55, .7, 1)]; crown(k, L, () => V(r(-.12, .12), -.05, r(-.12, .12)), { n: 120, s: .52, tile: T.SPRIG, col: GRN, bark: BROWN, limb: .035 }); } },
  asoke: { h: 9, w: 1.25, v: 2, t: .15, make(k){ const { hi, r } = k, tr = k.trunk(8.6, .15, .03, .1, GREY, .004), n = hi ? 620 : 150;   // อโศกอินเดีย: ทรงกรวยสูง ใบห้อยลง
    for(let i = 0; i < n; i++){ const t = (i + r()) / n, y = lerp(.9, 9.1, t ** 1.12), R = 1.12 * Math.min(1, (y - .4) / 1.4) * (1 - (y / 9.35) ** 2.4) + .1, a = i * 2.39996 + r(-.3, .3), q = R * lerp(.6, 1, Math.sqrt(r())), d = V(Math.cos(a), 0, Math.sin(a)), c = tr(clamp(y / 8.6)), ao = lerp(.45, 1.02, q / R) * r(.82, 1.12) * (.8 + .2 * t); k.card(V(c.x + d.x * q * .8, y + .3, c.z + d.z * q * .8), d.clone().multiplyScalar(.42).add(V(0, -1, 0)).normalize(), (hi ? .78 : 1.35) * r(.8, 1.15), T.HANG, d.clone().add(V(r(-.3, .3), .35, r(-.3, .3))).normalize(), [ao * .9, ao, ao * .85], { sd: V(-d.z, r(-.3, .3), d.x), w: .8 }); } } },
  palm: { h: 9, w: 2.4, v: 2, t: .17, make(k){ const { hi, r } = k, ph = 7.6, S = hi ? 30 : 5, pts = [], a = r(0, TAU);   // ปาล์ม: ลำต้นข้อปล้อง คอเขียว ทางใบโค้งแผ่
    for(let i = 0; i <= S; i++){ const t = i / S; pts.push(V(Math.cos(a) * .22 * t * t, lerp(-.1, ph, t), Math.sin(a) * .22 * t * t)); } k.tube(pts, (t) => (.135 + .035 * Math.sin(t * 2.6)) * (1 + .5 * Math.max(0, 1 - t * 9)) * (hi && Math.round(t * S) % 2 ? .955 : 1), hi ? 12 : 5, [.8, .77, .7], { shade: (t) => hi && Math.round(t * S) % 2 ? .74 : 1 });
    const e = pts[S], cs = [0, .25, .6, .95].map((y) => e.clone().add(V(0, y, 0))); k.tube(cs, [.135, .16, .12, .05], hi ? 10 : 5, [.42, .62, .2]); const n = hi ? 19 : 13, SG = hi ? 8 : 4, o = cs[2];
    for(let i = 0; i < n; i++){ const t = i / (n - 1), az = i * 2.39996, el = lerp(1.35, -.12, t ** .8) + r(-.08, .08), L = r(2.35, 2.75), out = V(Math.cos(az), 0, Math.sin(az)), sd = V(-out.z, 0, out.x), P = [o.clone().add(V(0, .3 * (1 - t), 0))]; let g = el; for(let j = 0; j < SG; j++){ P.push(P[j].clone().addScaledVector(out, Math.cos(g) * L / SG).add(V(0, Math.sin(g) * L / SG, 0))); g -= 1.55 / SG * (1 + j / SG * .6); }
      const c0 = lerp(1.12, .72, t) * r(.9, 1.08), b = k.P.length / 3, col = i === n - 1 ? [1.15, .85, .5] : [c0, c0 * 1.02, c0 * .85];   // ทางใบล่างสุดเริ่มแห้ง
      P.forEach((p, j) => { const q = j / SG, up = P[Math.min(SG, j + 1)].clone().sub(P[Math.max(0, j - 1)]).normalize().cross(sd).multiplyScalar(-1); if(up.y < 0 && el < 1) up.multiplyScalar(-1); for(const s of [-1, 0, 1]){ const w = .46 * Math.abs(s); k.P.push(p.x + sd.x * w * s, p.y - Math.abs(s) * w * .62, p.z + sd.z * w * s); const nn = up.clone().addScaledVector(sd, s * .45).addScaledVector(UP, .4).normalize(); k.N.push(nn.x, nn.y, nn.z); k.U.push(...tileUV(T.FROND, .5 + s * .5, q)); const e2 = .75 + .25 * q; k.C.push(col[0] * e2, col[1] * e2, col[2] * e2); k.L.push(.3 + q * 1.5); } });
      for(let j = 0; j < SG; j++) for(let s = 0; s < 2; s++){ const q = b + j * 3 + s; k.I.push(q, q + 1, q + 4, q, q + 4, q + 3); } } } },
  hukwang: { h: 12, w: 4.6, v: 2, t: .26, make(k){ const { hi, r } = k, tr = k.trunk(11.4, .27, .05, .15, GREY, .005), NT = 6;   // หูกระจง: กิ่งแผ่ออกรอบต้นเป็นชั้น ๆ พุ่มแบน
    for(let t = 0; t < NT; t++){ const q = t / (NT - 1), y = lerp(4.6, 11.2, q), R = 4.5 * (1 - q * .74), nb = t > 4 ? 5 : 7, ph = r(0, 1);
      for(let b = 0; b < nb; b++){ const a = (b + ph) / nb * TAU + r(-.15, .15), L = R * r(.86, 1.05), c = tr(clamp((y - .3) / 11.4)), e = V(c.x + Math.cos(a) * L, y + L * .1 + r(-.1, .15), c.z + Math.sin(a) * L), rb = .062 * (1 - q * .5), out = V(Math.cos(a), 0, Math.sin(a)), sd = V(-out.z, 0, out.x);
        k.limb(c, e, rb, rb * .25, hi ? 6 : 3, GREY, .035, hi ? 6 : 2); const spots = []; for(let j = 0; j < (hi ? 46 : 12); j++){ const u = lerp(.2, 1.03, Math.sqrt(r())), w = (r() + r() - 1) * L * .46 * Math.sin(clamp(u * .8 + .12) * Math.PI); spots.push([u, w]); }
        if(hi) for(const [u, w] of [[.4, .3], [.5, -.32], [.65, .28], [.75, -.26], [.88, .16]]){ const p = c.clone().lerp(e, u); k.limb(p, p.clone().addScaledVector(out, L * .2).addScaledVector(sd, w * L).add(V(0, .12, 0)), rb * .4, .008, 4, GREY, .03, 2); }
        for(const [u, w] of spots){ const p = c.clone().lerp(e, u).addScaledVector(sd, w).add(V(0, r(.02, .3), 0)), d = out.clone().multiplyScalar(r(-.2, 1)).addScaledVector(sd, r(-1, 1)).add(V(0, r(-.12, .38), 0)).normalize(), ao = lerp(.5, 1.05, clamp(u * .7 + q * .35)) * r(.84, 1.12); k.card(p, d, (hi ? .85 : 1.6) * r(.8, 1.2) * (1 - q * .25), hi ? T.SPRIG : T.DENSE, V(r(-.3, .3) + out.x * .35, 1, r(-.3, .3) + out.z * .35).normalize(), [ao * .92, ao * 1.02, ao * .85], { mid: !hi, sd: V(-d.z, r(-.3, .3), d.x) }); } } } } },
  pruned: { h: 6.8, w: 1.9, v: 4, t: .22, make(k){ const { hi, r } = k, tr = k.trunk(3.1, .21, .17, .1, GREY, .012), nl = 4 + (r() * 2 | 0), cut = [1.15, 1.0, .75];   // ตัดแต่งกิ่ง: เหลือกิ่งใหญ่ปลายตัด แตกใบใหม่ปลายกิ่ง
    const tuft = (p, n, R, s) => { for(let j = 0; j < (hi ? n : Math.ceil(n * .4)); j++){ const d = V(r(-1, 1), r(-.35, 1), r(-1, 1)).normalize(), q = p.clone().addScaledVector(d, R * r(.1, .8)), c = r(.75, 1.12) * (.85 + .25 * d.y); k.card(q, d.clone().add(V(0, .3, 0)).normalize(), s * r(.75, 1.2) * (hi ? 1 : 1.5), T.SPRIG, d.clone().add(V(0, .6, 0)).normalize(), [c * 1.18, c * 1.16, c * .8]); } };
    for(let i = 0; i < nl; i++){ const a = i / nl * TAU + r(-.35, .35), lean = r(.26, .5), L = r(2.9, 4); let p = tr(r(.86, .98)), rad = .125; const pts = [p]; for(let j = 0; j < 4; j++) pts.push(p = p.clone().add(V(Math.cos(a) * lean * L / 4 * (1.5 - j * .3) + r(-.12, .12), L / 4 * r(.85, 1), Math.sin(a) * lean * L / 4 * (1.5 - j * .3) + r(-.12, .12)))); k.tube(pts, (t) => rad * lerp(1, .55, t) * (1 + .09 * Math.sin(t * 17 + i)), hi ? 9 : 5, GREY, { cap: cut });
      tuft(p, 13, .5, .55); for(let j = 2; j < 4; j++) if(r() < .8){ const s = pts[j], e = s.clone().add(V(r(-.7, .7), r(.45, .95), r(-.7, .7))); k.limb(s, e, .035, .012, hi ? 5 : 3, GREY, .05, hi ? 3 : 1); tuft(e, 9, .4, .5); } if(r() < .7) tuft(pts[2], 4, .22, .4); } } },
  mok: { h: 1.75, w: .55, v: 3, t: 0, make(k){ const { hi, r } = k, ns = 4;   // กอโมก: ลำเล็กหลายลำ ใบเล็ก ดอกขาวประปราย
    for(let i = 0; i < ns; i++){ const a = i / ns * TAU + r(-.4, .4), q = r(.12, .3), top = V(Math.cos(a) * q, r(1.35, 1.7), Math.sin(a) * q); k.limb(V(r(-.05, .05), -.03, r(-.05, .05)), top, .014, .006, 3, BROWN, .02, hi ? 3 : 1);
      for(let j = 0; j < (hi ? 26 : 6); j++){ const t = lerp(.3, 1.04, Math.sqrt(r())), d = V(r(-1, 1), r(-.3, .9), r(-1, 1)).normalize(), p = V(top.x * t, top.y * t, top.z * t).addScaledVector(d, r(.02, .2)), c = lerp(.5, .98, t) * r(.8, 1.12), fl = r() < .07; k.card(p, d, (fl ? .13 : hi ? .3 : .55) * r(.8, 1.2), fl ? T.FLOWER : hi ? T.SPRIG : T.DENSE, d.clone().add(V(0, .7, 0)).normalize(), fl ? [1.1, 1.1, 1.05] : [c * .85, c * .95, c * .85], { sway: .35, mid: !hi }); } } } },
  fan: { h: 7.8, w: 2.5, v: 3, t: .19, make(k){ const { hi, r } = k, ph = 4.55, S = hi ? 40 : 6, a0 = r(0, TAU), at = (y) => V(Math.cos(a0) * .1 * (y / ph) ** 2, y, Math.sin(a0) * .1 * (y / ph) ** 2), pts = [];   // ปาล์มใบพัด (ข้างศาลพระพรหม): ลำต้นเทาเรียบมีรอยวง โคนมีกาบเก่า ใบพัดแฉก ใบแห้งห้อยใต้ยอด
    for(let i = 0; i <= S; i++) pts.push(at(lerp(-.1, ph, i / S))); k.tube(pts, (t) => .142 + .012 * Math.sin(t * 5) + .05 * Math.max(0, 1 - t * 7) + (hi && Math.round(t * S) % 2 ? .003 : 0), hi ? 14 : 6, [.98, .94, .86], { shade: (t) => (hi && Math.round(t * S) % 2 ? .86 : 1) * lerp(.82, 1, clamp(t * 2.4)) });
    const tri = (A, n, c, l, u) => { const b = k.P.length / 3; A.forEach((p, i) => { k.P.push(p.x, p.y, p.z); const m = n[i] || n[0]; k.N.push(m.x, m.y, m.z); k.U.push(...tileUV(T.BARK, u[i][0], u[i][1])); const q = c[i] || c[0]; k.C.push(q[0], q[1], q[2]); k.L.push(l[i]); }); return b; };
    if(hi) for(let i = 0; i < 150; i++){ const y = .02 + i * .0148, a = i * 2.39996, c = at(y), R = .15 + .05 * Math.max(0, 1 - y / .7), d = V(Math.cos(a), 0, Math.sin(a)), s = V(-d.z, 0, d.x), w = r(.05, .085), h = r(.1, .2), o = c.clone().addScaledVector(d, R - .012), g = r(.6, .98) * lerp(.85, 1, y / 2.2), up = d.clone().add(V(0, .3, 0)).normalize(), b = tri([o.clone().addScaledVector(s, -w), o.clone().addScaledVector(s, w), o.clone().addScaledVector(d, r(.025, .055)).addScaledVector(s, w * .5).add(V(0, h, 0)), o.clone().addScaledVector(d, r(.02, .06)).addScaledVector(s, -w * .55).add(V(0, h * r(.8, 1.1), 0))], [up], [[g, g * .93, g * .82]], [0, 0, 0, 0], [[.1, .1], [.3, .1], [.3, .4], [.1, .4]]); k.I.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2); }   // กาบใบเก่าหุ้มโคน
    const e = at(ph); k.tube([0, .25, .6, .95].map((y) => e.clone().add(V(0, y - .1, 0))), [.15, .25, .2, .05], hi ? 10 : 5, [.42, .3, .2]);
    // ใบพัด 1 ใบ: แฉก n แฉก โคนเชื่อมกันพับจีบ ปลายแยกและตกตามน้ำหนัก
    const fan = (o, d, nn, L, n, span, col, tip, sag, sway) => { const s = d.clone().cross(nn).normalize(), dt = span * 2 / n; for(let i = 0; i < n; i++){ const th = -span + (i + .5) * dt + r(-.02, .02), len = L * (.74 + .26 * Math.cos(th * .8)) * r(.93, 1.04), dir = d.clone().multiplyScalar(Math.cos(th)).addScaledVector(s, Math.sin(th)), sd = s.clone().multiplyScalar(Math.cos(th)).addScaledVector(d, -Math.sin(th)), bend = sag * r(.8, 1.3), pt = (q, w, f) => o.clone().addScaledVector(dir, len * q).addScaledVector(sd, w).addScaledVector(nn, f + len * .1 * q * (1 - q)).add(V(0, -bend * q * q * q * len, 0)), w1 = len * .46 * Math.tan(dt / 2) * 1.04, w2 = w1 * .82, v = r(.86, 1.1), c = (m) => [lerp(col[0], tip[0], m) * v, lerp(col[1], tip[1], m) * v, lerp(col[2], tip[2], m) * v], nl = nn.clone().addScaledVector(sd, -.55).addScaledVector(UP, .3).normalize(), nr = nn.clone().addScaledVector(sd, .55).addScaledVector(UP, .3).normalize(), nc = nn.clone().addScaledVector(UP, .3).normalize(), u0 = r(.05, .8);
        if(hi){ const b = tri([o, pt(.46, -w1, .012), pt(.46, 0, -.014), pt(.46, w1, .012), pt(.78, -w2, .004), pt(.78, 0, -.012), pt(.78, w2, .004), pt(1, 0, 0)], [nc, nl, nc, nr, nl, nc, nr, nc], [c(0), c(.1), c(-.22), c(.1), c(.35), c(.1), c(.35), c(1)], [0, .25, .25, .25, .8, .8, .8, 1.4].map((x) => .2 * sway + x * sway), [[u0, .1], [u0, .4], [u0 + .06, .4], [u0 + .12, .4], [u0, .7], [u0 + .06, .7], [u0 + .12, .7], [u0 + .06, .95]]); k.I.push(b, b + 1, b + 2, b, b + 2, b + 3, b + 1, b + 4, b + 5, b + 1, b + 5, b + 2, b + 2, b + 5, b + 6, b + 2, b + 6, b + 3, b + 4, b + 7, b + 5, b + 5, b + 7, b + 6); }
        else { const b = tri([o, pt(.6, -w1 * 1.15, 0), pt(.6, w1 * 1.15, 0), pt(1, 0, 0)], [nc, nl, nr, nc], [c(0), c(.1), c(.1), c(.8)], [.2, .5, .5, 1].map((x) => x * sway), [[u0, .1], [u0, .5], [u0 + .1, .5], [u0 + .05, .9]]); k.I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } };
    const o = e.clone().add(V(0, .45, 0)), n = hi ? 46 : 26;
    for(let i = 0; i < n; i++){ const t = (i + .5) / n, az = i * 2.39996 + r(-.15, .15), el = lerp(1.42, -.95, t ** .85) + r(-.1, .1), out = V(Math.cos(az), 0, Math.sin(az)), PL = lerp(1.0, 1.5, Math.sin(t * 2.6)) * r(.9, 1.1), P = [o.clone().add(V(0, .35 * (1 - t) - .25 * t, 0)).addScaledVector(out, .08)]; let g = el + .22; for(let j = 0; j < 4; j++){ P.push(P[j].clone().addScaledVector(out, Math.cos(g) * PL / 4).add(V(0, Math.sin(g) * PL / 4, 0))); g -= .15; }
      const dim = lerp(1.08, .72, t) * r(.88, 1.1), old = t > .93, gc = old ? [.46, .39, .24] : [.25 * dim, .46 * dim, .24 * dim]; k.tube(P, [.022, .016, .013, .011, .01], hi ? 5 : 3, old ? [.6, .46, .28] : [.44 * dim, .62 * dim, .3 * dim]);
      const d = V(out.x * Math.cos(g - .12), Math.sin(g - .12), out.z * Math.cos(g - .12)), sd = V(-out.z, 0, out.x), nn = d.clone().cross(sd).normalize(); if(nn.dot(V(0, 1, 0).addScaledVector(out, .4)) < 0) nn.multiplyScalar(-1); nn.addScaledVector(sd, r(-.35, .35)).addScaledVector(out, .25); nn.addScaledVector(d, -nn.dot(d)).normalize();
      fan(P[4], d, nn, r(.86, 1.06), hi ? 30 : 13, 2.35, gc, old ? [.64, .52, .34] : [.4 * dim, .55 * dim, .28 * dim], lerp(.16, .34, t), .55); }
    for(let i = 0; i < (hi ? 40 : 14); i++){ const az = i * 2.39996, out = V(Math.cos(az), 0, Math.sin(az)), sd = V(-out.z, 0, out.x), y = r(-.12, .28), p = e.clone().add(V(0, y, 0)).addScaledVector(out, r(.2, .52)), d = V(out.x * .28, -1, out.z * .28).normalize(), g = r(.55, 1), nn = out.clone().add(V(0, .28, 0)).normalize(); void sd; if(hi) k.limb(e.clone().add(V(0, y + .28, 0)).addScaledVector(out, .1), p, .014, .01, 4, [.6 * g, .46 * g, .3 * g], .02, 2); fan(p, d, nn, r(.7, 1.02), hi ? 11 : 5, .5, [.42 * g, .34 * g, .25 * g], [.72 * g, .6 * g, .45 * g], .02, .3); }   // ใบแห้งห้อยเป็นกระโปรง
    if(hi) for(let i = 0; i < 30; i++){ const az = i * 2.39996, out = V(Math.cos(az), 0, Math.sin(az)), y = lerp(.0, .5, r()), g = r(.6, 1); k.limb(e.clone().add(V(0, y, 0)).addScaledVector(out, .16), e.clone().add(V(0, y + .16, 0)).addScaledVector(out, r(.36, .5)), .026, .012, 4, [.75 * g, .56 * g, .34 * g], .02, 2); }   // โคนก้านใบเก่า
    for(let i = 0; i < (hi ? 6 : 0); i++){ const az = i * 1.05 + a0, out = V(Math.cos(az), 0, Math.sin(az)), sd = V(-out.z, 0, out.x), L = r(2.6, 3.2), P = [o.clone()]; let g = r(.45, .8); for(let j = 0; j < 8; j++){ P.push(P[j].clone().addScaledVector(out, Math.cos(g) * L / 8).add(V(0, Math.sin(g) * L / 8, 0))); g -= .24; } const br = [.62, .44, .27]; k.tube(P, (t) => lerp(.014, .004, t), 4, br);
      for(let j = 3; j < 9; j++) for(let q = 0; q < 3; q++){ const p = P[j], f = p.clone().addScaledVector(sd, r(-.3, .3)).addScaledVector(out, r(.05, .25)).add(V(0, r(-.32, -.04), 0)); k.limb(p, f, .0045, .002, 3, br, .02, 2); for(let m = 0; m < 3; m++){ const h = p.clone().lerp(f, r(.35, 1)); k.limb(h, h.clone().add(V(r(-.1, .1), r(-.12, .0), r(-.1, .1))), .0035, .002, 3, [.7, .46, .24], 0, 1); } } } } },   // ช่อดอกแห้ง
};
function bloomTree(k, H, W, flower, tile, bark){ const { r } = k, tr = k.trunk(H * .42, .13, .1, .2, bark, .025), a = r(0, 6), R = W * .42, L = [[V(0, H * .82, 0), R], ...ring(r, 6, H * .62, W * .6, R * .9, a), ...ring(r, 3, H * .76, W * .36, R * .85, a + .5)]; crown(k, L, () => tr(r(.75, .98)), { n: 115, s: .56, tile, col: [1.05, 1.05, .85], bark, limb: .06, flower }); }

const NEAR = { mok: 13 }, FAR = 34;
/** at() จดตำแหน่งต้นไม้ (h สูง, w รัศมีพุ่ม, g = กลุ่มแม่ถ้าพิกัดไม่ใช่พิกัดโลก), build() สร้างหลังจัดฉากครบ, update() สลับละเอียด/เบาตามระยะกล้อง */
export function createTrees(){
  const spots = [], sets = [], last = V(1e9, 0, 0); let mat = null;
  const at = (kind, x, z, h, w, o = {}) => { spots.push({ kind, x, y: o.y || 0, z, h: h || KINDS[kind].h, w, g: o.g }); };
  const material = () => mat ||= leafMaterial();
  function build(){
    const G = new THREE.Group(); G.name = 'trees'; const by = {}, P = [], N = [], blob = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(0, 0, 0);
    spots.forEach((s, i) => { p.set(s.x, s.y, s.z); if(s.g){ s.g.updateWorldMatrix(true, false); p.applyMatrix4(s.g.matrixWorld); } let kind = s.kind; const f = random(Math.round(p.x * 37) * 911 + Math.round(p.z * 41) + 5); f(); if(kind === 'broad' && s.h / (s.w || 4) > 2.05) kind = 'tall';
      const K = KINDS[kind], sy = s.h / K.h, sx = s.w ? s.w / K.w : sy, v = f() * K.v | 0, l = f(.86, 1.12), wm = f(-.07, .09); q.setFromAxisAngle(UP, f(0, TAU));
      const e = { m: new THREE.Matrix4().compose(p, q, V(sx, sy, sx)), p: p.clone().setY(p.y + s.h * .5), c: new THREE.Color(l * (1 + wm), l, l * (1 - wm)), near: false }; (by[kind + '|' + v] ||= []).push(e);
      if(K.t){ const R = K.t * sx, g = new THREE.CylinderGeometry(R, R, 2.3, 7, 1, true).toNonIndexed(); g.translate(p.x, p.y + 1.15, p.z); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); g.dispose(); }
      if(Math.hypot(p.x + 5, p.z + 1) > 44) blob.push(m.compose(V(p.x + .25, p.y + (kind === 'mok' ? .05 : .07) + i % 9 * .002, p.z - .25), q, V(1, 1, 1).multiplyScalar((s.w || K.w * sx) * 1.12)).clone()); });
    for(const key in by){ const [kind, v] = key.split('|'), list = by[key];
      sets.push({ list, near: NEAR[kind] || FAR, key: '', lod: [true, false].map((hi) => { const k = new Plant(hi, 100 + Object.keys(KINDS).indexOf(kind) * 10 + +v); KINDS[kind].make(k, +v); const o = new THREE.InstancedMesh(k.geometry(), material(), list.length); o.castShadow = o.receiveShadow = true; o.userData.noHit = true; o.name = key; list.forEach((s, j) => o.setColorAt(j, s.c)); G.add(o); return o; }) }); }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))); }   // เสามองไม่เห็น: กันคนเดินทะลุลำต้น
    if(blob.length){ // เงาจางใต้ต้น สำหรับต้นที่อยู่นอกพื้นที่เงาแดดจริง
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 63); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.55, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      const o = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), blob.length); blob.forEach((b, j) => o.setMatrixAt(j, b)); o.userData.noHit = true; o.name = 'tree-shade'; o.computeBoundingSphere(); G.add(o); }
    update(V(0, 1e4, 0)); return G;
  }
  function update(eye, t){
    if(t !== undefined) wind.value = t; if(eye.distanceToSquared(last) < 1) return false; last.copy(eye); let changed = false;
    for(const s of sets){ let key = ''; for(const q of s.list){ const d = q.p.distanceTo(eye); q.near = q.near ? d < s.near + 4 : d < s.near; key += +q.near; } if(key === s.key) continue; s.key = key; changed = true;
      s.lod.forEach((o, l) => { let j = 0; for(const q of s.list) if(q.near === !l){ o.setMatrixAt(j, q.m); o.setColorAt(j++, q.c); } o.count = j; o.visible = j > 0; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; if(j) o.computeBoundingSphere(); }); }
    return changed;
  }
  return { at, build, update, material, spots, get count(){ return spots.length; } };
}
export const _preview = { Plant, KINDS, leafMaterial };   // ใช้ดูโมเดลแยกตอนพัฒนา
