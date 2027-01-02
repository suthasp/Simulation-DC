import {
  AnimationMixer, Box3, CanvasTexture, CircleGeometry, Frustum, Group, Matrix4, Mesh, MeshBasicMaterial, Quaternion,
  Sphere, Vector3,
  type AnimationAction, type AnimationClip, type Camera, type MeshStandardMaterial, type Object3D, type Scene, type SkinnedMesh,
} from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGlb, WALK_SPEED } from './rig';

/**
 * คนในฉาก: โค้ดของฉากยังเป็นตัวกำหนดตำแหน่ง ทิศ และท่าแขน (ผ่าน node/arms ของหุ่นเดิม)
 * ส่วนนี้สวมโมเดล Rocketbox ทับ โหลดและขยับเฉพาะคนที่อยู่ในระยะและในมุมกล้อง
 */
export type Folk = {
  /** จุดยืนของคน: y = 0 คือพื้น หันหน้าไปทาง +z */
  node: Object3D;
  /** ชื่อไฟล์ใน public/avatars/crowd/ */
  id: string;
  clip?: 'idle' | 'sit' | 'chair' | 'talk' | 'listen';
  /** ความสูงเบาะและพื้นวางเท้า (ม. จาก node) สำหรับคนนั่ง */
  seat?: number;
  foot?: number;
  /** หุ่นเดิมที่ต้องซ่อน (ค่าเริ่มต้น = ทุกชิ้นใน node ยกเว้นของที่ถือ) */
  body?: Object3D;
  /** แขนของหุ่นเดิม: มุมหมุนที่ไหล่ใช้เป็นทิศของแขน ข้างขวาอยู่ที่ x < 0 */
  arms?: Object3D[];
  elbows?: Object3D[];
  /** ศีรษะของหุ่นเดิม: มุมหันและก้ม (y, x) บวกเพิ่มจากท่าของคลิป */
  head?: Object3D;
  /** ท่าพักของแขนเมื่อไม่หมุน: ห้อยลง หรืองอศอกยื่นมือมาข้างหน้า */
  rest?: 'down' | 'forward';
  /** จุดที่ข้อมือไปจับ [ขวา, ซ้าย] ในพิกัดของ node */
  hands?: [number, number, number][];
  /** หมวก/หูฟังที่ติดไปกับศีรษะ: จุดกำเนิด = ข้อต่อศีรษะ แกนเดียวกับ node */
  hat?: Object3D;
  /** ปรับ shader เฉพาะที่ (แสงในห้อง) แทนไฟถนน */
  patch?: MeshStandardMaterial['onBeforeCompile'];
  order?: number;
};

type Options = {
  scene: Scene;
  folk: Folk[];
  prepare: (m: MeshStandardMaterial, patch?: Folk['patch']) => void;
  release: (m: MeshStandardMaterial) => void;
  /** ส่วนของอาคารที่ถูกตัดออกเพื่อดูภายใน: คนตรงนั้นต้องหายไปด้วย */
  clipped: (p: Vector3) => boolean;
  changed: () => void;
};

export type Limb = { up: Object3D; low: Object3D; end: Object3D };
type Prop = { obj: Object3D; right: boolean; grip: boolean };
type Rig = {
  root: Group;
  body: Object3D;
  mixer: AnimationMixer;
  pose: AnimationAction;
  walk: AnimationAction;
  arms: Limb[]; // [ขวา, ซ้าย]
  legs: Limb[];
  head: Object3D;
  /** กระดูกที่ถูกปรับทับ พร้อมค่าจากคลิปล่าสุด */
  touched: Map<Object3D, Quaternion>;
};
type Person = Folk & {
  i: number;
  rig: Rig | null;
  state: 'idle' | 'loading' | 'ready' | 'failed';
  parts: Mesh[];
  props: Prop[];
  pos: Vector3;
  seen: boolean;
  speed: number;
  blend: number;
  wait: number;
};

