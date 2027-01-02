import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial,
  Path, Shape, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, BufferGeometry, Float32BufferAttribute, type MeshStandardMaterialParameters,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * โมเดลเครื่องมือที่ตัวละครหยิบใช้ หน่วยเป็นเมตร
 * ของถือ: จุดกำเนิด = กลางตัวเครื่องตรงที่มือกำ  +y = ขึ้น  +z = ด้านหน้าจอ
 * ของสวมศีรษะ: จุดกำเนิด = กึ่งกลางระหว่างตา  +y = ขึ้น  +z = ออกไปข้างหน้า
 */
export type ToolModel = { group: Group; materials: MeshStandardMaterial[]; /** ความหนาของตัวเครื่องตรงที่มือกำ */ depth: number; /** ครึ่งความกว้าง */ half: number;
  /** ของทรงแท่งที่ชี้ไปข้างหน้า: มุมที่เอียงในกำมือ (เรเดียน) */ tilt?: number;
  /** หลอดไฟในเครื่องมือ 0..1 */ glow?(k: number): void };

/** สีในฉากเป็น linear เอง (ปิด ColorManagement) จึงแปลงจาก sRGB ตรงนี้ */
export const paint = (hex: number, roughness: number, metalness = 0, more: MeshStandardMaterialParameters = {}) =>
  new MeshStandardMaterial({ color: new Color(hex).convertSRGBToLinear(), roughness, metalness, ...more });

type Draw = (c: CanvasRenderingContext2D) => void;
function picture(w: number, h: number, draw: Draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** รวมชิ้นส่วนตามวัสดุ ให้เครื่องมือหนึ่งชิ้นวาดไม่กี่ครั้ง */
function kit(materials: Record<string, MeshStandardMaterial>) {
  const parts: Record<string, BufferGeometry[]> = {};
  return {
    add(key: string, geometry: BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const g = geometry.index ? geometry.toNonIndexed() : geometry;
      if (rx) g.rotateX(rx);
      if (ry) g.rotateY(ry);
      if (rz) g.rotateZ(rz);
      g.translate(x, y, z);
      (parts[key] ??= []).push(g);
    },
    /** uv จากด้านหน้า: ภาพหนึ่งใบครอบพื้นที่ w×h เมตร โดยมุมบนซ้ายของภาพอยู่ที่ (x0, y0) */
    done(front?: { key: string; x0: number; y0: number; w: number; h: number }) {
      const group = new Group();
      for (const [key, list] of Object.entries(parts)) {
        const g = mergeGeometries(list)!;
        if (front?.key === key) {
          const p = g.attributes.position, uv = g.attributes.uv;
          for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - front.x0) / front.w, 1 - (front.y0 - p.getY(i)) / front.h);
        }
        const mesh = new Mesh(g, materials[key]);
        mesh.castShadow = false;
        group.add(mesh);
      }
      return group;
    },
  };
}

const rod = (r: number, h: number, r2 = r, seg = 24) => new CylinderGeometry(r2, r, h, seg);
const block = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);
/** แผ่นหนารูปใดก็ได้ ขอบมน วางกลางแกน z */
function slab(shape: Shape, depth: number, bevel: number, steps = 3) {
  const g = new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: steps, curveSegments: 18 });
  return g.translate(0, 0, -depth / 2 + bevel);
}
const roundRect = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};

