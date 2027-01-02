import Image from 'next/image';

const TOOLS = [
  ['clamp', 'แคลมป์มิเตอร์', 'Clamp meter'],
  ['radio', 'วิทยุสื่อสาร', 'Radio'],
  ['gloves', 'ถุงมือ Class 0', 'Class 0 gloves'],
  ['goggles', 'แว่นครอบตา', 'Goggles'],
  ['muffs', 'Earmuff', 'Earmuffs'],
  ['tester', 'ไขควงวัดไฟ', 'Voltage tester'],
  ['torch', 'ไฟฉาย', 'Flashlight'],
];

/** แถบเครื่องมือระหว่างเดิน: กดช่อง (หรือปุ่ม 1–7) เพื่อหยิบ/เก็บ createSimulation ผูกปุ่มผ่าน id */
export function Toolbelt() {
  return (
    <>
      <div className="lens" id="lens" hidden />
      <section className="belt" id="belt" aria-labelledby="beltL" hidden>
        <h2 className="sr" id="beltL" data-en="Tools">เครื่องมือ</h2>
        <div className="tip" id="beltTip" role="status" hidden />
        <div className="slots">
          {TOOLS.map(([id, th, en], i) => (
            <button key={id} className="slot" type="button" data-tool={id} aria-pressed="false">
              <Image src={`/avatars/tools/${id}.webp`} alt="" width={160} height={160} unoptimized />
              <kbd aria-hidden="true">{i + 1}</kbd>
              <span data-en={en}>{th}</span>
            </button>
          ))}
          <button className="slot use" id="beltUse" type="button" aria-pressed="false" disabled>
            <b id="beltUseT" />
            <kbd aria-hidden="true">F</kbd>
          </button>
        </div>
      </section>
    </>
  );
}
