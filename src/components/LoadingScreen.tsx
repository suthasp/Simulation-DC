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
        <p className={styles.name} lang="en">Data Center Operation</p>
        <p className={styles.sub}>ระบบจำลอง 3 มิติ<span lang="en">3D System Simulation</span></p>
        <div className={styles.head} aria-hidden="true">
          {/* เส้นตกแต่งเหนือแถบ: ขีดประสองข้างและกรอบคางหมูครอบคำว่า LOADING */}
          <svg viewBox="0 0 560 44" fill="none" stroke="currentColor">
            <path d="M150 31H190L212 9H348L370 31H410" strokeWidth="2" />
            <path d="M232 4H328" strokeWidth="4" />
            <path d="M58 31H88M98 31H140M420 31H462M472 31H502" strokeWidth="4" />
            <path d="M0 42V37H44M560 42V37H516" strokeWidth="2" />
          </svg>
          <span lang="en">LOADING</span>
        </div>
        <div
          className={styles.frame}
          role="progressbar"
          aria-label="ความคืบหน้าการโหลด / Loading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className={styles.track}>
            <div className={styles.fill} style={{ transform: `translateX(${percent - 100}%)` }} />
            {/* ตัวเลขเกาะปลายแถบ แต่ไม่หลุดขอบซ้ายตอนเริ่ม */}
            <div className={styles.percent} style={{ transform: `translateX(calc(max(${percent}%, 72px) - 100%))` }}>{percent} %</div>
          </div>
        </div>
        <p className={styles.stage} role="status">{th}<span lang="en">{en}</span></p>
      </div>
    </div>
  );
}
