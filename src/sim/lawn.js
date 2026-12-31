// สนามหญ้าหน้าตึก Call Center: ผิวหญ้าลายไม่ซ้ำ (สีเขียว-แห้งเป็นหย่อม ดินโล่งใต้ต้นไม้) และใบหญ้าจริงรอบกล้องที่ไหวตามลม
//   ใบหญ้า = กอเดียววาดซ้ำเป็นตารางตามกล้อง สุ่มจากพิกัดโลกจึงไม่ขยับเมื่อเดิน   แผนที่สนาม (mask): R = มีหญ้า, G = ดินโล่ง, B = ใกล้ขอบ (หญ้ายาวกว่า)
import * as THREE from 'three';
import { Mesh, insideBy } from './pond';

const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seq = (s) => { const f = (lo = 0, hi = 1) => { s = (s * 16807) % 2147483647; return lo + (hi - lo) * s / 2147483647; }; f(); return f; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const lin = (hex) => { const c = new THREE.Color(hex).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
const Y = .05, B = { x0: -64.2, x1: -34.2, z0: 41, z1: 124 }, CELL = .125;   // ระดับผิวสนาม, กรอบแผนที่สนาม (พิกัดโลก), ความละเอียด

/** ใบหญ้ามองจากด้านบน (ปูซ้ำ 1 ภาพ = 1 ม.) */
const turf = (cv) => cv(1024, 1024, (c, w) => { const r = seq(6101), K = ['#4a5c26', '#5d7230', '#6f8439', '#82964a', '#54692c', '#93974f', '#a89c5e']; c.fillStyle = '#34401c'; c.fillRect(0, 0, w, w); c.lineCap = 'round';
  for(let i = 0; i < 15000; i++){ const x = r() * w, y = r() * w, a = r() * TAU, L = 12 + r() * 26, k = Math.min(6, r() * r() * 5 + r() * 2.2 | 0), b = r(-9, 9), ex = Math.cos(a) * L, ey = Math.sin(a) * L; c.strokeStyle = K[k]; c.globalAlpha = lerp(.45, .95, i / 15000); c.lineWidth = 1.6 + r() * 2.2; for(const X of x < 40 ? [x, x + w] : x > w - 40 ? [x, x - w] : [x]) for(const Z of y < 40 ? [y, y + w] : y > w - 40 ? [y, y - w] : [y]){ c.beginPath(); c.moveTo(X, Z); c.quadraticCurveTo(X + ex * .5 - ey / L * b, Z + ey * .5 + ex / L * b, X + ex, Z + ey); c.stroke(); } } c.globalAlpha = 1; });

const NOISE = `
  float lh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float ln(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(lh(i),lh(i+vec2(1.,0.)),f.x),mix(lh(i+vec2(0.,1.)),lh(i+1.),f.x),f.y); }
  float lf3(vec2 p){ return ln(p)*.55+ln(p*2.3+7.1)*.3+ln(p*5.1+3.7)*.15; }
  vec3 lawnTint(vec2 p){ float a=lf3(p*.17), b=lf3(p*.61+31.), d=smoothstep(.56,.76,lf3(p*.33+91.)); return mix(mix(vec3(.74,.86,.7),vec3(1.12,1.14,.94),smoothstep(.3,.7,a)),vec3(1.5,1.24,.95),d*.5)*(.84+.32*b)*vec3(1.02,.92,1.3); }
  uniform sampler2D lM; vec4 lawnMap(vec2 p){ return texture2D(lM,(p-vec2(${B.x0.toFixed(2)},${B.z0.toFixed(2)}))/vec2(${(B.x1 - B.x0).toFixed(2)},${(B.z1 - B.z0).toFixed(2)})); }`;
const DULL = '#include <lights_physical_fragment>\nmaterial.specularColor*=.3; material.specularF90*=.12;';

export function createLawn(std, tex, cv){
  const M = { value: null }, T = { value: 0 }, G = { value: new THREE.Vector4() };
  const ground = std(0xffffff, 1, 0, tex(turf(cv), true), 0);
  ground.onBeforeCompile = (s) => { s.uniforms.lM = M; s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec3 vLw;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLw=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying vec3 vLw;${NOISE}\n#include <common>`).replace('#include <map_fragment>', `{ vec2 p=vLw.xz; vec4 k=lawnMap(p); float n=ln(p*1.3), q=lf3(p*3.1), fd=distance(cameraPosition,vLw);
        vec3 a=texture2D(map,p*1.07).rgb, b=texture2D(map,mat2(.788,.616,-.616,.788)*p*.83+.37).rgb, c=mix(a,b,smoothstep(.35,.65,n)); c=mix(c,vec3(.118,.162,.042),.35*smoothstep(6.,30.,fd)); c*=lawnTint(p)*(1.-.22*k.b);
        float w=smoothstep(.42,.72,k.g+(q-.5)*.75), gr=ln(p*42.)*.5+ln(p*91.)*.5; vec3 soil=mix(vec3(.16,.108,.066),vec3(.27,.2,.13),lf3(p*1.9))*(.7+.6*gr); diffuseColor.rgb*=mix(c,soil,w*.88); }`).replace('#include <lights_physical_fragment>', DULL); };
  ground.onBeforeCompile.key = 'lawnGround';

  /** ใบหญ้ารอบกล้อง: N×N กอ ระยะห่าง S */
  function blades(){
    const phone = matchMedia('(pointer: coarse)').matches, N = phone ? 58 : 112, S = phone ? .2 : .15, r = seq(6203), P = [], K = [], I = [];
    for(let i = 0; i < 8; i++){ const a = i * 2.4 + r(-.4, .4), d = Math.sqrt(r()) * S * .75, h = r(.6, 1.15), w = r(.0022, .0036), le = r(.25, .85), ca = Math.cos(a), sa = Math.sin(a), bx = Math.cos(a * 3.1) * d, bz = Math.sin(a * 3.1) * d, b = P.length / 3, v = r();
      for(const [t, k] of [[0, 1], [.55, .85], [1, 0]]) for(const e of k ? [-1, 1] : [0]){ P.push(bx - sa * w * k * e, h * t * (1 - le * .25 * t), bz + ca * w * k * e); K.push(ca * le * h * t * t, sa * le * h * t * t, t, v); } I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); }
    const g = new THREE.InstancedBufferGeometry(), C = []; for(let i = 0; i < N; i++) for(let j = 0; j < N; j++) if(Math.hypot(i - N / 2 + .5, j - N / 2 + .5) < N / 2) C.push(i - N / 2, j - N / 2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2)); g.setAttribute('gk', new THREE.Float32BufferAttribute(K, 4)); g.setAttribute('gc', new THREE.InstancedBufferAttribute(new Float32Array(C), 2)); g.setIndex(I); g.instanceCount = C.length / 2;
    const m = std(0xffffff, .9, 0, null, 0, { side: THREE.DoubleSide }); m.userData.noCast = true; const R = (N / 2 * S).toFixed(2);
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { lM: M, gT: T, gG: G }); s.vertexShader = s.vertexShader.replace('#include <common>', `attribute vec4 gk; attribute vec2 gc; uniform float gT; uniform vec4 gG; varying vec3 vGc;${NOISE}\n#include <common>`).replace('#include <begin_vertex>', `vec3 transformed;
        { vec2 id=gc+gG.xy, h2=vec2(lh(id),lh(id+57.3)), p=(id+h2)*${S.toFixed(3)}; float h3=lh(id+113.7), a=h3*6.2832, c=cos(a), s=sin(a); vec4 k=lawnMap(p); float q=lf3(p*3.1), wr=smoothstep(.42,.72,k.g+(q-.5)*.75);
          float dc=length(p-gG.zw), fade=smoothstep(${R},${R}*.72,length((gc+.5)*${S.toFixed(3)})), H=mix(.034,.062,ln(p*1.7))*(.75+.5*h2.x)*(1.+1.1*k.b)*smoothstep(.45,.9,k.r)*(1.-.85*wr)*fade*step(wr*.8,h2.y+.12), W=1.+smoothstep(2.,9.,dc)*2.2;
          vec3 o=vec3(position.x,0.,position.z); vec2 l=gk.xy*H; float wa=sin(gT*1.6+p.x*.9+p.y*.6)*.5+sin(gT*3.3+p.x*2.7-p.y*1.9)*.25; o.xz=mix(o.xz,o.xz*W,step(.001,H)); 
          transformed=vec3(p.x+c*(o.x+l.x)-s*(o.z+l.y)+wa*gk.z*gk.z*H*.28,${Y.toFixed(3)}+position.y*H-.002,p.y+s*(o.x+l.x)+c*(o.z+l.y)+wa*gk.z*gk.z*H*.16);
          if(H<.004) transformed=vec3(p.x,-1.,p.y);
          vec3 g=mix(vec3(.092,.135,.032),vec3(.2,.255,.075),gk.w*.6+h2.y*.4); g=mix(g,vec3(.36,.3,.135),step(.9,fract(h3*7.+gk.w*3.3))*.8); vGc=g*lawnTint(p)*mix(.42,1.18,gk.z); }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying vec3 vGc;\n#include <common>').replace('#include <map_fragment>', 'diffuseColor.rgb*=vGc;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;').replace('#include <lights_physical_fragment>', DULL); };
    m.onBeforeCompile.key = 'lawnBlades'; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.userData.noHit = true; o.name = 'grass-blades'; o.userData.S = S; o.userData.ahead = N / 2 * S * .62; return o;
  }

  let grass = null; const dir = new THREE.Vector3();
  /** ปูสนาม (หลังปลูกต้นไม้แล้ว)  rects = แผ่นสนาม [x0,x1,z0,z1], apron = สนามโค้งรอบบ่อ, pond = ขอบน้ำ, rim = ความหนาขอบบ่อ, solid = สิ่งกีดขวาง [x0,x1,z0,z1], round = [x,z,r], trees = [x,z,รัศมีลำต้น,ดินโล่ง ม.] */
  function build(live, { rects, apron, pond, rim, solid, round, trees }){
    for(const [x0, x1, z0, z1] of rects){ const o = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), ground); o.position.set((x0 + x1) / 2, Y, (z0 + z1) / 2); o.receiveShadow = true; o.name = 'lawn'; live.add(o); }
    const box = (x, z, [x0, x1, z0, z1]) => { const dx = Math.max(x0 - x, x - x1), dz = Math.max(z0 - z, z - z1); return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(0, Math.max(dx, dz)); };   // บวก = อยู่นอกกล่อง
    const bb = (p) => { const x = p.map((q) => q[0]), z = p.map((q) => q[1]); return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]; }, pb = bb(pond), ab = bb(apron);
    const free = (x, z) => { let d = -9; for(const q of rects) d = Math.max(d, -box(x, z, q)); if(box(x, z, ab) < .3) d = Math.max(d, insideBy(apron, x, z)); if(d <= 0) return d; if(box(x, z, pb) < 1) d = Math.min(d, -insideBy(pond, x, z) - rim); for(const q of solid) d = Math.min(d, box(x, z, q)); for(const [a, b, r] of round) d = Math.min(d, Math.hypot(x - a, z - b) - r); for(const [a, b, r] of trees) d = Math.min(d, Math.hypot(x - a, z - b) - r); return d; };
    const W = Math.round((B.x1 - B.x0) / CELL), H = Math.round((B.z1 - B.z0) / CELL), D = new Uint8Array(W * H * 4); for(let j = 0; j < H; j++) for(let i = 0; i < W; i++){ const x = B.x0 + (i + .5) * CELL, z = B.z0 + (j + .5) * CELL, d = free(x, z), k = (j * W + i) * 4; let g = 0; for(const [a, b, , w] of trees){ const q = Math.hypot(x - a, z - b); if(w && q < w * 2.2) g = Math.max(g, 1.15 * Math.exp(-((q / w) ** 2))); } D[k] = 255 * clamp(d / .1 * .5 + .5); D[k + 1] = 255 * clamp(g); D[k + 2] = 255 * clamp(Math.exp(-Math.max(0, d) * 7)); D[k + 3] = 255; }
    const t = M.value = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    // รากโผล่ผิวดินและใบไม้แห้งใต้ต้น
    const m = new Mesh(), r = seq(6301), uv0 = () => [0, 0], bark = [0x5f5547, 0x6f6350, 0x51483c].map(lin), LK = [0x8a5a24, 0xa07a34, 0x6e4a26, 0x7d7a35, 0x9c5f2c].map(lin);
    for(const [a, b, R, w] of trees){ if(w > 1) for(let i = 0, n = 6; i < n; i++){ const az = i / n * TAU + r(-.35, .35), L = r(.9, 2.1), r0 = R * r(.2, .38), ph = r(0, 9), bd = r(-.5, .5), c = bark[i % 3], N = 14, C = []; for(let k = 0; k <= N; k++){ const u = k / N, q = az + bd * u + .16 * Math.sin(u * 7 + ph) * u; C.push([a + Math.cos(q) * (R * .55 + L * u), Y + lerp(r0 * .3, -.016, u ** .7) + .012 * Math.sin(u * 11 + ph) * (1 - u), b + Math.sin(q) * (R * .55 + L * u), q]); } if(C.some((q) => free(q[0], q[2]) < -R)) continue;
        m.grid(N, 8, (u, v) => { const [x, y, z, q] = C[Math.round(u * N)], e = v * TAU, k = r0 * (1 - u * .86) * (1 + .12 * Math.sin(e * 3 + u * 9 + ph)); return [x - Math.sin(q) * Math.cos(e) * k, y + Math.sin(e) * k * .6, z + Math.cos(q) * Math.cos(e) * k]; }, uv0, (u, v) => c.map((q) => q * (.72 + .3 * Math.sin(v * TAU)) * (1 + .12 * Math.sin(v * 31 + u * 40)))); }
      for(let i = 0, n = w > 1 ? 58 : 9; i < n; i++){ const q = r(0, TAU), d = R + (w > 1 ? 3.4 : 1.6) * Math.sqrt(r()), x = a + Math.cos(q) * d, z = b + Math.sin(q) * d; if(free(x, z) < .06) continue; const az = r(0, TAU), Lf = w > 1 ? r(.04, .085) : r(.03, .055), wd = Lf * r(.3, .5), c = LK[r() * 5 | 0], cu = r(.1, .55), ca = Math.cos(az), sa = Math.sin(az), y = Y + r(.012, .038); m.grid(4, 2, (u, v) => { const e = (u - .5) * 2 * Lf, f = (v - .5) * 2 * wd * Math.sin(Math.PI * clamp(u * .94 + .03)); return [x + ca * e - sa * f, y + Math.abs(v - .5) * wd * cu * 2 + Math.abs(u - .5) * Lf * cu, z + sa * e + ca * f]; }, uv0, (u, v) => c.map((e) => e * (v === .5 ? 1.2 : .85))); } }
    const o = new THREE.Mesh(m.geometry(), std(0xffffff, .9, 0, null, 0, { vertexColors: true, side: THREE.DoubleSide })); o.castShadow = o.receiveShadow = true; o.userData.noHit = true; o.name = 'lawn-litter'; live.add(o);
    live.add(grass = blades());
  }
  /** เลื่อนตารางใบหญ้าตามกล้อง */
  function update(camera, t){ if(!grass) return; const p = camera.position, on = p.y < 8 && p.x > B.x0 - 9 && p.x < B.x1 + 9 && p.z > B.z0 - 9 && p.z < B.z1 + 9; grass.visible = on; if(!on) return; T.value = t % 1000; camera.getWorldDirection(dir); const l = Math.hypot(dir.x, dir.z) || 1, k = grass.userData.ahead * Math.min(1, l * 1.2), S = grass.userData.S; G.value.set(Math.round((p.x + dir.x / l * k) / S), Math.round((p.z + dir.z / l * k) / S), p.x, p.z); }
  return { ground, build, update };
}
