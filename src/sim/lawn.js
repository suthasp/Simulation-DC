// สนามหญ้าทั้งโครงการ: ผิวหญ้าลายไม่ซ้ำ (สีเขียว-แห้งเป็นหย่อม ดินโล่งใต้ต้นไม้) และใบหญ้าจริงรอบกล้องที่ไหวตามลม
//   ใบหญ้า = กอเดียววาดซ้ำเป็นตารางตามกล้อง สุ่มจากพิกัดโลกจึงไม่ขยับเมื่อเดิน
//   ขึ้นตรงไหนบ้าง = ภาพถ่ายพื้นจากด้านบนรอบกล้อง (survey) ถ่ายใหม่เมื่อเดินไปไกล: R = มีหญ้า, G = ความรก (0 สนามตัดเรียบ .. 1 ทุ่งหญ้า), B = ระดับพื้น
import * as THREE from 'three';
import { Mesh, insideBy } from './pond';

const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seq = (s) => { const f = (lo = 0, hi = 1) => { s = (s * 16807) % 2147483647; return lo + (hi - lo) * s / 2147483647; }; f(); return f; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
const lin = (hex) => { const c = new THREE.Color(hex).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
const Y = .05, B = { x0: -110, x1: 115, z0: -95, z1: 290 }, CELL = .25, HALF = 50, TOP = .75;   // ระดับผิวสนามหน้าตึก, กรอบแผนที่ดินโล่งใต้ต้นไม้ (พิกัดโลก) และความละเอียด, ครึ่งกว้างภาพถ่ายพื้น, ความสูงที่เริ่มถ่าย

/** ใบหญ้ามองจากด้านบน (ปูซ้ำ 1 ภาพ = 1 ม.) */
const turf = (cv) => cv(1024, 1024, (c, w) => { const r = seq(6101), K = ['#4a5c26', '#5d7230', '#6f8439', '#82964a', '#54692c', '#93974f', '#a89c5e']; c.fillStyle = '#34401c'; c.fillRect(0, 0, w, w); c.lineCap = 'round';
  for(let i = 0; i < 15000; i++){ const x = r() * w, y = r() * w, a = r() * TAU, L = 12 + r() * 26, k = Math.min(6, r() * r() * 5 + r() * 2.2 | 0), b = r(-9, 9), ex = Math.cos(a) * L, ey = Math.sin(a) * L; c.strokeStyle = K[k]; c.globalAlpha = lerp(.45, .95, i / 15000); c.lineWidth = 1.6 + r() * 2.2; for(const X of x < 40 ? [x, x + w] : x > w - 40 ? [x, x - w] : [x]) for(const Z of y < 40 ? [y, y + w] : y > w - 40 ? [y, y - w] : [y]){ c.beginPath(); c.moveTo(X, Z); c.quadraticCurveTo(X + ex * .5 - ey / L * b, Z + ey * .5 + ex / L * b, X + ex, Z + ey); c.stroke(); } } c.globalAlpha = 1; });

const NOISE = `
  float lh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float ln(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(lh(i),lh(i+vec2(1.,0.)),f.x),mix(lh(i+vec2(0.,1.)),lh(i+1.),f.x),f.y); }
  float lf3(vec2 p){ return ln(p)*.55+ln(p*2.3+7.1)*.3+ln(p*5.1+3.7)*.15; }
  vec3 lawnTint(vec2 p){ float a=lf3(p*.17), b=lf3(p*.61+31.), d=smoothstep(.56,.76,lf3(p*.33+91.)); return mix(mix(vec3(.74,.86,.7),vec3(1.12,1.14,.94),smoothstep(.3,.7,a)),vec3(1.5,1.24,.95),d*.5)*(.84+.32*b)*vec3(1.02,.92,1.3); }
  uniform sampler2D lM; float bare(vec2 p){ return texture2D(lM,(p-vec2(${B.x0.toFixed(2)},${B.z0.toFixed(2)}))/vec2(${(B.x1 - B.x0).toFixed(2)},${(B.z1 - B.z0).toFixed(2)})).r; }`;
const DULL = '#include <lights_physical_fragment>\nmaterial.specularColor*=.3; material.specularF90*=.12;';

export function createLawn(std, tex, cv){
  const M = { value: null }, T = { value: 0 };
  const TX = tex(turf(cv), true), wild = new Map(), ground = std(0xffffff, 1, 0, TX, 0);
  /** เปลี่ยนวัสดุพื้นให้เป็นหญ้า  w = ความรก 0..1 */
  const dress = (m, w) => { m.map = TX; m.color.setRGB(1, 1, 1); m.roughness = 1; wild.set(m, w); const F = { value: w };
  m.onBeforeCompile = (s) => { s.uniforms.lM = M; s.uniforms.lF = F; s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec3 vLw;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLw=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying vec3 vLw; uniform float lF;${NOISE}\n#include <common>`).replace('#include <map_fragment>', `{ vec2 p=vLw.xz; float kg=bare(p), n=ln(p*1.3), q=lf3(p*3.1), fd=distance(cameraPosition,vLw);
        vec3 a=texture2D(map,p*1.07).rgb, b=texture2D(map,mat2(.788,.616,-.616,.788)*p*.83+.37).rgb, c=mix(a,b,smoothstep(.35,.65,n)); c=mix(c,vec3(.118,.162,.042),(.35+.5*lF)*smoothstep(6.,30.+30.*lF,fd)); c*=mix(lawnTint(p),vec3(1.,.96,1.12),.75*lF*smoothstep(60.,260.,fd)); if(lF>.01){ float big=lf3(p*.028+17.), mid=lf3(p*.09+53.); c*=mix(vec3(1.),mix(vec3(1.15,1.18,1.1),vec3(1.6,1.42,1.42),smoothstep(.3,.72,big*.6+mid*.4))*mix(.74+.52*smoothstep(.25,.8,ln(p*.9)*.6+ln(p*3.3)*.4),1.,smoothstep(25.,90.,fd)),lF); }
        float w=smoothstep(.42,.72,kg+(q-.5)*.75), gr=ln(p*42.)*.5+ln(p*91.)*.5; vec3 soil=mix(vec3(.16,.108,.066),vec3(.27,.2,.13),lf3(p*1.9))*(.7+.6*gr); diffuseColor.rgb*=mix(c,soil,w*.88); }`).replace('#include <lights_physical_fragment>', DULL); };
  m.onBeforeCompile.key = 'lawnGround'; return m; }; dress(ground, 0);

  /** ใบหญ้ารอบกล้อง: N×N กอ ระยะห่าง S  far = กอหญ้าชั้นไกล เฉพาะทุ่งหญ้ารก ๆ */
  function blades(far){
    const phone = matchMedia('(pointer: coarse)').matches, N = phone ? 58 : 112, S = (phone ? .2 : .15) * (far ? 3 : 1), G = { value: new THREE.Vector4() }, r = seq(6203), P = [], K = [], I = [];
    for(let i = 0; i < 8; i++){ const a = i * 2.4 + r(-.4, .4), d = Math.sqrt(r()) * S * .75, h = r(.6, 1.15), w = r(.0022, .0036) * (far ? 1.5 : 1), le = r(.25, .85), ca = Math.cos(a), sa = Math.sin(a), bx = Math.cos(a * 3.1) * d, bz = Math.sin(a * 3.1) * d, b = P.length / 3, v = r();
      for(const [t, k] of [[0, 1], [.55, .85], [1, 0]]) for(const e of k ? [-1, 1] : [0]){ P.push(bx - sa * w * k * e, h * t * (1 - le * .25 * t), bz + ca * w * k * e); K.push(ca * le * h * t * t, sa * le * h * t * t, t, v); } I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); }
    const g = new THREE.InstancedBufferGeometry(), C = []; for(let i = 0; i < N; i++) for(let j = 0; j < N; j++) if(Math.hypot(i - N / 2 + .5, j - N / 2 + .5) < N / 2) C.push(i - N / 2, j - N / 2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2)); g.setAttribute('gk', new THREE.Float32BufferAttribute(K, 4)); g.setAttribute('gc', new THREE.InstancedBufferAttribute(new Float32Array(C), 2)); g.setIndex(I); g.instanceCount = C.length / 2;
    const m = std(0xffffff, .9, 0, null, 0, { side: THREE.DoubleSide }); m.userData.noCast = true; const R = (N / 2 * S).toFixed(2);
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { lM: M, gT: T, gG: G, gH: H0, gM: C0 }); s.vertexShader = s.vertexShader.replace('#include <common>', `attribute vec4 gk; attribute vec2 gc; uniform float gT; uniform vec4 gG; uniform sampler2D gH; uniform vec2 gM; varying vec3 vGc;${NOISE}
      vec4 gS(vec2 p){ return texture2D(gH,vec2(p.x-gM.x,gM.y-p.y)/${(HALF * 2).toFixed(1)}+.5); }\n#include <common>`).replace('#include <begin_vertex>', `vec3 transformed;
        { vec2 id=gc+gG.xy, h2=vec2(lh(id),lh(id+57.3)), p=(id+h2)*${S.toFixed(3)}; float h3=lh(id+113.7), a=h3*6.2832, c=cos(a), s=sin(a); vec4 k=gS(p); float has=k.r, wd=k.g/max(has,.01), gy=k.b/max(has,.01), eg=has<.5?0.:1.-.25*(gS(p+vec2(.2,0.)).r+gS(p-vec2(.2,0.)).r+gS(p+vec2(0.,.2)).r+gS(p-vec2(0.,.2)).r), q=lf3(p*3.1), wr=smoothstep(.42,.72,bare(p)+(q-.5)*.75);
          float dc=length(p-gG.zw), fade=smoothstep(${R},${R}*.72,length((gc+.5)*${S.toFixed(3)})), ${far ? 'near=smoothstep(4.5,8.,dc)*smoothstep(.6,.95,wd)' : 'near=1.'}, H=near*mix(mix(.034,.062,ln(p*1.7)),mix(.045,.26,smoothstep(.35,.85,ln(p*.9)*.6+ln(p*3.3)*.4)),wd)*(.75+.5*h2.x)*(1.+1.1*eg)*smoothstep(.6,.95,has)*(1.-.85*wr)*fade*step(wr*.8,h2.y+.12), W=1.+smoothstep(2.,9.,dc)*2.2+wd*.7+smoothstep(9.,34.,dc)*7.;
          vec3 o=vec3(position.x,0.,position.z); vec2 l=gk.xy*H; float wa=sin(gT*1.6+p.x*.9+p.y*.6)*.5+sin(gT*3.3+p.x*2.7-p.y*1.9)*.25; o.xz*=W; 
          transformed=vec3(p.x+c*(o.x+l.x)-s*(o.z+l.y)+wa*gk.z*gk.z*H*.28,gy+position.y*H-.002,p.y+s*(o.x+l.x)+c*(o.z+l.y)+wa*gk.z*gk.z*H*.16);
          if(H<.004) transformed=vec3(p.x,-3.,p.y);
          vec3 g=mix(vec3(.092,.135,.032),vec3(.2,.255,.075),gk.w*.6+h2.y*.4); g=mix(g,vec3(.36,.3,.135),step(.9-.1*wd,fract(h3*7.+gk.w*3.3))*.8); g*=mix(vec3(1.),vec3(1.3,1.22,1.2)*mix(1.,.62+.9*ln(p*.028+17.),.6),wd); vGc=g*lawnTint(p)*mix(.42,1.18,gk.z); }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying vec3 vGc;\n#include <common>').replace('#include <map_fragment>', 'diffuseColor.rgb*=vGc;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;').replace('#include <lights_physical_fragment>', DULL); };
    m.onBeforeCompile.key = 'lawnBlades' + S; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.userData.noHit = true; o.name = far ? 'grass-far' : 'grass-blades'; o.userData.G = G.value; o.userData.S = S; o.userData.ahead = N / 2 * S * .62; return o;
  }

  // ── ภาพถ่ายพื้นจากด้านบน ──
  const flatMat = (out) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending, vertexShader: `varying float vY; void main(){ vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
      p=instanceMatrix*p;
    #endif
    p=modelMatrix*p; vY=p.y; gl_Position=projectionMatrix*viewMatrix*p; }`, fragmentShader: `varying float vY; void main(){ gl_FragColor=${out}; }` });
  let rt = null, last = null, eyeKey = ''; const H0 = { value: null }, C0 = { value: new THREE.Vector2(1e6, 0) }, solidM = flatMat('vec4(0.)'), cam = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 0, 4), kinds = new Map(); cam.rotation.x = -Math.PI / 2;
  function survey(R, scene, solids, x, z){
    rt ||= new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false }); H0.value = rt.texture; C0.value.set(x, z); cam.position.set(x, TOP, z); cam.updateMatrixWorld();
    const list = [[], []]; for(const o of solids) list[+wild.has(o.material)].push([o, o.layers.mask]); const keep = { bg: scene.background, ov: scene.overrideMaterial, ac: R.autoClear, c: R.getClearColor(new THREE.Color()), a: R.getClearAlpha(), t: R.getRenderTarget(), sh: R.shadowMap.needsUpdate };
    const pass = (objs, m, clear) => { for(const [o] of objs) o.layers.set(9); scene.overrideMaterial = m; R.autoClear = clear; R.render(scene, cam); for(const [o, k] of objs) o.layers.mask = k; };
    cam.layers.set(9); scene.background = null; R.shadowMap.needsUpdate = false; R.setClearColor(0, 0); R.setRenderTarget(rt); try { pass(list[0], solidM, true); for(const w of new Set(wild.values())){ const L = list[1].filter(([o]) => wild.get(o.material) === w); if(!L.length) continue; if(!kinds.has(w)) kinds.set(w, flatMat(`vec4(1.,${w.toFixed(3)},vY,1.)`)); pass(L, kinds.get(w), false); } }
    finally { scene.background = keep.bg; scene.overrideMaterial = keep.ov; R.autoClear = keep.ac; R.setClearColor(keep.c, keep.a); R.setRenderTarget(keep.t); R.shadowMap.needsUpdate = keep.sh; }
  }

  let grass = null; const dir = new THREE.Vector3();
  /** ปูสนาม (หลังปลูกต้นไม้แล้ว)  rects = แผ่นสนาม [x0,x1,z0,z1], strips = แถบหญ้าเดิมที่มีใบไม้ร่วง [x0,x1,z0,z1,y], bald = ต้นไม้ทั้งหมดที่ดินใต้ต้นโล่ง [x,z,ม.], apron = สนามโค้งรอบบ่อ, pond = ขอบน้ำ, rim = ความหนาขอบบ่อ, solid = สิ่งกีดขวาง [x0,x1,z0,z1], round = [x,z,r], trees = [x,z,รัศมีลำต้น,ดินโล่ง ม.] */
  function build(live, { rects, strips, apron, pond, rim, solid, round, trees, bald }){
    for(const [x0, x1, z0, z1] of rects){ const o = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), ground); o.position.set((x0 + x1) / 2, Y, (z0 + z1) / 2); o.receiveShadow = true; o.name = 'lawn'; live.add(o); }
    const box = (x, z, [x0, x1, z0, z1]) => { const dx = Math.max(x0 - x, x - x1), dz = Math.max(z0 - z, z - z1); return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(0, Math.max(dx, dz)); };   // บวก = อยู่นอกกล่อง
    const all = [...rects, ...strips], yAt = (x, z) => (strips.find((q) => box(x, z, q) < .3) || [])[4] ?? Y, bb = (p) => { const x = p.map((q) => q[0]), z = p.map((q) => q[1]); return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]; }, pb = bb(pond), ab = bb(apron);
    const free = (x, z) => { let d = -9; for(const q of all) d = Math.max(d, -box(x, z, q)); if(box(x, z, ab) < .3) d = Math.max(d, insideBy(apron, x, z)); if(d <= 0) return d; if(box(x, z, pb) < 1) d = Math.min(d, -insideBy(pond, x, z) - rim); for(const q of solid) d = Math.min(d, box(x, z, q)); for(const [a, b, r] of round) d = Math.min(d, Math.hypot(x - a, z - b) - r); for(const [a, b, r] of trees) d = Math.min(d, Math.hypot(x - a, z - b) - r); return d; };
    const W = Math.round((B.x1 - B.x0) / CELL), H = Math.round((B.z1 - B.z0) / CELL), D = new Uint8Array(W * H); for(const [a, b, w] of bald){ const i0 = (a - B.x0) / CELL, j0 = (b - B.z0) / CELL, n = Math.ceil(w * 2.2 / CELL); for(let j = Math.max(0, j0 - n | 0); j <= Math.min(H - 1, j0 + n); j++) for(let i = Math.max(0, i0 - n | 0); i <= Math.min(W - 1, i0 + n); i++){ const q = Math.hypot(i + .5 - i0, j + .5 - j0) * CELL / w; D[j * W + i] = Math.max(D[j * W + i], 255 * clamp(1.15 * Math.exp(-q * q))); } }
    const t = M.value = new THREE.DataTexture(D, W, H, THREE.RedFormat); t.unpackAlignment = 1; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    // รากโผล่ผิวดินและใบไม้แห้งใต้ต้น
    const m = new Mesh(), r = seq(6301), uv0 = () => [0, 0], bark = [0x5f5547, 0x6f6350, 0x51483c].map(lin), LK = [0x8a5a24, 0xa07a34, 0x6e4a26, 0x7d7a35, 0x9c5f2c].map(lin);
    for(const [a, b, R, w] of trees){ const Y = yAt(a, b); if(w > 1) for(let i = 0, n = 6; i < n; i++){ const az = i / n * TAU + r(-.35, .35), L = r(.9, 2.1), r0 = R * r(.2, .38), ph = r(0, 9), bd = r(-.5, .5), c = bark[i % 3], N = 14, C = []; for(let k = 0; k <= N; k++){ const u = k / N, q = az + bd * u + .16 * Math.sin(u * 7 + ph) * u; C.push([a + Math.cos(q) * (R * .55 + L * u), Y + lerp(r0 * .3, -.016, u ** .7) + .012 * Math.sin(u * 11 + ph) * (1 - u), b + Math.sin(q) * (R * .55 + L * u), q]); } if(C.some((q) => free(q[0], q[2]) < -R)) continue;
        m.grid(N, 8, (u, v) => { const [x, y, z, q] = C[Math.round(u * N)], e = v * TAU, k = r0 * (1 - u * .86) * (1 + .12 * Math.sin(e * 3 + u * 9 + ph)); return [x - Math.sin(q) * Math.cos(e) * k, y + Math.sin(e) * k * .6, z + Math.cos(q) * Math.cos(e) * k]; }, uv0, (u, v) => c.map((q) => q * (.72 + .3 * Math.sin(v * TAU)) * (1 + .12 * Math.sin(v * 31 + u * 40)))); }
      for(let i = 0, n = w > 1 ? 58 : 9; i < n; i++){ const q = r(0, TAU), d = R + (w > 1 ? 3.4 : 1.6) * Math.sqrt(r()), x = a + Math.cos(q) * d, z = b + Math.sin(q) * d; if(free(x, z) < .06) continue; const az = r(0, TAU), Lf = w > 1 ? r(.04, .085) : r(.03, .055), wd = Lf * r(.3, .5), c = LK[r() * 5 | 0], cu = r(.1, .55), ca = Math.cos(az), sa = Math.sin(az), y = Y + r(.012, .038); m.grid(4, 2, (u, v) => { const e = (u - .5) * 2 * Lf, f = (v - .5) * 2 * wd * Math.sin(Math.PI * clamp(u * .94 + .03)); return [x + ca * e - sa * f, y + Math.abs(v - .5) * wd * cu * 2 + Math.abs(u - .5) * Lf * cu, z + sa * e + ca * f]; }, uv0, (u, v) => c.map((e) => e * (v === .5 ? 1.2 : .85))); } }
    const o = new THREE.Mesh(m.geometry(), std(0xffffff, .9, 0, null, 0, { vertexColors: true, side: THREE.DoubleSide })); o.castShadow = o.receiveShadow = true; o.userData.noHit = true; o.name = 'lawn-litter'; live.add(o);
    live.add(...(grass = [blades(false), blades(true)]));
  }
  /** เลื่อนตารางใบหญ้าตามกล้อง และถ่ายพื้นใหม่เมื่อกล้องไปไกลหรืออาคารถูกซ่อน (key)  solids() = ของนิ่งในฉาก */
  function update(R, scene, camera, t, solids, key){ if(!grass) return; const p = camera.position, on = p.y < 8, show = (v) => { for(const o of grass) o.visible = v; }; show(on); if(!on) return;
    if(!last || Math.hypot(p.x - last[0], p.z - last[1]) > 8 || key !== eyeKey){ show(false); survey(R, scene, solids(), p.x, p.z); show(true); last = [p.x, p.z]; eyeKey = key; }
    T.value = t % 1000; camera.getWorldDirection(dir); const l = Math.hypot(dir.x, dir.z) || 1; for(const { userData: { ahead, S, G } } of grass){ const k = ahead * Math.min(1, l * 1.2); G.set(Math.round((p.x + dir.x / l * k) / S), Math.round((p.z + dir.z / l * k) / S), p.x, p.z); } }
  return { ground, dress, build, update };
}