const RANGE = 130; // ไกลกว่านี้คนสูงไม่ถึง 15 พิกเซล
const DOWN = new Vector3(0, -1, 0);
const v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), dir = new Vector3(), fore = new Vector3(), target = new Vector3(), pole = new Vector3();
const q1 = new Quaternion(), q2 = new Quaternion(), qFoot = new Quaternion(), noTurn = new Quaternion();
const m1 = new Matrix4();
const at = (o: Object3D, out: Vector3) => out.setFromMatrixPosition(o.matrixWorld);

/** หมุนกระดูก b ให้ชี้จากข้อของมันไปยังข้อ c ในทิศ d (พิกัดโลก) ตามน้ำหนัก w */
function aim(r: Pick<Rig, 'touched'>, b: Object3D, c: Object3D, d: Vector3, w = 1) {
  if (!r.touched.has(b)) r.touched.set(b, b.quaternion.clone());
  q1.setFromUnitVectors(at(c, v1).sub(at(b, v2)).normalize(), d);
  if (w < 1) q1.slerp(noTurn, 1 - w);
  b.parent!.getWorldQuaternion(q2);
  b.quaternion.premultiply(q2).premultiply(q1).premultiply(q2.invert());
  b.updateMatrixWorld(true);
}

/** IK สองท่อน: ให้ปลาย (ข้อมือ/ข้อเท้า) ไปถึง goal โดยข้อกลางงอไปทาง bend */
export function reach(r: Pick<Rig, 'touched'>, l: Limb, goal: Vector3, bend: Vector3) {
  const a = at(l.up, v1).distanceTo(at(l.low, v2)), b = v2.distanceTo(at(l.end, v3));
  const from = v1.clone(), to = goal.clone().sub(from), d = Math.min(to.length(), (a + b) * 0.995);
  to.normalize();
  const cos = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  const side = bend.clone().addScaledVector(to, -bend.dot(to)).normalize();
  const mid = to.clone().multiplyScalar(a * cos).addScaledVector(side, a * Math.sqrt(1 - cos * cos)).add(from);
  const end = from.addScaledVector(to, d);
  aim(r, l.up, l.low, mid.clone().sub(at(l.up, v1)).normalize());
  aim(r, l.low, l.end, end.sub(at(l.low, v1)).normalize());
}

