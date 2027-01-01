// แผงโซลาร์เซลล์บนดาดฟ้าตึก MSC แบบรูปถ่าย (เมตร)   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น rs)   พิกัดเดียวกับตึก: +x = ทิศตะวันตก, +z = ทิศเหนือ
//   หลังคาเมทัลชีทจั่วเตี้ย สันหลังคาแนวเหนือ-ใต้ ลอนแนวตะวันออก-ตะวันตก แผงวางแนบหลังคาเป็นบล็อกละ 2 แถว ทางเดินตะแกรงและรางสายข้างสันหลังคา
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const seq = (s) => { const f = (lo = 0, hi = 1) => { s = (s * 16807) % 2147483647; return lo + (hi - lo) * s / 2147483647; }; f(); return f; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก
/** สันหลังคา cx สูง rise จากแผ่นเดิม ลาด S   แผง W×H หนา T ร่อง G */
export const RSOL = { cx: -4, rise: .62, S: .0265, W: 1.134, H: 2.278, T: .035, G: .02 };
/** ความสูงผิวหลังคาที่ x เหนือแผ่นหลังคาเดิม */
export const roofRise = (x) => RSOL.rise - Math.abs(x - RSOL.cx) * RSOL.S;

// ───────── ลายผิว ─────────
/** แผงโมโนดำ: แถวเซลล์ 6 แถวคั่นเส้นขาว เส้นกลางแผง เส้นเซลล์จาง บัสบาร์ถี่ ฝุ่นเม็ด */
export const rsCellCanvas = (cv) => cv(512, 1024, (c, w, h) => { const r = seq(5099); c.fillStyle = '#0d0f15'; c.fillRect(0, 0, w, h); const m = 7, cw = (w - 2 * m) / 6, ch = (h - 2 * m) / 24;
  for(let j = 0; j < 24; j++) for(let i = 0; i < 6; i++){ const t = r(0, 5); c.fillStyle = `rgb(${14 + t},${15 + t},${21 + t})`; c.fillRect(m + i * cw, m + j * ch, cw, ch); }
  c.fillStyle = 'rgba(150,156,170,.17)'; for(let i = 0; i < 6; i++) for(let n = 0; n < 12; n++) c.fillRect(m + (i + (n + .5) / 12) * cw, m, 1, h - 2 * m);
  c.fillStyle = 'rgba(190,196,206,.3)'; for(let j = 1; j < 24; j++) c.fillRect(m, m + j * ch - .6, w - 2 * m, 1.2);
  c.fillStyle = 'rgba(224,228,232,.85)'; for(let i = 1; i < 6; i++) c.fillRect(m + i * cw - 1.1, m, 2.2, h - 2 * m); c.fillRect(m, h / 2 - 2, w - 2 * m, 4); c.strokeStyle = 'rgba(224,228,232,.7)'; c.lineWidth = 2; c.strokeRect(m, m, w - 2 * m, h - 2 * m);
  for(let i = 0; i < 260; i++){ c.fillStyle = `rgba(206,200,186,${r(.05, .3)})`; c.beginPath(); c.arc(r(0, w), r(0, h), r(.4, 1.3), 0, 7); c.fill(); } for(let i = 0; i < 14; i++){ const x = r(0, w), y = r(0, h), R = r(50, 150), q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(170,160,140,${r(.03, .08)})`); q.addColorStop(1, 'rgba(170,160,140,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } });
/** เมทัลชีทเก่าสีเบจอมเขียว คราบน้ำไหลตามลอน (แกน u = ตามลอน) */
export const rsSheetCanvas = (cv) => cv(512, 512, (c, w, h) => { const r = seq(7717); c.fillStyle = '#a2977d'; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 420; i++){ const y = r(0, h), x = r(0, w), L = r(60, 420), t = r(1, 7); c.fillStyle = r() < .55 ? `rgba(92,84,66,${r(.03, .13)})` : `rgba(222,216,200,${r(.04, .16)})`; for(const o of [-w, 0]) c.fillRect(x + o, y, L, t); }
  for(let i = 0; i < 5000; i++){ c.fillStyle = r() < .6 ? 'rgba(70,62,46,.13)' : 'rgba(240,236,224,.12)'; c.fillRect(r(0, w), r(0, h), r(1, 3), r(1, 2)); } });
/** ตะแกรงเหล็กฉีกชุบสังกะสี พื้นใส (1 ภาพ = 12 × 6 ซม. 2 ช่อง) */
export const rsGrateCanvas = (cv) => cv(128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); for(const [s, t, o] of [['#70787c', 13, 2], ['#cfd6d9', 9, 0], ['#f4f7f8', 3, -2]]){ c.strokeStyle = s; c.lineWidth = t; for(const y of [-h, 0, h]){ c.beginPath(); c.moveTo(-4, y + h / 2 + o); c.lineTo(w / 2, y + o); c.lineTo(w + 4, y + h / 2 + o); c.moveTo(-4, y + h / 2 + o); c.lineTo(w / 2, y + h + o); c.lineTo(w + 4, y + h / 2 + o); c.stroke(); } } });
/** พื้นรางเคเบิลเจาะรู */
export const rsTrayCanvas = (cv) => cv(64, 64, (c, w, h) => { c.fillStyle = '#c4cacd'; c.fillRect(0, 0, w, h); c.fillStyle = '#4b5052'; c.beginPath(); c.roundRect(8, 24, 48, 15, 7); c.fill(); });

/**
 * y = ผิวแผ่นหลังคาเดิม, xe = ขอบตะวันออก, xw = ขอบตะวันตกช่วงใต้, xW = ขอบตะวันตกช่วงเหนือ (ตั้งแต่ zw), z0..z1 = ขอบใต้-เหนือของหลังคา
 * guys = จุดยึดสลิงเสาล่อฟ้า [x,z], dish = พื้นที่จานดาวเทียม {x, z} เว้นแผงที่ x มากกว่าและ z น้อยกว่า, box = ตู้ปลายราง [x, z]
 */
export function buildRoofSolar({ TF }, p, { y, xe, xw, xW, zw, z0, z1, guys, dish, box }){
  const q = TF.begin(), r = seq(4421), { cx, S, W, H, T, G } = RSOL, th = Math.atan(S), RB = .045, PB = .34;
  const at = (x, n, z) => V(x, y + roofRise(x) + n, z), tilt = (x) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), x > cx ? -th : th);
  /** แผ่นกล่องวางตามลาด แบ่งที่สันหลังคาเอง */
  const slab = (m, xa, xb, n0, n1, za, zb) => { if(xa < cx - .001 && xb > cx + .001){ slab(m, xa, cx, n0, n1, za, zb); slab(m, cx, xb, n0, n1, za, zb); return; } const x = (xa + xb) / 2; q.put(m, new THREE.BoxGeometry(xb - xa, n1 - n0, zb - za), at(x, (n0 + n1) / 2, (za + zb) / 2), tilt(x)); };
  /** แผ่นลายบนลาด (ลาย su × sv เมตรต่อภาพ) */
  const deck = (m, xa, xb, n, za, zb, su, sv) => { if(xa < cx - .001 && xb > cx + .001){ deck(m, xa, cx, n, za, zb, su, sv); deck(m, cx, xb, n, za, zb, su, sv); return; } const g = new THREE.PlaneGeometry(xb - xa, zb - za).rotateX(-PI / 2), u = g.attributes.uv; for(let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (xb - xa) / su, u.getY(i) * (zb - za) / sv); const x = (xa + xb) / 2; q.put(m, g, at(x, n, (za + zb) / 2), tilt(x)); };
  // เมทัลชีทลอนเหลี่ยมจริง
  const sheet = (xa, xb, za, zb) => { const P = [], U = [], n = Math.round((zb - za) / PB), d = (zb - za) / n, prof = []; for(let i = 0; i < n; i++) prof.push([za + i * d, 0], [za + (i + .58) * d, 0], [za + (i + .68) * d, RB], [za + (i + .9) * d, RB]); prof.push([zb, 0]);
    for(let i = 1; i < prof.length; i++){ const [a, na] = prof[i - 1], [b, nb] = prof[i], K = [[xa, na, a], [xa, nb, b], [xb, nb, b], [xa, na, a], [xb, nb, b], [xb, na, a]]; for(const [x, k, z] of K){ const v = at(x, k, z); P.push(v.x, v.y, v.z); U.push(x / 4, z / 2.7); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); q.put('rsR', g); };
  sheet(xe, cx, z0, z1); sheet(cx, xw, z0, zw); sheet(cx, xW, zw, z1);
  // ครอบสันหลังคา พับสองข้าง มีรอยต่อยาซิลิโคน   ครอบขอบใต้กว้างและขอบเหนือ
  for(const s of [-1, 1]) slab('rsF', s < 0 ? cx - .46 : cx, s < 0 ? cx : cx + .46, RB, RB + .012, z0, z1); q.span('rsF', cx - .03, cx + .03, y + RSOL.rise + RB, y + RSOL.rise + RB + .04, z0, z1);
  for(let z = z0 + 3.1; z < z1; z += 6.05){ slab('rsK', cx - .47, cx + .47, RB + .01, RB + .018, z - .035, z + .035); }
  for(const [a, b, m] of [[z0 - .34, z0 + .62, xw], [z1 - .62, z1 + .1, xW]]){ slab('rsF', xe, m, RB - .01, RB + .012, a, b); slab('rsF', xe, m, -.5, RB, a === z0 - .34 ? a : b - .01, a === z0 - .34 ? a + .01 : b); slab('rsF', xe, m, RB + .01, RB + .035, a + .03, a + .07); for(let x = xe + 1.5; x < m; x += 3.02){ slab('rsj', x - .006, x + .006, RB + .011, RB + .0135, a, b); for(const k of [.2, .5, .8]) q.rod('dark', at(x + .6, RB + .012, a + (b - a) * k), at(x + .6, RB + .016, a + (b - a) * k), .009, 6); } }

  // ───── แผง: บล็อกละ 2 แถว (เหนือ-ใต้) เว้นร่องระหว่างบล็อก ขอบด้านสันหลังคาเยื้องหลบจุดยึดสลิง ─────
  const zA = z0 + .95, step = W + G, rail = RB + .042, top = rail + T, CE = cx - 3, CW = cx + 1.8, blocks = Math.floor((z1 - 2.4 - zA + .48) / (2 * H + G + .48)); let count = 0; const mids = [];
  for(let b = 0; b < blocks; b++){ const zb = zA + b * (2 * H + G + .48); mids.push(zb + 2 * H + G + .24);
    for(let k = 0; k < 2; k++){ const za = zb + k * (H + G), zc = za + H / 2;
      for(const s of [-1, 1]){ const lim = s < 0 ? CE - xe - .5 : (za > zw + .5 ? xW : xw) - CW - .5, N = Math.floor(lim / step), on = [];
        for(let i = 0; i < N; i++){ const a = (s < 0 ? CE : CW) + s * i * step, x = a + s * W / 2, hi = Math.max(a, a + s * W);
          if(hi > dish.x && za < dish.z) continue; if(guys.some(([gx, gz]) => (gx - cx) * s > 0 && gz > za - .5 && gz < za + H + .5 && (a - gx) * s < .45)) continue; on.push(i);
          const Q = tilt(x), put = (w, h, l, dx, n, dz) => q.put('rsA', new THREE.BoxGeometry(w, h, l), at(x + dx, n, zc + dz), Q); count++;
          for(const e of [-1, 1]){ put(.012, T, H, e * (W / 2 - .006), rail + T / 2, 0); put(W - .024, T, .012, 0, rail + T / 2, e * (H / 2 - .006)); }
          q.put('rsP', new THREE.PlaneGeometry(W - .024, H - .024).rotateX(-PI / 2), at(x, top - .002, zc), Q); q.put('dark', new THREE.PlaneGeometry(W - .024, H - .024).rotateX(PI / 2), at(x, rail + .004, zc), Q); }
        if(!on.length) continue;
        // รางอะลูมิเนียม 2 เส้นต่อแถว ปลายยื่นเข้าหาสันหลังคา ขาจับลอน ตัวหนีบแผง
        const a0 = (s < 0 ? CE : CW) + s * on[0] * step, a1 = (s < 0 ? CE : CW) + s * (on[on.length - 1] * step + W);
        for(const dz of [-.56, .56]){ const z = zc + dz, e0 = a0 - s * r(.25, .75), e1 = a1 + s * .08; slab('rsA', Math.min(e0, e1), Math.max(e0, e1), RB + .004, rail, z - .02, z + .02); slab('rsj', Math.min(e0, a0), Math.max(e0, a0), rail - .001, rail + .001, z - .006, z + .006);
          for(const x of [e0 + s * .12, a0 + s * .9]){ slab('rsA', x - .025, x + .025, 0, RB + .03, z + .02, z + .05); q.nut(at(x, RB + .012, z + .05), V(0, 0, 1), .007); }
          for(const i of on){ const x = (s < 0 ? CE : CW) + s * (i * step - G / 2); slab('rsA', x - .02, x + .02, top - .001, top + .004, z - .03, z + .03); } slab('rsA', Math.min(a1, a1 + s * .03), Math.max(a1, a1 + s * .03), rail, top + .004, z - .03, z + .03); } } } }

  // ───── ทางเดินตะแกรงเหล็กฉีก และรางสาย DC ด้านตะวันออกของสันหลังคา แล้วเลี้ยวตามขอบเหนือ ─────
  const wx0 = cx - 2.02, wx1 = cx - 1.5, tx0 = cx - 1.32, tx1 = cx - 1.0, ze = z1 - 1.0, zs = z0 + .8, WN = .2;
  const walk = (ew, a, b, c, d) => { const X = ew ? [a, b] : [c, d], Z = ew ? [c, d] : [a, b]; deck('rsG', X[0], X[1], WN, Z[0], Z[1], .12, .06); for(const e of [0, 1]) if(ew) slab('rsA', X[0], X[1], WN - .05, WN + .012, Z[e] - .004, Z[e] + .004); else slab('rsA', X[e] - .004, X[e] + .004, WN - .05, WN + .012, Z[0], Z[1]);
    for(let t = a + .3; t < b; t += 1.25){ if(ew){ slab('rsA', t - .02, t + .02, WN - .045, WN - .005, c - .22, d + .22); for(const z of [c - .1, d + .1]) slab('rsA', t - .02, t + .02, 0, WN - .04, z - .02, z + .02); } else { slab('rsA', c - .22, tx1 + .12, WN - .1, WN - .06, t - .02, t + .02); for(const x of [c - .1, tx1 + .05]) slab('rsA', x - .02, x + .02, 0, WN - .09, t - .02, t + .02); } } };
  walk(false, zs, ze, wx0, wx1); walk(true, xe + .6, xw - .8, ze - .52, ze);
  const tn = WN - .06, zt0 = ze + .1, zt1 = ze + .4, bx = box[0];
  const tray = (x0, x1, za, zb, ew) => { deck('rsT', x0, x1, tn + .004, za, zb, .09, .05); if(ew) for(const z of [za, zb]) slab('rsA', x0, x1, tn, tn + .1, z - .002, z + .002); else for(const x of [x0, x1]) slab('rsA', x - .002, x + .002, tn, tn + .1, za, zb); };
  tray(tx0, tx1, zs, zt0, false); tray(xe + .8, bx + .16, zt0, zt1, true); tray(bx - .16, bx + .16, zt1, box[1], false);
  // สายในราง: แดง ดำ และสายดินเขียว คดไปมาเล็กน้อย
  const C = ['rsr', 'rsr', 'rsk', 'rsr', 'rsk', 'rsk', 'rsr', 'rsk', 'rsr', 'rsk', 'rsg', 'rsr', 'rsk'];
  C.forEach((m, i) => { const u = (i + .5) / C.length, j = () => r(-.018, .018), n = () => tn + .02 + r(0, .035), a = []; for(let z = zs + .1; z < zt0; z += 1.1) a.push(at(tx0 + .03 + u * (tx1 - tx0 - .06) + j(), n(), z)); const zz = zt0 + .04 + u * (zt1 - zt0 - .08); a.push(at(tx1 - .05 + u * .1, n() + .01, zz)); for(let x = cx + .1; x < bx - .5; x += 1.3) a.push(at(x, n(), zz + j())); a.push(at(bx - .1 + u * .2, n(), zz), at(bx - .1 + u * .2, tn + .03, box[1] + .05)); q.wire(m, a, .0085, 100);
    if(i < 7){ const e = []; for(let x = xe + 1; x < tx0; x += 1.3) e.push(at(x, n(), zz + j())); e.push(at(tx0 + .1, n(), zz)); q.wire(m, e, .0085, 42); } });
  // ท่ออ่อนร้อยสายจากแผงฝั่งตะวันตกข้ามสันหลังคาเข้าราง ที่ร่องระหว่างบล็อก
  for(const z of mids.slice(0, -1)){ q.wire('rsC', [at(CW + .5, RB + .03, z), at(cx + 1.2, RB + .03, z + .03), at(cx + .5, RB + .06, z - .02), at(cx, RB + .08, z), at(cx - .5, RB + .05, z + .02), at(tx1 + .12, tn + .09, z), at(tx1 - .1, tn + .08, z)], .024, 30); slab('rsA', CW - .5, CW + 1.1, RB, RB + .05, z + .05, z + .1); }
  for(const z of mids.slice(0, -1)) q.wire('rsC', [at(CE - .4, RB + .03, z), at(wx0 - .3, RB + .03, z + .02), at(wx1, RB + .05, z), at(tx0 - .06, tn + .1, z), at(tx0 + .08, tn + .08, z)], .018, 24);
  // เสากันตกริมขอบใต้ ค้ำเฉียง ขึงสลิง 2 เส้น
  { const z = z0 + .3, X = []; for(let x = xe + .7; x < xw - .3; x += 3.85) X.push(x); X.forEach((x, i) => { slab('rsA', x - .09, x + .09, RB + .01, RB + .022, z - .07, z + .07); q.rod('rsA', at(x, RB, z), at(x, 1.05, z - .04), .022, 8); q.rod('rsA', at(x, RB, z + .55), at(x, .72, z - .02), .014, 6); slab('rsA', x - .05, x + .05, RB, RB + .03, z + .51, z + .59);
      if(i) for(const n of [.55, 1.0]){ const a = at(X[i - 1], n, z - .03), b = at(x, n, z - .03); q.wire('rsA', [a, a.clone().lerp(b, .5).add(V(0, -.035, 0)), b], .0045, 14); } }); }
  q.end(p); return count;
}
