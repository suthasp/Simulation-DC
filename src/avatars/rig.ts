import {
  AnimationMixer, Box3, Group, type AnimationClip, type Mesh, type MeshStandardMaterial, type Object3D, type Quaternion,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { AvatarInfo } from './catalog';

type Assets = { model: Object3D; clips: AnimationClip[] };

/** ความเร็วของท่าเดินต้นฉบับ (ม./วินาที) ใช้ปรับจังหวะก้าวให้เท้าไม่ไถล */
export const WALK_SPEED = 1.36;

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, Promise<unknown>>();

function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  let p = cache.get(key) as Promise<T> | undefined;
  if (!p) {
    p = load();
    cache.set(key, p);
    p.catch(() => cache.delete(key)); // โหลดพลาด: ลองใหม่ได้
  }
  return p;
}

export const loadGlb = (path: string) => cached(path, () => loader.loadAsync(`/avatars/${path}.glb`));

export async function loadAvatar({ id, sex }: AvatarInfo): Promise<Assets> {
  const [model, clips] = await Promise.all([
    cached(id, async () => (await loader.loadAsync(`/avatars/models/${id}.glb`)).scene),
    cached(sex, async () => {
      const { animations } = await loader.loadAsync(`/avatars/models/anims-${sex}.glb`);
      // ตัวช่วยของ Rocketbox ที่ไม่ใช่กระดูก
      for (const c of animations) c.tracks = c.tracks.filter((t) => !t.name.startsWith('MotionExtraction'));
      return animations;
    }),
  ]);
  return { model, clips };
}

export type AvatarRig = {
  /** 1 หน่วย = 1 เมตร ฝ่าเท้าอยู่ที่ y = 0 หันหน้าไปทาง +z */
  root: Group;
  materials: MeshStandardMaterial[];
  /** ท่าตั้งต้นของกระดูกแต่ละท่อน ก่อนเล่นคลิป */
  rest: Map<Object3D, Quaternion>;
  /** ส่วนที่ปรับท่าทับคลิป (เครื่องมือในมือ) */
  overlay: { before(): void; after(dt: number, speed: number): void; dispose(): void } | null;
  update(dt: number, speed?: number): void;
  dispose(): void;
};

export function createRig({ model, clips }: Assets): AvatarRig {
  const root = new Group();
  const body = clone(model);
  body.scale.setScalar(0.01); // Rocketbox ใช้หน่วยเซนติเมตร
  root.add(body);

  const materials: MeshStandardMaterial[] = [];
  body.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false; // กรอบของ skinned mesh ไม่ขยับตามท่าทาง
    mesh.material = (mesh.material as MeshStandardMaterial).clone();
    materials.push(mesh.material as MeshStandardMaterial);
  });

  const rest = new Map<Object3D, Quaternion>();
  body.traverse((o) => rest.set(o, o.quaternion.clone()));

  const mixer = new AnimationMixer(body);
  const [idle, walk] = ['idle', 'walk'].map((name) => mixer.clipAction(clips.find((c) => c.name === name)!).play());
  walk.setEffectiveWeight(0);
  mixer.update(0);

  // ความยาวขาแต่ละตัวไม่เท่ากัน จึงวัดจากท่ายืนจริงแล้วเลื่อนให้เท้าแตะพื้นพอดี
  root.updateMatrixWorld(true);
  body.position.y = -new Box3().setFromObject(body, true).min.y;

  let blend = 0;
  const rig: AvatarRig = {
    root,
    materials,
    rest,
    overlay: null,
    update(dt, speed = 0) {
      blend += ((speed > 0.05 ? 1 : 0) - blend) * Math.min(1, dt * 9);
      idle.setEffectiveWeight(1 - blend);
      walk.setEffectiveWeight(blend);
      walk.setEffectiveTimeScale(speed > 0.05 ? speed / WALK_SPEED : 1);
      rig.overlay?.before();
      mixer.update(dt);
      rig.overlay?.after(dt, speed);
    },
    dispose() {
      rig.overlay?.dispose();
      mixer.stopAllAction();
      mixer.uncacheRoot(body);
      materials.forEach((m) => m.dispose());
      root.removeFromParent();
    },
  };
  return rig;
}