export function createCrowd({ scene, folk, prepare, release, clipped, changed }: Options) {
  const layer = new Group(), frustum = new Frustum(), ball = new Sphere(undefined, 1.3);
  const materials = new Map<string, MeshStandardMaterial>(), patchIds = new Map<unknown, number>([[undefined, 0]]);
  const soles = new Map<string, number>(); // ระยะจากจุดอ้างอิงโมเดลถึงฝ่าเท้า วัดครั้งเดียวต่อโมเดล
  let disposed = false, tick = 0;
  scene.add(layer);

  const spot = document.createElement('canvas');
  spot.width = spot.height = 64;
  const c = spot.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,.5)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  const shadowGeometry = new CircleGeometry(0.4, 20).rotateX(-Math.PI / 2);
  const shadowMaterial = new MeshBasicMaterial({
    map: new CanvasTexture(spot), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4,
  });

  const people: Person[] = folk.map((f, i) => {
    const parts: Mesh[] = [], props: Prop[] = [];
    const visit = (o: Object3D) => {
      if (o.userData.carry) {
        props.push({ obj: o, right: (o.parent?.position.x ?? 0) < 0, grip: o.userData.carry === 'grip' });
        o.updateMatrix();
        o.matrixAutoUpdate = false;
        o.children.forEach((m) => { m.visible = false; });
        return;
      }
      if (o.userData.keep) return;
      if ((o as Mesh).isMesh) {
        parts.push(o as Mesh);
        o.visible = false; // หุ่นเดิมแสดงเฉพาะเมื่อโหลดโมเดลไม่ได้
      }
      o.children.forEach(visit);
    };
    visit(f.body ?? f.node);
    // หุ่นที่ไม่มีแขนให้ขยับแต่ต้องยื่นมือมาข้างหน้า: ใช้แขนนิ่งแทน
    const arms = f.arms ?? (f.rest === 'forward' ? [-0.22, 0.22].map((x) => {
      const arm = new Group();
      arm.position.x = x;
      return arm;
    }) : undefined);
    return { ...f, arms, i, rig: null, state: 'idle', parts, props, pos: new Vector3(NaN), seen: false, speed: 0, blend: 0, wait: 0 };
  });

  const showProps = (p: Person, on: boolean) => p.props.forEach(({ obj }) => obj.children.forEach((m) => { m.visible = on; }));

  function materialFor(p: Person, m: MeshStandardMaterial) {
    if (!patchIds.has(p.patch)) patchIds.set(p.patch, patchIds.size);
    const key = `${p.id}|${m.name}|${patchIds.get(p.patch)}`;
    let made = materials.get(key);
    if (!made) {
      made = m.clone();
      prepare(made, p.patch);
      materials.set(key, made);
    }
    return made;
  }

  function build(p: Person, model: Object3D, clips: AnimationClip[]): Rig {
    const root = new Group(), body = clone(model), bone = (n: string) => body.getObjectByName(`Bip01_${n}`)!;
    body.scale.setScalar(0.01);
    root.add(body);
    root.matrixAutoUpdate = false;
    body.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      mesh.renderOrder = p.order ?? 0;
      mesh.material = materialFor(p, mesh.material as MeshStandardMaterial);
    });
    const mixer = new AnimationMixer(body), clip = (n: string) => clips.find((a) => a.name === n)!;
    // ท่านิ้วมือคงที่ตลอด จึงตั้งครั้งเดียวแทนการเล่นทุกเฟรม
    for (const t of clip('hands').tracks) body.getObjectByName(t.name.split('.')[0])?.quaternion.fromArray(t.values);
    const walk = mixer.clipAction(clip('walk')).play(), pose = mixer.clipAction(clip(p.clip ?? 'idle')).play();
    walk.setEffectiveWeight(0);
    pose.time = ((p.i * 0.618) % 1) * pose.getClip().duration; // คนที่ใช้คลิปเดียวกันไม่ขยับพร้อมกัน
    mixer.update(0);
    root.updateMatrixWorld(true);
    if (p.seat !== undefined) body.position.y = p.seat + 0.11 - at(bone('Pelvis'), v1).y;
    else {
      if (!soles.has(p.id)) soles.set(p.id, new Box3().setFromObject(body, true).min.y);
      body.position.y = -soles.get(p.id)!;
      const shadow = new Mesh(shadowGeometry, shadowMaterial);
      shadow.position.y = 0.02;
      shadow.renderOrder = p.order ?? 0;
      root.add(shadow);
    }
    if (p.hat) {
      root.updateMatrixWorld(true);
      at(bone('Head'), p.hat.position);
      root.add(p.hat);
      p.hat.updateMatrixWorld(true);
      bone('Head').attach(p.hat);
    }
    const limb = (s: string, a: string, b: string, e: string) => ({ up: bone(`${s}_${a}`), low: bone(`${s}_${b}`), end: bone(`${s}_${e}`) });
    return {
      root, body, mixer, pose, walk, touched: new Map(),
      arms: ['R', 'L'].map((s) => limb(s, 'UpperArm', 'Forearm', 'Hand')),
      head: bone('Head'),
      legs: ['R', 'L'].map((s) => limb(s, 'Thigh', 'Calf', 'Foot')),
    };
  }

  async function load(p: Person) {
    p.state = 'loading';
    try {
      const [model, anims] = await Promise.all([
        loadGlb(`crowd/${p.id}`), loadGlb(`crowd/anims-${/female/.test(p.id) ? 'f' : 'm'}`),
      ]);
      if (disposed) return;
      p.rig = build(p, model.scene, anims.animations);
      p.state = 'ready';
      p.parts.forEach((m) => m.removeFromParent());
    } catch (error) {
      if (disposed) return;
      console.error(`โหลดตัวละคร ${p.id} ไม่สำเร็จ ใช้หุ่นแบบเดิมแทน`, error);
      p.state = 'failed';
      p.parts.forEach((m) => { m.visible = true; });
      showProps(p, true);
    }
    changed();
  }

  /** ทิศแขนจากหุ่นเดิม: ยิ่งแขนหมุนออกจากท่าพักมาก ยิ่งแทนท่าของคลิปมาก */
  function driveArms(p: Person, r: Rig) {
    p.arms?.forEach((arm, k) => {
      const right = arm.position.x < 0, s = right ? -1 : 1, l = r.arms[right ? 0 : 1];
      let w = 1;
      if (p.rest === 'forward') {
        dir.set(s * 0.04, -0.25, 0.12).normalize().applyQuaternion(arm.quaternion);
        fore.set(s * -0.14, 0.02, 0.24).normalize().applyQuaternion(arm.quaternion);
      } else {
        dir.copy(DOWN).applyQuaternion(arm.quaternion);
        const angle = dir.angleTo(DOWN), t = Math.min(1, Math.max(0, (angle - 0.12) / 0.4));
        w = t * t * (3 - 2 * t);
        if (p.elbows) fore.copy(DOWN).applyQuaternion(p.elbows[k].quaternion).applyQuaternion(arm.quaternion);
        else fore.copy(dir).add(v1.set(0, 0.3, 0.25)).normalize();
      }
      if (w <= 0.01) return;
      aim(r, l.up, l.low, dir.transformDirection(p.node.matrixWorld), w);
      aim(r, l.low, l.end, fore.transformDirection(p.node.matrixWorld), w);
    });
  }

  function poseRig(p: Person, r: Rig, dt: number) {
    // mixer เขียนกระดูกเฉพาะเมื่อค่าในคลิปเปลี่ยน จึงต้องคืนค่าที่ปรับทับไว้ก่อน
    r.touched.forEach((q, b) => b.quaternion.copy(q));
    r.touched.clear();
    r.walk.setEffectiveWeight(p.blend);
    r.pose.setEffectiveWeight(1 - p.blend);
    r.walk.setEffectiveTimeScale(p.speed > 0.05 ? p.speed / WALK_SPEED : 1);
    r.mixer.update(dt);
    r.root.updateMatrixWorld(true);
    if (p.head && (p.head.rotation.x || p.head.rotation.y)) {
      r.touched.set(r.head, r.head.quaternion.clone());
      // หมุนรอบแกนของคนทั้งตัว ไม่ใช่แกนของกระดูกซึ่งเอียงตามโครง Rocketbox
      p.node.getWorldQuaternion(q1);
      q1.multiply(p.head.quaternion).multiply(p.node.getWorldQuaternion(q2).invert());
      r.head.parent!.getWorldQuaternion(q2);
      r.head.quaternion.premultiply(q2).premultiply(q1).premultiply(q2.invert());
      r.head.updateMatrixWorld(true);
    }
    if (p.blend < 0.5) driveArms(p, r);
    p.hands?.forEach((h, k) => {
      pole.set(k ? 0.5 : -0.5, -1, -0.3).transformDirection(p.node.matrixWorld);
      reach(r, r.arms[k], target.set(...h).applyMatrix4(p.node.matrixWorld), pole);
    });
    if (p.seat !== undefined) {
      const fix = (p.foot ?? 0) - r.body.position.y;
      if (Math.abs(fix) > 0.015) {
        pole.set(0, 0.6, 1).transformDirection(p.node.matrixWorld);
        for (const l of r.legs) {
          l.end.getWorldQuaternion(qFoot);
          const up = v3.set(0, fix, 0).transformDirection(p.node.matrixWorld).multiplyScalar(Math.abs(fix));
          reach(r, l, at(l.end, target).add(up), pole);
          r.touched.set(l.end, l.end.quaternion.clone());
          l.end.quaternion.copy(l.end.parent!.getWorldQuaternion(q2).invert()).multiply(qFoot);
          l.end.updateMatrixWorld(true);
        }
      }
    }
    for (const { obj, right, grip } of p.props) {
      const l = r.arms[right ? 0 : 1];
      p.node.getWorldQuaternion(q2);
      at(l.end, v2);
      dir.copy(v2).sub(at(l.low, v1)).normalize();
      if (grip) q2.premultiply(q1.setFromUnitVectors(v1.copy(DOWN).applyQuaternion(q2), dir));
      m1.compose(v2.addScaledVector(dir, 0.08), q2, v3.set(1, 1, 1)); // กลางฝ่ามือ
      obj.parent!.updateWorldMatrix(true, false);
      obj.matrix.copy(obj.parent!.matrixWorld).invert().multiply(m1);
      obj.matrixWorldNeedsUpdate = true;
    }
  }

  const shown = (o: Object3D | null) => {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
  };

  return {
    people,
    /** animate = false: ผู้ใช้ปิดการเคลื่อนไหว จัดท่าครั้งเดียวแล้วค้างไว้ */
    step(dt: number, camera: Camera, animate: boolean) {
      tick++;
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(m1.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const eye = camera.getWorldPosition(new Vector3());
      for (const p of people) {
        p.node.updateWorldMatrix(true, false);
        at(p.node, v1);
        if (dt > 0 && p.seat === undefined) {
          const v = Number.isNaN(p.pos.x) ? 0 : Math.hypot(v1.x - p.pos.x, v1.z - p.pos.z) / dt;
          p.speed += ((v > 4 ? 0 : v) - p.speed) * Math.min(1, dt * 12); // เกิน 4 ม./วิ = ย้ายตำแหน่ง ไม่ใช่เดิน
          p.blend += ((p.speed > 0.25 ? 1 : 0) - p.blend) * Math.min(1, dt * 8);
        }
        p.pos.copy(v1);
        const far = eye.distanceTo(p.pos);
        ball.center.copy(p.pos).y += 0.9;
        const see = far < RANGE && shown(p.node) && frustum.intersectsSphere(ball) && !clipped(ball.center);
        if (see && p.state === 'idle') void load(p);
        const r = p.rig;
        if (!r) continue;
        if (!see) {
          if (p.seen) {
            layer.remove(r.root); // ถอดออกเพื่อไม่ต้องคำนวณกระดูก 81 ท่อนทุกเฟรม
            showProps(p, false);
            p.seen = false;
          }
          continue;
        }
        r.root.matrix.copy(p.node.matrixWorld);
        r.root.matrixWorldNeedsUpdate = true;
        p.wait += dt;
        const every = far < 30 ? 1 : far < 60 ? 2 : 4;
        if (!p.seen || (animate && (tick + p.i) % every === 0)) {
          if (!p.seen) {
            layer.add(r.root);
            showProps(p, true);
            p.seen = true;
          }
          poseRig(p, r, Math.min(p.wait, 0.25));
          p.wait = 0;
        }
      }
    },
    /** มีคนยืนขวางตรงจุดที่ผู้เล่นกำลังจะก้าวไปหรือไม่ */
    blocks(x: number, y: number, z: number, dx: number, dz: number) {
      return people.some(({ pos, node, state }) => {
        if (state !== 'ready' || Math.abs(pos.y - y) > 1.2) return false;
        const rx = pos.x - x, rz = pos.z - z;
        return Math.hypot(rx, rz) < 0.6 && rx * dx + rz * dz > 0 && shown(node);
      });
    },
    dispose() {
      disposed = true;
      for (const { rig } of people) {
        if (!rig) continue;
        rig.mixer.stopAllAction();
        rig.mixer.uncacheRoot(rig.body);
        rig.body.traverse((o) => (o as SkinnedMesh).skeleton?.dispose());
      }
      materials.forEach((m) => { release(m); m.dispose(); });
      shadowGeometry.dispose();
      shadowMaterial.map?.dispose();
      shadowMaterial.dispose();
      layer.removeFromParent();
    },
  };
}
