'use client';

import { useEffect, useImperativeHandle, useState, type Ref } from 'react';
import styles from './LoadingScreen.module.css';

export type LoadingHandle = {
  /** ความคืบหน้าของการสร้างฉาก 0–1 (1 = พร้อมใช้งาน หน้าโหลดจางออก) */
  set(done: number): void;
};

// ช่วงแรกคือดาวน์โหลดโค้ดของฉาก ที่เหลือเป็นความคืบหน้าจริงจาก createSimulation()
const DOWNLOAD = 8;
const STAGES: [from: number, th: string, en: string][] = [
  [0, 'กำลังดาวน์โหลดข้อมูล', 'Downloading'],
  [DOWNLOAD, 'กำลังสร้างโมเดลอาคารและอุปกรณ์', 'Building the site model'],
  [56, 'กำลังเตรียมแสงและพื้นผิว', 'Preparing lighting and materials'],
  [78, 'กำลังวาดฉาก', 'Rendering the scene'],
  [100, 'พร้อมใช้งาน', 'Ready'],
];

/** หน้าโหลดเต็มจอพร้อมแถบความคืบหน้า แสดงตั้งแต่ HTML แรกจนภาพแรกของฉากพร้อม */
export function LoadingScreen({ ref }: { ref: Ref<LoadingHandle> }) {
  const [percent, setPercent] = useState(0);
  const [gone, setGone] = useState(false);
  const done = percent >= 100;

  useImperativeHandle(ref, () => ({
    set: (v) => setPercent((p) => Math.max(p, v >= 1 ? 100 : Math.min(99, Math.round(DOWNLOAD + v * (100 - DOWNLOAD))))),
  }), []);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setGone(true), 900); // หลังจางออกใน CSS จบ
    return () => clearTimeout(timer);
  }, [done]);

  if (gone) return null;
  const [, th, en] = STAGES.findLast(([from]) => percent >= from)!;

  return (
    <div className={styles.screen} data-done={done || undefined}>
      <div className={styles.panel}>
        <p className={styles.name}>TOC-RST</p>
        <p className={styles.sub}>ระบบจำลอง 3 มิติ<span lang="en">3D System Simulation</span></p>
        <div className={styles.row}>
          <p className={styles.stage} role="status">{th}<span lang="en">{en}</span></p>
          <p className={styles.percent} aria-hidden="true">{percent}<small>%</small></p>
        </div>
        <div
          className={styles.track}
          role="progressbar"
          aria-label="ความคืบหน้าการโหลด / Loading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className={styles.fill} style={{ transform: `scaleX(${percent / 100})` }} />
        </div>
      </div>
    </div>
  );
}
