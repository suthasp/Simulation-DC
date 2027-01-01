// ผิวถนนและลานปูนทั้งโครงการ: ปูนปัดลายไม้กวาด คราบดำ รอยร้าว รอยน้ำมัน รอยล้อ / ยางมะตอยเห็นเม็ดหิน รอยปะ / หินคลุก / สีจราจรซีดลอก
//   คำนวณจากพิกัดโลก ลายจึงไม่ซ้ำและต่อเนื่องข้ามแผ่น  ใช้เฉพาะหน้าที่หงายขึ้น ผนังและหลังคาที่ใช้วัสดุเดียวกันคงเดิม
import * as THREE from 'three';
import { liteData } from './lite';

const seq = (s) => { const f = (lo = 0, hi = 1) => { s = (s * 16807) % 2147483647; return lo + (hi - lo) * s / 2147483647; }; f(); return f; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const W = 1024;
/** รวมภาพขาวดำ 3 ภาพเป็นช่องสี R G B ของ texture เดียว (ปูซ้ำได้) */
function pack(aniso, ...draw){
  const D = new Uint8Array(W * W * 4).fill(255); draw.forEach((f, k) => { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d', { willReadFrequently: true }); f(g); const q = g.getImageData(0, 0, W, W).data; for(let i = 0; i < q.length; i += 4) D[i + k] = q[i]; });
  const t = new THREE.DataTexture(D, W, W, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return liteData(t);
}
const fill = (g, v) => { g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, 0, W, W); };
const wrap = (x, y, R, f) => { for(const X of x < R ? [x, x + W] : x > W - R ? [x, x - W] : [x]) for(const Y of y < R ? [y, y + W] : y > W - R ? [y, y - W] : [y]) f(X, Y); };
/** เม็ดทรายและรูพรุน */
const grain = (g) => { const r = seq(7101); fill(g, 128); const im = g.getImageData(0, 0, W, W), d = im.data; for(let i = 0; i < d.length; i += 4){ const v = 128 + (r() + r() - 1) * 58; d[i] = d[i + 1] = d[i + 2] = v; } g.putImageData(im, 0, 0); for(let i = 0; i < 2600; i++) wrap(r() * W, r() * W, 6, ((s, v, a) => (x, y) => { g.fillStyle = `rgba(${v},${v},${v},${a})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); })(.8 + r() * r() * 3.4, r() < .6 ? 34 : 214, .35 + r() * .5)); };
/** ลายไม้กวาดตามแนวนอน */
const broom = (g) => { const r = seq(7207); fill(g, 128); for(let i = 0; i < 5200; i++){ const y = r() * W, x = r() * W, L = 120 + r() * 700, h = .8 + r() * 1.9, v = r() < .5 ? 40 : 218; g.fillStyle = `rgba(${v},${v},${v},${.08 + r() * .3})`; g.fillRect(x, y, L, h); if(x + L > W) g.fillRect(x - W, y, L, h); } };
/** รอยร้าวแตกแขนง */
const crack = (g) => { const r = seq(7309); fill(g, 0); g.lineCap = 'round'; const run = (x, y, a, n, w) => { for(let i = 0; i < n; i++){ const L = 7 + r() * 13, X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L; g.strokeStyle = `rgba(255,255,255,${.5 + r() * .5})`; g.lineWidth = w * (.6 + r() * .7); for(const ox of [-W, 0, W]) for(const oy of [-W, 0, W]){ g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(X + ox, Y + oy); g.stroke(); } x = (X + W) % W; y = (Y + W) % W; a += (r() - .5) * .85; if(w > 1.1 && r() < .045) run(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .8), n * .4 | 0, w * .7); } }; for(let i = 0; i < 9; i++) run(r() * W, r() * W, r() * 7, 34 + r() * 46 | 0, 1.5 + r() * .9); };
/** หินคลุก */
const stones = (g) => { const r = seq(7411); fill(g, 62); for(let i = 0; i < 9000; i++){ const a = (i < 5200 ? 3 : 5) + r() * r() * 17, b = a * (.55 + r() * .4), q = r() * 3.2, v = 92 + r() * 140 | 0, n = 6 + r() * 4 | 0, K = [...Array(n)].map(() => .78 + r() * .34); wrap(r() * W, r() * W, 26, (x, y) => { g.save(); g.translate(x, y); g.rotate(q); for(const [o, u] of [[2.2, 26], [0, v]]){ g.fillStyle = `rgba(${u},${u},${u},${o ? .75 : 1})`; g.beginPath(); K.forEach((k, j) => { const t = j / n * 6.283; g[j ? 'lineTo' : 'moveTo'](Math.cos(t) * a * k + o, Math.sin(t) * b * k + o); }); g.closePath(); g.fill(); } g.restore(); }); } };
/** เม็ดหินในยางมะตอย */
const chips = (g) => { const r = seq(7517); fill(g, 74); for(let i = 0; i < 30000; i++){ const s = 1.2 + r() * r() * 5, v = r() < .22 ? 168 + r() * 80 : 34 + r() * 92, q = r() * 6; wrap(r() * W, r() * W, 8, (x, y) => { g.fillStyle = `rgb(${v | 0},${v | 0},${v | 0})`; g.beginPath(); for(let j = 0; j < 5; j++) g[j ? 'lineTo' : 'moveTo'](x + Math.cos(q + j * 1.257) * s * (j % 2 ? .75 : 1), y + Math.sin(q + j * 1.257) * s * .8); g.fill(); }); } };
/** หยดน้ำมันและคราบ */
const drops = (g) => { const r = seq(7603); fill(g, 0); for(let i = 0; i < 46; i++){ const x = r() * W, y = r() * W, n = 3 + r() * 16 | 0, S = 8 + r() * 34; for(let k = 0; k < n; k++){ const a = r() * 7, d = r() * S * 1.5, s = 1.5 + r() * r() * S * .55, al = .15 + r() * .5; wrap((x + Math.cos(a) * d + W) % W, (y + Math.sin(a) * d + W) % W, 40, (X, Y) => { const q = g.createRadialGradient(X, Y, 0, X, Y, s); q.addColorStop(0, `rgba(255,255,255,${al})`); q.addColorStop(.6, `rgba(255,255,255,${al * .7})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(X - s, Y - s, 2 * s, 2 * s); }); } } };

/** สีเดิม (sRGB) → ชนิดผิว: 0 ปูน, 1 ยางมะตอย, 2 หินคลุก, 3 สีจราจร */
const KIND = { a7a59c: 0, '8d8a81': 0, b4b1a9: 0, a9a69d: 0, b3ab9a: 0, b9b5ab: 0, '55585a': 1, '6a6b6a': 1, a39b8c: 2, '6f6c66': 2, e4e3dc: 3 };

/**
 * เปลี่ยนวัสดุพื้นทุกชิ้นในฉาก  yard = [x เริ่ม, z เริ่มแถวใน, z เริ่มแถวนอก, ขนาดแผ่น] แนวรอยต่อลานหลังตึก, front = [กลางถนน z, z0, z1] ถนนหน้าลานหม้อแปลง,
 * village = [cx, cz, รัศมีกลางถนน] ถนนเข้าหมู่บ้าน, canal = [z, มุม, ครึ่งกว้าง]
 */
export function dressPaving(scene, aniso, { yard, front, village, canal }){
  const A = { value: pack(aniso, grain, broom, crack) }, C = { value: pack(aniso, stones, chips, drops) }, f = (v) => { const s = v.toFixed(3); return v < 0 ? `(${s})` : s; }, seen = new Set();
  const [cz, ca, hw] = canal, r0 = hw + 3, lw = 11 / 3, HEAD = `varying vec3 vPv, vPn; uniform sampler2D pA, pC; uniform float pK, pG;
    float qh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    float qn(vec2 p){ vec2 i=floor(p), u=fract(p); u=u*u*(3.-2.*u); return mix(mix(qh(i),qh(i+vec2(1.,0.)),u.x),mix(qh(i+vec2(0.,1.)),qh(i+1.),u.x),u.y); }
    float qf(vec2 p){ return qn(p)*.55+qn(p*2.13+7.1)*.3+qn(p*4.9+3.7)*.15; }
    float pUp(){ return smoothstep(.75,.95,vPn.y)*(pK<.5?1.-smoothstep(.62,.7,vPv.y):1.); }
    float pH(vec2 p){ return pK<.5?texture2D(pA,p*.62).r*.7+texture2D(pA,p*.31).g*.5:pK<1.5?texture2D(pC,p*.9).g*1.5:pK<2.5?texture2D(pC,p*.7).r*2.4:0.; }
    vec2 pTrack(vec2 p, vec2 k){ float u=99., l=0.;   // x = ระยะถึงแนวล้อ, y = ระยะถึงกลางเลน
      if(pK>.5){ if(k.x>${f(-hw - 6.5)}&&k.x<${f(-hw - .5)}){ u=k.x+${f(hw + 3.5)}; l=1.5; } else { float v=k.x-(k.x>${f(r0 + 12.5)}?${f(r0 + 14)}:${f(r0)}); if(v>0.&&v<11.){ u=mod(v,${f(lw)})-${f(lw / 2)}; l=0.; } } }
      else if(pG>.5){ if(p.y>${f(front[1])}&&p.y<${f(front[2])}){ u=p.y-${f(front[0])}; l=2.9; } }
      else if(p.x<${f(village[0] - 24)}&&p.y<170.){ vec2 q=p-vec2(${f(village[0])},${f(village[1])}); float R=(q.y<0.?length(q):-q.x)-${f(village[2])}; if(abs(R)<3.2){ u=R; l=1.55; } }
      float c=abs(abs(u)-l); if(l==0.) c=abs(u); return vec2(abs(c-.78),c); }`;
  const MAP = `if(pUp()<.99){
      #include <map_fragment>
    }
    { float up=pUp(); if(up>0.){ vec2 p=vPv.xz, k=vec2(p.x*${f(Math.sin(ca))}+(p.y-${f(cz)})*${f(Math.cos(ca))}, p.x*${f(Math.cos(ca))}-(p.y-${f(cz)})*${f(Math.sin(ca))}); float fd=distance(cameraPosition,vPv), a=qf(p*.11), b=qf(p*.55+9.), c=qf(p*2.3+4.), n=.9; vec3 base=diffuse, t=vec3(1.); vec2 tr=pTrack(p,k);
      vec3 fine=texture2D(pA,p*.62).rgb; float cr=texture2D(pA,p*.121).b*smoothstep(.5,.64,qn(p*.09+21.))*(1.-smoothstep(40.,110.,fd)), oil=texture2D(pC,p*.163).b*smoothstep(.42,.6,qn(p*.19+5.));
      if(pK<.5){ float slab=1., edge=0.; bool turn=qh(floor(p/9.)+3.)>.5;
        if(pG>.5&&p.y>${f(yard[1])}&&p.x>${f(yard[0])}){ vec2 g=vec2(p.x-${f(yard[0])},p.y-(p.y>${f(yard[2])}?${f(yard[2])}:${f(yard[1])}))/${f(yard[3])}, id=floor(g), e=abs(fract(g+.5)-.5)*${f(yard[3])}; slab=.86+.26*qh(id+7.); turn=qh(id+31.)>.72; edge=exp(-min(e.x,e.y)*16.)*(.25+.9*qn(p*2.7)); }
        float br=texture2D(pA,(turn?p.yx:p)*.53).g, mould=smoothstep(.5,.72,qf(p*.23+40.)*.62+qf(p*1.7+11.)*.38);
        n=(.44+.34*a+.34*(b-.5)+.24*(c-.5))*slab*(1.+(fine.r-.5)*.95+(br-.5)*.62); n*=1.+.12*smoothstep(.58,.75,qf(p*.8+77.)); t=mix(vec3(1.),vec3(.46,.46,.43),mould*.85); t*=mix(vec3(1.),vec3(1.05,1.,.92),smoothstep(.45,.7,qf(p*.31+63.)));
        n*=1.-.34*edge; n*=1.-.62*cr; t*=mix(vec3(1.),vec3(.42,.4,.38),oil*.75); t*=mix(vec3(1.),vec3(.62,.61,.6),exp(-tr.x*tr.x*12.)*(.35+.75*b)); }
      else if(pK<1.5){ float g=texture2D(pC,p*.9).g, sn=(1.-smoothstep(10.,60.,fd)); n=(.78+.34*a+.18*(b-.5))*(1.+(g-.42)*1.25); vec2 q=vec2(k.x*.36,k.y*.085), id=floor(q), w=fract(q); float h=qh(id+13.);
        float pt=step(.86,h)*step(.1+.3*qh(id+2.),w.x)*step(w.x,.9)*step(.15+.4*qh(id+5.),w.y)*step(w.y,.92); n*=1.-.3*pt; n*=1.-.45*cr*(1.-pt);
        n*=1.+.22*exp(-tr.x*tr.x*11.)*(.5+b); t=mix(vec3(1.),vec3(.7),exp(-tr.y*tr.y*7.)*(.4+.6*a)*step(tr.y,9.)); t*=mix(vec3(1.),vec3(1.35,1.27,1.12),smoothstep(1.7,3.,tr.y)*step(tr.y,9.)*.5*b); }
      else if(pK<2.5){ float s=mix(texture2D(pC,p*.7).r,texture2D(pC,mat2(.8,.6,-.6,.8)*p*.47+.3).r,smoothstep(.35,.65,qn(p*.9))); n=(.1+1.35*s*s)*(.7+.5*a)*(.8+.4*c); t=mix(vec3(1.06,1.,.9),vec3(.94,.97,1.02),qn(p*13.)); t*=mix(vec3(1.),vec3(.86,.8,.68),smoothstep(.5,.72,qf(p*.27+33.))); }
      else { float w=smoothstep(.45,.62,qn(p*7.)*.34+fine.r*.36+qf(p*.9+15.)*.42); base=mix(diffuse*.86,vPv.y<-.015?vec3(.085,.09,.092):vec3(.23,.226,.2),w*.85); n=(.8+.2*b)*(1.+(fine.r-.5)*.25); t=mix(vec3(1.),vec3(.7,.68,.64),exp(-tr.x*tr.x*16.)*.5); }
      diffuseColor.rgb=mix(diffuseColor.rgb,base*t*n,up); } }`;
  /** ใส่ผิวถนนให้วัสดุหนึ่งชิ้น K = ชนิดผิว (ดู KIND), G = ลานในโครงการ */
  const paint = (m, K, G = 0) => { const uK = { value: K }, uG = { value: G };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { pA: A, pC: C, pK: uK, pG: uG }); s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec3 vPv, vPn;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPv=(modelMatrix*vec4(position,1.)).xyz; vPn=normalize(mat3(modelMatrix)*normal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', HEAD + '\n#include <common>').replace('#include <map_fragment>', MAP).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float fd=distance(cameraPosition,vPv), up=pUp()*(1.-smoothstep(5.,16.,fd)); if(up>0.&&pK<2.5){ vec2 p=vPv.xz; float h=pH(p); vec2 g=vec2(pH(p+vec2(.004,0.))-h,pH(p+vec2(0.,.004))-h); normal=normalize(normal+(viewMatrix*vec4(-g.x,0.,-g.y,0.)).xyz*up*.55); } }`); };
    m.onBeforeCompile.key = 'pave'; return m; };
  scene.traverse((o) => { for(const m of o.material ? [].concat(o.material) : []){ if(seen.has(m)) continue; seen.add(m); if(!m.isMeshStandardMaterial || m.transparent || m.roughness < .8 || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) continue; const h = m.color.clone().convertLinearToSRGB().getHexString(), K = KIND[h]; if(K === undefined || !m.map) continue;
    paint(m, K, h === 'a7a59c' ? 1 : 0); } });
  return paint;
}
