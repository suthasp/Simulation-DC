import { memo } from 'react';
import { ViewMenu, Tools } from './Controls';
import { Mantra, Nameplate } from './Dialogs';
import { InfoCards } from './InfoCards';
import { Toolbelt } from './Toolbelt';

/**
 * UI ทับบนฉาก 3 มิติ: React วาดโครงครั้งเดียว แล้ว createSimulation() ผูกปุ่มและเติมข้อความผ่าน id
 * จึงต้องเป็น memo ที่ไม่มี state และรับเฉพาะ callback ที่ไม่เปลี่ยน ไม่ให้ React เขียนทับข้อความที่เปลี่ยนภาษาแล้ว
 */
export const Hud = memo(function Hud({ onCharacters, onTools }: { onCharacters: () => void; onTools: () => void }) {
  return (
    <>
      <div className="title">
        <h1 data-en="Data Center Operation">Data Center Operation</h1>
        <p className="mouse" data-en="Drag to rotate, scroll to zoom, click a transformer or generator for a closer look">ลากเพื่อหมุน เลื่อนล้อเมาส์เพื่อซูม คลิกที่หม้อแปลงหรือเครื่องกำเนิดไฟฟ้าเพื่อดูใกล้ ๆ</p>
        <p className="touch" data-en="Drag to rotate, pinch to zoom, tap a transformer or generator">ลากเพื่อหมุน บีบนิ้วเพื่อซูม แตะหม้อแปลงหรือเครื่องกำเนิดไฟฟ้าเพื่อดูใกล้ ๆ</p>
      </div>
      <InfoCards />
      <Nameplate />
      <Mantra />
      <Toolbelt />
      <ViewMenu onCharacters={onCharacters} onTools={onTools} />
      <Tools />
    </>
  );
});