/** วิทยุสื่อสาร IC-092 สีแดง ตามรูปถ่ายสินค้า (ตัวเครื่อง 58 × 98 มม.) */
export function buildRadio(): ToolModel {
  const W = 0.058, H = 0.098, D = 0.031, S = 12; // S = พิกเซลต่อ 1 มม.
  const red = '#c9202f';
  const keys: [string, string][][] = [
    [['▲', ''], ['▼', ''], ['CLR', ''], ['F', '']],
    [['1', 'SQL'], ['2', 'VOX'], ['3', 'REV'], ['#', 'V/M']],
    [['4', 'STEP'], ['5', 'DUP'], ['6', 'SCN'], ['0', '']],
    [['7', 'R.T'], ['8', 'T.T'], ['9', 'SET'], ['✱', 'KEY']],
  ];
  const KX = [16.6, 26.2, 35.6, 44.9], KY = [67.8, 75, 81.5, 87.8];
  const face = picture(58 * S, 98 * S, (c) => {
    c.scale(S, S);
    c.fillStyle = red;
    c.fillRect(0, 0, 58, 98);
    // ร่องลำโพงสี่แถว มีตะแกรงอยู่ข้างใน
    [[15, 41, 17.2], [15, 41, 23.6], [15, 41, 30], [15, 41, 36.2]].forEach(([a, b, y], i) => {
      c.save();
      c.beginPath();
      c.moveTo(a, y);
      c.quadraticCurveTo((a + b) / 2, y - 2.2, b, y - 1.2);
      c.lineTo(b, y + 0.9);
      c.quadraticCurveTo((a + b) / 2, y + 0.2, a, y + 2);
      c.closePath();
      c.fillStyle = '#7d0f1b';
      c.fill();
      c.clip();
      c.fillStyle = '#16100f';
      c.fillRect(i === 3 ? 23 : 21, y - 3, i === 3 ? 13 : 20, 6);
      c.fillStyle = '#6d6a68';
      for (let x = 21; x < 41; x += 0.9) for (let q = y - 3; q < y + 3; q += 0.9) c.fillRect(x, q, 0.35, 0.35);
      c.restore();
    });
    c.fillStyle = '#140808';
    c.beginPath();
    c.arc(15.6, 41.2, 0.7, 0, 7);
    c.fill();
    c.font = 'italic 600 2.5px Arial';
    c.fillStyle = '#6d0d18';
    c.fillText('MIC', 20, 42);
    roundRect(c, 14.4, 44.2, 32.4, 19, 1.6, '#0c0d0f');
    roundRect(c, 17.6, 47, 26, 12, 0.8, '#aeb6b4');
    c.fillStyle = '#20262a';
    c.font = '700 3.6px "Courier New", monospace';
    c.fillText('160', 18.4, 52.6);
    c.font = '700 7.6px "Courier New", monospace';
    c.save();
    c.translate(25, 55.6);
    c.scale(0.74, 1);
    c.fillText('246.98', 0, 0);
    c.restore();
    c.font = '700 2px Arial';
    c.fillRect(18.6, 53.4, 4.6, 2.2);
    c.fillText('SKIP', 18.6, 58.2);
    c.fillStyle = '#aeb6b4';
    c.fillText('MR', 19.3, 55.2);
    c.fillStyle = '#e9ecee';
    c.font = '700 1.9px Arial';
    c.textAlign = 'center';
    c.fillText('VHF/UHF FM TRANSCEIVER', 30.6, 61.9);
    c.fillStyle = '#fff';
    c.font = '600 3.3px Arial';
    c.fillText('IC-092', 41, 94.6);
    keys.forEach((row, j) => row.forEach(([a, b], i) => {
      const x = KX[i], y = KY[j], f = j === 0 && i === 3;
      roundRect(c, x - 4.5, y - 2.9, 9, 5.8, 1.2, f ? '#f0662a' : '#17181b');
      c.fillStyle = '#fff';
      c.font = `600 ${b || j > 0 ? 3.6 : 2.9}px Arial`;
      c.fillText(a, b ? x - 2.5 : x, y + 1.3);
      if (b) {
        c.font = '600 1.6px Arial';
        c.fillText(b, x + 1.4, y + 0.8);
      }
    }));
  });
  const m = {
    face: paint(0xffffff, 0.5, 0, { map: face }),
    black: paint(0x17181a, 0.62),
    orange: paint(0xf0662a, 0.5),
    steel: paint(0xb9bcc0, 0.3, 0.9),
    lcd: paint(0xffffff, 0.16, 0, { map: face, emissive: new Color(0.22, 0.26, 0.24), emissiveMap: face }),
  };
  const k = kit(m), X = (mm: number) => mm / 1000 - W / 2, Y = (mm: number) => H / 2 - mm / 1000;
  const s = new Shape();
  s.moveTo(X(4), Y(98));
  s.quadraticCurveTo(X(1.6), Y(97), X(1.6), Y(92));
  s.lineTo(X(0), Y(12));
  s.quadraticCurveTo(X(0), Y(3.5), X(6), Y(2.6));
  s.lineTo(X(24), Y(1.2));
  s.lineTo(X(36), Y(1.2));
  s.lineTo(X(53), Y(4));
  s.quadraticCurveTo(X(58), Y(5), X(58), Y(12));
  s.lineTo(X(56.4), Y(92));
  s.quadraticCurveTo(X(56.4), Y(97), X(54), Y(98));
  s.closePath();
  k.add('face', slab(s, D, 0.004, 4));
  for (const y of KY) for (const x of KX) k.add('face', block(0.009, 0.0058, 0.003, 0.0012), X(x), Y(y), D / 2 + 0.0008);
  k.add('face', block(0.0324, 0.019, 0.0016, 0.0007), X(30.6), Y(53.7), D / 2 + 0.0003);
  // เสาอากาศยาง ปุ่มหมุน ไฟสถานะ
  const ax = X(17.5), az = -0.002;
  k.add('black', rod(0.0066, 0.014), ax, H / 2 + 0.005, az);
  for (let i = 0; i < 18; i++) k.add('black', new BoxGeometry(0.0012, 0.011, 0.0012), ax + Math.cos(i * 0.349) * 0.0066, H / 2 + 0.005, az + Math.sin(i * 0.349) * 0.0066, 0, -i * 0.349);
  k.add('black', rod(0.0058, 0.13, 0.0042), ax, H / 2 + 0.077, az);
  k.add('black', rod(0.0042, 0.003, 0.0022), ax, H / 2 + 0.1435, az);
  const kx = X(45.5);
  k.add('black', rod(0.0066, 0.013, 0.0058), kx, H / 2 + 0.0045, az);
  for (let i = 0; i < 14; i++) k.add('black', new BoxGeometry(0.0012, 0.0115, 0.0016), kx + Math.cos(i * 0.4488) * 0.0062, H / 2 + 0.0045, az + Math.sin(i * 0.4488) * 0.0062, 0, -i * 0.4488);
  k.add('orange', block(0.007, 0.003, 0.006, 0.001), X(31), Y(0.9), az);
  // ปุ่มกดพูดสองข้าง ฝาแจ็ก แบตเตอรี่ และคลิปหนีบเข็มขัดด้านหลัง
  k.add('black', block(0.003, 0.02, 0.013, 0.0012), X(-0.2), Y(24), 0);
  k.add('black', block(0.003, 0.011, 0.012, 0.0012), X(0.3), Y(41), 0);
  k.add('black', block(0.003, 0.03, 0.014, 0.0012), X(57.9), Y(26), 0);
  k.add('black', block(0.05, 0.078, 0.006, 0.002), 0, Y(55), -D / 2 - 0.0015);
  k.add('black', block(0.017, 0.062, 0.0024, 0.001), 0, Y(42), -D / 2 - 0.0095, 0.03);
  k.add('black', block(0.017, 0.01, 0.008, 0.001), 0, Y(14), -D / 2 - 0.006);
  k.add('steel', rod(0.0016, 0.019), 0, Y(14), -D / 2 - 0.0085, 0, 0, Math.PI / 2);
  k.add('lcd', block(0.026, 0.012, 0.0008, 0.0003), X(30.6), Y(53), D / 2 + 0.001);
  const group = k.done({ key: 'face', x0: -W / 2, y0: H / 2, w: W, h: H });
  planar(group, m.lcd, -W / 2, H / 2, W, H);
  group.children.forEach((o) => { o.position.y = 0.019; }); // มือกำค่อนลงมาทางแป้นกด
  return { group, materials: Object.values(m), depth: D + 0.008, half: W / 2 };
}

