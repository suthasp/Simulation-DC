'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useState, type ReactNode } from 'react';
import { Hud } from './Hud';

// ฉาก 3 มิติใช้ WebGL / document จึงโหลดเฉพาะฝั่งเบราว์เซอร์
const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

function Message({ children }: { children: ReactNode }) {
  return <div id="msg" role="status">{children}</div>;
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Message>
        แสดงโมเดล 3 มิติไม่ได้ กรุณารีเฟรชหน้า หรือใช้เบราว์เซอร์ที่รองรับ WebGL 2
        <br />
        The 3D model cannot be shown. Refresh the page or use a browser that supports WebGL 2.
      </Message>
    );
  }
}

export function Simulator() {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <SceneBoundary>
      <SceneCanvas onReady={onReady} />
      <Hud />
      {!ready && <Message>กำลังโหลดโมเดล 3 มิติ… / Loading 3D model…</Message>}
    </SceneBoundary>
  );
}
