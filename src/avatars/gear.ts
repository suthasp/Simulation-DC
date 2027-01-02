import {
  BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, Matrix4, Mesh, Quaternion, SkinnedMesh, SRGBColorSpace,
  Uint16BufferAttribute, Uint32BufferAttribute, Vector3, type Bone, type Material, type MeshStandardMaterial, type Object3D, type PerspectiveCamera,
} from 'three';
import { reach, type Limb } from './crowd';
import type { AvatarRig } from './rig';
import { buildClamp, buildGoggles, buildMuffs, buildRadio, buildTester, buildTorch, paint, type HeadShape, type ToolModel } from './tools';

/**
 * เครื่องมือที่ตัวละครของผู้เล่นถือและสวม
 * โครง Rocketbox: กระดูกชี้ไปตามแกน x หน่วยเซนติเมตร  ที่มือ +y = ฝั่งฝ่ามือ นิ้วชี้อยู่ด้าน +z (ขวา) / -z (ซ้าย)
 */
export type ToolId = 'clamp' | 'radio' | 'gloves' | 'goggles' | 'muffs' | 'tester' | 'torch';
export const TOOL_IDS: ToolId[] = ['clamp', 'radio', 'gloves', 'goggles', 'muffs', 'tester', 'torch'];
/** ของถือแยกตามมือ: มือหนึ่งถือได้ทีละชิ้น */
export const HAND: Record<'R' | 'L', ToolId[]> = { R: ['clamp', 'tester'], L: ['radio', 'torch'] };

type Side = { s: 'R' | 'L'; /** ชิ้นที่ถือล่าสุด */ id: ToolId; /** ทิศจากนิ้วก้อยไปนิ้วชี้ตามแกน z ของมือ */ z: 1 | -1; limb: Limb };
/** ตำแหน่งกลางเครื่องมือ ทิศหน้าจอ และทิศตั้งขึ้น */
type Hold = { at: Vector3; face: Vector3; up: Vector3 };

const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
/** มุมงอนิ้ว: รอบตัวเครื่องหนา / กำด้ามกลม */
const CURL = { box: { base: 0.98, mid: 1.15, tip: 0.5 }, rod: { base: 1.02, mid: 1.55, tip: 0.95 } };
const HEAD_UP = V(0.9885, -0.1511, 0), HEAD_FRONT = V(0.1511, 0.9885, 0), HEAD_LEFT = V(0, 0, 1);
const m1 = new Matrix4(), m2 = new Matrix4(), q1 = new Quaternion(), q2 = new Quaternion(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), v3 = V(0, 0, 0), ONE = V(1, 1, 1);

/** ทิศของมือเมื่อฝ่ามือหันทาง face และเครื่องมือตั้งไปทาง up (tilt = มุมที่เครื่องมือเอียงไปทางปลายนิ้ว) */
function handTurn(hold: Hold, z: 1 | -1, out: Quaternion, tilt = 0) {
  const y = v1.copy(hold.face).normalize(), up = v2.copy(hold.up).addScaledVector(y, -hold.up.dot(y)).normalize().multiplyScalar(z);
  out.setFromRotationMatrix(m1.makeBasis(v3.crossVectors(y, up), y, up));
  return tilt ? out.multiply(q1.setFromAxisAngle(v3.set(0, 1, 0), -tilt * z)) : out;
}

