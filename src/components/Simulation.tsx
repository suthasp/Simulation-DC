'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import type { PerspectiveCamera } from 'three';
import { readAvatar, type AvatarInfo } from '@/avatars/catalog';
import { createRig, loadAvatar } from '@/avatars/rig';
import { createSimulation } from '@/sim/createSimulation';

type Sim = ReturnType<typeof createSimulation> extends Generator<number, infer S, void> ? S : never;

/** พักให้เบราว์เซอร์วาดหน้าจอหนึ่งครั้ง (แท็บที่ซ่อนอยู่ไม่มีการวาด จึงแค่คืนคิวงาน) */
const paint = () => new Promise<void>((next) => {
  if (document.hidden) setTimeout(next);
  else requestAnimationFrame(() => setTimeout(next));
});

/** สิ่งที่ UI นอก canvas สั่งฉากได้ */
export type SimHandle = {
  /** เปลี่ยนมุมมองขณะเปิด/ปิดหน้าต่างเลือกตัวละคร */
  pickView(on: boolean): void;
  /** เปลี่ยนตัวละคร แล้วเริ่มเดินถ้า walk เป็น true */
  wear(avatar: AvatarInfo, walk: boolean): Promise<void>;
  /** เปิด/ปิดแถบเครื่องมือ (เริ่มเดินให้ถ้ายังไม่ได้เดิน) คืน false ถ้ายังไม่ได้เลือกตัวละคร */
  tools(): boolean;
};

export type SceneProps = {
  onReady: (sim: SimHandle) => void;
  /** ความคืบหน้าของการสร้างฉาก 0–1 */
  onProgress: (done: number) => void;
};

/** เชื่อมฉาก TOC-RST เข้ากับ renderer, scene, camera และ render loop ของ React Three Fiber */
export function Simulation({ onReady, onProgress }: SceneProps) {
  const renderer = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const sim = useRef<Sim | null>(null);
  const [failure, setFailure] = useState<{ error: unknown } | null>(null);
  if (failure) throw failure.error; // ให้ SceneBoundary แสดงข้อความแทนแถบโหลดที่ค้าง

  useEffect(() => {
    const canvas = renderer.domElement;
    canvas.id = 'view';
    canvas.tabIndex = 0;

    const life = new AbortController();
    const build = async () => {
      // การสร้างฉากใช้ main thread หลายวินาที: ทำทีละช่วงแล้วพักให้แถบโหลดขยับ
      const steps = createSimulation({ renderer, scene, camera, signal: life.signal });
      let step = steps.next();
      while (!step.done) {
        onProgress(step.value);
        await paint();
        if (life.signal.aborted) return;
        step = steps.next();
      }
      const created = step.value;
      created.frame(performance.now()); // ภาพแรกต้องอยู่บนจอก่อนเอาหน้าโหลดออก
      sim.current = created;

      let latest = 0; // เลือกซ้อนกันระหว่างโหลด: ใช้ตัวล่าสุดเท่านั้น
      const wear = async (avatar: AvatarInfo, walk: boolean) => {
        const turn = ++latest;
        try {
          const assets = await loadAvatar(avatar);
          if (life.signal.aborted || turn !== latest) return;
          created.setAvatar(createRig(assets));
          if (walk) created.startWalk();
        } catch (error) {
          console.error('โหลดตัวละครไม่สำเร็จ ใช้มุมมองคนยืนแบบเดิมแทน', error);
        }
      };
      onReady({ pickView: created.pickView, tools: created.tools, wear });

      const saved = readAvatar();
      if (saved) void wear(saved, new URLSearchParams(window.location.search).has('walk'));
    };
    const timer = setTimeout(() => {
      build().catch((error) => {
        if (!life.signal.aborted) setFailure({ error });
      });
    });

    return () => {
      clearTimeout(timer);
      life.abort();
      sim.current = null;
    };
  }, [renderer, scene, camera, onReady, onProgress]);

  useEffect(() => {
    sim.current?.resized();
  }, [size]);

  // priority 1 = ปิดการ render อัตโนมัติของ R3F: frame() วาดเองเฉพาะเมื่อภาพเปลี่ยน
  useFrame(() => sim.current?.frame(performance.now()), 1);

  return null;
}