function planar(group: Group, material: MeshStandardMaterial, x0: number, y0: number, w: number, h: number) {
  for (const o of group.children as Mesh[]) {
    if (o.material !== material) continue;
    const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / w, 1 - (y0 - p.getY(i)) / h);
  }
}

/** ไขควงวัดไฟ: ด้ามใสเห็นหลอดนีออน ฝาโลหะมีคลิปที่ท้าย ก้านหุ้มฉนวนแดง ปลายแบน  +y = ปลายไขควง */
export function buildTester(): ToolModel {
  const m = {
    clear: paint(0xf3b53a, 0.12, 0, { transparent: true, opacity: 0.42, depthWrite: false, side: DoubleSide }),
    core: paint(0xd8d2c4, 0.5),
    neon: paint(0xa8603c, 0.25, 0, { emissive: new Color(1, 0.13, 0), emissiveIntensity: 0 }),
    steel: paint(0xc6cacd, 0.22, 0.95),
    sleeve: paint(0xb5161c, 0.45),
  };
  const k = kit(m), B = -0.042, T = 0.056; // ท้ายด้าม / ปลายด้าม
  k.add('clear', rod(0.0078, 0.078, 0.0078, 8), 0, (B + T) / 2 - 0.004, 0);
  k.add('clear', rod(0.0078, 0.014, 0.0052, 8), 0, T - 0.001, 0);
  // ข้างใน: ตัวต้านทาน หลอดนีออน สปริง
  k.add('core', rod(0.0026, 0.022), 0, B + 0.03, 0);
  k.add('sleeve', rod(0.0027, 0.0025), 0, B + 0.026, 0);
  k.add('sleeve', rod(0.0027, 0.0025), 0, B + 0.034, 0);
  k.add('neon', rod(0.0042, 0.022, 0.0036, 16), 0, T - 0.022, 0);
  k.add('steel', rod(0.0036, 0.003), 0, T - 0.0095, 0);
  for (let i = 0; i < 7; i++) k.add('steel', new TorusGeometry(0.003, 0.0005, 6, 14), 0, B + 0.006 + i * 0.0018, 0, Math.PI / 2);
  // ฝาโลหะที่นิ้วแตะ และคลิปเสียบกระเป๋า
  k.add('steel', rod(0.0084, 0.009, 0.0084, 24), 0, B + 0.001, 0);
  k.add('steel', rod(0.0055, 0.004, 0.0078, 24), 0, B - 0.0055, 0);
  k.add('steel', new BoxGeometry(0.004, 0.036, 0.0009), 0, B + 0.018, 0.0108);
  k.add('steel', new BoxGeometry(0.004, 0.001, 0.004), 0, B + 0.001, 0.009);
  k.add('sleeve', rod(0.0031, 0.072, 0.0028), 0, T + 0.041, 0);
  k.add('steel', rod(0.0021, 0.03), 0, T + 0.087, 0);
  k.add('steel', block(0.0052, 0.012, 0.0013, 0.0005), 0, T + 0.104, 0);
  const group = k.done();
  for (const o of group.children as Mesh[]) {
    o.position.y = 0.02; // กำค่อนท้ายด้าม ให้เห็นหลอดนีออนพ้นนิ้ว
    if (o.material === m.clear) o.renderOrder = 6;
  }
  return { group, materials: Object.values(m), depth: 0.016, half: 0.008, tilt: 0.5, glow(v) { m.neon.emissiveIntensity = v * 1.15; } };
}

