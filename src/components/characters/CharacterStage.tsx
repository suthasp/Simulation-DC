'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import type { PerspectiveCamera } from 'three';
import type { AvatarInfo } from '@/avatars/catalog';
import { createRig, loadAvatar, type AvatarRig } from '@/avatars/rig';

type Pair = { body: AvatarRig; mirror: AvatarRig };
type Status = 'loading' | 'ready' | 'error';

function Avatar({ avatar, onStatus }: { avatar: AvatarInfo; onStatus: (s: Status) => void }) {
  const [pair, setPair] = useState<Pair | null>(null);
  const gl = useThree((s) => s.gl);
  const turn = useRef(0.18);
  const target = useRef(0.18);

  useEffect(() => {
    let cancelled = false;
    let made: Pair | null = null;
    onStatus('loading');
    loadAvatar(avatar).then(
      (assets) => {
        if (cancelled) return;
        // เงาสะท้อนบนพื้น = ตัวละครอีกชุดกลับหัว โปร่งแสง
        const mirror = createRig(assets);
        mirror.materials.forEach((m) => {
          m.transparent = true;
          m.opacity = 0.2;
        });
        made = { body: createRig(assets), mirror };
        setPair(made);
        onStatus('ready');
      },
      (error) => {
        console.error(error);
        if (!cancelled) onStatus('error');
      },
    );
    return () => {
      cancelled = true;
      setPair(null);
      made?.body.dispose();
      made?.mirror.dispose();
    };
  }, [avatar, onStatus]);

  // ลากซ้าย-ขวาเพื่อหมุนดูรอบตัว
  useEffect(() => {
    const el = gl.domElement;
    const move = (e: PointerEvent) => {
      if (e.buttons & 1) target.current += e.movementX * 0.011;
    };
    const down = (e: PointerEvent) => el.setPointerCapture(e.pointerId);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
    };
  }, [gl]);

  useFrame((_, delta) => {
    if (!pair) return;
    const dt = Math.min(delta, 0.1);
    turn.current += (target.current - turn.current) * Math.min(1, dt * 10);
    for (const rig of [pair.body, pair.mirror]) {
      rig.update(dt);
      rig.root.rotation.y = turn.current;
    }
  });

  if (!pair) return null;
  return (
    <>
      <primitive object={pair.body.root} dispose={null} />
      <group scale={[1, -1, 1]}>
        <primitive object={pair.mirror.root} dispose={null} />
      </group>
    </>
  );
}

/** จัดกล้องให้เห็นเต็มตัวทุกสัดส่วนจอ */
function Framing() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const { width, height } = useThree((s) => s.size);
  useEffect(() => {
    const distance = Math.max(5.6, (5.6 * 0.5) / (width / height));
    camera.position.set(0, 1.15, distance);
    camera.lookAt(0, 0.82, 0);
  }, [camera, width, height]);
  return null;
}

const CAMERA = { fov: 24, near: 0.1, far: 40 };
const GL = { alpha: true, antialias: true };
const DPR: [number, number] = [1, 2];

export default function CharacterStage(props: { avatar: AvatarInfo; onStatus: (s: Status) => void }) {
  return (
    // legacy ต้องตรงกับฉากหลัก: ColorManagement ของ three เป็นค่ารวมทั้งหน้า ถ้าต่างกันสีในฉากจะเพี้ยน
    <Canvas legacy camera={CAMERA} gl={GL} dpr={DPR}>
      <Framing />
      <hemisphereLight args={['#f2f6fa', '#6a6a62', 2.3]} />
      <directionalLight position={[2, 3, 4]} intensity={2.6} color="#ffe9d8" />
      <directionalLight position={[-3, 2.4, -2.5]} intensity={3.2} color="#a8cdf0" />
      <directionalLight position={[3, 1.5, -3]} intensity={2} color="#ffd9a8" />
      <Avatar {...props} />
    </Canvas>
  );
}
