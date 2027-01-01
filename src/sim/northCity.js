// เมืองรอบโครงการสองฝั่งถนนรังสิต-นครนายก ตามแผนที่ (ข้อมูลใน northMap.js): ถนน หมู่บ้านจัดสรร แปลงนา คลอง อ่างเก็บน้ำ สระ อาคาร แนวต้นไม้ ทางพิเศษกาญจนาภิเษก และตึกไกลที่ขอบฟ้า
//   พิกัดในกลุ่ม: x = ตะวันออก, z = ใต้ (เมตร) จุด 0 อยู่กลางถนนสายหลักหน้าโครงการ  กลุ่มถูกหมุนให้ถนนทับแนวถนนในฉากพอดี
//   ผิวพื้นทุกชั้นวาดก่อนของอื่นเรียงตามลำดับ (renderOrder ติดลบ ไม่เขียนความลึก) จึงไม่กระพริบแม้มองจากไกลมาก
import * as THREE from 'three';
import { NM_ROADS, NM_XWAY, NM_RAMPS, NM_WATER, NM_ISLE, NM_BLD, NM_GRID, NM_KEEP, NM_ROADS_S, NM_TRACKS, NM_WATER_S, NM_VILLAGES, NM_ROWS, NM_BLD_S } from './northMap';
import { _preview as NC_TREE } from './trees';

const NC_S = 2.317, NC_A = Math.atan(.427), NC_C = Math.cos(NC_A), NC_N = Math.sin(NC_A), NC_X = 1061.5, NC_Y = 658 - .427 * (NC_X - 700), NC_U = 37.8, NC_V = 28.5, NC_R = 3400, NC_L = 800, NC_TAU = Math.PI * 2;
const ncSeq = (s) => { const f = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; f(); return f; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const ncLerp = (a, b, t) => a + (b - a) * t, ncClamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ncSm = (a, b, x) => { x = ncClamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const ncLin = (h) => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
/** พิกเซลแผนที่ → เมตร [ตะวันออก, ใต้]  (ช่วงตะวันตกถนนจริงหักเล็กน้อย จัดให้ตรงกับถนนในฉาก) */
export const ncPt = (x, y) => [(x - NC_X) * NC_S, (y - (x < 700 ? .03 * (700 - x) : 0) - NC_Y) * NC_S];
/** เมตร → [u ตามแนวคลอง (+ตะวันตก), v ระยะจากกลางคลอง (+เหนือ)] */
export const ncUV = (x, z) => [NC_U - x * NC_C + z * NC_N, NC_V - x * NC_N - z * NC_C];
const ncPts = (p) => { const o = []; for(let i = 0; i < p.length; i += 2) o.push(ncPt(p[i], p[i + 1])); return o; };
const ncIn = (p, x, z) => { let o = false; for(let i = 0, j = p.length - 1; i < p.length; j = i++) if((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };

/** จุดอยู่ใกล้เส้นไม่เกิน d ม. */
const ncBy = (P, x, z, d) => { for(let i = 0; i + 1 < P.length; i++){ const [ax, az] = P[i], ex = P[i + 1][0] - ax, ez = P[i + 1][1] - az, t = ncClamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)); if(Math.hypot(x - ax - ex * t, z - az - ez * t) < d) return true; } return false; };
/** ตารางผิวดินจากแผนที่ */
export function ncGrid(){ const { w, h, d } = NM_GRID, g = new Uint8Array(w * h); let i = 0, n = 1; for(const c of d){ if(c > '9') n = c.charCodeAt(0) - 95; else { g.fill(+c, i, i + n); i += n; n = 1; } } return g; }

/** รวมชิ้นส่วนเป็นก้อนเดียวต่อวัสดุต่อแปลง 700 ม. */
class NcBuf { constructor(){ this.m = new Map(); }
  get(mat, x, z){ if(this.t) [x, z] = this.at(x, z); const k = Math.floor(x / 700) + '|' + Math.floor(z / 700); let a = this.m.get(mat); if(!a) this.m.set(mat, a = new Map()); let b = a.get(k); if(!b) a.set(k, b = { P: [], N: [], C: [], U: [] }); return b; }
  /** t = [cos, sin, x, z] หมุนและย้ายชิ้นส่วนที่กำลังวาง (บ้านเอียงตามแนวซอย) */
  at(x, z){ const [c, s, X, Z] = this.t; return [X + x * c + z * s, Z - x * s + z * c]; }
  /** สี่เหลี่ยม a b c d ทวนเข็มเมื่อมองจากด้านหน้า */
  quad(b, a, q, c, d, col, uv = [0, 0, 1, 0, 1, 1, 0, 1]){ if(this.t) [a, q, c, d] = [a, q, c, d].map(p => { const [x, z] = this.at(p[0], p[2]); return [x, p[1], z]; }); const e = [q[0] - a[0], q[1] - a[1], q[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...n) || 1; n = n.map(t => t / l);
    for(const [p, i] of [[a, 0], [q, 1], [c, 2], [a, 0], [c, 2], [d, 3]]){ b.P.push(...p); b.N.push(...n); b.C.push(...col); b.U.push(uv[i * 2], uv[i * 2 + 1]); } }
  end(G, order = 0, more){ for(const [mat, a] of this.m) for(const b of a.values()){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.U, 2));
    const o = new THREE.Mesh(g, mat); o.renderOrder = order; Object.assign(o.userData, more); G.add(o); } this.m.clear(); } }

// ── ภาพพื้นผิว ──
/** ผังสีผิวดินทั้งแผนที่ */
export const ncLandCanvas = (cv, grid, keep = []) => cv(NM_GRID.w * 4, NM_GRID.h * 4, (c, w, h) => { const r = ncSeq(7301), G = NM_GRID, im = c.createImageData(w, h), K = [[70, 90, 50], [44, 62, 32], [96, 116, 58], [138, 132, 84], [140, 126, 104], [66, 108, 48]], at = (x, y) => K[grid[ncClamp(y, 0, G.h - 1) * G.w + ncClamp(x, 0, G.w - 1)]];
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const gx = x / 4 - .5 + r(-.45, .45), gy = y / 4 - .5 + r(-.45, .45), i = Math.floor(gx), j = Math.floor(gy), a = gx - i, b = gy - j, p = at(i, j), q = at(i + 1, j), s = at(i, j + 1), t = at(i + 1, j + 1), n = r(.86, 1.12) * (1 + .1 * Math.sin(x * .05 + 2 * Math.sin(y * .031)) * Math.sin(y * .043)), o = (y * w + x) * 4;
    for(let k = 0; k < 3; k++) im.data[o + k] = ((p[k] * (1 - a) + q[k] * a) * (1 - b) + (s[k] * (1 - a) + t[k] * a) * b) * n; im.data[o + 3] = 255; }
  c.putImageData(im, 0, 0); if(keep.length){ c.lineJoin = 'round'; c.beginPath(); for(const [x, z] of keep) c.lineTo((x / NC_S + NC_X) / NM_GRID.s * 4, (z / NC_S + NC_Y) / NM_GRID.s * 4); c.closePath(); c.strokeStyle = c.fillStyle = 'rgb(97,114,60)'; for(const [b, w, k] of [[8, 9, .75], [3.5, 3, .8]]){ c.filter = `blur(${b}px)`; c.globalAlpha = k; c.lineWidth = w; c.fill(); c.stroke(); } c.globalAlpha = 1; c.filter = 'none'; } });   // ไล่สีหญ้ารอบกรอบฉากเดิมให้กลืนกัน
/** ผนังตึกแถวและบ้าน 4×2 ช่อง (ช่องละ 3.6×3.2 ม.) พื้นขาวไว้ย้อมสี */
export const ncWallCanvas = (cv) => cv(1024, 512, (c, w, h) => { const r = ncSeq(7302); c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, w, h); for(let i = 0; i < 260; i++){ c.fillStyle = `rgba(90,86,76,${r(.02, .07)})`; c.fillRect(r(0, w), r(0, h), r(2, 9), r(20, 130)); }
  for(let j = 0; j < 2; j++) for(let i = 0; i < 4; i++){ const x = i * 256, y = j * 256, k = (i + j * 3) % 4; c.fillStyle = 'rgba(80,78,70,.28)'; c.fillRect(x, y, 256, 6); c.fillRect(x, y, 3, 256);
    const win = (a, b, d, e, n) => { c.fillStyle = '#c9c7bf'; c.fillRect(x + a - 7, y + b - 7, d + 14, e + 14); c.fillStyle = '#16222b'; c.fillRect(x + a, y + b, d, e); c.fillStyle = '#9ba2a4'; for(let t = 1; t < n; t++) c.fillRect(x + a + d * t / n - 2, y + b, 4, e); c.fillRect(x + a, y + b + e * .3, d, 4); c.fillStyle = 'rgba(60,58,52,.35)'; c.fillRect(x + a - 7, y + b - 15, d + 14, 8); };
    if(k === 0) win(52, 66, 152, 104, 3); else if(k === 1){ win(44, 66, 72, 104, 2); win(144, 66, 72, 104, 2); } else if(k === 2){ win(36, 48, 78, 196, 2); win(140, 66, 84, 92, 2); } else { win(58, 70, 92, 92, 2); c.fillStyle = '#d5d4cd'; c.fillRect(x + 176, y + 104, 56, 40); c.fillStyle = '#7c7d7a'; c.beginPath(); c.arc(x + 198, y + 124, 15, 0, 7); c.fill(); } } });