/** ไฟฉาย LED อะลูมิเนียมดำ: ลำตัวกันลื่น หัวโคมมีครีบ สวิตช์ยาง  +y = ทิศที่ส่อง */
export function buildTorch(): ToolModel & { /** ตำแหน่งหน้าเลนส์ */ lens: Vector3 } {
  const m = {
    body: paint(0x4a5058, 0.4, 0.35),
    grip: paint(0x23262a, 0.6, 0.2),
    ring: paint(0xa9aeb3, 0.28, 0.9),
    dish: paint(0xe4e7ea, 0.12, 0.95, { side: DoubleSide, emissive: new Color(1, 0.95, 0.84), emissiveIntensity: 0 }),
    glass: paint(0xf6fbff, 0.05, 0, { transparent: true, opacity: 0.28, depthWrite: false, emissive: new Color(1, 0.96, 0.86), emissiveIntensity: 0 }),
    button: paint(0xc8571a, 0.7),
  };
  const k = kit(m), R = 0.0135, L0 = -0.058, L1 = 0.05;
  k.add('body', rod(R, L1 - L0, R, 32), 0, (L0 + L1) / 2, 0);
  // ลายกันลื่น
  for (let i = 0; i < 12; i++) k.add('grip', new TorusGeometry(R + 0.0001, 0.0009, 6, 32), 0, L0 + 0.016 + i * 0.0056, 0, Math.PI / 2);
  for (let i = 0; i < 20; i++) k.add('grip', new BoxGeometry(0.0016, 0.064, 0.0012), Math.cos(i * 0.31416) * R, L0 + 0.047, Math.sin(i * 0.31416) * R, 0, -i * 0.31416 + Math.PI / 2);
  k.add('body', rod(R + 0.0012, 0.012, R + 0.0012, 32), 0, L0 - 0.002, 0);
  k.add('grip', rod(R - 0.003, 0.003, R - 0.001, 24), 0, L0 - 0.0092, 0);
  // หัวโคม: คอผาย ครีบระบายความร้อน ขอบหยัก
  k.add('body', rod(R, 0.018, 0.0195, 32), 0, L1 + 0.009, 0);
  for (let i = 0; i < 4; i++) k.add('body', rod(0.0205, 0.0022, 0.0205, 32), 0, L1 + 0.0195 + i * 0.0042, 0);
  k.add('body', rod(0.0185, 0.018, 0.0185, 32), 0, L1 + 0.026, 0);
  k.add('body', new CylinderGeometry(0.0215, 0.0205, 0.016, 32, 1, true), 0, L1 + 0.043, 0);
  for (let i = 0; i < 10; i++) k.add('grip', new BoxGeometry(0.005, 0.012, 0.0022), Math.cos(i * 0.6283) * 0.0212, L1 + 0.042, Math.sin(i * 0.6283) * 0.0212, 0, -i * 0.6283 + Math.PI / 2);
  k.add('ring', new TorusGeometry(0.0205, 0.0012, 8, 36), 0, L1 + 0.051, 0, Math.PI / 2);
  k.add('dish', new CylinderGeometry(0.0195, 0.005, 0.014, 32, 1, true), 0, L1 + 0.043, 0);
  k.add('dish', rod(0.005, 0.001), 0, L1 + 0.0365, 0);
  k.add('glass', rod(0.0195, 0.0008, 0.0195, 32), 0, L1 + 0.0495, 0);
  k.add('button', block(0.009, 0.013, 0.004, 0.0016), 0, L1 - 0.004, -R - 0.0005);
  const group = k.done();
  for (const o of group.children as Mesh[]) if (o.material === m.glass) o.renderOrder = 6;
  return {
    group, materials: Object.values(m), depth: R * 2, half: R, tilt: 0.55, lens: new Vector3(0, L1 + 0.055, 0),
    glow(v) { m.dish.emissiveIntensity = v * 2.2; m.glass.emissiveIntensity = v * 2.4; m.glass.opacity = 0.28 + v * 0.5; },
  };
}

