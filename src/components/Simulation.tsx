'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { PerspectiveCamera } from 'three';
import { readAvatar, type AvatarInfo } from '@/avatars/catalog';
import { createRig, loadAvatar } from '@/avatars/rig';
import { createSimulation } from '@/sim/createSimulation';

type Sim = ReturnType<typeof createSimulation>;

/** สิ่งที่ UI นอก canvas สั่งฉากได้ */
export type SimHandle = {
  /** เปลี่ยนมุมมองขณะเปิด/ปิดหน้าต่างเลือกตัวละคร */
  pickView(on: boolean): void;
  /** เปลี่ยนตัวละคร แล้วเริ่มเดินถ้า walk เป็น true */
  wear(avatar: AvatarInfo, walk: boolean): Promise<void>;
};

/** เชื่อมฉาก TOC-RST เข้ากับ renderer, scene, camera และ render loop ของ React Three Fiber */
export function Simulation({ onReady }: { onReady: (sim: SimHandle) => void }) {
  const renderer = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const sim = useRef<Sim | null>(null);

  useEffect(() => {
    const canvas = renderer.domElement;
    canvas.id = 'view';
    canvas.tabIndex = 0;

    // รอให้ข้อความ "กำลังโหลด" ขึ้นจอก่อน เพราะการสร้างฉากใช้ main thread หลายวินาที
    let cancelled = false;
    const timer = setTimeout(() => {
      const created = createSimulation({ renderer, scene, camera });
      sim.current = created;

      let latest = 0; // เลือกซ้อนกันระหว่างโหลด: ใช้ตัวล่าสุดเท่านั้น
      const wear = async (avatar: AvatarInfo, walk: boolean) => {
        const turn = ++latest;
        try {
          const assets = await loadAvatar(avatar);
          if (cancelled || turn !== latest) return;
          created.setAvatar(createRig(assets));
          if (walk) created.startWalk();
        } catch (error) {
          console.error('โหลดตัวละครไม่สำเร็จ ใช้มุมมองคนยืนแบบเดิมแทน', error);
        }
      };
      onReady({ pickView: created.pickView, wear });

      const saved = readAvatar();
      if (saved) void wear(saved, new URLSearchParams(window.location.search).has('walk'));
    }, 50);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      sim.current?.dispose();
      sim.current = null;
    };
  }, [renderer, scene, camera, onReady]);

  useEffect(() => {
    sim.current?.resized();
  }, [size]);

  // priority 1 = ปิดการ render อัตโนมัติของ R3F: frame() วาดเองเฉพาะเมื่อภาพเปลี่ยน
  useFrame(() => sim.current?.frame(performance.now()), 1);

  return null;
}
