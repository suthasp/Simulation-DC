'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { saveAvatar, type AvatarInfo } from '@/avatars/catalog';
import { Hud } from './Hud';
import { LoadingScreen, type LoadingHandle } from './LoadingScreen';
import type { SimHandle } from './Simulation';

// ฉาก 3 มิติใช้ WebGL / document จึงโหลดเฉพาะฝั่งเบราว์เซอร์
const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });
const CharacterDialog = dynamic(() => import('./characters/CharacterDialog'), { ssr: false });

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
  const loading = useRef<LoadingHandle | null>(null);
  const [picking, setPicking] = useState(false);
  const sim = useRef<SimHandle | null>(null);

  const openPicker = useCallback(() => {
    if (!sim.current) return; // ฉากยังโหลดไม่เสร็จ
    sim.current.pickView(true);
    setPicking(true);
  }, []);

  const openTools = useCallback(() => {
    if (sim.current && !sim.current.tools()) openPicker(); // ยังไม่มีตัวละคร: เลือกก่อน แล้วแถบเครื่องมือจะขึ้นตอนเริ่มเดิน
  }, [openPicker]);

  const onReady = useCallback((handle: SimHandle) => {
    sim.current = handle;
    loading.current?.set(1);
    // ลิงก์ /characters ส่งมาที่ /?characters: เปิดหน้าต่างให้เลย แล้วเอาออกจาก URL เพื่อไม่ให้เปิดซ้ำตอนรีเฟรช
    const url = new URL(window.location.href);
    if (!url.searchParams.has('characters')) return;
    url.searchParams.delete('characters');
    window.history.replaceState(null, '', url);
    openPicker();
  }, [openPicker]);

  const onProgress = useCallback((done: number) => loading.current?.set(done), []);

  const closePicker = useCallback(() => {
    flushSync(() => setPicking(false)); // ปิด dialog ก่อน ฉากจึงรับโฟกัสคีย์บอร์ดได้
    sim.current?.pickView(false);
  }, []);

  const start = useCallback((avatar: AvatarInfo) => {
    saveAvatar(avatar.id);
    setPicking(false);
    void sim.current?.wear(avatar, true);
  }, []);

  return (
    <SceneBoundary>
      <SceneCanvas onReady={onReady} onProgress={onProgress} />
      <Hud onCharacters={openPicker} onTools={openTools} />
      <LoadingScreen ref={loading} />
      {picking && <CharacterDialog onClose={closePicker} onStart={start} />}
    </SceneBoundary>
  );
}