/** แคลมป์มิเตอร์ 2000 A: ก้ามปูเปิดได้ จอแสดงค่าที่วัด (show) */
export function buildClamp(): ToolModel & { show(text: string): void; /** 0 = ก้ามปิด, 1 = อ้า */ open(k: number): void } {
  const W = 0.084, H = 0.16, D = 0.036, S = 8;
  const art: Draw = (c) => {
    c.scale(S, S);
    c.fillStyle = '#f0b400';
    c.fillRect(0, 0, 84, 160);
    // แผงหน้าสีเทาเข้ม
    c.fillStyle = '#2b2e33';
    c.beginPath();
    c.moveTo(17, 12);
    c.lineTo(67, 12);
    c.quadraticCurveTo(69, 60, 64, 96);
    c.lineTo(63, 148);
    c.quadraticCurveTo(42, 154, 21, 148);
    c.lineTo(20, 96);
    c.quadraticCurveTo(15, 60, 17, 12);
    c.fill();
    // ตำแหน่งรอบสวิตช์เลือก
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    ['OFF', 'V~', 'V⎓', 'Ω', 'A⎓', 'A~', 'Hz'].forEach((t, i) => {
      const a = -Math.PI * 1.02 + (i * Math.PI * 1.04) / 6;
      c.fillStyle = t === 'A~' ? '#ffcf33' : '#f2f4f5';
      c.font = '700 4.2px Arial';
      c.fillText(t, 42 + Math.cos(a) * 19, 45 + Math.sin(a) * 19);
    });
    c.fillStyle = '#ffcf33';
    c.font = '700 3px Arial';
    c.fillText('TRUE RMS', 42, 16);
    roundRect(c, 22.5, 93.5, 39, 25, 2, '#101215');
    c.fillStyle = '#f2f4f5';
    c.font = '700 3px Arial';
    c.fillText('CLAMP METER 2000 A', 42, 90.3);
    ['HOLD', 'ZERO', 'MAX'].forEach((t, i) => {
      roundRect(c, 23 + i * 13.3, 74, 11.4, 6.4, 2.6, i === 1 ? '#f0b400' : '#5b6068');
      c.fillStyle = i === 1 ? '#1a1b1d' : '#fff';
      c.font = '700 2.6px Arial';
      c.fillText(t, 28.7 + i * 13.3, 77.3);
    });
    c.fillStyle = '#f2f4f5';
    c.font = '700 3.2px Arial';
    c.fillText('COM', 32, 128.5);
    c.fillText('V Ω', 52, 128.5);
    c.font = '600 2.4px Arial';
    c.fillText('CAT IV 600 V', 42, 144);
  };
  const face = picture(84 * S, 160 * S, art);
  const screen = document.createElement('canvas');
  screen.width = 288;
  screen.height = 176;
  const lcd = new CanvasTexture(screen);
  lcd.colorSpace = SRGBColorSpace;
  const m = {
    face: paint(0xffffff, 0.55, 0, { map: face }),
    dark: paint(0x25282c, 0.6),
    yellow: paint(0xf0b400, 0.5),
    steel: paint(0xa9adb2, 0.35, 0.85),
    lcd: paint(0xffffff, 0.2, 0, { map: lcd, emissive: new Color(0.45, 0.45, 0.45), emissiveMap: lcd }),
    red: paint(0xc4161c, 0.5),
  };
  const k = kit(m), X = (mm: number) => mm / 1000 - W / 2, Y = (mm: number) => H / 2 - mm / 1000;
  const s = new Shape();
  s.moveTo(X(20), Y(160));
  s.quadraticCurveTo(X(12), Y(159), X(12), Y(150));
  s.lineTo(X(14), Y(66));
  s.quadraticCurveTo(X(12), Y(40), X(5), Y(28)); // ปีกกันนิ้วเลื่อนเข้าหาตัวนำ
  s.quadraticCurveTo(X(0), Y(20), X(6), Y(14));
  s.quadraticCurveTo(X(18), Y(2), X(42), Y(2));
  s.quadraticCurveTo(X(66), Y(2), X(78), Y(14));
  s.quadraticCurveTo(X(84), Y(20), X(79), Y(28));
  s.quadraticCurveTo(X(72), Y(40), X(70), Y(66));
  s.lineTo(X(72), Y(150));
  s.quadraticCurveTo(X(72), Y(159), X(64), Y(160));
  s.closePath();
  k.add('face', slab(s, D, 0.006, 4));
  for (let i = 0; i < 3; i++) k.add('face', block(0.0114, 0.0064, 0.003, 0.0014), X(28.7 + i * 13.3), Y(77.2), D / 2 + 0.0008);
  k.add('dark', rod(0.0125, 0.007, 0.0115, 32), X(42), Y(45), D / 2 + 0.003, Math.PI / 2);
  k.add('dark', block(0.0062, 0.0245, 0.007, 0.002), X(42), Y(45), D / 2 + 0.0085, 0, 0, -1.02);
  k.add('yellow', new BoxGeometry(0.0012, 0.008, 0.0006), X(42) + 0.0065, Y(45) + 0.004, D / 2 + 0.0121, 0, 0, -1.02);
  k.add('lcd', new BoxGeometry(0.035, 0.0214, 0.0008), X(42), Y(106), D / 2 + 0.0004);
  for (const [x, key] of [[32, 'dark'], [52, 'red']] as const) {
    k.add(key, new TorusGeometry(0.0046, 0.0013, 10, 24), X(x), Y(135.5), D / 2 + 0.0002);
    k.add('dark', rod(0.0036, 0.001), X(x), Y(135.5), D / 2, Math.PI / 2);
  }
  k.add('dark', block(0.046, 0.07, 0.005, 0.002), 0, Y(112), -D / 2 - 0.0012);
  k.add('dark', block(0.009, 0.026, 0.02, 0.003), X(9.5), Y(36), 0, 0, 0, 0.22); // คันบีบเปิดก้ามปู
  const group = k.done({ key: 'face', x0: -W / 2, y0: H / 2, w: W, h: H });
  // ก้ามปูสองซีก หมุนรอบจุดยึดเหนือตัวเครื่อง
  const jaw = (side: number) => {
    const j = kit(m), cy = 0.047, a = new Shape(), e = 0.0006 * side;
    a.moveTo(e, cy + 0.045);
    a.absellipse(0, cy, 0.04, 0.045, Math.PI / 2, -Math.PI / 2, side > 0);
    a.lineTo(e, cy - 0.03);
    a.absellipse(0, cy, 0.027, 0.031, -Math.PI / 2, Math.PI / 2, side < 0);
    a.closePath();
    j.add('dark', slab(a, 0.021, 0.0035, 3));
    j.add('yellow', new BoxGeometry(0.0022, 0.011, 0.0224), side * 0.0395, cy + 0.006, 0);
    j.add('steel', new BoxGeometry(0.0008, 0.011, 0.015), e, cy + 0.0385, 0);
    const g = new Group(), inner = j.done();
    inner.position.set(-side * 0.014, -0.006, 0);
    g.position.set(side * 0.014, H / 2 + 0.002, 0);
    g.add(inner);
    return g;
  };
  const jaws = [-1, 1].map(jaw);
  jaws.forEach((g) => group.add(g));
  for (const o of group.children) o.position.y += 0.052;
  let shown = '';
  const show = (text: string) => {
    if (text === shown) return;
    shown = text;
    const c = screen.getContext('2d')!;
    c.fillStyle = '#b9c4b4';
    c.fillRect(0, 0, 288, 176);
    c.fillStyle = '#1d2420';
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    c.font = '700 30px Arial';
    c.fillText('AC', 12, 36);
    c.textAlign = 'right';
    c.fillText('A', 276, 36);
    c.font = '700 92px "Courier New", monospace';
    c.fillText(text, 280, 128, 264);
    c.fillRect(12, 148, 264, 3);
    const bar = Math.min(1, (parseFloat(text) || 0) / 2000);
    for (let i = 0; i < 33; i++) if (i / 33 < bar) c.fillRect(12 + i * 8, 154, 5, 14);
    lcd.needsUpdate = true;
  };
  show('0.0');
  return {
    group, materials: Object.values(m), depth: D, half: 0.029, show,
    open(v) { jaws.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * v * 0.34; }); },
  };
}

