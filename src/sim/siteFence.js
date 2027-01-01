// รั้วตะแกรงลวดเชื่อมชุบสังกะสีรอบลาน Solar farm แบบรูปถ่าย (เมตร): ขอบบนและล่างพับเป็นสามเหลี่ยม เสากลมมีฝาครอบ ขอบปูนเตี้ยตามแนว   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น sf)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
/** ความสูง: B/T ขอบล่าง/บนของตะแกรง, F ความสูงส่วนพับ, W ครึ่งความกว้างส่วนพับ, P หัวเสา, K ขอบปูน, R รัศมีเสา */
export const SF = { B: .13, T: 1.78, F: .15, W: .075, P: 1.86, K: .09, R: .032 };

/** ตะแกรง 1 ภาพ = กว้าง .4 ม. สูง .3 ม. (ลวดตั้งทุก 10 ซม. ลวดนอนทุก 15 ซม.) มีเงาข้างลวดและคราบขาวสังกะสี */
export const sfMeshCanvas = (cv) => cv(512, 256, (c, w, h) => { c.fillStyle = 'rgba(141,150,154,0)'; c.clearRect(0, 0, w, h);
  const line = (v, p, t) => { for(const [s, a, b] of [['#4f575b', 0, 1], ['#8d969a', .16, .84], ['#cfd6d9', .3, .52]]){ c.fillStyle = s; if(v) c.fillRect(p - t / 2 + a * t, 0, (b - a) * t, h); else c.fillRect(0, p - t / 2 + a * t, w, (b - a) * t); } };
  for(const y of [64, 192]) line(false, y, 5); for(let i = 0; i < 4; i++) line(true, 64 + i * 128, 8.5);
  for(const y of [64, 192]) for(let i = 0; i < 4; i++){ c.fillStyle = 'rgba(92,98,100,.75)'; c.fillRect(59 + i * 128, y - 4, 10, 1.6); c.fillRect(59 + i * 128, y + 3, 10, 1.6); } });

/** สร้างรั้วตามแนว pts = [[x,z],…] มีเสาทุกจุด   ends = เสาปลายช่องทางเข้าใหญ่กว่าเสากลาง */
export function buildSiteFence({ TF }, root, pts, ends = true){
  const q = TF.begin(), { B, T, F, W, P, K, R } = SF, n = pts.length;
  const P3 = pts.map(([x, z]) => V(x, 0, z)), at = (p, y) => V(p.x, y, p.z);
  /** แผ่นตะแกรงสี่มุม a-b (ล่าง) c-d (บน) ลายต่อเนื่องตามความยาวจริง v0 = ระยะลวดนอนเริ่มต้น */
  const quad = (a, b, c, d, u, v0, v1) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, d, a, d, c].flatMap((p) => [p.x, p.y, p.z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, v0, u, v0, u, v1, 0, v0, u, v1, 0, v1], 2)); g.computeVertexNormals(); q.put('sfM', g, V(0, 0, 0)); };
  P3.forEach((p, i) => { const end = ends && (i === 0 || i === n - 1), r = end ? R * 1.35 : R, top = end ? P + .05 : P, o = P3[i ? i - 1 : 1] || p, d = p.clone().sub(o).normalize(), s = V(-d.z, 0, d.x);
    // เสากลมชุบ ฝาครอบแบน ปูนพอกโคนเสา
    q.rod('sfG', at(p, 0), at(p, top), r, 12); q.rod('sfG', at(p, top - .03), at(p, top + .004), r + .004, 12); q.rod('sfG', at(p, top + .004), at(p, top + .012), r + .004, 12, r - .006);
    q.rod('sfC', at(p, 0), at(p, K + .035), .1, 10, .07);
    // ปลอกรัดเสากับน็อต 3 ระดับ
    for(const y of [B + F + .06, (B + T) / 2, T - F - .06]){ q.rod('zinc', at(p, y - .014), at(p, y + .014), r + .0035, 12); q.nut(at(p, y).addScaledVector(s, r + .002), s, .0065); } });
  for(let i = 1; i < n; i++){ const A = P3[i - 1], D = P3[i], d = D.clone().sub(A), L = d.length(); if(L < .12) continue; d.normalize(); const s = V(-d.z, 0, d.x), ry = new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(-d.z, d.x)), mid = A.clone().lerp(D, .5);
    q.put('sfC', new THREE.BoxGeometry(L, K + .1, .13), at(mid, (K - .1) / 2), ry);                       // ขอบปูนเตี้ยใต้รั้ว
    q.put('mpH', new THREE.BoxGeometry(L, T, .1), at(mid, T / 2), ry);                                    // กันคนเดินทะลุ
    const a = A.clone().addScaledVector(d, R + .006), b = D.clone().addScaledVector(d, -R - .006), pt = (p, y, k) => at(p, y).addScaledVector(s, k * W), u = Math.max(1, Math.round(a.distanceTo(b) / .1)) / 4, h = (v) => v / .3;
    const yb = B + F, yt = T - F; quad(pt(a, yb, 0), pt(b, yb, 0), pt(a, yt, 0), pt(b, yt, 0), u, 0, Math.round(h(yt - yb) * 2) / 2);
    for(const [y0, y1] of [[yt, T], [yb, B]]){ for(const k of [-1, 1]) quad(pt(a, y0, 0), pt(b, y0, 0), pt(a, y1, k), pt(b, y1, k), u, 0, .24); quad(pt(a, y1, -1), pt(b, y1, -1), pt(a, y1, 1), pt(b, y1, 1), u, .02, .22);
      for(const k of [-1, 0, 1]) q.rod('sfG', pt(a, k ? y1 : y0, k), pt(b, k ? y1 : y0, k), .0036, 4); } }   // ลวดนอนที่แนวพับ
  q.end(root);
}
