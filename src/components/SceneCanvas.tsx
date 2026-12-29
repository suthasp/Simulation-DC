'use client';

import { Canvas } from '@react-three/fiber';
import { Simulation, type SimHandle } from './Simulation';

const CAMERA = { fov: 48, near: 0.1, far: 1800 };
const GL = { antialias: true, alpha: false };
const DPR: [number, number] = [1, 2];

export default function SceneCanvas({ onReady }: { onReady: (sim: SimHandle) => void }) {
  return (
    <div className="stage">
      {/* legacy = ปิด ColorManagement: สีในฉากแปลงเป็น linear เองแล้ว */}
      <Canvas legacy shadows="soft" camera={CAMERA} gl={GL} dpr={DPR}>
        <Simulation onReady={onReady} />
      </Canvas>
    </div>
  );
}
