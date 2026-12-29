import { memo } from 'react';
import { ViewMenu, Tools } from './Controls';
import { Mantra, Nameplate } from './Dialogs';
import { InfoCards } from './InfoCards';

/**
 * UI ทับบนฉาก 3 มิติ: React วาดโครงครั้งเดียว แล้ว createSimulation() ผูกปุ่มและเติมข้อความผ่าน id
 * จึงต้องเป็น memo ที่ไม่มี state และรับเฉพาะ callback ที่ไม่เปลี่ยน ไม่ให้ React เขียนทับข้อความที่เปลี่ยนภาษาแล้ว
 */
export const Hud = memo(function Hud({ onCharacters }: { onCharacters: () => void }) {
  return (
    <>
      <div className="title">
        <h1 data-en="TOC-RST System Simulation">ระบบจำลอง TOC-RST</h1>
        <p className="mouse" data-en="Drag to rotate, scroll to zoom, click a transformer for a closer look">ลากเพื่อหมุน เลื่อนล้อเมาส์เพื่อซูม คลิกที่หม้อแปลงเพื่อดูใกล้ ๆ</p>
        <p className="touch" data-en="Drag to rotate, pinch to zoom, tap a transformer for a closer look">ลากเพื่อหมุน บีบนิ้วเพื่อซูม แตะหม้อแปลงเพื่อดูใกล้ ๆ</p>
      </div>
      <InfoCards />
      <Nameplate />
      <Mantra />
      <ViewMenu onCharacters={onCharacters} />
      <Tools />
    </>
  );
});
