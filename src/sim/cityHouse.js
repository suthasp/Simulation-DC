// ผิวและของประกอบอาคารในเมือง (ใช้ใน northCity.js): แผ่นภาพหน้าต่างประตู กระจกสะท้อนฟ้า หลังคากระเบื้อง/เมทัลชีท
//   และชิ้นส่วนที่แสดงเฉพาะรอบกล้อง (แอร์ แท็งก์น้ำ รั้ว ประตูรั้ว จานดาวเทียม กันสาด ท่อน้ำฝน กระถาง ลูกหมุน)
import * as THREE from 'three';

const chSeq = (s) => { const f = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; f(); return f; };
/** จำนวนช่องในแผ่นภาพ: แนวนอน 8 แนวตั้ง 5 ช่องละ 256 พิกเซล = ผนัง 1 ช่วงเสา × 1 ชั้น */
const CW = 8, CH = 5, CT = 256;
/** ชนิดผนัง: ใส่ใน uv.x = ชนิด*128 + แบบของอาคาร*8 + ช่องที่ */
export const CH_ST = { side: 0, front: 1, shop: 2, office: 3, ware: 4, plain: 5 };

/** แผ่นภาพผนัง 2 แผ่น: ภาพสี และหน้ากาก (R กระจก, G ไม่ย้อมสีผนัง, B ผ้าม่าน) */
function chAtlas(cv){
  let M; const mk = cv(CW * CT, CH * CT, (m, w, h) => { m.fillStyle = '#000'; m.fillRect(0, 0, w, h); M = m; });
  const im = cv(CW * CT, CH * CT, (c, w, h) => { const r = chSeq(8101); c.fillStyle = '#f0eee8'; c.fillRect(0, 0, w, h);
    for(let i = 0; i < 900; i++){ c.fillStyle = `rgba(${r() < .6 ? '86,80,68' : '255,255,250'},${r(.01, .05)})`; c.fillRect(r(0, w), r(0, h), r(2, 14), r(10, 90)); }
    const R = (x, y, a, b, col, gl = 0, cu = 0, un = 1) => { c.fillStyle = col; c.fillRect(x, y, a, b); M.fillStyle = `rgb(${gl},${un * 255},${cu})`; M.fillRect(x, y, a, b); };
    const sh = (x, y, a, b, k) => { c.fillStyle = `rgba(30,28,24,${k})`; c.fillRect(x, y, a, b); };
    const at = (i, j, f) => { for(const q of [c, M]){ q.save(); q.beginPath(); q.rect(i * CT, j * CT, CT, CT); q.clip(); q.translate(i * CT, j * CT); } f(); c.restore(); M.restore(); };
    const FR = ['#e4e3de', '#3b3835', '#b9bcbc', '#6b5240'];
    /** บานกระจก n บาน: ร่องเงารอบวงกบ ผ้าม่าน เงาสะท้อน บัวใต้หน้าต่าง คราบน้ำ */
    const win = (x, y, a, b, n, o = {}) => { const fr = FR[o.fr || 0]; if(!o.noSill){ sh(x - 9, y + b + 9, a + 18, 10, .22); c.fillStyle = '#fbfaf5'; c.fillRect(x - 11, y + b + 2, a + 22, 8); for(const q of [x - 8, x + a + 2]){ const g = c.createLinearGradient(0, y + b + 10, 0, y + b + 70); g.addColorStop(0, 'rgba(70,64,52,.28)'); g.addColorStop(1, 'rgba(70,64,52,0)'); c.fillStyle = g; c.fillRect(q, y + b + 10, 6, 60); } }
      sh(x - 8, y - 8, a + 16, b + 14, .2); R(x - 5, y - 5, a + 10, b + 10, fr); const pw = a / n;
      for(let i = 0; i < n; i++){ const X = x + i * pw + 2, W = pw - 4; R(X, y + 2, W, b - 4, '#1b262c', 255); const g = c.createLinearGradient(X, y, X + W * .4, y + b); g.addColorStop(0, '#4d616b'); g.addColorStop(.45, '#26343b'); g.addColorStop(1, '#131b1f'); c.fillStyle = g; c.fillRect(X, y + 2, W, b - 4);
        if(o.cur && (i === 0 || i === n - 1)){ const cw = W * (n < 3 ? .5 : .75), cx = i ? X + W - cw : X; c.fillStyle = o.cur; c.globalAlpha = .82; c.fillRect(cx, y + 2, cw, b - 4); for(let q = 0; q < cw; q += 7){ c.fillStyle = 'rgba(40,34,26,.35)'; c.fillRect(cx + q, y + 2, 3, b - 4); } c.globalAlpha = 1; M.fillStyle = 'rgb(255,255,255)'; M.fillRect(cx, y + 2, cw, b - 4); }
        sh(X, y + 2, W, 9, .45); sh(X, y + 2, 4, b - 4, .3); c.fillStyle = 'rgba(210,228,236,.10)'; c.beginPath(); c.moveTo(X + W * .5, y + 2); c.lineTo(X + W * .85, y + 2); c.lineTo(X + W * .4, y + b - 2); c.lineTo(X + W * .05, y + b - 2); c.fill(); }
      if(o.bar) for(let q = y + b * .3; q < y + b - 8; q += b * .35) R(x, q, a, 3, fr);
      if(o.grille){ for(let q = x + 8; q < x + a; q += 13) R(q, y, 2.5, b, '#d8d6cf'); for(const q of [.02, .33, .66, .97]) R(x, y + b * q, a, 3, '#d8d6cf'); }
      if(o.hood){ sh(x - 16, y - 20, a + 32, 20, .3); c.fillStyle = '#f7f5ef'; c.fillRect(x - 18, y - 30, a + 36, 12); } };
    const door = (x, a, col, o = {}) => { const y = 84, b = CT - y; sh(x - 8, y - 8, a + 16, b + 8, .25); R(x - 5, y - 5, a + 10, b + 5, FR[o.fr || 0]); R(x, y, a, b, col); for(const [u, v] of o.flat ? [] : [[.1, .06], [.1, .54]]){ c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; c.strokeRect(x + a * u, y + b * v, a * .8, b * .4); } R(x + a * .84, y + b * .48, 5, 14, '#cfc9b6'); };
    const louvre = (x, y, a, b) => { sh(x - 6, y - 6, a + 12, b + 12, .2); R(x - 4, y - 4, a + 8, b + 8, FR[0]); R(x, y, a, b, '#39454a', 150); for(let q = y; q < y + b; q += 10){ R(x, q, a, 3, '#9fb0b4', 120); sh(x, q + 3, a, 2, .4); } };
    const tan = '#c2b394', blu = '#9fb0b8', wht = '#d9d5c9', grn = '#98a68a';
    // แถว 0 ชั้นล่างของบ้าน (ช่อง 0 = ผนังเปล่า)
    at(1, 0, () => win(18, 70, 220, 182, 4, { noSill: 1, cur: tan, fr: 0 })); at(2, 0, () => { door(24, 74, '#6d4a31'); win(132, 92, 98, 92, 2, { cur: wht }); }); at(3, 0, () => win(40, 66, 176, 186, 3, { noSill: 1, cur: blu, fr: 1 }));
    at(4, 0, () => win(66, 92, 124, 92, 2, { cur: tan, hood: 1 })); at(5, 0, () => louvre(92, 74, 70, 46)); at(6, 0, () => win(58, 88, 140, 96, 2, { cur: wht, grille: 1 })); at(7, 0, () => { door(36, 64, '#8d8f8c', { flat: 1 }); louvre(148, 84, 60, 50); });
    // แถว 1 ชั้นบนของบ้าน
    at(1, 1, () => win(62, 78, 132, 100, 2, { cur: tan })); at(2, 1, () => win(40, 74, 176, 104, 3, { cur: blu, fr: 1 })); at(3, 1, () => { win(66, 62, 124, 170, 2, { noSill: 1, cur: wht }); for(let q = 30; q < 230; q += 11) R(q, 168, 3, 74, '#efeee9'); R(24, 162, 208, 7, '#f6f5f0'); R(24, 240, 208, 8, '#dcdad2'); });
    at(4, 1, () => { win(40, 74, 66, 104, 1, { cur: wht, bar: 1 }); win(150, 74, 66, 104, 1, { cur: wht, bar: 1 }); }); at(5, 1, () => louvre(90, 70, 74, 50)); at(6, 1, () => win(56, 84, 144, 94, 2, { cur: grn, hood: 1 })); at(7, 1, () => win(52, 72, 152, 110, 2, { cur: tan, fr: 3, bar: 1 }));
    // แถว 2 หน้าร้านห้องแถว: ป้าย กันสาด ประตูม้วน ของในร้าน
    [['ก๋วยเตี๋ยวเรือ', '#b3261e', '#ffe9a8', 1], ['มินิมาร์ท', '#1d5fa8', '#ffffff', 2], ['ซัก อบ รีด', '#2b8a6a', '#ffffff', 0], ['ร้านยา', '#1f7f46', '#ffffff', 2], ['เสริมสวย', '#b2437c', '#fff3f8', 1], ['อาหารตามสั่ง', '#d98a1c', '#4a1d05', 1], ['', '', '', 0], ['ศูนย์บริการมือถือ', '#33363b', '#ffd34d', 2]].forEach(([s, bg, fg, k], i) => at(i, 2, () => {
      sh(8, 72, 240, CT, .28); R(14, 76, 228, 180, '#8b8f90');
      if(k === 0){ for(let y = 76; y < CT; y += 8){ R(14, y, 228, 5, i === 6 ? '#a9aeb0' : '#b9c4c6'); sh(14, y + 5, 228, 3, .28); } sh(14, 76, 228, 12, .35); R(118, 226, 20, 8, '#55595a'); }
      else if(k === 1){ R(14, 76, 228, 180, '#2c2722', 110); const g = c.createLinearGradient(0, 76, 0, 256); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(150,120,80,.25)'); c.fillStyle = g; c.fillRect(14, 76, 228, 180); for(let q = 0; q < 3; q++){ R(26 + q * 74, 176, 54, 5, '#c8cccd'); R(34 + q * 74, 181, 4, 62, '#8d9192'); R(68 + q * 74, 181, 4, 62, '#8d9192'); R(36 + q * 74, 210, 16, 34, ['#b53a2c', '#2f6fae', '#c9a12c'][q]); } R(24, 104, 210, 42, '#6c5f4c'); for(let q = 0; q < 12; q++) R(28 + q * 17, 112, 11, 30, ['#c0452f', '#d6b13c', '#3d7f54', '#e5e0d2'][q % 4]); }
      else { win(20, 82, 216, 172, 4, { noSill: 1, fr: 2 }); for(let q = 0; q < 26; q++) R(28 + (q % 13) * 16, q < 13 ? 176 : 206, 11, 22, ['#b8402e', '#d9a520', '#2f7e5a', '#3566a8', '#e9e4d6'][q * 7 % 5], 200, 255); }
      if(s){ sh(4, 66, 248, 10, .4); R(6, 14, 244, 54, bg); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(6, 14, 244, 14); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 36px "Noto Sans Thai",Tahoma,"Leelawadee UI",sans-serif'; c.fillText(s, 128, 43, 226); } }));
    // แถว 3 อาคารหลายชั้น: 0-3 ชั้นล่าง 4-7 ชั้นบน
    const slab = () => { c.fillStyle = '#dddbd3'; c.fillRect(0, 0, CT, 20); sh(0, 20, CT, 9, .3); sh(0, 0, 5, CT, .12); };
    at(0, 3, () => { slab(); win(16, 62, 224, 190, 4, { noSill: 1, fr: 2 }); }); at(1, 3, () => { slab(); win(26, 84, 204, 100, 4, { cur: wht, fr: 2 }); }); at(2, 3, () => { slab(); door(70, 116, '#59656b', { flat: 1, fr: 2 }); R(78, 92, 46, 150, '#24323a', 255); R(132, 92, 46, 150, '#24323a', 255); }); at(3, 3, () => { slab(); win(26, 84, 204, 100, 3, { cur: blu, fr: 1 }); });
    at(4, 3, () => { slab(); win(20, 70, 216, 116, 4, { cur: wht, fr: 2, bar: 1 }); }); at(5, 3, () => { slab(); win(0, 74, 256, 106, 5, { fr: 1, noSill: 1 }); }); at(6, 3, () => { slab(); win(34, 62, 84, 186, 1, { noSill: 1, cur: tan }); win(140, 80, 84, 96, 1, { cur: tan }); R(0, 176, CT, 7, '#eceae4'); for(let q = 4; q < CT; q += 12) R(q, 182, 3, 66, '#d8d6cf'); }); at(7, 3, () => { slab(); win(30, 74, 88, 110, 2, { cur: blu }); win(138, 74, 88, 110, 2, { cur: wht }); });
    // แถว 4 โรงงาน โกดัง: 0-3 ชั้นล่าง 4-7 ชั้นบน ผนังเมทัลชีท
    for(let i = 0; i < 8; i++) at(i, 4, () => { for(let x = 0; x < CT; x += 16){ sh(x, 0, 4, CT, .16); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 5, 0, 3, CT); } if(i < 4){ sh(0, 236, CT, 20, .16); } if(i === 0){ sh(12, 22, 232, 234, .25); for(let y = 28; y < CT; y += 9){ R(18, y, 220, 6, '#8fa3ad'); sh(18, y + 6, 220, 3, .3); } } if(i === 2){ door(96, 62, '#7c8a90', { flat: 1 }); } if(i === 5) louvre(40, 90, 176, 56); if(i === 6) win(20, 90, 216, 60, 4, { fr: 2 }); });
  });
  return [im, mk];
}

/** วัสดุผนังอาคารทุกแบบ */
export function chFacade({ std, tex, cv }, hook, vary){ const [im, mk] = chAtlas(cv), map = tex(im, true), mask = tex(mk, true); mask.colorSpace = THREE.NoColorSpace;
  return hook(std(0xffffff, .86, .02, map, 0, { vertexColors: true }), 'chWall', (s) => { vary(s); s.uniforms.chM = { value: mask };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', 'uniform sampler2D chM; vec3 chK=vec3(0.); float chH=0.;\n#include <common>').replace('#include <map_fragment>', `{ vec2 cu=vMapUv, id=floor(cu), f=fract(cu); float st=floor(id.x/128.), q=mod(id.x,128.), bs=floor(q/8.)+st*16., g=step(id.y,.5), h=nh(id+.37), a=nh(vec2(bs,3.)), b=nh(vec2(q,7.)), e=nh(vec2(bs,q)), col=0., row=1.-g; chH=h;
      if(st<.5) col=g>.5?(b<.3?0.:4.+floor((b-.3)*5.7)):(b<.26?0.:b<.4?5.:b<.62?4.:floor(1.+a*2.)); 
      else if(st<1.5) col=g>.5?1.+floor(e*2.99):(b<.7?1.+floor(a*2.99):b<.85?6.:7.);
      else if(st<2.5){ if(g>.5){ col=floor(h*7.99); row=2.; } else col=b<.75?(a<.5?1.:2.):4.; }
      else if(st<3.5){ row=3.; col=g>.5?(e<.18?2.:a<.4?0.:a<.7?1.:3.):4.+floor(a*3.99); }
      else if(st<4.5){ row=4.; col=g>.5?(e<.22?0.:e<.34?2.:1.):(a<.35?5.:a<.6?6.:4.); }
      if(st<4.5&&st>3.5&&g<.5&&col<4.) col=4.;
      vec2 sz=vec2(${CW}.,${CH}.), tu=vec2(col+clamp(f.x,.006,.994),${CH}.-1.-row+clamp(f.y,.006,.994))/sz, dx=dFdx(cu)/sz, dy=dFdy(cu)/sz; vec3 t=textureGrad(map,tu,dx,dy).rgb; chK=textureGrad(chM,tu,dx,dy).rgb; float y=vNw.y, fd=distance(cameraPosition,vNw), near=1.-smoothstep(40.,140.,fd);
      vec3 wall=vColor; if(st<2.5&&a>.55&&y<1.) wall*=vec3(.62,.58,.54);   // ผนังช่วงล่างสีเข้ม
      vec2 sp=vec2(cu.x*3.6,y); float n1=nn(sp*vec2(1.1,.16)+bs), n2=nn(sp*vec2(.5,.45)+9.), n3=nn(sp*vec2(5.,.35)+3.);
      float dirt=.34*exp(-max(y,0.)*2.8)*(.4+n2)+.1*smoothstep(.55,.9,n1)+.09*smoothstep(.6,.95,n3)*near; wall*=(1.-dirt)*(.93+.12*n2); wall=mix(wall,wall*vec3(.9,.88,.78),dirt);
      wall*=1.+(nn(sp*23.)-.5)*.1*near; diffuseColor.rgb=mix(t*wall,t*(1.-.35*dirt),chK.g);
      float gl=chK.r*(1.-.8*chK.b); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.36,.40)*(.55+.6*h),gl*.5); if(chK.b>.3) diffuseColor.rgb*=mix(vec3(1.),vec3(.55+.6*fract(h*17.),.5+.6*fract(h*31.),.5+.55*fract(h*53.)),.6); }`)
      .replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.09,chK.r);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.72,chK.r*(1.-.8*chK.b));')
      .replace('#include <emissivemap_fragment>', `if(lmA>0.&&chK.r>.3){ vec3 wm=mix(vec3(.85,.52,.24),vec3(.6,.7,.78),step(.82,chH)); totalEmissiveRadiance+=chK.r*step(.56,chH)*lmA*wm*(.3+.5*fract(chH*37.))*mix(1.,.62,chK.b); }\n#include <emissivemap_fragment>`); }); }   // กระจกสะท้อนท้องฟ้า กลางคืนติดไฟเป็นบาน ๆ

/** หลังคา: uv เป็นเมตร/4  u ตั้งแต่ 200 = เมทัลชีท น้อยกว่านั้น = กระเบื้องลอน */
export const chRoof = ({ std }, hook, vary, map) => hook(std(0xffffff, .78, .04, map, 0, { vertexColors: true }), 'chRoof', (s) => { vary(s); s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec2 vCu;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCu=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying vec2 vCu; float chS=0.;\n#include <common>').replace('#include <map_fragment>', `{ vec2 p=vCu*4.; chS=step(600.,p.x); float fw=max(fwidth(p.x),fwidth(p.y)), nr=1.-smoothstep(.07,.3,fw), a=nn(vNw.xz*.23), b=nn(vNw.xz*1.1+5.), k; vec3 t=vec3(1.);
    if(chS<.5){ float row=floor(p.y/.33), y=fract(p.y/.33), x=fract(p.x/.31+.5*mod(row,2.)), id=nh(vec2(floor(p.x/.31+.5*mod(row,2.)),row)); k=mix(.9,(.72+.34*sin(x*3.1416))*(.66+.42*smoothstep(0.,.22,y))*(.88+.24*id),nr); k*=.84+.3*a; t=mix(vec3(1.),vec3(.58,.6,.52),.55*smoothstep(.52,.8,b*.6+a*.4)); }
    else { float x=abs(fract(p.x/.3)-.5); k=mix(.96,.84+.24*smoothstep(.06,.14,x)+.2*(1.-smoothstep(.0,.05,abs(x-.13))),nr)*(.9+.18*a); t=mix(vec3(1.),vec3(.72,.52,.38),.5*smoothstep(.62,.85,nn(vec2(p.x*1.7,p.y*.22)))); }
    diffuseColor.rgb*=k*t; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.66,chS);'); });

// ── ชิ้นส่วนใกล้กล้อง ──
/** รวมรูปทรงพร้อมสี: [geometry, สี] */
const chMerge = (L) => { const P = [], N = [], C = []; for(const [g0, col] of L){ const g = g0.index ? g0.toNonIndexed() : g0, c = new THREE.Color(col), n = g.attributes.position.count; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for(let i = 0; i < n; i++) C.push(c.r, c.g, c.b); } const o = new THREE.BufferGeometry(); for(const [k, a] of [['position', P], ['normal', N], ['color', C]]) o.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return o; };
const chB = (x0, x1, y0, y1, z0, z1, c) => [new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), c];
const chC = (r0, r1, h, x, y, z, c, n = 12, ax = 0) => { const g = new THREE.CylinderGeometry(r1, r0, h, n); if(ax) g.rotateX(Math.PI / 2); return [g.translate(x, y, z), c]; };
/** รูปทรงพื้นฐาน หันหน้าไป +z ฐานที่ y = 0 */
function chParts(){ const bars = (x0, x1, n, y0, y1, w, c) => Array.from({ length: n }, (_, i) => { const x = x0 + (x1 - x0) * (i + .5) / n; return chB(x - w, x + w, y0, y1, -w, w, c); });
  return {
    ac: chMerge([chB(-.42, .42, 0, .56, 0, .3, 0xe6e5df), chC(.22, .22, .02, -.12, .28, .305, 0x2e3234, 14, 1), chC(.07, .07, .03, -.12, .28, .31, 0xb9bcba, 8, 1), ...[0, 1, 2, 3].map(i => chB(.17, .38, .12 + i * .1, .15 + i * .1, .3, .308, 0x9a9d9b)), chB(-.34, -.3, -.12, 0, -.1, .3, 0x6d7072), chB(.3, .34, -.12, 0, -.1, .3, 0x6d7072)]),
    tank: chMerge([chC(.4, .4, 1.15, 0, .95, 0, 0xc9ced0, 16), chC(.4, .12, .16, 0, 1.6, 0, 0xb4babc, 16), ...[.55, .85, 1.15, 1.42].map(y => chC(.413, .413, .04, 0, y, 0, 0x8f9698, 16)), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => chB(a * .27 - .025, a * .27 + .025, 0, .4, b * .27 - .025, b * .27 + .025, 0x7d8385)), chC(.02, .02, 1.5, .34, .8, .34, 0x4b86b8, 6)]),
    fence: chMerge([chB(-.5, .5, 0, .62, -.06, .06, 0xe4e0d5), chB(-.5, .5, .62, .68, -.09, .09, 0xc9c4b7), chB(-.5, .5, 1.42, 1.47, -.02, .02, 0x3a3d3e), chB(-.5, .5, .78, .82, -.02, .02, 0x3a3d3e), ...bars(-.5, .5, 7, .68, 1.56, .011, 0x3a3d3e)]),
    post: chMerge([chB(-.14, .14, 0, 1.68, -.14, .14, 0xe4e0d5), chB(-.18, .18, 1.68, 1.76, -.18, .18, 0xc9c4b7)]),
    wall: chMerge([chB(-.5, .5, 0, 1.6, -.05, .05, 0xd9d5c9), chB(-.5, .5, 1.6, 1.66, -.08, .08, 0xbfbaad)]),
    gate: chMerge([chB(-.5, .5, .08, .14, -.025, .025, 0x8c9193), chB(-.5, .5, 1.46, 1.52, -.025, .025, 0x8c9193), chB(-.5, .5, .74, .78, -.02, .02, 0x8c9193), chB(-.5, -.485, .08, 1.52, -.025, .025, 0x8c9193), chB(.485, .5, .08, 1.52, -.025, .025, 0x8c9193), ...bars(-.48, .48, 20, .14, 1.46, .005, 0xa4a9ab)]),
    dish: chMerge([[new THREE.SphereGeometry(.42, 14, 5, 0, Math.PI * 2, 0, .95).rotateX(-Math.PI / 2 + .75 + Math.PI).translate(0, .62, .18), 0xc4453a], [new THREE.SphereGeometry(.42, 14, 5, 0, Math.PI * 2, 0, .95).scale(.99, .99, .99).rotateX(-Math.PI / 2 + .75 + Math.PI).translate(0, .625, .185), 0xc4453a], chC(.025, .025, .6, 0, .3, 0, 0x7f8587, 6), chB(-.015, .015, .3, .34, 0, .5, 0x7f8587)]),
    awn: chMerge([[new THREE.BoxGeometry(1, .04, 1.4).rotateX(.13).translate(0, -.09, .7), 0xffffff], chB(-.5, .5, -.3, -.17, 1.37, 1.4, 0xf1ead8), chB(-.5, .5, -.04, .03, 0, .05, 0x8a8f91)]),
    pipe: chMerge([chC(.045, .045, 1, 0, .5, 0, 0xdedcd4, 8)]),
    pot: chMerge([chC(.2, .27, .42, 0, .21, 0, 0xa4593a, 12), chC(.25, .25, .02, 0, .41, 0, 0x3b2d20, 12)]),
    vent: chMerge([chC(.3, .3, .35, 0, .17, 0, 0xaeb3b5, 12), [new THREE.SphereGeometry(.42, 14, 8).scale(1, .78, 1).translate(0, .6, 0), 0xc3c8ca], ...Array.from({ length: 10 }, (_, i) => [new THREE.BoxGeometry(.02, .5, .05).translate(0, .6, .41).rotateY(i * .6283), 0x6f7577])]),
  }; }
/** ชิ้นส่วนรอบอาคารแสดงเฉพาะในรัศมีรอบกล้อง  L = อาคาร {x,z,a,t,w,d,h,fh,fr,c}  (a = มุม, ด้านหน้า +z) */
export function chDetails(G, std, L, { rad, cap, plantGeo, leafMat }){
  const mat = std(0xffffff, .6, .12, null, 0, { vertexColors: true }), parts = chParts(), set = {}, used = {}, cl = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Vector3(), Z = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const CAP = { ac: 1, tank: .6, fence: 2, post: 1.6, wall: .8, gate: .6, dish: .4, awn: .5, pipe: 1, pot: 1, vent: .3, bush: 1.4 };
  for(const k in CAP){ const o = new THREE.InstancedMesh(k === 'bush' ? plantGeo : parts[k], k === 'bush' ? leafMat : mat, Math.round(cap * CAP[k])); o.name = 'city-' + k; o.count = 0; o.visible = false; o.frustumCulled = false; o.userData.noHit = true; o.castShadow = o.receiveShadow = false; o.setColorAt(0, cl.setRGB(1, 1, 1)); G.add(o); set[k] = o; }
  const one = (b, r) => { const c = Math.cos(b.a), s = Math.sin(b.a), W = b.w, D = b.d, H = b.h, zf = b.zf ?? D / 2;
    const put = (k, x, y, z, rot = 0, sx = 1, sy = 1, sz = 1, col) => { const o = set[k]; if(used[k] >= o.instanceMatrix.count) return; o.setMatrixAt(used[k], M.compose(T.set(b.x + x * c + z * s, y, b.z - x * s + z * c), Q.setFromAxisAngle(UP, b.a + rot), Z.set(sx, sy, sz))); o.setColorAt(used[k]++, cl.set(col ?? 0xffffff)); };
    const bush = (x, z, h) => put('bush', x, 0, z, r(0, 6), h, h * r(.8, 1.1), h), pot = (x, z) => { put('pot', x, 0, z); put('bush', x, .36, z, r(0, 6), .42, r(.45, .8), .42); };
    const ac = (x, y, z, rot) => put('ac', x, y, z, rot, 1, 1, 1, r() < .8 ? 0xffffff : 0xd8d2c0), fc = [0xffffff, 0xf2e8d2, 0xd9dedc, 0xcfc6b4][r() * 4 | 0], gc = [0xffffff, 0x6b5a44, 0x3f4446, 0xd8c48a][r() * 4 | 0];
    if(b.t === 'home' || b.t === 'town'){ const F = D / 2 + 1.5, e = b.fr / 2, home = b.t === 'home', gw = home ? W * .56 : W * .62, x0 = -e + .2, xg = x0 + gw;
      put('gate', (x0 + xg) / 2, 0, F, 0, gw, 1, 1, gc); put('post', x0, 0, F, 0, 1, 1, 1, fc); put('post', xg, 0, F, 0, 1, 1, 1, fc); const n = Math.max(1, Math.round((e - xg) / 1.4)), q = (e - xg) / n; for(let i = 0; i < n; i++) put('fence', xg + (i + .5) * q, 0, F, 0, q, 1, 1, fc); put('wall', e, 0, home ? .75 : D / 2 - .05, Math.PI / 2, home ? D + 1.5 : 3.1, 1, 1, fc);
      pot(xg + r(.4, .8), F - .5); if(r() < .7) bush(ncMix(xg, e, .6), F - .7, r(.8, 1.5)); if(home){ if(r() < .6) bush(e - .7, zf + 1, r(1, 2)); ac(W / 2, r() < .5 ? 3.5 : .4, r(-D * .3, D * .05), Math.PI / 2); if(r() < .6) ac(-W / 2, 3.6, r(-D * .35, 0), -Math.PI / 2); put('tank', W / 2 + .48, 0, -D / 2 + 1); } else { ac(W * .27, 3.02, zf, 0); if(r() < .5) put('tank', W / 2 - .55, 0, D / 2 + .6, 0, .9, .9, .9); }
      put('pipe', W / 2 - .12, 0, zf + .06, 0, 1, H, 1); if(r() < .45) put('dish', r(-.3, .3) * W, H + .2, zf + .25, r(-.4, .4), 1, 1, 1, r() < .5 ? 0xffffff : 0xe8c24a); }
    else { const n = Math.max(1, Math.round(W / 4)), s2 = W / n; for(const x of [-W / 2 + .1, W / 2 - .1]) put('pipe', x, 0, D / 2 + .06, 0, 1, H, 1);
      if(b.t === 'shop'){ for(let i = 0; i < Math.min(n, 14); i++){ const x = -W / 2 + (i + .5) * s2; if(r() < .75) put('awn', x, 2.36, D / 2, 0, s2 * .94, 1, 1, [0x9fb4bd, 0xb9473a, 0x3f7f68, 0xc9b98e, 0x3c6fa3][r() * 5 | 0]); if(H > 5 && r() < .8) ac(x + s2 * .3, 3.3, D / 2, 0); if(r() < .35) pot(x - s2 * .3, D / 2 + 1); } }
      else if(b.t === 'ware'){ const lx = W > D, m = Math.min(8, Math.round(Math.max(W, D) / 8)); for(let i = 0; i < m; i++){ const k = ((i + .5) / m - .5) * Math.max(W, D) * .86; put('vent', lx ? k : 0, b.ry, lx ? 0 : k); } for(let i = 0; i < 3; i++) ac(r(-.4, .4) * W, .1, D / 2, 0); }
      else if(b.t === 'tower'){ for(let i = 0; i < 3; i++) put('tank', W * .5 - 1.4 - i * 1.1, H + .9, -D * .5 + 1.6, 0, 1.1, 1.1, 1.1); put('dish', -W * .36, H + .9, D * .3, r(0, 1), 1.6, 1.6, 1.6, 0xffffff); const f = Math.round(H / 3.5); for(let j = 1; j < f; j++) for(let i = 0; i < Math.min(n, 8); i++) if(r() < .5) ac(-W / 2 + (i + .5) * s2, j * 3.5 + .5, -D / 2, Math.PI); for(let i = 0; i < Math.min(n, 7); i++) if(r() < .7) bush(-W / 2 + (i + r(.2, .8)) * s2, D / 2 + 1, r(.7, 1.5)); }
      else { ac(W / 2, H > 5 ? 3.5 : .3, r(-.3, .3) * D, Math.PI / 2); ac(r(-.3, .3) * W, .3, -D / 2, Math.PI); put('tank', -W / 2 - .7, 0, -D / 2 + 1.2); if(r() < .5) put('dish', r(-.3, .3) * W, H + .15, D / 2 + .3, r(-.4, .4), 1, 1, 1, r() < .5 ? 0xffffff : 0xe8c24a); for(let i = 0; i < 4; i++) bush(r(-.5, .5) * W, D / 2 + r(.8, 1.6), r(.6, 1.6)); pot(W * .2, D / 2 + .5); pot(W * .2 + .7, D / 2 + .5); } } };
  const ncMix = (a, b, t) => a + (b - a) * t;
  return (e) => { const near = []; for(const b of L){ const d = Math.hypot(b.x - e.x, b.z - e.z, e.y) - Math.max(b.w, b.d) / 2; if(d < rad) near.push([d, b]); } near.sort((a, b) => a[0] - b[0]); for(const k in set) used[k] = 0;
    for(const [, b] of near) one(b, chSeq(Math.abs(Math.round(b.x * 13 + b.z * 71)) % 90000 + 7)); for(const k in set){ const o = set[k]; o.count = used[k]; o.visible = o.count > 0; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; } }; }