/** รูปทรงศีรษะที่วัดจากโมเดลตัวละคร (เมตร จากกึ่งกลางระหว่างตา) */
export type HeadShape = {
  points: Vector3[];
  /** ใส่หมวกแข็งอยู่ (จุดของหมวกไม่รวมใน points) */
  helmet: boolean;
};

/** ระยะจากแกนศีรษะถึงผิวนอกสุด (รวมผม) รอบตัวในช่วงความสูง y0..y1  คืนฟังก์ชันของมุม (0 = หน้า) */
function girth({ points }: Pick<HeadShape, 'points'>, y0: number, y1: number, cz: number) {
  const N = 40, r = new Array<number>(N).fill(0);
  for (const p of points) {
    if (p.y < y0 || p.y > y1) continue;
    const a = Math.atan2(p.x, p.z - cz), i = Math.round((a / (2 * Math.PI)) * N + N) % N;
    r[i] = Math.max(r[i], Math.hypot(p.x, p.z - cz));
  }
  const full = r.map((v, i) => v || Math.max(r[(i + 1) % N], r[(i + N - 1) % N], r[(i + 2) % N], r[(i + N - 2) % N], 0.07));
  const wide = full.map((v, i) => Math.max(v, (full[(i + 1) % N] + full[(i + N - 1) % N]) / 2));
  const soft = wide.map((v, i) => Math.max(v, (wide[(i + 1) % N] + wide[(i + N - 1) % N] + v) / 3));
  return (a: number) => {
    const t = ((a / (2 * Math.PI)) * N + 2 * N) % N, i = Math.floor(t), f = t - i;
    return soft[i] * (1 - f) + soft[(i + 1) % N] * f;
  };
}