/** ผนังอาคารใหญ่: แถบหน้าต่างยาวและแผงบังแดด */
export const ncSlabCanvas = (cv) => cv(1024, 512, (c, w, h) => { const r = ncSeq(7303); c.fillStyle = '#f4f3ef'; c.fillRect(0, 0, w, h); for(let i = 0; i < 160; i++){ c.fillStyle = `rgba(90,90,84,${r(.02, .06)})`; c.fillRect(r(0, w), r(0, h), r(2, 8), r(20, 120)); }
  for(let j = 0; j < 2; j++){ c.fillStyle = 'rgba(70,72,70,.3)'; c.fillRect(0, j * 256 + 38, w, 9); c.fillStyle = '#dcdbd5'; c.fillRect(0, j * 256 + 30, w, 9); for(let i = 0; i < 4; i++){ const x = i * 256, y = j * 256; c.fillStyle = '#18252e'; c.fillRect(x + 22, y + 62, 212, 118); c.fillStyle = '#aeb4b5'; for(let t = 1; t < 4; t++) c.fillRect(x + 22 + 53 * t - 2, y + 62, 4, 118); c.fillRect(x + 22, y + 98, 212, 4); } } });
/** หลังคา: ลอนกระเบื้องและคราบ */
export const ncRoofCanvas = (cv) => cv(512, 512, (c, w, h) => { const r = ncSeq(7304); c.fillStyle = '#eceae6'; c.fillRect(0, 0, w, h); for(let x = 0; x < w; x += 16){ c.fillStyle = 'rgba(40,38,36,.26)'; c.fillRect(x, 0, 5, h); } for(let y = 0; y < h; y += 64){ c.fillStyle = 'rgba(40,38,36,.2)'; c.fillRect(0, y, w, 4); }
  for(let i = 0; i < 130; i++){ c.fillStyle = `rgba(${r() < .5 ? '52,46,40' : '240,236,228'},${r(.04, .13)})`; c.fillRect(r(0, w), r(-40, h), r(8, 50), r(30, 160)); } });
/** ผิวถนนในเมืองต่อจาก pave.js  uv = [ระยะจากกลางถนน, ระยะตามถนน] ม., สี = [ครึ่งกว้าง/16, ชนิดเส้นจราจร/8, สุ่ม]
 *  ชนิด 0 ไม่มีเส้น, 1 ถนนรอง, 2 ถนนเมน, 3 ถนนใหญ่เส้นคู่เหลือง, 4 ซอยในหมู่บ้าน (ฝาท่อสองข้าง), 5 ทางด่วนทิศเดียว, 7 หัวมนและปากทาง */
const ncRoad = (m, key, { soft = 0, conc = 0, track = 0, deck = 0 } = {}) => { const base = m.onBeforeCompile; m.vertexColors = true; if(!deck) m.blending = THREE.CustomBlending, m.blendSrcAlpha = THREE.ZeroFactor, m.blendDstAlpha = THREE.OneFactor;
  m.onBeforeCompile = (s) => { base(s); s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec2 vRu;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRu=uv;');
    if(deck) s.fragmentShader = s.fragmentShader.replace('(pK<.5?1.-smoothstep(.62,.7,vPv.y):1.)', '1.').replace(/float pUp\(\)\{[^}]*\}/, 'float pUp(){ return 1.; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying vec2 vRu; float rA=1.;
      float rl(float d, float w){ float f=max(fwidth(vRu.x),.004); return clamp((w-d)/f+.5,0.,1.)*min(1.,2.*w/f+.25); }   // เส้นจราจรครึ่งกว้าง w
      float rd(float s, float len, float per){ float f=max(fwidth(s),.004), k=abs(mod(s,per)-len*.5); return mix(clamp((len*.5-k)/f+.5,0.,1.),len/per,smoothstep(per*.3,per,f)); }
      #include <common>`).replace('#include <color_fragment>', `{ vec2 p=vPv.xz; float x=vRu.x, ax=abs(x), sv=vRu.y, hw=vColor.r*16., ty=floor(vColor.g*8.+.5), sd=vColor.b*97., e=hw-ax, fd=distance(cameraPosition,vPv), na=qf(p*.9+3.), nb=qn(p*3.7), nc=qf(p*.13+50.);
      ${soft ? `rA=smoothstep(.05,1.15,e+(na-.5)*1.5+(nb-.5)*.4); diffuseColor.rgb*=mix(vec3(1.02,.92,.72),vec3(.8,.86,.5),smoothstep(.42,.66,na));`
      : track ? `rA=smoothstep(0.,.5,e+(na-.5)*.9)*mix(1.,.25+.5*nb,exp(-ax*ax*9.)*smoothstep(.3,.6,nc+.1)); diffuseColor.rgb*=vec3(1.12,.94,.7)*(1.-.28*exp(-pow(abs(ax-.8)/.28,2.)));`
      : `${deck ? '' : `rA=smoothstep(0.,.1,e+(nb-.5)*${conc ? '.05' : '.3'}-.04);`}
      diffuseColor.rgb*=(.9+.2*nc)*(.94+.12*fract(sd));
      if(ty<6.5){ float two=step(2.6,hw), lc=ty>4.5?(hw>6.?abs(mod(x+5.4,3.6)-1.8):hw>4.5?abs(ax-1.8):ax):ty>2.5?abs(abs(ax-hw*.5)-hw*.22):abs(ax-hw*.5*two), tk=abs(lc-.78);
        diffuseColor.rgb*=1.${conc ? '-.2' : '+.13'}*exp(-tk*tk*10.)*(.4+na); diffuseColor.rgb*=1.-.26*exp(-lc*lc*7.)*(.25+.9*nc);
        ${conc ? `float js=abs(mod(sv+1.5,6.)-3.), fj=max(fwidth(sv),.01); diffuseColor.rgb*=.9+.2*qh(vec2(floor((sv+1.5)/6.),sd)+step(0.,x)*3.); diffuseColor.rgb*=1.-.55*clamp((.018-js)/fj+.5,0.,1.)*(1.-smoothstep(30.,120.,fd)); diffuseColor.rgb*=1.-.45*rl(ax,.012)*two*(1.-smoothstep(30.,120.,fd));
        if(ty>3.5){ float g=e-.28; if(abs(g)<.24){ float q=abs(mod(sv,1.)-.5); diffuseColor.rgb*=.86*(1.-.6*smoothstep(.47,.49,q)*(1.-smoothstep(25.,90.,fd)))*(1.-.5*smoothstep(.2,.24,abs(g))); } }`
        : `float cell=floor(sv/46.), hh=qh(vec2(cell,sd)), yy=fract(sv/46.); if(hh>.62&&ty<4.5){ float b=abs(x-hw*(.15+.5*fract(hh*13.)))-.55; diffuseColor.rgb*=1.-.3*(1.-smoothstep(0.,.06,b))*step(.08,yy)*step(yy,.3+.6*fract(hh*29.)); }`}
        if(ty<4.5){ float c2=floor(sv/38.), h2=qh(vec2(c2,sd+9.)); vec2 q=vec2(x-hw*.42*(h2>.5?1.:-1.),mod(sv,38.)-19.-8.*(h2-.5)); float d=length(q); if(d<.5&&fd<90.) diffuseColor.rgb*=mix(1.,.5+.25*step(.5,fract((q.x+q.y)*9.))*step(d,.3),1.-smoothstep(.36,.46,d)); } }   // ฝาท่อ
      ${deck ? '' : `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.165,.105)*(.7+.6*nb),.72*(1.-smoothstep(0.,${conc ? '.35' : '.95'},e+(na-.5)*.9)));`}
      { float wl=0., yl=0., wear=smoothstep(.3,.55,qn(p*6.)*.4+na*.6+.1); vec3 W=vec3(.66,.66,.62), Y=vec3(.62,.4,.06);
        if(ty==1.) wl=max(rl(ax,.055)*rd(sv,3.,9.),rl(abs(e-.3),.05)*.8);
        else if(ty==2.){ yl=rl(ax,.06)*rd(sv,3.,9.); wl=rl(abs(e-.4),.06); }
        else if(ty==3.){ yl=rl(abs(ax-.16),.06); wl=max(rl(abs(e-.45),.07),rl(abs(ax-hw*.5),.06)*rd(sv,3.,9.)); }
        else if(ty==5.){ wl=max(rl(abs(e-1.6),.08),(hw>6.?rl(abs(ax-1.8),.07):hw>4.5?rl(ax,.07):0.)*rd(sv,4.,12.)); }
        diffuseColor.rgb=mix(diffuseColor.rgb,Y*(.85+.3*nc),yl*(.35+.6*wear)); diffuseColor.rgb=mix(diffuseColor.rgb,W*(.85+.3*nc),wl*(.3+.62*wear)); }`} }`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>${deck ? '' : '\ngl_FragColor.a=rA;'}`); };
  m.onBeforeCompile.key = key; return m; };

