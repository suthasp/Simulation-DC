// โหมดประหยัดหน่วยความจำสำหรับมือถือ/แท็บเล็ต: iOS ปิดหน้าเว็บทันทีเมื่อใช้หน่วยความจำเกินที่กำหนด
//   ย่อภาพพื้นผิว รวมจุดที่ซ้ำกันของรูปทรง และคืนหน่วยความจำฝั่ง CPU หลังส่งขึ้นการ์ดจอ   คอมพิวเตอร์ไม่ผ่านโค้ดส่วนนี้
//   บังคับเปิด/ปิดเพื่อทดสอบได้ด้วย ?lite=1 หรือ ?lite=0
import * as THREE from 'three';

export const LITE = typeof window !== 'undefined' && ((q) => q ? q === '1' : matchMedia('(pointer: coarse)').matches)(new URLSearchParams(window.location.search).get('lite'));

/* ── ภาพพื้นผิว ── */
const BIG = 512 * 512, small = new WeakSet(), freed = new WeakSet();
let list = [];
/** ย่อ canvas ใหญ่ลงครึ่งหนึ่ง แล้วคืนหน่วยความจำของภาพเดิม (ป้ายเล็กคงขนาดเดิมให้ยังอ่านออก) */
export function squeeze(c){
  if(!LITE || small.has(c) || c.width * c.height < BIG) return c;
  const o = document.createElement('canvas'); o.width = c.width >> 1; o.height = c.height >> 1;
  const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height);
  c.width = c.height = 0; small.add(o); return o;
}
/** จดภาพที่จะคืนหน่วยความจำได้หลังส่งขึ้นการ์ดจอ  ภาพที่วาดใหม่ระหว่างใช้งานให้ตั้ง texture.userData.live = true */
export function track(t){ if(LITE){ if(freed.has(t.image)) console.warn('lite: canvas ถูกคืนหน่วยความจำไปแล้ว'); list?.push(t); } return t; }
/** ภาพข้อมูล RGBA 8 บิต: ย่อครึ่งหนึ่ง และทิ้งข้อมูลต้นทางหลังส่งขึ้นการ์ดจอ */
export function liteData(t){
  if(!LITE) return t;
  const { data: D, width: W, height: H } = t.image, w = W >> 1, h = H >> 1, O = new Uint8Array(w * h * 4);
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const i = (y * 2 * W + x * 2) * 4, o = (y * w + x) * 4; for(let k = 0; k < 4; k++) O[o + k] = (D[i + k] + D[i + 4 + k] + D[i + W * 4 + k] + D[i + W * 4 + 4 + k] + 2) >> 2; }
  t.image = { data: O, width: w, height: h }; t.onUpdate = () => { t.image = { data: null, width: w, height: h }; t.onUpdate = null; }; return t;
}

/* ── รูปทรง ── */
const drop = function(){ this.array = new this.array.constructor(0); };   // count เก็บแยกไว้แล้ว การ์ดจอจึงยังวาดได้ครบ
/** รูปทรงว่าง ใช้แทนต้นฉบับที่รวมเข้าฉากไปแล้ว */
export const VOID = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
/** วัสดุนี้ใช้ภาพที่ต้องมี uv หรือไม่ */
export const wantsUV = (m) => !!m.onBeforeCompile && Object.hasOwn(m, 'onBeforeCompile') || Object.entries(m).some(([k, t]) => t?.isTexture && k !== 'envMap');
/** รวมจุดที่ข้อมูลเหมือนกันทุกบิตเป็นจุดเดียวแล้วใช้ index แทน: ผิวเหมือนเดิมทุกหน้า  normal เก็บ 16 บิต */
export function slim(g){
  if(!LITE || g.userData.slim) return g;
  const A = Object.entries(g.attributes), n = g.attributes.position?.count ?? 0;
  if(g.index || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length || n < 60 || A.some(([, a]) => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.count !== n || !(a.array instanceof Float32Array))) return g;
  const src = A.map(([name, a]) => {
    if(name !== 'normal') return { name, S: a.itemSize, a: a.array, W: a.itemSize, B: new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length) };
    const q = new Int16Array(n * 4), f = a.array; for(let i = 0; i < n; i++) for(let k = 0; k < 3; k++) q[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, f[i * 3 + k])) * 32767);
    return { name, S: 4, a: q, W: 2, B: new Uint32Array(q.buffer), norm: true };
  });
  let size = 64; while(size < n * 1.5) size *= 2;
  const table = new Int32Array(size).fill(-1), from = new Uint32Array(n), index = new Uint32Array(n); let u = 0;
  for(let i = 0; i < n; i++){
    let h = 2166136261; for(const { W, B } of src) for(let k = 0, j = i * W; k < W; k++, j++) h = Math.imul(h ^ B[j], 16777619) ^ (h >>> 15);
    h ^= h >>> 13; h = Math.imul(h, 1540483477); h = (h ^ (h >>> 15)) & (size - 1);
    for(;;){
      const e = table[h]; if(e < 0){ table[h] = u; from[u] = i; index[i] = u++; break; }
      let same = true; const f = from[e]; for(const { W, B } of src){ for(let k = 0; k < W; k++) if(B[i * W + k] !== B[f * W + k]){ same = false; break; } if(!same) break; }
      if(same){ index[i] = e; break; }
      h = (h + 1) & (size - 1);
    }
  }
  for(const { name, S, a, norm } of src){ const o = new a.constructor(u * S); for(let i = 0; i < u; i++) for(let k = 0, j = from[i] * S; k < S; k++) o[i * S + k] = a[j + k]; g.setAttribute(name, new THREE.BufferAttribute(o, S, !!norm)); }
  g.setIndex(new THREE.BufferAttribute(u < 65535 ? new Uint16Array(index) : index, 1)); g.userData.slim = true; return g;
}

/** เรียกครั้งเดียวเมื่อสร้างฉากครบ ก่อนส่งขึ้นการ์ดจอ */
export function finishLite(scene, renderer, signal){
  if(!LITE) return;
  const tx = new Set(list), seen = new Set(), by = new Map(); list = null;
  scene.traverse((o) => {
    const g = o.geometry; if(o.isMesh && !o.isSkinnedMesh && g && !seen.has(g)){ seen.add(g); slim(g); for(const [k, a] of Object.entries(g.attributes)) if(k !== 'position' && !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute && a.array.length > 600) a.onUpload(drop); }
    for(const m of [].concat(o.material || [])) for(const t of Object.values(m)) if(t?.isCanvasTexture && t.image?.width * t.image?.height >= BIG) tx.add(t);
  });
  for(const t of tx){ if(!t.image?.getContext) continue; if(!by.has(t.image)) by.set(t.image, []); by.get(t.image).push(t); }
  by.forEach((ts, c) => {
    if(ts.some((t) => t.userData.live)) return;
    const o = squeeze(c); let left = ts.length;                            // ภาพเดียวใช้หลายวัสดุ: คืนเมื่อส่งครบทุกวัสดุ
    for(const t of ts){ t.image = o; t.onUpdate = () => { t.onUpdate = null; if(--left === 0){ o.width = o.height = 0; freed.add(o); } }; }
  });
  // ต้นทางถูกคืนไปแล้ว: ถ้าระบบยึดการ์ดจอตอนพับแอป ต้องโหลดหน้าใหม่
  renderer.domElement.addEventListener('webglcontextrestored', () => window.location.reload(), { signal });
}