export function createGear(rig: AvatarRig, { prepare, release }: { prepare: (m: MeshStandardMaterial) => void; release: (m: MeshStandardMaterial) => void }) {
  const { root, rest } = rig;
  const bone = (n: string) => root.getObjectByName(`Bip01_${n}`)!;
  const skins: SkinnedMesh[] = [];
  root.traverse((o) => { if ((o as SkinnedMesh).isSkinnedMesh) skins.push(o as SkinnedMesh); });

  const made: MeshStandardMaterial[] = [], touched = { touched: new Map<Object3D, Quaternion>() };
  const own = <T extends MeshStandardMaterial>(m: T) => {
    prepare(m);
    made.push(m);
    return m;
  };
  const sides: Side[] = (['R', 'L'] as const).map((s, i) => ({
    s, id: HAND[s][0], z: i ? -1 : 1,
    limb: { up: bone(`${s}_UpperArm`), low: bone(`${s}_Forearm`), end: bone(`${s}_Hand`) },
  }));
  const on: Record<ToolId, boolean> = { clamp: false, radio: false, gloves: false, goggles: false, muffs: false, tester: false, torch: false };
  const models: Partial<Record<ToolId, ToolModel>> = {};
  const using = new Set<ToolId>();
  let pitch = 0, live = 0;

  /** ไม่ให้ระบบกันชนของการเดินนับเครื่องมือเป็นสิ่งกีดขวาง */
  const ghost = (o: Object3D) => o.traverse((q) => { q.userData.noHit = true; });

  /* ── ท่ากำมือ ── */
  const gripOf = (s: 'R' | 'L', curl: typeof CURL.box) => {
    const g = new Map<Object3D, Quaternion>(), bend = (n: string, a: number, axis = V(0, 0, 1), first = false) => {
      const b = bone(`${s}_${n}`), r = rest.get(b)!.clone(), turn = new Quaternion().setFromAxisAngle(axis, a);
      g.set(b, first ? r.premultiply(turn) : r.multiply(turn));
    };
    for (const f of [1, 2, 3, 4]) {
      bend(`Finger${f}`, curl.base - 0.06 * f, undefined, true);
      bend(`Finger${f}1`, curl.mid);
      bend(`Finger${f}2`, curl.tip);
    }
    // นิ้วโป้งทาบข้างตัวเครื่อง ไม่จิ้มทะลุหน้าจอ
    bend('Finger0', -0.25, undefined, true);
    bend('Finger01', 0.05);
    bend('Finger02', 0.1);
    return g;
  };
  const grips = Object.fromEntries(sides.flatMap(({ s }) => HAND[s].map((id, i) => [id, gripOf(s, i ? CURL.rod : CURL.box)]))) as Partial<Record<ToolId, Map<Object3D, Quaternion>>>;

  /* ── ผิวมือจากโมเดลเดิม: ทำถุงมือ (พองออก) และมือในมุมมองจากสายตา ── */
  type Skin = { mesh: SkinnedMesh; index: number[]; unit: number };
  /** สามเหลี่ยมของมือและปลายแขนส่วนที่เกิน from (0 = ศอก 1 = ข้อมือ) */
  function handSkin(s: string, from: number): Skin[] {
    const out: Skin[] = [], p = V(0, 0, 0);
    for (const mesh of skins) {
      const { skinIndex: si, skinWeight: sw, position } = mesh.geometry.attributes, bones = mesh.skeleton.bones, inv = mesh.skeleton.boneInverses;
      const arm = bones.indexOf(bone(`${s}_Forearm`) as Bone), hand = new Set(bones.map((b, i) => (b.name.startsWith(`Bip01_${s}_Hand`) || b.name.startsWith(`Bip01_${s}_Finger`) ? i : -1)).filter((i) => i >= 0));
      if (arm < 0) continue;
      const len = bone(`${s}_Hand`).position.x, ok = new Uint8Array(position.count);
      for (let i = 0; i < position.count; i++) {
        let h = 0, f = 0;
        for (let k = 0; k < 4; k++) {
          const b = si.getComponent(i, k), w = sw.getComponent(i, k);
          if (hand.has(b)) h += w;
          else if (b === arm) f += w;
        }
        if (h > 0.5) ok[i] = 1;
        else if (h + f > 0.6 && p.fromBufferAttribute(position, i).applyMatrix4(inv[arm]).x > len * from) ok[i] = 1;
      }
      const ix = mesh.geometry.index!, index: number[] = [];
      for (let i = 0; i < ix.count; i += 3) {
        const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2);
        if (ok[a] && ok[b] && ok[c]) index.push(a, b, c);
      }
      if (index.length) out.push({ mesh, index, unit: v1.setFromMatrixColumn(inv[arm], 0).length() });
    }
    return out;
  }

  /** ถุงมือยาง: ผิวมือเดิมพองออก thick ซม. เรียบขึ้นและปิดรอยต่อของ uv ด้วย normal เฉลี่ย */
  function gloveGeometry({ mesh, index, unit }: Skin, side: Side) {
    const src = mesh.geometry.attributes, map = new Map<number, number>(), ids: number[] = [];
    const tri = index.map((i) => {
      let n = map.get(i);
      if (n === undefined) { map.set(i, n = ids.length); ids.push(i); }
      return n;
    });
    const key = (i: number) => `${src.position.getX(i).toFixed(4)},${src.position.getY(i).toFixed(4)},${src.position.getZ(i).toFixed(4)}`;
    const mean = new Map<string, Vector3>();
    for (const i of ids) mean.set(key(i), (mean.get(key(i)) ?? V(0, 0, 0)).add(v1.fromBufferAttribute(src.normal, i)));
    const arm = mesh.skeleton.bones.indexOf(side.limb.low as Bone), len = side.limb.end.position.x, inv = mesh.skeleton.boneInverses[arm];
    const pos: number[] = [], nor: number[] = [], si: number[] = [], sw: number[] = [];
    for (const i of ids) {
      const n = mean.get(key(i))!.clone().normalize(), t = v2.fromBufferAttribute(src.position, i).applyMatrix4(inv).x / len;
      const thick = 0.24 + 0.75 * Math.max(0, Math.min(1, (1.02 - t) / 0.35)); // ปลายแขนถุงมือหลวมกว่ามือ
      pos.push(...v1.fromBufferAttribute(src.position, i).addScaledVector(n, thick / unit).toArray());
      nor.push(...n.toArray());
      for (let k = 0; k < 4; k++) { si.push(src.skinIndex.getComponent(i, k)); sw.push(src.skinWeight.getComponent(i, k)); }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    g.setAttribute('skinIndex', new Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new Float32BufferAttribute(sw, 4));
    g.setIndex(new Uint32BufferAttribute(tri, 1));
    return g;
  }

  type Glove = { skins: SkinnedMesh[]; cuff: Group };
  let gloves: Glove[] | null = null;
  const FROM = 0.5;
  function makeGloves(): Glove[] {
    const rubber = own(paint(0xd9481a, 0.4)), lip = own(paint(0xb83a12, 0.5, 0, { side: DoubleSide }));
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#c3141c';
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = '#fff';
    c.lineWidth = 5;
    c.strokeRect(6, 6, 244, 116);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.font = '700 44px Arial';
    c.fillText('CLASS 0', 128, 56);
    c.font = '700 26px Arial';
    c.fillText('1000 V AC', 128, 98);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    const label = own(paint(0xffffff, 0.5, 0, { map, side: DoubleSide }));
    return sides.map((side) => {
      const parts = handSkin(side.s, FROM), arm = side.limb.low, len = side.limb.end.position.x;
      const meshes = parts.map((part) => {
        const mesh = new SkinnedMesh(gloveGeometry(part, side), rubber);
        mesh.bind(part.mesh.skeleton, new Matrix4());
        mesh.frustumCulled = false;
        part.mesh.parent!.add(mesh);
        return mesh;
      });
      // ปลายถุงมือ: วัดแขน (รวมแขนเสื้อ) ตรงรอยตัด แล้วครอบด้วยปลอกบานออก
      const box = [1e9, -1e9, 1e9, -1e9], p = V(0, 0, 0);
      for (const { mesh, index } of parts) {
        const inv = mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(arm as Bone)];
        for (const i of index) {
          p.fromBufferAttribute(mesh.geometry.attributes.position, i).applyMatrix4(inv);
          if (p.x < len * (FROM + 0.16)) { box[0] = Math.min(box[0], p.y); box[1] = Math.max(box[1], p.y); box[2] = Math.min(box[2], p.z); box[3] = Math.max(box[3], p.z); }
        }
      }
      const cuff = new Group(), ry = (box[1] - box[0]) / 2 + 1.25, rz = (box[3] - box[2]) / 2 + 1.25, x0 = len * (FROM - 0.12), x1 = len * (FROM + 0.14);
      const tube = (a: number, b: number, r0: number, r1: number, mat: Material, arc = Math.PI * 2, from = 0) => {
        const g = new CylinderGeometry(r1, r0, b - a, 40, 1, true, from, arc).rotateZ(-Math.PI / 2).translate((a + b) / 2, 0, 0); // แกนทรงกระบอกไปตามแขน
        const q = new Mesh(g, mat);
        q.scale.set(1, ry, rz);
        cuff.add(q);
        return q;
      };
      tube(x0, x1, 1.1, 1.0, lip);
      tube(x0 - 0.35, x0, 1.14, 1.14, lip);
      tube(x0 - 0.35, x0 - 0.34, 1.0, 1.14, lip);
      const tag = tube(x0 + 0.9, x0 + 3.1, 1.1, 1.04, label, 1.3, -0.65 + (side.z > 0 ? Math.PI : Math.PI));
      tag.scale.multiplyScalar(1).setComponent(1, ry * 1.03).setComponent(2, rz * 1.03);
      cuff.position.set(0, (box[0] + box[1]) / 2, (box[2] + box[3]) / 2);
      ghost(cuff);
      arm.add(cuff);
      return { skins: meshes, cuff };
    });
  }

  /* ── มือในมุมมองจากสายตา (ซูมเข้าสุด ตัวละครถูกซ่อน): อบท่ากำมือเป็น mesh นิ่ง ── */
  const view = new Group();
  view.visible = false;
  type Arm = { group: Group; bare: Group; gloved: Group | null; tool: Object3D | null };
  const arms: Partial<Record<ToolId, Arm>> = {}; // ท่ากำมือต่างกันตามของที่ถือ จึงแยกชุดต่อชิ้น
  function bake(mesh: SkinnedMesh, index: number[], side: Side, material: Material) {
    const { s } = side, hand = side.limb.end, low = side.limb.low, mats = mesh.skeleton.bones.map(() => null as Matrix4 | null), wrist = new Matrix4();
    // ปลายแขนเฉียงลงจากข้อมือเล็กน้อย
    const tilt = new Quaternion().setFromAxisAngle(V(0, 1, 0), 0.5 * side.z).multiply(new Quaternion().setFromAxisAngle(V(0, 0, 1), 0.2));
    wrist.compose(hand.position, rest.get(hand)!.clone().multiply(tilt), ONE).invert();
    const chain = (b: Object3D): Matrix4 => (b === hand ? new Matrix4() : chain(b.parent!).multiply(m2.compose(b.position, grips[side.id]!.get(b) ?? rest.get(b)!, ONE)));
    mesh.skeleton.bones.forEach((b, i) => {
      const own = b.name.startsWith(`Bip01_${s}_Finger`) || b === hand ? chain(b) : b === low ? wrist.clone() : null;
      if (own) mats[i] = own.multiply(mesh.skeleton.boneInverses[i]);
    });
    const a = mesh.geometry.attributes, map = new Map<number, number>(), pos: number[] = [], nor: number[] = [], uv: number[] = [], p = V(0, 0, 0), n = V(0, 0, 0);
    const tri = index.map((i) => {
      let to = map.get(i);
      if (to !== undefined) return to;
      map.set(i, to = pos.length / 3);
      p.set(0, 0, 0);
      n.set(0, 0, 0);
      let sum = 0;
      for (let j = 0; j < 4; j++) {
        const m = mats[a.skinIndex.getComponent(i, j)], w = a.skinWeight.getComponent(i, j);
        if (!m || !w) continue;
        sum += w;
        p.addScaledVector(v1.fromBufferAttribute(a.position, i).applyMatrix4(m), w);
        n.addScaledVector(v1.fromBufferAttribute(a.normal, i).transformDirection(m), w);
      }
      pos.push(...p.divideScalar(sum || 1).multiplyScalar(0.01).toArray());
      nor.push(...n.normalize().toArray());
      if (a.uv) uv.push(a.uv.getX(i), a.uv.getY(i));
      return to;
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    if (uv.length) g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    g.setIndex(tri);
    const out = new Mesh(g, material);
    out.frustumCulled = false;
    return { out, wrist };
  }
  function firstPerson(k: number): Arm {
    const side = sides[k], arm = (arms[side.id] ??= { group: new Group(), bare: new Group(), gloved: null, tool: null });
    if (!arm.bare.children.length) {
      for (const { mesh, index } of handSkin(side.s, 0.02)) arm.bare.add(bake(mesh, index, side, mesh.material as Material).out);
      arm.group.add(arm.bare);
      view.add(arm.group);
    }
    if (on.gloves && gloves && !arm.gloved) {
      arm.gloved = new Group();
      let wrist = new Matrix4();
      for (const mesh of gloves[k].skins) {
        const b = bake(mesh, Array.from(mesh.geometry.index!.array), side, mesh.material as Material);
        wrist = b.wrist;
        arm.gloved.add(b.out);
      }
      const cuff = gloves[k].cuff.clone();
      cuff.applyMatrix4(wrist);
      const holder = new Group();
      holder.scale.setScalar(0.01);
      holder.add(cuff);
      arm.gloved.add(holder);
      arm.group.add(arm.gloved);
    }
    if (arm.gloved) arm.gloved.visible = on.gloves;
    const id = side.id;
    if (on[id] && !arm.tool) {
      // ใช้รูปทรงและวัสดุชุดเดียวกับชิ้นที่ตัวละครถือ
      arm.tool = models[id]!.group.clone();
      arm.tool.visible = true;
      place(arm.tool, side, models[id]!, 0.01);
      arm.group.add(arm.tool);
    }
    ghost(arm.group);
    return arm;
  }

  /** วางเครื่องมือในอุ้งมือ (พิกัดของกระดูกมือ) */
  const seat = (model: ToolModel, side: Side) => V(9.2 - model.half * 100, model.depth * 50 + 1.5, -0.5 * side.z);
  function place(o: Object3D, side: Side, model: ToolModel, scale: number) {
    const y = V(0, 0, side.z), z = V(0, 1, 0);
    o.quaternion.setFromRotationMatrix(m1.makeBasis(v1.crossVectors(y, z), y, z));
    if (model.tilt) o.quaternion.premultiply(q1.setFromAxisAngle(y.set(0, 1, 0), model.tilt * side.z));
    o.position.copy(seat(model, side)).multiplyScalar(scale);
    o.scale.setScalar(scale * 100);
  }

  /* ── ของสวมศีรษะ ── */
  const skull = bone('Head'), eyes = bone('LEye').position.clone().add(bone('REye').position).multiplyScalar(0.5);
  eyes.z = 0;
  const faceFrame = new Matrix4().makeBasis(HEAD_LEFT, HEAD_UP, HEAD_FRONT).setPosition(eyes); // เมตรของแว่น → ซม. ของกระดูกศีรษะ (สเกลใส่ตอนวาง)
  let shape: HeadShape | null = null;
  const headShape = () => {
    if (shape) return shape;
    const back = faceFrame.clone().invert(), points: Vector3[] = [], inside = new Set<string>();
    skull.traverse((b) => inside.add(b.name));
    for (const mesh of skins) {
      if (['glasses', 'helmet'].includes((mesh.material as Material).name)) continue;
      const { skinIndex, skinWeight, position } = mesh.geometry.attributes, bones = mesh.skeleton.bones, i0 = bones.findIndex((b) => b === skull);
      if (i0 < 0) continue;
      const m = back.clone().multiply(mesh.skeleton.boneInverses[i0]);
      for (let i = 0; i < position.count; i++) {
        let w = 0;
        for (let k = 0; k < 4; k++) if (inside.has(bones[skinIndex.getComponent(i, k)].name)) w += skinWeight.getComponent(i, k);
        if (w > 0.6) points.push(V(0, 0, 0).fromBufferAttribute(position, i).applyMatrix4(m).multiplyScalar(0.01));
      }
    }
    return (shape = { points, helmet: skins.some((m) => (m.material as Material).name === 'helmet') });
  };
  const spectacles = skins.filter((m) => (m.material as Material).name === 'glasses');

  function build(id: ToolId) {
    if (id === 'gloves') {
      gloves ??= makeGloves();
      return;
    }
    if (models[id]) return;
    const makers = { radio: buildRadio, clamp: buildClamp, tester: buildTester, torch: buildTorch, goggles: () => buildGoggles(headShape()), muffs: () => buildMuffs(headShape()) };
    const model: ToolModel = makers[id]();
    model.materials.forEach(own);
    models[id] = model;
    ghost(model.group);
    const side = sides.find((q) => HAND[q.s].includes(id));
    if (side) {
      place(model.group, side, model, 1);
      side.limb.end.add(model.group);
    } else {
      model.group.applyMatrix4(faceFrame);
      model.group.scale.setScalar(100);
      skull.add(model.group);
    }
  }

  /* ── ท่าแขน ── */
  const level = sides.map(() => ({ hold: 0, use: 0 }));
  let time = 0, sway = 0;
  /** ท่าถือและท่าใช้ พิกัดของตัวละคร (เมตร หันหน้าไป +z ขวามืออยู่ -x) */
  function holdFor(k: number, u: number): Hold {
    const side = sides[k], x = -side.z; // ขวา = -1
    const shoulder = root.worldToLocal(side.limb.up.getWorldPosition(V(0, 0, 0)));
    const carry: Hold = { at: shoulder.clone().add(V(x * 0.01, -0.3, 0.27)), face: V(-x * 0.55, 0.3, -0.75), up: V(0, 0.9, 0.35) };
    let use: Hold;
    if (models[side.id]?.tilt) {
      // ของทรงแท่งชี้ไปข้างหน้า: พักแขนต่ำข้างตัว / ยกขึ้นระดับอก
      const down = side.id === 'torch' ? pitch + 0.1 : 0.1, up = V(0, -Math.sin(down), Math.cos(down));
      carry.at.copy(shoulder).add(V(x * 0.03, -0.4, 0.22));
      carry.face.set(-x, 0.25, 0);
      carry.up.set(-x * 0.1, -0.25, 1);
      use = { at: shoulder.clone().add(V(-x * 0.02, -0.17, 0.36)), face: V(-x * 0.55, 0.8, 0).applyAxisAngle(V(1, 0, 0), down), up };
    } else
    if (side.id === 'radio') {
      const mouth = root.worldToLocal(skull.localToWorld(eyes.clone().addScaledVector(HEAD_UP, -6.5)));
      use = { at: mouth.add(V(x * 0.03, -0.035, 0.1)), face: V(-x * 0.25, 0.12, -1), up: V(x * 0.28, 1, 0.1) };
    } else use = { at: shoulder.clone().add(V(-x * 0.06, -0.1, 0.43)), face: V(-x * 0.2, 0.42, -0.9), up: V(0, 0.85, 0.5) };
    return { at: carry.at.lerp(use.at, u), face: carry.face.normalize().lerp(use.face.normalize(), u), up: carry.up.normalize().lerp(use.up.normalize(), u) };
  }

  function poseArm(k: number) {
    const side = sides[k], { hold } = level[k], use = level[k].use * level[k].use * (3 - 2 * level[k].use), { limb } = side, model = models[side.id];
    if (hold < 0.01 || !model) return;
    const w = hold * hold * (3 - 2 * hold), keep = (b: Object3D) => { if (!touched.touched.has(b)) touched.touched.set(b, b.quaternion.clone()); };
    const h = holdFor(k, use), turn = handTurn(h, side.z, new Quaternion(), model.tilt);
    h.at.y += Math.sin(time * 2) * 0.004 + Math.sin(time * 9 + k * Math.PI) * 0.012 * sway;
    const rootTurn = root.getWorldQuaternion(new Quaternion()), wrist = h.at.sub(seat(model, side).multiplyScalar(0.01).applyQuaternion(turn));
    root.localToWorld(wrist);
    turn.premultiply(rootTurn);
    limb.end.getWorldQuaternion(q2);
    const goal = limb.end.getWorldPosition(V(0, 0, 0)).lerp(wrist, w), hand = q2.clone().slerp(turn, w);
    reach(touched, limb, goal, V(-side.z * 0.55, -1, -0.25).applyQuaternion(rootTurn));
    // แบ่งการบิดข้อมือให้ปลายแขนช่วยหมุน ผิวตรงข้อมือจึงไม่บิดเป็นเกลียว
    limb.low.getWorldQuaternion(q1);
    const rel = q1.clone().invert().multiply(hand).multiply(rest.get(limb.end)!.clone().invert());
    if (rel.w < 0) rel.set(-rel.x, -rel.y, -rel.z, -rel.w);
    limb.low.quaternion.multiply(q2.setFromAxisAngle(V(1, 0, 0), 2 * Math.atan2(rel.x, rel.w) * 0.6 * w));
    limb.low.getWorldQuaternion(q1);
    keep(limb.end);
    limb.end.quaternion.copy(q1.invert().multiply(hand));
    for (const [b, q] of grips[side.id]!) {
      keep(b);
      b.quaternion.slerp(q, w);
    }
    limb.up.updateMatrixWorld(true);
  }

  rig.overlay = {
    before() {
      touched.touched.forEach((q, b) => b.quaternion.copy(q)); // mixer ไม่เขียนทับกระดูกที่ค่าในคลิปไม่เปลี่ยน
      touched.touched.clear();
    },
    after(dt, speed) {
      time += dt;
      sway += (Math.min(1, speed / 1.7) - sway) * Math.min(1, dt * 6);
      level.forEach((l, k) => {
        const { id, s } = sides[k], a = Math.min(1, dt * 7);
        l.hold += ((on[id] ? 1 : 0) - l.hold) * a;
        l.use += ((using.has(id) ? 1 : 0) - l.use) * a;
        for (const t of HAND[s]) if (models[t]) models[t]!.group.visible = t === id && l.hold > 0.35;
      });
      models.torch?.glow!(using.has('torch') ? 1 : 0);
      models.tester?.glow!(using.has('tester') ? live : 0);
      if (!root.visible || !level.some((l) => l.hold >= 0.01)) return;
      root.updateMatrixWorld(true);
      level.forEach((_, k) => poseArm(k));
    },
    dispose() {
      for (const m of made) {
        release(m);
        m.map?.dispose();
        m.dispose();
      }
      const drop = (o: Object3D) => o.traverse((q) => (q as Mesh).geometry?.dispose());
      Object.values(models).forEach((m) => drop(m.group));
      gloves?.forEach((g) => { g.skins.forEach(drop); drop(g.cuff); });
      drop(view);
      view.removeFromParent();
    },
  };

  return {
    on,
    view,
    /** หยิบ/สวม หรือเก็บ */
    set(id: ToolId, v: boolean) {
      if (v) build(id);
      on[id] = v;
      if (!v) using.delete(id);
      const hand = sides.find((q) => HAND[q.s].includes(id));
      if (hand && v) {
        if (hand.id !== id) level[sides.indexOf(hand)].use = 0;
        hand.id = id;
      }
      if (id === 'gloves') gloves?.forEach((g) => { g.cuff.visible = v; g.skins.forEach((m) => { m.visible = v; }); });
      else if (!hand) {
        if (models[id]) models[id]!.group.visible = v;
        if (id === 'goggles') spectacles.forEach((m) => { m.visible = !v; }); // ครอบตาสวมแทนแว่นสายตา
      }
    },
    use(id: ToolId, v: boolean) { if (v) using.add(id); else using.delete(id); },
    /** มุมก้มของลำแสงไฟฉาย (เรเดียน) ตามทิศที่ผู้เล่นมอง */
    aim(down: number) { pitch = down; },
    /** ปลายไขควงวัดไฟแตะส่วนที่มีแรงดันอยู่หรือไม่ */
    live(v: boolean) { live = v ? 1 : 0; },
    /** จุดกำเนิดและทิศลำแสงของไฟฉายในพิกัดโลก คืน false เมื่อดับ */
    beam(from: Vector3, to: Vector3) {
      const k = sides.findIndex((q) => q.id === 'torch'), model = models.torch as ReturnType<typeof buildTorch> | undefined;
      if (!model || k < 0 || !using.has('torch') || level[k].hold < 0.35) return false;
      const tool = view.visible ? arms.torch?.tool : model.group;
      if (!tool) return false;
      tool.updateWorldMatrix(true, false);
      tool.localToWorld(from.copy(model.lens));
      if (view.visible) to.set(0, 0, -1).applyQuaternion(view.quaternion); // มองจากสายตา: ส่องกลางจอ
      else to.set(0, 1, 0).transformDirection(tool.matrixWorld);
      return true;
    },
    /** ค่าบนจอแคลมป์มิเตอร์ */
    reading(text: string) { (models.clamp as ReturnType<typeof buildClamp> | undefined)?.show(text); },
    /** มุมมองจากสายตา: วางมือและเครื่องมือไว้หน้ากล้อง */
    look(camera: PerspectiveCamera, show: boolean) {
      view.visible = show && level.some((l, k) => l.hold > 0.05 && models[sides[k].id]);
      if (!view.visible) return;
      camera.updateMatrixWorld();
      camera.matrixWorld.decompose(view.position, view.quaternion, view.scale);
      const narrow = camera.aspect < 1, depth = narrow ? 0.62 : 0.46, half = depth * Math.tan((camera.fov * Math.PI) / 360), wide = half * camera.aspect;
      level.forEach((l, k) => {
        const side = sides[k], x = side.z, model = models[side.id]; // ในกล้อง ขวา = +x
        for (const id of HAND[side.s]) if (arms[id]) arms[id]!.group.visible = false;
        if (!model || l.hold < 0.05) return;
        const { group } = firstPerson(k), u = l.use * l.use * (3 - 2 * l.use), drop = (1 - l.hold) * 0.3;
        group.visible = true;
        const bob = Math.sin(time * 9 + k) * 0.005 * sway, rest0 = Math.min(wide * 0.56, 0.24);
        const h: Hold = {
          at: V(x * (rest0 + (Math.min(rest0, 0.07) - rest0) * u), -half * 0.42 + half * 0.2 * u - drop + bob, -depth + 0.05 * u),
          face: V(-x * 0.22 * (1 - u), 0.14, 1), up: V(-x * 0.16 * (1 - u), 1, -0.16),
        };
        if (model.tilt) {
          // ชี้ไปข้างหน้าเข้าหากลางจอ
          h.at.set(x * rest0 * (0.95 - 0.35 * u), -half * 0.55 + half * 0.15 * u - drop + bob, -depth * (0.82 + 0.08 * u));
          h.up.set(-x * (0.3 - 0.1 * u), 0.42, -1);
          h.face.set(x * 0.35, 1, 0.3);
        }
        handTurn(h, side.z, group.quaternion, model.tilt);
        group.position.copy(h.at).sub(seat(model, side).multiplyScalar(0.01).applyQuaternion(group.quaternion));
      });
    },
  };
}
export type Gear = ReturnType<typeof createGear>;