/** แผ่นผิวจากตารางจุด rows × cols */
function sheet(rows: Vector3[][], closed = false) {
  const pos: number[] = [], uv: number[] = [], R = rows.length - 1, C = rows[0].length - (closed ? 0 : 1);
  for (let i = 0; i < R; i++) {
    for (let j = 0; j < C; j++) {
      const n = (j + 1) % rows[0].length, q = [rows[i][j], rows[i + 1][j], rows[i + 1][n], rows[i][n]];
      for (const t of [0, 1, 2, 0, 2, 3]) {
        pos.push(...q[t].toArray());
        uv.push((j + (t > 1 ? 1 : 0)) / C, (i + (t === 1 || t === 2 ? 1 : 0)) / R);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}
/** normal เรียบตามตำแหน่งจุด */
function smooth(g: BufferGeometry) {
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, sum = new Map<string, Vector3>(), key = (i: number) => `${p.getX(i).toFixed(5)},${p.getY(i).toFixed(5)},${p.getZ(i).toFixed(5)}`;
  for (let i = 0; i < p.count; i++) {
    const k = key(i), v = sum.get(k) ?? new Vector3();
    sum.set(k, v.add(new Vector3().fromBufferAttribute(n, i)));
  }
  for (let i = 0; i < p.count; i++) n.setXYZ(i, ...(sum.get(key(i))!.clone().normalize().toArray() as [number, number, number]));
  return g;
}

/** แว่นนิรภัยแบบครอบตา: เลนส์ใสโค้งชิ้นเดียว กรอบยางนิ่ม ช่องระบายอากาศ สายรัดรอบศีรษะ */
export function buildGoggles(head: HeadShape): ToolModel {
  const m = {
    lens: paint(0xdfeffa, 0.04, 0.1, { transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide }),
    skirt: paint(0xa9c3cf, 0.35, 0, { transparent: true, opacity: 0.55, side: DoubleSide }),
    rim: paint(0x1f5f86, 0.42),
    strap: paint(0x17191c, 0.85, 0, { side: DoubleSide }),
    clip: paint(0x2a2d31, 0.5),
  };
  const k = kit(m), N = 64, R = 0.088;
  // เส้นขอบเลนส์ (มองตรง) มีรอยเว้ารับจมูก แล้วม้วนโค้งตามใบหน้า
  const edge = (i: number, s: number, d: number) => {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), e = 0.55;
    const x = Math.sign(c) * Math.abs(c) ** e * 0.079 * s;
    let y = Math.sign(q) * Math.abs(q) ** e * 0.036 * s + 0.001;
    if (y < 0) y += 0.019 * s * Math.exp(-((x / 0.017) ** 2));
    const t = x / R;
    return new Vector3(Math.sin(t) * (R + d), y, Math.cos(t) * (R + d) - R + 0.012);
  };
  const ring = (s: number, d: number) => Array.from({ length: N }, (_, i) => edge(i, s, d));
  const F = 0.03;
  k.add('lens', smooth(sheet([0.02, 0.35, 0.7, 0.97].map((s) => ring(s, F)), true)));
  k.add('skirt', smooth(sheet([ring(1, F - 0.002), ring(1.03, F - 0.012), ring(0.99, 0.006), ring(0.93, -0.008)], true)));
  k.add('rim', new TubeGeometry(new CatmullRomCurve3(ring(1, F), true), 120, 0.0036, 8, true));
  k.add('rim', new TubeGeometry(new CatmullRomCurve3(ring(1.02, F - 0.012), true), 120, 0.0022, 6, true));
  // ช่องระบายอากาศบน-ล่าง
  for (const u of [-0.55, -0.36, 0.36, 0.55]) for (const y of [0.0365, -0.0355]) {
    const t = (u * 0.079) / R;
    k.add('clip', block(0.011, 0.005, 0.009, 0.0016), Math.sin(t) * (R + 0.018), y, Math.cos(t) * (R + 0.018) - R + 0.012, 0, t);
  }
  // สายรัดยางยืด: เริ่มจากหูเกี่ยวข้างกรอบ อ้อมหลังศีรษะ
  const cz = -0.085, far = girth(head, 0.0, 0.05, cz), t0 = 0.079 / R, start = new Vector3(Math.sin(t0) * (R + 0.014), 0.002, Math.cos(t0) * (R + 0.014) - R + 0.012);
  const a0 = Math.atan2(start.x, start.z - cz), r0 = Math.hypot(start.x, start.z - cz);
  const rows = [-0.0095, 0.0095].map((h) => Array.from({ length: 61 }, (_, i) => {
    const u = i / 60, a = a0 + (2 * Math.PI - 2 * a0) * u, edgeK = Math.min(1, Math.min(u, 1 - u) * 9), side = Math.abs(Math.sin(a)) ** 4;
    // ข้างศีรษะ: รัดแนบใต้ใบหู/ผม ไม่กางออกตามความหนาของผม
    const r = Math.max(Math.min(far(a) + 0.003, 0.088 * side + 0.112 * (1 - side)), r0 * (1 - edgeK));
    return new Vector3(Math.sin(a) * r, 0.002 + 0.022 * Math.sin(Math.PI * u) ** 0.6 + h, cz + Math.cos(a) * r);
  }));
  k.add('strap', smooth(sheet(rows)));
  for (const s of [-1, 1]) k.add('clip', block(0.005, 0.026, 0.013, 0.002), s * (start.x + 0.005), start.y, start.z - 0.002, 0, s * 0.5);
  const group = k.done();
  for (const o of group.children as Mesh[]) if (o.material === m.lens) o.renderOrder = 6;
  return { group, materials: Object.values(m), depth: 0, half: 0 };
}

/** ที่ครอบหูลดเสียง: ครอบหูสองข้าง เบาะนุ่ม ก้านเหล็ก และก้านคาดศีรษะ (ใส่หมวกอยู่ = คาดหลังต้นคอ) */
export function buildMuffs(head: HeadShape): ToolModel {
  const m = {
    shell: paint(0xd9a400, 0.35),
    dark: paint(0x1b1d20, 0.7),
    pad: paint(0x24262a, 0.92),
    steel: paint(0xc3c7cb, 0.25, 0.9),
  };
  const k = kit(m), ez = -0.098, ey = -0.022;
  const sideX = [-1, 1].map((s) => {
    const xs = head.points.filter((p) => Math.abs(p.z - ez) < 0.03 && p.y < 0.01 && p.y > -0.05).map((p) => p.x * s).sort((a, b) => b - a);
    return Math.min(0.105, Math.max(0.072, xs[Math.floor(xs.length * 0.04)] ?? 0.08));
  });
  const oval = (rx: number, ry: number) => {
    const s = new Shape();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** 0.85 * rx, y = Math.sign(q) * Math.abs(q) ** 0.85 * ry;
      if (i) s.lineTo(x, y); else s.moveTo(x, y);
    }
    return s;
  };
  [-1, 1].forEach((s, i) => {
    const x = sideX[i], turn = s * Math.PI / 2;
    const pad = oval(0.032, 0.041), hole = new Path(oval(0.018, 0.026).getPoints());
    pad.holes.push(hole);
    k.add('pad', smooth(slab(pad, 0.02, 0.006, 4)), s * (x - 0.008), ey, ez, 0, turn);
    k.add('dark', slab(oval(0.033, 0.042), 0.007, 0.002, 2), s * (x + 0.004), ey, ez, 0, turn);
    k.add('shell', smooth(slab(oval(0.0315, 0.0405), 0.024, 0.0105, 6)), s * (x + 0.016), ey, ez, 0, turn);
    k.add('dark', slab(oval(0.014, 0.019), 0.004, 0.0012, 2), s * (x + 0.0278), ey - 0.002, ez, 0, turn);
  });
  const top = Math.max(...head.points.filter((p) => Math.abs(p.x) < 0.03 && Math.abs(p.z - ez) < 0.04).map((p) => p.y));
  const helmet = head.helmet || top > 0.165, X = (sideX[0] + sideX[1]) / 2 + 0.018;
  let line: (t: number) => Vector3; // t = 0..1 จากข้างขวาไปซ้าย
  if (helmet) {
    const far = girth(head, -0.075, -0.03, ez);
    line = (t) => {
      const a = -Math.PI / 2 - Math.PI * t, r = Math.max(far(a) + 0.009, X * Math.abs(Math.sin(a)) ** 3);
      return new Vector3(Math.sin(a) * r, ey - 0.03 * Math.sin(Math.PI * t), ez + Math.cos(a) * r);
    };
  } else {
    let Y = top - ey + 0.007;
    const e = 2.6;
    for (const p of head.points) if (Math.abs(p.z - ez) < 0.012 && p.y > 0.03) Y = Math.max(Y, (p.y - ey + 0.006) / Math.max(0.3, 1 - Math.min(0.98, Math.abs(p.x) / X) ** e) ** (1 / e));
    Y = Math.min(Y, top - ey + 0.016);
    line = (t) => {
      const a = Math.PI * (1 - t), c = Math.cos(a), q = Math.sin(a);
      return new Vector3(Math.sign(c) * Math.abs(c) ** (2 / e) * X, ey + Math.abs(q) ** (2 / e) * Y, ez);
    };
  }
  // ก้านลวดคู่ออกจากครอบหู แล้วเป็นแถบคาดบุนวม
  const wide = helmet ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1), span = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => line(a + ((b - a) * i) / n));
  for (const o of [-0.008, 0.008]) for (const [a, b] of [[0.0, 0.2], [0.8, 1]]) k.add('steel', new TubeGeometry(new CatmullRomCurve3(span(a, b, 10).map((p) => p.addScaledVector(wide, o))), 20, 0.0014, 6));
  const mid = span(0.14, 0.86, 48), hub = new Vector3(0, helmet ? ey : ey + 0.02, ez), strip = (w: number, out: number) => mid.map((p) => p.clone().addScaledVector(p.clone().sub(hub).setComponent(helmet ? 1 : 2, 0).normalize(), out).addScaledVector(wide, w));
  k.add('dark', smooth(sheet([strip(-0.013, 0), strip(-0.011, 0.005), strip(0.011, 0.005), strip(0.013, 0), strip(0.011, -0.003), strip(-0.011, -0.003), strip(-0.013, 0)])));
  m.dark.side = DoubleSide;
  return { group: k.done(), materials: Object.values(m), depth: 0, half: 0 };
}