// ── วัสดุ ──
const NC_NOISE = `float nh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float nn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(nh(i),nh(i+vec2(1.,0.)),f.x),mix(nh(i+vec2(0.,1.)),nh(i+1.),f.x),f.y); }`;
const ncVary = (s, inst) => { s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec3 vNw;\n#include <common>').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ vec4 q=vec4(position,1.);${inst ? ' q=instanceMatrix*q;' : ''} vNw=(modelMatrix*q).xyz; }`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying vec3 vNw;\n${NC_NOISE}\n#include <common>`); };
const ncHook = (m, key, f) => { m.onBeforeCompile = f; m.onBeforeCompile.key = key; m.customProgramCacheKey = () => key; return m; };

/** ทรงพุ่มไม้: ก้อนใบหลายก้อนซ้อนกันบนลำต้น (สูง 1 หน่วย) */
function ncCrown(level, v){ const r = ncSeq(7400 + v * 31), P = [], N = [], C = [], lobes = level === 2 ? [[0, .62, 0, .4], [.2, .5, .1, .28], [-.17, .52, .14, .27], [.02, .5, -.22, .28]] : [[0, .58, 0, .42]];
  for(const [x, y, z, R] of lobes){ const g = new THREE.IcosahedronGeometry(1, level ? 1 : 0), a = g.attributes.position; const key = new Map();
    for(let i = 0; i < a.count; i++){ const k = [a.getX(i), a.getY(i), a.getZ(i)].map(t => t.toFixed(2)).join(); if(!key.has(k)) key.set(k, r(.82, 1.16)); const t = key.get(k), dx = a.getX(i), dy = a.getY(i), dz = a.getZ(i); P.push(x + dx * R * t * 1.1, y + dy * R * t * .84, z + dz * R * t * 1.1); N.push(dx, dy, dz); const s = ncLerp(.42, 1.08, ncSm(-.9, .8, dy)); C.push(s, s, s); } g.dispose(); }
  if(level){ const g = new THREE.CylinderGeometry(.018, .03, .4, 5, 1, true).toNonIndexed(), a = g.attributes.position, n = g.attributes.normal; for(let i = 0; i < a.count; i++){ P.push(a.getX(i), a.getY(i) + .2, a.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(1.1, .72, .62); } g.dispose(); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o; }

/** @returns {{g: THREE.Group, night:(k:number)=>void, near:number[][]}}  near = ต้นไม้ริมถนนใกล้โครงการ [x,z,สูง] พิกัดโลก ปลูกด้วยต้นไม้แบบละเอียด */
export function buildNorthCity({ std, tex, cv, pave }, CN, lampAt, leafMat, keep = []){
  const C0 = new THREE.Group(), G = new THREE.Group(); C0.name = 'north-city'; C0.position.set(0, 0, CN.z); C0.rotation.y = CN.a; G.position.set(NC_U, 0, NC_V); G.rotation.y = Math.atan2(NC_N, -NC_C); C0.add(G);   // C0 = พิกัดตามแนวคลอง, G = พิกัดแผนที่
  const phone = matchMedia('(pointer: coarse)').matches, r = ncSeq(7311), grid = ncGrid(), B = new NcBuf(), W1 = [1, 1, 1];
  const flat = (m) => Object.assign(m, { depthWrite: false }), vc = { vertexColors: true }, site = ncPt(1085, 640);
  const waters = [...NM_WATER, ...NM_WATER_S].map(([k, ...p]) => [k, ncPts(p)]), isle = ncPts(NM_ISLE), wet = (x, z) => waters.some(([, p]) => ncIn(p, x, z)) && !ncIn(isle, x, z);
  const wu = (u, v) => [u * Math.cos(CN.a) + v * Math.sin(CN.a), CN.z - u * Math.sin(CN.a) + v * Math.cos(CN.a)], uw = (x, z) => [x * Math.cos(CN.a) - (z - CN.z) * Math.sin(CN.a), x * Math.sin(CN.a) + (z - CN.z) * Math.cos(CN.a)], loc = (x, z) => { const [u, v] = uw(x, z), a = NC_U - u, b = NC_V - v; return [a * NC_C + b * NC_N, b * NC_C - a * NC_N]; };
  const edge = (x) => CN.z + (-19.5 - x * Math.sin(CN.a)) / Math.cos(CN.a), K = NM_KEEP.map(([x, z], i, A) => i === 0 || i === A.length - 1 ? [x, edge(x)] : [x, z]), KL = K.map(p => loc(...p));   // ขอบเขตฉากเดิมที่ไม่แตะ: พิกัดโลก / พิกัดแผนที่
  const own = (x, z, e = 0) => ncIn(KL, x, z) || (e > 0 && KL.some((a, i) => { const b = KL[(i + 1) % KL.length], ex = b[0] - a[0], ez = b[1] - a[1], t = ncClamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t) < e; })), corridor = (x, z, e = 0) => { const v = ncUV(x, z)[1]; return v > -24 - e && v < 46 + e; };   // own = ในกรอบฉากเดิม, corridor = คลองและถนนสายหลัก

  // ── พื้นดิน ──
  const land = ncHook(flat(std(0xffffff, 1, 0, tex(ncLandCanvas(cv, grid, KL)))), 'ncLand', (s) => { ncVary(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { vec2 p=vNw.xz; float d=distance(cameraPosition,vNw), a=nn(p*.035), b=nn(p*.16+9.), c=nn(p*1.3), e=nn(p*7.)*.6+nn(p*23.)*.4; diffuseColor.rgb*=(.74+.3*a+.22*b)*mix(1.,.72+.56*c,1.-smoothstep(60.,420.,d))*mix(1.,.6+.8*e,1.-smoothstep(12.,90.,d)); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.16,.8),.55*smoothstep(.55,.85,nn(p*.021+40.))); }`); });
  land.map.wrapS = land.map.wrapT = THREE.MirroredRepeatWrapping; land.envMapIntensity = .4;
  { const g = new THREE.PlaneGeometry(2 * 4200, 2 * 4200, 12, 1).rotateX(-Math.PI / 2), a = g.attributes.position, u = g.attributes.uv; for(let i = 0; i < a.count; i++){ const x = a.getX(i), z = a.getZ(i); u.setXY(i, (x / NC_S + NC_X) / (NM_GRID.w * NM_GRID.s), 1 - (z / NC_S + NC_Y) / (NM_GRID.h * NM_GRID.s)); }
    const o = new THREE.Mesh(g, land); o.position.y = -.1; o.renderOrder = -.9; o.userData.noHit = true; G.add(o);
    const fm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), f = new THREE.Mesh(new THREE.PlaneGeometry(2 * NC_R, 2600).rotateX(-Math.PI / 2), fm); f.position.set(0, 0, 41 + 1300); C0.add(f);
    const dm = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 16 }), q = new THREE.Mesh(new THREE.PlaneGeometry(2 * NC_R, 700).rotateX(-Math.PI / 2), dm); q.position.set(0, -.12, 43.3 + 350); q.renderOrder = -.3; C0.add(q);
    const R3 = NC_R, sh = new THREE.Shape([[-R3, -19.6], [R3, -19.6], [R3, -2700], [-R3, -2700]].map(([u, v]) => new THREE.Vector2(u, -v))); sh.holes.push(new THREE.Path(K.map(([x, z]) => { const [u, v] = uw(x, z); return new THREE.Vector2(u, -Math.min(v, -19.7)); }))); const sg = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), f2 = new THREE.Mesh(sg, fm), d2 = new THREE.Mesh(sg, dm); d2.position.y = -.12; d2.renderOrder = -.3; C0.add(f2, d2); }   // พื้นล่องหนให้คนเดินยืนได้

  // ── น้ำ ──
  const lake = flat(std(0x274a2e, .12, 0)), khl = flat(std(0x4f5f45, .14, .1)), alg = flat(std(0x6f8a4a, .7, 0)), bank = flat(std(0x71704c, 1, 0)), soil = flat(std(0x6c6a44, 1, 0));
  const poly = (p, m, o, y) => { const q = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2), m); q.position.y = y; q.renderOrder = o; q.userData.noHit = true; G.add(q); };
  const swell = (p, d) => p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t) || 1, n = [t[1] / l, -t[0] / l], s = ncIn(p, q[0] + n[0] * .5, q[1] + n[1] * .5) ? -1 : 1; return [q[0] + n[0] * d * s, q[1] + n[1] * d * s]; });
  for(const [k, p] of waters){ poly(swell(p, 2.6), bank, -.8, -.09); poly(p, [lake, khl, alg][k], -.78, -.08); } poly(isle, soil, -.76, -.07);

  // ── ถนน ──
  const ROAD = (c, kind, key, o) => ncRoad(pave(std(c, .95, 0), kind), key, o), asp = flat(ROAD(0x55585a, 1, 'ncAsp')), con = flat(ROAD(0xa7a59c, 0, 'ncCon', { conc: 1 })), gvl = flat(ROAD(0xa39b8c, 2, 'ncGvl', { soft: 1 })), dirt = flat(ROAD(0xa39b8c, 2, 'ncDirt', { track: 1 })), mth = ROAD(0x55585a, 1, 'ncAsp'), dck = ROAD(0x55585a, 1, 'ncDck', { deck: 1 }), pnt = pave(std(0xe4e3dc, .85, 0), 3);
  for(const m of [mth, pnt]) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const RB = new NcBuf(), lampP = [], segs = [];
  /** ลบมุมหักของแนวถนนให้โค้ง */
  const bend = (P) => { const o = [P[0]]; for(let i = 1; i + 1 < P.length; i++){ const [a, b, c] = [P[i - 1], P[i], P[i + 1]], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]); if(l1 < 1 || l2 < 1) continue; const k = Math.min(8, l1 * .45, l2 * .45), p = [b[0] + (a[0] - b[0]) * k / l1, b[1] + (a[1] - b[1]) * k / l1], q = [b[0] + (c[0] - b[0]) * k / l2, b[1] + (c[1] - b[1]) * k / l2]; for(let j = 0; j <= 4; j++){ const t = j / 4, u = 1 - t; o.push([0, 1].map(n => u * u * p[n] + 2 * u * t * b[n] + t * t * q[n])); } } o.push(P[P.length - 1]); return o; };
  /** แถบถนนต่อเนื่องตามแนว P กว้าง w  ty = ชนิดเส้นจราจร (ดู ncRoad) */
  const strip = (buf, mat, P0, w, ty, y, caps) => { const P = bend(P0), h = w / 2, n = P.length, sd = Math.abs(Math.sin(P0[0][0] * 1.7 + P0[0][1])) % 1, C = [h / 16, ty / 8, sd], K = [h / 16, 7 / 8, sd]; let s = sd * 50;
    const N = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], d = (p, r) => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; return [-(r[1] - p[1]) / l, (r[0] - p[0]) / l]; }, u = i ? d(a, q) : d(q, b), v = i < n - 1 ? d(q, b) : u, m = [u[0] + v[0], u[1] + v[1]], l = Math.hypot(...m) || 1, k = Math.min(1.6, 2 / l); return [m[0] / l * k, m[1] / l * k]; });
    for(let i = 0; i + 1 < n; i++){ const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), cut = Math.ceil(l / 350);   // ช่วงยาวแบ่งย่อยให้อยู่ในแปลงที่ถูกต้อง
      for(let c = 0; c < cut; c++){ const f = (t) => { const p = [ncLerp(a[0], b[0], t), ncLerp(a[1], b[1], t)], m = t === 0 ? N[i] : t === 1 ? N[i + 1] : [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return [[p[0] + m[0] * h, y, p[1] + m[1] * h], [p[0] - m[0] * h, y, p[1] - m[1] * h]]; }, t0 = c / cut, t1 = (c + 1) / cut, A = f(t0), E = f(t1), s0 = s + l * t0, s1 = s + l * t1; buf.quad(buf.get(mat, A[0][0], A[0][2]), A[0], E[0], E[1], A[1], C, [h, s0, h, s1, -h, s1, -h, s0]); } s += l; }
    if(caps) for(const [q, o] of [[P[0], P[1]], [P[n - 1], P[n - 2]]]){ const t = buf.get(mat, q[0], q[1]), a0 = Math.atan2(q[1] - o[1], q[0] - o[0]) - Math.PI / 2; for(let k = 0; k < 8; k++){ const A = a0 + k / 8 * Math.PI, E = a0 + (k + 1) / 8 * Math.PI; t.P.push(q[0], y, q[1], q[0] + Math.cos(E) * h, y, q[1] + Math.sin(E) * h, q[0] + Math.cos(A) * h, y, q[1] + Math.sin(A) * h); for(let j = 0; j < 3; j++){ t.N.push(0, 1, 0); t.C.push(...K); } t.U.push(0, s, h, s, h, s); } } };
  /** ปลายถนนที่ล้ำเข้าไปในถนนสายหลัก ตัดให้จบที่ขอบทางเท้า */
  const trim = (P) => { P = P.slice(); for(const e of [0, 1]){ const at = (i) => P[e ? P.length - 1 - i : i]; let v = ncUV(...at(0))[1]; if(v < 5 || v >= 30) continue; while(P.length > 2 && ncUV(...at(1))[1] < 46) e ? P.pop() : P.shift(); v = ncUV(...at(0))[1]; const a = at(0), b = at(1), w = ncUV(...b)[1]; if(v < 42.5 && w > 42.5){ const t = (42.5 - v) / (w - v); P[e ? P.length - 1 : 0] = [ncLerp(a[0], b[0], t), ncLerp(a[1], b[1], t)]; } } return P; };
  const join = (P) => trim(P).map((q) => { const [u, v] = ncUV(...q); if(v > 62 || v < 30) return q; const d = v - 42.5; return [q[0] + NC_N * d, q[1] + NC_C * d]; });   // ปลายซอยแตะขอบถนนสายหลักพอดี
  const joinS = (P) => P.map((q) => { const [, v] = ncUV(...q); if(v < -42 || v > 24) return q; const d = v + 19; return [q[0] + NC_N * d, q[1] + NC_C * d]; }), roads = [...NM_ROADS.map(([w, ...p]) => [w, join(ncPts(p))]), ...NM_ROADS_S.map(([w, ...p]) => [w, joinS(ncPts(p))])], SB = new NcBuf(), SC = new NcBuf();
  const order = roads.filter(q => q[0] > 0).sort((a, b) => a[0] - b[0]), kindOf = (w) => w >= 12 ? 3 : w >= 8 ? 2 : w >= 6 ? 1 : 0;   // ถนนใหญ่ทับถนนเล็กตรงทางแยก
  for(const [w, P] of order) strip(SB, gvl, P, w + 3.2, 0, -.06, true);
  for(const [w, P] of order) strip(w >= 6 ? RB : SC, w >= 6 ? asp : con, P, w, kindOf(w), -.05, true);
  for(const [w0, P] of roads){ const w = Math.abs(w0);
    let s = 20; for(let i = 0; i + 1 < P.length; i++){ const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; segs.push([a[0], a[1], b[0], b[1], w / 2, l]); for(; s < l; s += w >= 9 ? 40 : 52){ const x = a[0] + (b[0] - a[0]) * s / l + nx * (w / 2 + .8), z = a[1] + (b[1] - a[1]) * s / l + nz * (w / 2 + .8); if(!wet(x, z) && !corridor(x, z, 6) && !own(x, z)) lampP.push([x, z, -nx, -nz]); } s -= l; } }
  // หมู่บ้านจัดสรร: ซอยขวางระหว่างถนนสองข้าง และจุดวางบ้านสองฝั่งซอย [x, z, มุม, แบบ, สีหลังคา]
  const lots = [], busy = new Set(), bk2 = (x, z) => Math.round(x / 3) + '|' + Math.round(z / 3), lane = (P, w) => { strip(SB, gvl, P, w + 2, 0, -.06, false); strip(SC, con, P, w, 4, -.05, false); const [a, b] = P, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; segs.push([a[0], a[1], b[0], b[1], w / 2, l]); for(let s = 26; s < l; s += 52) lampP.push([a[0] + (b[0] - a[0]) * s / l + nx * (w / 2 + .6), a[1] + (b[1] - a[1]) * s / l + nz * (w / 2 + .6), -nx, -nz]); };
  for(const [a0, b0, y0, a1, b1, y1, pitch, kind, ...cols] of NM_VILLAGES){ const n = Math.max(1, Math.round((y1 - y0) / pitch)), P0 = [ncPt(a0, y0), ncPt(b0, y0)], P1 = [ncPt(a1, y1), ncPt(b1, y1)], tl = (P1[0][0] - P0[0][0]) / (P1[0][1] - P0[0][1]);
    for(let i = 0; i < n; i++){ const t = (i + .5) / n, f = (k) => { const e = k ? .5 : -.5, x = ncLerp(P0[k][0], P1[k][0], t), z = ncLerp(P0[k][1], P1[k][1], t), w = ncLerp(P0[1][0] - P0[0][0], P1[1][0] - P1[0][0], t); return [x, z - w * tl * e]; }, A = f(0), E = f(1), L = Math.hypot(E[0] - A[0], E[1] - A[1]), dx = (E[0] - A[0]) / L, dz = (E[1] - A[1]) / L, ang = Math.atan2(-dz, dx), cm = ncPt((a0 + b0) / 2, y0);
      if(own(A[0], A[1]) && own(E[0], E[1])) continue; lane([A, E], 4.6); const fr = kind ? 5 : 10.2, dep = Math.min(11, pitch * NC_S / 2 - 5.5), col = cols[Math.min(cols.length - 1, t * cols.length | 0)]; void cm;
      for(const s of [-1, 1]) for(let d = fr / 2 + 1; d < L - fr / 2; d += fr) lots.push([A[0] + dx * d - dz * s * (4.6 + dep / 2), A[1] + dz * d + dx * s * (4.6 + dep / 2), s > 0 ? ang + Math.PI : ang, kind, cols[r() < .78 ? cols.indexOf(col) : r() * cols.length | 0], fr, dep]); } }
  for(const [p, c0, c1, ...q] of NM_ROWS){ const P = ncPts(q); for(let i = 0; i + 1 < P.length; i++){ const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, ang = Math.atan2(-dz, dx); for(const s of [-1, 1]) for(let d = p / 2; d < L; d += p) lots.push([a[0] + dx * d - dz * s * 10.5, a[1] + dz * d + dx * s * 10.5, s > 0 ? ang + Math.PI : ang, p < 9 ? 1 : 0, r() < .6 ? c0 : c1, p, 11]); } }
  for(const p of NM_TRACKS) strip(SC, dirt, ncPts(p), 3.4, 0, -.05, true);
  for(const [ax, az, bx, bz, hw, l] of segs){ const nx = -(bz - az) / l, nz = (bx - ax) / l; for(let s = 0; s <= l; s += 2) for(let o = -hw; o <= hw; o += 1.5) busy.add(bk2(ax + (bx - ax) * s / l + nx * o, az + (bz - az) * s / l + nz * o)); }
  SB.end(G, -.72, { noHit: true }); SC.end(G, -.71, { noHit: true }); RB.end(G, -.7, { noHit: true });
  // ปากทางเชื่อมถนนรังสิต-นครนายก: ลาดยางผายออกข้ามทางเท้า มีเส้นหยุด
  { const MB = new NcBuf(), LB = new NcBuf(), WH = ncLin(0xffffff); for(const [w, P] of roads) for(const [q, o] of [[P[0], P[1]], [P[P.length - 1], P[P.length - 2]]]){ const a = ncUV(...q); if(w < 0 || Math.abs(a[1] - 42.5) > .2) continue; const b = ncUV(...o), k = ncClamp((b[0] - a[0]) / ((b[1] - a[1]) || 1), -1.2, 1.2), n = 8, V = (t) => 40.9 + 5.4 * t, hf = (t) => w / 2 + 3.6 * (1 - t) ** 2.4, c = (v) => a[0] + (v - 42.5) * k, C = [w / 32, 7 / 8, .37];
      for(let i = 0; i < n; i++){ const t0 = i / n, t1 = (i + 1) / n, v0 = V(t0), v1 = V(t1), h0 = hf(t0), h1 = hf(t1); MB.quad(MB.get(mth, c(v0), v0), [c(v0) - h0, -.02, v0], [c(v1) - h1, -.02, v1], [c(v1) + h1, -.02, v1], [c(v0) + h0, -.02, v0], C, [0, v0, 0, v1, 0, v1, 0, v0]); }
      if(w >= 6) LB.quad(LB.get(pnt, c(45), 45), [c(44.6) - w / 2 + .4, -.014, 44.6], [c(45) - w / 2 + .4, -.014, 45], [c(45) - .15, -.014, 45], [c(44.6) - .15, -.014, 44.6], WH); }
    MB.end(C0, .05, { noHit: true }); LB.end(C0, .06, { noHit: true }); }

  // ── อาคาร ──
  const facade = (c, key) => ncHook(std(0xffffff, .82, .02, tex(c, true), 0, vc), key, (s) => { ncVary(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `if(lmA>0.){ vec2 uq=vMapUv*vec2(4.,2.); float w=1.-smoothstep(.02,.07,texture2D(map,vMapUv).r), h=nh(floor(uq)+.5); totalEmissiveRadiance+=w*step(.58,h)*lmA*mix(vec3(.85,.52,.24),vec3(.6,.7,.78),step(.86,h))*(.35+.5*fract(h*37.)); }\n#include <emissivemap_fragment>`); });   // หน้าต่างติดไฟกลางคืนเป็นบาน ๆ
  const MW = facade(ncWallCanvas(cv), 'ncWall'), MS = facade(ncSlabCanvas(cv), 'ncSlab'), MR = std(0xffffff, .78, .05, tex(ncRoofCanvas(cv), true), 0, vc), MP = std(0xffffff, .85, 0, null, 0, vc);
  const walls = (m, x0, x1, z0, z1, y0, y1, col, cw = 3.6, ch = 3.2) => { const b = B.get(m, x0, z0), ou = Math.floor(r(0, 300)) / 4, ov = Math.floor(r(0, 60)) / 2, f = Math.max(1, Math.round((y1 - y0) / ch)) / 2; const nx = Math.max(1, Math.round((x1 - x0) / cw)) / 4, nz = Math.max(1, Math.round((z1 - z0) / cw)) / 4, t = (n, k) => [ou + k, ov, ou + k + n, ov, ou + k + n, ov + f, ou + k, ov + f];
    B.quad(b, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, t(nx, 0)); B.quad(b, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, t(nx, 20)); B.quad(b, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, t(nz, 40)); B.quad(b, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, t(nz, 60)); };
  const block = (m, x0, x1, z0, z1, y0, y1, col) => { const b = B.get(m, x0, z0); B.quad(b, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col); B.quad(b, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col); B.quad(b, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col); B.quad(b, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col); B.quad(b, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, [0, 0, (x1 - x0) / 8, 0, (x1 - x0) / 8, (z1 - z0) / 8, 0, (z1 - z0) / 8]); };
  /** หลังคาปั้นหยา (hip > 0) หรือจั่ว (hip = 0) สันตามด้านยาว */
  const roof = (x0, x1, z0, z1, y, h, col, hip, wall) => { const b = B.get(MR, x0, z0), e = .7, lx = x1 - x0 > z1 - z0, X0 = x0 - e, X1 = x1 + e, Z0 = z0 - e, Z1 = z1 + e, Y = y - .12, T = y + h, w = lx ? Z1 - Z0 : X1 - X0, k = hip * w / 2, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, L = (lx ? X1 - X0 : Z1 - Z0) / 4, s = Math.hypot(w / 2, h) / 4, kk = k / 4, uv = [0, 0, L, 0, L - kk, s, kk, s];
    const tri = (a, q, c, m, cl) => B.quad(B.get(m, x0, z0), a, q, c, c, cl, [0, 0, w / 4, 0, w / 8, s, w / 8, s]);
    if(lx){ const a = [X0 + k, T, cz], d = [X1 - k, T, cz]; B.quad(b, [X0, Y, Z1], [X1, Y, Z1], d, a, col, uv); B.quad(b, [X1, Y, Z0], [X0, Y, Z0], a, d, col, uv); if(hip){ tri([X1, Y, Z1], [X1, Y, Z0], d, MR, col); tri([X0, Y, Z0], [X0, Y, Z1], a, MR, col); } else { tri([x1, y, z1], [x1, y, z0], [x1, T - .15, cz], MP, wall); tri([x0, y, z0], [x0, y, z1], [x0, T - .15, cz], MP, wall); } }
    else { const a = [cx, T, Z0 + k], d = [cx, T, Z1 - k]; B.quad(b, [X1, Y, Z1], [X1, Y, Z0], a, d, col, uv); B.quad(b, [X0, Y, Z0], [X0, Y, Z1], d, a, col, uv); if(hip){ tri([X0, Y, Z1], [X1, Y, Z1], d, MR, col); tri([X1, Y, Z0], [X0, Y, Z0], a, MR, col); } else { tri([x0, y, z1], [x1, y, z1], [cx, T - .15, z1], MP, wall); tri([x1, y, z0], [x0, y, z0], [cx, T - .15, z0], MP, wall); } }
    B.quad(B.get(MP, x0, z0), [X0, Y, Z0], [X1, Y, Z0], [X1, Y, Z1], [X0, Y, Z1], DK); };
  const homes = [], DK = ncLin(0x55534e), PAL = [0xe9e4d6, 0xdedbd0, 0xe6d9bf, 0xd9cfc4, 0xcfd6d3, 0xeae8e2, 0xd8c4ae, 0xc9d3dc].map(ncLin), CEM = ncLin(0xb9b6ad), FL = ncLin(0xa9a69c), shade = [];
  /** ตึกหลังคาเรียบ n ชั้น มีขอบกันตก ห้องเครื่อง ถังน้ำ */
  const tower = (x0, x1, z0, z1, n, col, m = MS, y0 = 0) => { const H = y0 + n * 3.5; walls(m, x0, x1, z0, z1, y0, H, col, 4.5, 3.5); block(MP, x0 - .2, x1 + .2, z0 - .2, z1 + .2, H, H + .9, col.map(t => t * .92)); const w = x1 - x0, d = z1 - z0; B.quad(B.get(MP, x0, z0), [x0 + .3, H + .92, z1 - .3], [x1 - .3, H + .92, z1 - .3], [x1 - .3, H + .92, z0 + .3], [x0 + .3, H + .92, z0 + .3], FL);
    if(w > 9 && d > 9){ const cx = x0 + w * r(.3, .7), cz = z0 + d * r(.3, .7); block(MP, cx - 2.4, cx + 2.4, cz - 2, cz + 2, H + .9, H + 3.8, col.map(t => t * .88)); } shade.push([x0, x1, z0, z1]); };
  // กลุ่มอาคารที่ปั้นเอง: ไม่ใช้ก้อนที่ตรวจจับได้ในกรอบนี้ [x0,y0,x1,y1] พิกเซลแผนที่
  const MINE = [[1418, 76, 1468, 104], [1506, 74, 1554, 104], [1420, 150, 1470, 172], [1506, 150, 1556, 172], [1632, 148, 1664, 246], [1470, 0, 1508, 26], [1366, 334, 1396, 360], [1506, 186, 1562, 280]];
  C0.updateMatrixWorld(true); const kept = keep.map(([x, z, R]) => { const q = G.worldToLocal(new THREE.Vector3(x, 0, z)); return [q.x, q.z, R]; });   // ที่ว่างรอบลานจอดเฮลิคอปเตอร์
  const inWest = (x) => x < 690;
  for(const s of [...NM_BLD.split(','), ...NM_BLD_S.split(',')]){ const [x, y, w, h, c] = s.split(' ').map(Number), mx = x + w / 2, my = y + h / 2; if(MINE.some(q => mx > q[0] && mx < q[2] && my > q[1] && my < q[3])) continue;
    const [cx, cz] = ncPt(mx, my); if(corridor(cx, cz, 10) || own(cx, cz) || wet(cx, cz) || kept.some(([x, z, R]) => Math.hypot(cx - x, cz - z) < R + Math.max(w, h))) continue; const W = w * NC_S * r(.84, .96), D = h * NC_S * r(.84, .96), x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2, A = W * D, t = r();
    let col = [c >> 8 & 15, c >> 4 & 15, c & 15].map(k => k * 16 + 8); { const a = (col[0] + col[1] + col[2]) / 3, k = ncClamp(a * 1.12, 105, 205) / a; col = col.map(q => ncClamp(a + (q - a) * 1.7, 20, 255) * k); } const rc = ncLin(`rgb(${col.map(q => Math.min(238, q) | 0).join()})`), wc = PAL[r() * PAL.length | 0];
    shade.push([x0, x1, z0, z1]);
    if(A > 700 && Math.min(W, D) > 17 && t < .62){ const H = r(6.5, 9.5); walls(MW, x0, x1, z0, z1, 0, H, wc, 4.5, 4.2); roof(x0, x1, z0, z1, H, r(1.8, 3), rc, 0, wc); }                       // โรงงาน โกดัง หอประชุม
    else if(A > 420 && t < .8 && !inWest(x)){ shade.pop(); tower(x0, x1, z0, z1, 2 + (r() * 3.2 | 0), wc, MS); }                                  // อาคารราชการ โรงเรียน หอพัก
    else if(Math.max(W, D) > 2.1 * Math.min(W, D) && A > 150){ const n = r() < .6 ? 2 : 3, H = n * 3.2; if(r() < .45){ shade.pop(); tower(x0, x1, z0, z1, n, wc, MW); } else { walls(MW, x0, x1, z0, z1, 0, H, wc); roof(x0, x1, z0, z1, H, Math.min(W, D) * .22, rc, 0, wc); } }   // ห้องแถว
    else { const n = r() < .55 ? 2 : 1, H = n * 3.1 + .2, m = Math.min(W, D); walls(MW, x0, x1, z0, z1, 0, H, wc); roof(x0, x1, z0, z1, H, ncClamp(m * .3, 1.4, 3.6), rc, r() < .6 ? 1 : 0, wc);
      if(n === 2 && r() < .6){ const s = r() < .5 ? 1 : -1, pz = s > 0 ? z1 : z0; block(MR, x0 + .3, x0 + W * .6, Math.min(pz, pz + s * 2.6), Math.max(pz, pz + s * 2.6), 2.7, 2.85, rc); for(const q of [x0 + .5, x0 + W * .6 - .2]) block(MP, q - .09, q + .09, pz + s * 2.4 - .09, pz + s * 2.4 + .09, 0, 2.7, CEM); } } }   // บ้านเดี่ยว มีโรงรถ
  // บ้านในหมู่บ้านจัดสรร (หน้าบ้านหันเข้าซอย)
  const VW = [0xebe5d6, 0xe4dccb, 0xdfe0da, 0xe8dcc6].map(ncLin), TH = new Map(), th = (c) => { let v = TH.get(c); if(!v) TH.set(c, v = ncLin(c)); return v; };
  const placed = new Set();
  for(const [x, z, ang, kind, c, fr, dep] of lots){ if(own(x, z, 7) || corridor(x, z, 8) || wet(x, z) || (x < -900 && ncBy(ncPts(NM_XWAY), x, z, 62))) continue; const cs = Math.cos(ang), sn = Math.sin(ang), pt = (a, b) => [x + a * cs + b * sn, z - a * sn + b * cs], W = kind ? fr : fr - 1.9, D = dep; let hit = false; const cells = [];
    for(const a of [-.42, 0, .42]) for(const b of [-.4, -.2, 0, .2, .4]){ const k = bk2(...pt(a * W, b * D)); if(busy.has(k) || placed.has(k)) hit = true; cells.push(k); } if(hit) continue; for(const k of cells) placed.add(k);
    const q = th(c), n = .84 + r() * .32, rc = q.map(t => t * n), wc = VW[r() * VW.length | 0], H = 6.1, x0 = -W / 2, x1 = W / 2; B.t = [cs, sn, x, z];
    if(kind){ walls(MW, x0, x1, -D / 2, D / 2 - 1.6, 0, H, wc); roof(x0 + .65, x1 - .65, -D / 2, D / 2 - 1.2, H, 1.7, rc, 0, wc); block(MP, x0, x1, D / 2 - 1.8, D / 2 + .8, 2.75, 2.9, CEM); }
    else { walls(MW, x0, x1, -D / 2, D / 2 - 2.6, 0, H, wc); roof(x0, x1, -D / 2, D / 2 - 2.6, H, 2.3, rc, r() < .8 ? 1 : 0, wc); block(MR, x0 + .2, x0 + W * .62, D / 2 - 2.7, D / 2 + .9, 2.7, 2.85, rc); for(const a of [x0 + .4, x0 + W * .62 - .2]) block(MP, a - .09, a + .09, D / 2 + .6, D / 2 + .78, 0, 2.7, CEM); }
    B.t = null; homes.push([x, z, ang, W, D]); }
  // วัดมูลจินดาราม: อุโบสถหลังคาซ้อนชั้น และเจดีย์
  { const [tx, tz] = ncPt(600, 794), TR = ncLin(0xb4512c), GD = ncLin(0xc9a23a), WB = ncLin(0xf3f0e6); B.t = [Math.cos(.25), Math.sin(.25), tx, tz]; block(MP, -11, 11, -19, 19, 0, 1.2, CEM); walls(MW, -7, 7, -14, 14, 1.2, 8, WB, 4.6, 6.8); for(const s of [-1, 1]) for(let k = -3; k <= 3; k++) block(MP, s * 9 - .35, s * 9 + .35, k * 5 - .35, k * 5 + .35, 1.2, 7.2, WB);
    roof(-9.4, 9.4, -16.5, 16.5, 7.2, 4.2, TR, 0, GD); roof(-6.6, 6.6, -13.5, 13.5, 9.6, 5, TR, 0, GD); roof(-4.6, 4.6, -10, 10, 12.4, 4.6, TR, 0, GD); shade.push([tx - 11, tx + 11, tz - 19, tz + 19]); B.t = null; const X = tx + 34, Z = tz - 8, cn = (a, b, c, d, col) => cone(X, Z, a, b, c, d, col, 16); cn(0, 2, 7, 6.6, WB); cn(2, 3.4, 5.6, 5, WB); cn(3.4, 8.5, 4.2, 2.2, GD); cn(8.5, 10, 2.2, .9, GD); cn(10, 19, .8, .05, GD); }
  // โรงพยาบาลธัญบุรี: ตึกผู้ป่วยสูงสีขาวตามแนวเหนือ-ใต้ กับอาคารเตี้ยด้านหน้าและหลัง
  const WT = ncLin(0xf1f0ea), BL = ncLin(0xaebfd2), YE = ncLin(0xe6dc8e), OR = ncLin(0xc99a7c), PX = (a, b, c, d, n, col, m, y0) => { const [x0, z0] = ncPt(a, b), [x1, z1] = ncPt(c, d); tower(x0, x1, z0, z1, n, col, m, y0); };
  PX(1634, 190, 1650, 218, 9, WT); PX(1635, 219, 1656, 240, 4, WT); PX(1634, 150, 1662, 166, 5, WT); PX(1635, 168, 1650, 188, 3, WT); PX(1371, 338, 1389, 352, 4, PAL[0]);
  PX(1473, 2, 1503, 24, 5, WT); PX(1478, 54, 1496, 62, 3, WT);
  // วิทยาลัยการปกครอง: อาคารวงแหวนมีปีกสี่ด้าน
  for(const [x, y, c] of [[1443, 87, BL], [1530, 88, PAL[0]], [1443, 160, PAL[5]], [1530, 160, PAL[0]]]){ const [cx, cz] = ncPt(x, y), n = 16; for(const [a, b, d, e] of [[-56, -24, -7, 7], [24, 56, -7, 7], [-7, 7, 24, 36], [-7, 7, -36, -24]]){ walls(MS, cx + a, cx + b, cz + d, cz + e, 0, 10.5, WT, 4.5, 3.5); roof(cx + a, cx + b, cz + d, cz + e, 10.5, 3, c, 1); }
    for(let i = 0; i < n; i++){ const p = (R, k, y) => [cx + Math.cos(k / n * NC_TAU) * R, y, cz + Math.sin(k / n * NC_TAU) * R], b = B.get(MS, cx, cz), q = B.get(MR, cx, cz), t = [i / 2, 0, i / 2 + .5, 0, i / 2 + .5, 1.5, i / 2, 1.5]; B.quad(b, p(27, i + 1, 0), p(27, i, 0), p(27, i, 10.5), p(27, i + 1, 10.5), WT, t); B.quad(b, p(15, i, 0), p(15, i + 1, 0), p(15, i + 1, 10.5), p(15, i, 10.5), WT, t); B.quad(q, p(28, i + 1, 10.4), p(28, i, 10.4), p(21, i, 13), p(21, i + 1, 13), c, [0, 0, 2.6, 0, 2, 2, .6, 2]); B.quad(q, p(14.4, i, 10.4), p(14.4, i + 1, 10.4), p(21, i + 1, 13), p(21, i, 13), c, [0, 0, 1.5, 0, 2, 2, 0, 2]); } }
  // ตึกไกลที่ขอบฟ้าเหนืออ่างเก็บน้ำ (ตามรูปถ่ายจากดาดฟ้า)  [มุมในรูป (องศา จากกลางรูป), ระยะ ม., กว้าง, ลึก, ชั้น, สี]
  const sky = (a, d) => { const b = (19 + a) * Math.PI / 180; return [site[0] + d * Math.sin(b), site[1] - d * Math.cos(b)]; };
  for(const [a, d, w, e, n, c] of [[-35.6, 1900, 92, 22, 9, WT], [-31, 2150, 60, 30, 8, BL], [-28.6, 2250, 40, 24, 6, WT], [-21.5, 2300, 90, 30, 5, WT], [-18, 2300, 100, 26, 4, BL], [-4.6, 2050, 46, 26, 9, BL], [-3.9, 2030, 20, 18, 12, OR], [-5.9, 2120, 60, 30, 6, WT], [1.9, 2100, 64, 24, 11, YE], [-.9, 2160, 90, 24, 7, WT], [3.6, 2120, 90, 26, 6, WT], [5.6, 2000, 120, 30, 5, WT], [10, 1950, 110, 28, 8, WT], [13.4, 1900, 100, 26, 8, PAL[0]]]){ const [x, z] = sky(a, d); tower(x - w / 2, x + w / 2, z - e / 2, z + e / 2, n, c); }
  // สนามกีฬา: ลู่วิ่ง สนามหญ้า อัฒจันทร์  และสนามฟุตบอล
  { const trk = flat(std(0x9a7f66, .95, 0)), trf = flat(std(0x6f8440, 1, 0)), ln = flat(std(0xcfd2c4, .9, 0)), oval = (cx, cz, a, b) => { const o = []; for(let i = 0; i <= 48; i++){ const t = i / 48 * NC_TAU, s = Math.sin(t); o.push([cx + Math.cos(t) * a, cz + s * a + Math.sign(s) * (b - a)]); } return o; }, [cx, cz] = ncPt(1534, 232);
    poly(oval(cx, cz, 44, 98), trk, -.75, -.07); poly(oval(cx, cz, 35, 88), trf, -.74, -.07);
    for(const e of [-1, 1]) for(let k = 0; k < 6; k++) block(MP, ...(e < 0 ? [cx - 47.5 - k * 1.1, cx - 46.4 - k * 1.1] : [cx + 46.4 + k * 1.1, cx + 47.5 + k * 1.1]), cz - 34, cz + 34, 0, .6 + k * .5, CEM);
    for(const [a, b, c, d] of [[873, 367, 941, 404], [1177, 353, 1211, 401], [1006, 222, 1030, 262]]){ const [x0, z0] = ncPt(a, b), [x1, z1] = ncPt(c, d), q = (e) => [[x0 + e, z0 + e], [x1 - e, z0 + e], [x1 - e, z1 - e], [x0 + e, z1 - e]]; poly(q(0), trf, -.75, -.07); poly(q(8), ln, -.74, -.07); poly(q(8.5), trf, -.73, -.07); const X = x1 - x0 > z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; poly(X ? [[mx - .25, z0 + 8], [mx + .25, z0 + 8], [mx + .25, z1 - 8], [mx - .25, z1 - 8]] : [[x0 + 8, mz - .25], [x1 - 8, mz - .25], [x1 - 8, mz + .25], [x0 + 8, mz + .25]], ln, -.72, -.07);
      for(const e of [0, 1]){ const gx = X ? (e ? x1 - 8 : x0 + 8) : mx, gz = X ? mz : (e ? z1 - 8 : z0 + 8); for(const s of [-3.6, 3.6]) block(MP, gx + (X ? 0 : s) - .07, gx + (X ? 0 : s) + .07, gz + (X ? s : 0) - .07, gz + (X ? s : 0) + .07, 0, 2.5, WT); block(MP, gx - (X ? .07 : 3.6), gx + (X ? .07 : 3.6), gz - (X ? 3.6 : .07), gz + (X ? 3.6 : .07), 2.4, 2.54, WT); } } }
  // หอถังน้ำทรงเห็ดสีขาว
  function cone(x, z, y0, y1, a, b, col, n = 14, m = MP){ const t = B.get(m, x, z); for(let i = 0; i < n; i++){ const p = (R, k, y) => [x + Math.cos(k / n * NC_TAU) * R, y, z + Math.sin(k / n * NC_TAU) * R]; B.quad(t, p(a, i + 1, y0), p(a, i, y0), p(b, i, y1), p(b, i + 1, y1), col); } }
  { const [x, z] = sky(1.1, 1010); cone(x, z, 0, 22, 1.5, 1.1, WT); cone(x, z, 22, 25, 1.1, 5.2, WT); cone(x, z, 25, 27, 5.2, 5.2, WT); cone(x, z, 27, 29, 5.2, .6, WT); }
  // เสาโทรคมนาคมโครงถักแดงขาว สูง 100 ม.
  { const [x, z] = sky(0, 2000), RD = ncLin(0xc23a33), n = 20, H = 100, b = B.get(MP, x, z), wd = (y) => ncLerp(6.4, 1.1, Math.pow(y / H, .8)), P = (k, y) => { const s = wd(y); return [x + [-s, s, s, -s][k & 3], y, z + [-s, -s, s, s][k & 3]]; };
    const rod = (p, q, w, c) => { for(const [dx, dz] of [[w, 0], [0, w]]){ const e = (t, s) => [t[0] + dx * s, t[1], t[2] + dz * s], a = [e(p, -1), e(p, 1), e(q, 1), e(q, -1)]; B.quad(b, ...a, c); B.quad(b, a[3], a[2], a[1], a[0], c); } };
    for(let i = 0; i < n; i++){ const y0 = i * H / n, y1 = y0 + H / n, c = (i / 3 | 0) % 2 ? WT : RD; for(let k = 0; k < 4; k++){ rod(P(k, y0), P(k, y1), .3, c); rod(P(k, y0), P(k + 1, y1), .16, c); rod(P(k + 1, y0), P(k, y1), .16, c); const a = P(k, y1), q = P(k + 1, y1); rod([a[0], y1 - .2, a[2]], [q[0], y1 + .2, q[2]], .2, c); } } rod([x, H, z], [x, H + 9, z], .18, RD); for(const y of [62, 78, 88]) for(let k = 0; k < 4; k++){ const p = P(k, y); block(MP, p[0] - 1, p[0] + 1, p[2] - 1, p[2] + 1, y - 1.5, y + 1.5, WT); } }

  // ── ทางพิเศษกาญจนาภิเษก: ยกข้ามถนนสายหลักและคลอง ──
  { const H = (x, z, k = 1) => { const v = ncUV(x, z)[1]; return k * 8 * (ncSm(-330, -60, v) * (1 - ncSm(120, 400, v))) + .25; }, dense = (P, st) => { const c = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), n = Math.ceil(c.getLength() / st); return c.getSpacedPoints(n).map(q => [q.x, q.z]); };
    const CR = ncLin(0xb6b3aa), deck = (L, off, w, k) => { const e = L.map((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, o = typeof off === 'function' ? off(i / L.length) : off; return { x: q[0] + nx * o, z: q[1] + nz * o, nx, nz }; });
      e.forEach(q => { q.y = H(q.x, q.z, k); }); let s = 0, run = 0;
      for(let i = 0; i + 1 < e.length; i++){ const a = e[i], b = e[i + 1], p = (q, o, dy) => [q.x + q.nx * o, q.y + dy, q.z + q.nz * o], h = w / 2, t = B.get(MP, a.x, a.z), lo = Math.max(a.y, b.y) < 1 ? -.3 : -1.3;
        { const C = [h / 16, 5 / 8, .31], s1 = run + Math.hypot(b.x - a.x, b.z - a.z); B.quad(B.get(dck, a.x, a.z), p(a, h, 0), p(b, h, 0), p(b, -h, 0), p(a, -h, 0), C, [h, run, h, s1, -h, s1, -h, run]); run = s1; } for(const o of [-h, h]){ const g = Math.sign(o), A = p(a, o, lo), D = p(b, o, lo), E = p(b, o, .9), F = p(a, o, .9), I = p(a, o - g * .25, .9), J = p(b, o - g * .25, .9), K = p(a, o - g * .25, 0), M = p(b, o - g * .25, 0); if(g > 0){ B.quad(t, A, D, E, F, CR); B.quad(t, F, E, J, I, CR); B.quad(t, M, K, I, J, CR); } else { B.quad(t, D, A, F, E, CR); B.quad(t, E, F, I, J, CR); B.quad(t, K, M, J, I, CR); } }
        if(lo < -1){ B.quad(t, p(a, -h, lo), p(b, -h, lo), p(b, h, lo), p(a, h, lo), CR); }
        s += Math.hypot(b.x - a.x, b.z - a.z); if(s > 28 && a.y > 2.4){ s = 0; const v = ncUV(a.x, a.z)[1]; if(Math.abs(v) > 12 && !(v > 15 && v < 27) && !(v > 30 && v < 42) && !(v < -13 && v > -20)) for(const o of w > 12 ? [-w / 4, w / 4] : [0]) block(MP, a.x + a.nx * o - .8, a.x + a.nx * o + .8, a.z + a.nz * o - .8, a.z + a.nz * o + .8, -.2, a.y - 1.2, CR); } } };
    const M0 = dense([ncPt(66, -200), ...ncPts(NM_XWAY)], 16); for(const o of [-11, 11]) deck(M0, o, 15, 1); for(const g of [-1, 1]) deck(M0.slice(M0.length * .24 | 0, M0.length * .72 | 0), (t) => g * ncLerp(27, 41, ncSm(0, .2, t) * (1 - ncSm(.82, 1, t))), 10, 1);
    NM_RAMPS.forEach((p, i) => deck(dense(ncPts(p), 10), 0, 7.5, i % 2)); }

  // ── สะพานลอยคนข้ามถนนสายหลัก (พิกัดตามแนวคลอง) ──
  const FB = new NcBuf(), cB = (x0, x1, y0, y1, z0, z1, c = CEM) => { const t = B.m; B.m = FB.m; block(MP, x0, x1, z0, z1, y0, y1, c); B.m = t; }; { const u = 20, y = 5.7; cB(u - 1.2, u + 1.2, y, y + .35, 13.6, 45.4); for(const s of [-1, 1]){ cB(u + s * 1.15 - .05, u + s * 1.15 + .05, y + 1.3, y + 1.38, 13.6, 45.4); for(let z = 13.8; z < 45.4; z += 1.5) cB(u + s * 1.15 - .04, u + s * 1.15 + .04, y + .35, y + 1.3, z - .04, z + .04, WT); } cB(u - 1.7, u + 1.7, y + 3, y + 3.1, 13.2, 45.8, ncLin(0x8fa3ad)); for(let z = 14; z < 46; z += 7.8) for(const s of [-1, 1]) cB(u + s * 1.15 - .06, u + s * 1.15 + .06, y + 1.3, y + 3, z - .06, z + .06, WT);
    for(const z of [14.4, 28.5, 44.6]) cB(u - .45, u + .45, -.2, y, z - .45, z + .45); for(const z of [14.4, 44.6]) for(let k = 0; k < 32; k++) cB(u + 1.2 + k * .3, u + 1.5 + k * .3, y + .1 - k * .18, y + .3 - k * .18, z - .9, z + .9); }

  B.end(G); FB.end(C0);
  // เงาใต้ชายคารอบอาคาร: แผ่นนุ่มบนพื้น
  const soft = cv(64, 64, (c, w, h) => { c.filter = 'blur(6px)'; c.fillStyle = '#000'; c.fillRect(13, 13, w - 26, h - 26); }), sm = new THREE.MeshBasicMaterial({ map: tex(soft), color: 0, transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, opacity: .5, depthWrite: false }); sm.alphaTest = 0;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Vector3(), Z = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  /** วางซ้ำแยกเป็นแปลง กล้องไม่เห็นแปลงไหนไม่ต้องวาด */
  const scatter = (L, geo, mat, order, put, size = 900) => { const by = new Map(); for(const q of L){ const k = Math.floor(q[0] / size) + '|' + Math.floor(q[1] / size); if(!by.has(k)) by.set(k, []); by.get(k).push(q); } for(const a of by.values()){ const o = new THREE.InstancedMesh(geo, mat, a.length); a.forEach((q, i) => put(o, i, q)); o.computeBoundingSphere(); o.renderOrder = order; o.userData.noHit = true; o.castShadow = o.receiveShadow = false; G.add(o); if(mat === pool) pools.push(o); } }, pools = [], pool = new THREE.MeshBasicMaterial({ map: tex(cv(64, 64, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, '#ffd79a'); g.addColorStop(.35, '#8a6a3c'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, w); })), blending: THREE.AdditiveBlending, depthWrite: false, color: 0 });
  const quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); Q.identity();
  scatter(shade.map(([a, b, c, d]) => [(a + b) / 2, (c + d) / 2, b - a, d - c]), quad, sm, -.5, (o, i, [x, z, w, d]) => o.setMatrixAt(i, M.compose(T.set(x, 0, z), Q, Z.set(w * 1.3 + 3, 1, d * 1.3 + 3))));
  scatter(homes, quad, sm, -.5, (o, i, [x, z, a, w, d]) => o.setMatrixAt(i, M.compose(T.set(x, 0, z), Q.setFromAxisAngle(UP, a), Z.set(w * 1.3 + 2, 1, d * 1.3 + 3)))); Q.identity();

  // ── ต้นไม้ ──
  const leaf = ncHook(std(0xffffff, 1, 0, null, 0, vc), 'ncLeaf', (s) => { ncVary(s, true); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 p=vNw*vec3(1.,1.5,1.); float a=nn(p.xz*1.1+p.y*1.3)*.5+nn(p.xy*2.9+p.z*1.7)*.5; diffuseColor.rgb*=.25+1.45*smoothstep(.15,.85,a); }`).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.2; material.specularF90*=.1;'); }); leaf.envMapIntensity = .5; leaf.userData.noLamp = true;
  const geo = [0, 1, 2].map(l => [0, 1, 2].map(v => ncCrown(l, v))), trees = [], near = [], occ = new Set(), S = NM_GRID.s, kk = (x, z) => Math.round(x / 6) + '|' + Math.round(z / 6);
  for(const [a, b, c, d] of shade) for(let x = a - 3; x <= b + 3; x += 3) for(let z = c - 3; z <= d + 3; z += 3) occ.add(kk(x, z));
  for(const [x, z] of homes) for(let a = -6; a <= 6; a += 3) for(let b = -6; b <= 6; b += 3) occ.add(kk(x + a, z + b));
  for(const [ax, az, bx, bz, hw, l] of segs){ const nx = -(bz - az) / l, nz = (bx - ax) / l; for(let s = 0; s <= l; s += 3) for(let o = -hw - 2; o <= hw + 2; o += 3) occ.add(kk(ax + (bx - ax) * s / l + nx * o, az + (bz - az) * s / l + nz * o)); }
  for(const [a, b, c, d] of [[872, 365, 942, 405], [1176, 352, 1212, 402], [1005, 220, 1031, 263], [1508, 186, 1561, 279]]){ const [x0, z0] = ncPt(a, b), [x1, z1] = ncPt(c, d); for(let x = x0; x <= x1; x += 3) for(let z = z0; z <= z1; z += 3) occ.add(kk(x, z)); }   // สนามกีฬา
  const XW = ncPts([66, -200, ...NM_XWAY]), RW = NM_RAMPS.map(ncPts), by = ncBy;
  const wp = new THREE.Vector3();
  for(const [qx, qz, R] of kept){ for(let a = -R; a <= R; a += 3) for(let b = -R; b <= R; b += 3) if(a * a + b * b < R * R) occ.add(kk(qx + a, qz + b)); }
  const plant = (x, z, h) => { if(occ.has(kk(x, z)) || corridor(x, z, 5) || own(x, z, 5) || wet(x, z) || (x < -700 && (by(XW, x, z, 52) || RW.some(p => by(p, x, z, 9))))) return; const d = Math.hypot(x - site[0], z - site[1]), v = ncUV(x, z); if(v[1] > 0 && v[1] < 105 && Math.abs(v[0]) < 260 && near.length < 110){ wp.set(x, 0, z); G.localToWorld(wp); near.push([wp.x, wp.z, h]); } else trees.push([x, z, h, d]); };
  for(let j = -90; j < NM_GRID.h; j++) for(let i = 0; i < NM_GRID.w; i++){ const k = grid[(j < 0 ? -1 - j : j) * NM_GRID.w + i], q = r(), a = r(), b = r(), c = r(); if(j < 0 && (j * S > -130 && i * S > 820 && i * S < 1395)) continue; const p = k === 1 ? (Math.hypot(i * S - 1085, j * S - 640) < 640 ? .95 : .62) : k === 5 ? .004 : k === 2 ? .035 : k === 4 ? .07 : .02; if(q < p * (phone ? .6 : 1)){ const [x, z] = ncPt((i + a) * S, (j + b) * S); plant(x, z, k === 1 ? ncLerp(7, 14.5, c * c * .5 + c * .5) : ncLerp(4, 9, c)); } }
  for(let i = 0; i < 2600; i++){ const a = r(0, NC_TAU), d = r(1700, 3300), x = site[0] + Math.sin(a) * d, z = site[1] - Math.cos(a) * d, [px, py] = [x / NC_S + NC_X, z / NC_S + NC_Y]; if(px > 0 && px < 2341 && py > -440 && py < 1366) continue; plant(x, z, r(9, 17)); }   // แนวไม้ไกลรอบขอบแผนที่
  for(const e of [-1, 1]) for(let u = 312; u < 3250; u += 16 + r() * 18){ const v = 14.6 + r() * .9, h = 4.8 + r() * 3; if(Math.abs(((e * u + 790) % 36 + 36) % 36 - 18) < 1.5) continue; const [x, z] = loc(...wu(e * u, v)); if(x < -700 && by(XW, x, z, 50)) continue; trees.push([x, z, h, Math.hypot(x - site[0], z - site[1])]); }   // แนวต้นไม้ริมคลองต่อจากหน้าโครงการไปสุดถนน
  const cl = new THREE.Color(), LV = phone ? [0, 300, 900] : [620, 900, 1500], lod = (d) => d < LV[0] ? 3 : d < LV[1] ? 2 : d < LV[2] ? 1 : 0;   // ใกล้โครงการใช้ต้นไม้ใบจริงแบบเบา (trees.js) ไกลออกไปเป็นทรงพุ่ม
  const TK = ['broad', 'broad', 'tall', 'broad', 'hukwang'], hash = (x, z) => Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1;
  const leafy = (n, lite) => { const K = NC_TREE.KINDS[TK[n]], k = new NC_TREE.Plant(false, 500 + n, lite); K.make(k, n % K.v); return k.geometry(); };
  const putLeafy = (n) => (o, i, [x, z, h]) => { const kind = TK[n], s = hash(x, z), t = s * 7 % 1, y = h * 1.05 / NC_TREE.KINDS[kind].h, w = kind === 'broad' ? y * 1.12 : Math.max(y, 1.05); o.setMatrixAt(i, M.compose(T.set(x, -.1, z), Q.setFromAxisAngle(UP, s * NC_TAU), Z.set(w, y, w))); o.setColorAt(i, cl.setRGB(ncLerp(.72, 1.08, s), ncLerp(.74, 1, t * .5 + s * .5), ncLerp(.62, .95, t))); };
  const putBlob = (o, i, q) => { const [x, z, h] = q, s = hash(x, z), t = s * 7 % 1, w = h * ncLerp(1.05, 1.5, t); q[4] = o; q[5] = i; o.setMatrixAt(i, M.compose(T.set(x, -.2, z), Q.setFromAxisAngle(UP, s * NC_TAU), Z.set(w, h, w))); o.setColorAt(i, cl.setRGB(ncLerp(.045, .105, s), ncLerp(.085, .155, t * .6 + s * .4), ncLerp(.022, .042, t))); };
  TK.forEach((kind, n) => { const L = trees.filter((t, i) => lod(t[3]) === 3 && i % TK.length === n); if(L.length) scatter(L, leafy(n), leafMat, 0, putLeafy(n), 450); });
  for(let l = 0; l < 3; l++) for(let v = 0; v < 3; v++) scatter(trees.filter((t, i) => i % 3 === v && lod(t[3]) === l), geo[l][v], leaf, 0, putBlob);
  /** ต้นไม้รอบกล้องสลับเป็นต้นใบจริง (ใกล้ = แบบเบา, ระยะกลาง = เบามาก) ไกลกว่านั้นคงเป็นทรงพุ่ม */
  let look;
  { const RAD = phone ? [130, 700] : [200, 900], CAP = phone ? [90, 640] : [160, 1000], pools3 = RAD.map((_, l) => TK.map((_, n) => { const o = new THREE.InstancedMesh(leafy(n, l > 0), leafMat, CAP[l]); o.count = 0; o.frustumCulled = false; o.userData.noHit = true; o.setColorAt(0, cl.setRGB(1, 1, 1)); G.add(o); return o; })), last = new THREE.Vector3(1e9, 0, 0), e = new THREE.Vector3(), none = new THREE.Matrix4().makeScale(0, 0, 0), put = TK.map((_, n) => putLeafy(n));
    look = (eye) => { if(eye.distanceToSquared(last) < 64) return; last.copy(eye); G.updateWorldMatrix(true, false); G.worldToLocal(e.copy(eye)); const used = RAD.map(() => TK.map(() => 0));
      trees.forEach((q, i) => { if(!q[4]) return; const n = i % TK.length, d = Math.hypot(q[0] - e.x, q[1] - e.z, e.y - 5); let l = d < RAD[0] ? 0 : d < RAD[1] ? 1 : 2; while(l < 2 && used[l][n] >= CAP[l]) l++; if(l < 2) put[n](pools3[l][n], used[l][n]++, q);
        const hide = l < 2; if(hide !== !!q[6]){ q[6] = hide; if(hide) q[4].setMatrixAt(q[5], none); else putBlob(q[4], q[5], q); q[4].instanceMatrix.needsUpdate = true; } });
      pools3.forEach((A, l) => A.forEach((o, n) => { o.count = used[l][n]; o.visible = o.count > 0; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; })); }; }

  // ── เสาไฟถนน ──
  { const P = new NcBuf(), b = P.get(MP, 0, 0), t = B.m; B.m = P.m; block(MP, -.07, .07, -.07, .07, 0, 7.4, CEM); block(MP, -.04, .04, 0, 1.9, 7.3, 7.4, CEM); block(MP, -.14, .14, 1.5, 2.2, 7.22, 7.32, WT); B.m = t; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.U, 2));
    const ok = lampP.filter(([x, z]) => !own(x, z) && !corridor(x, z)); scatter(ok.filter(([x, z]) => Math.hypot(x - site[0], z - site[1]) < 1500), g, MP, 0, (o, i, [x, z, nx, nz]) => o.setMatrixAt(i, M.compose(T.set(x, 0, z), Q.setFromAxisAngle(UP, Math.atan2(nx, nz)), Z.set(1, 1, 1))));
    Q.identity(); scatter(ok, quad, pool, -.4, (o, i, [x, z, nx, nz]) => o.setMatrixAt(i, M.compose(T.set(x + nx * 2, 0, z + nz * 2), Q.identity(), Z.set(30, 1, 30)))); for(const [x, z, nx, nz] of ok) lampAt(G, x + nx * 1.9, 7.2, z + nz * 1.9);
    }
  G.traverse(o => { if(o.isMesh){ o.castShadow = false; o.receiveShadow = false; } }); FB.m.clear();
  return { g: C0, near, look(eye){ look(eye); }, night(k){ const a = Math.min(1, k / 1.5); pool.color.setScalar(a * .55); for(const o of pools) o.visible = a > 0; } };
}
