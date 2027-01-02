import { useEffect, useState, type ReactNode } from 'react';

/** กลุ่มปุ่มในแถบเมนู พร้อมชื่อกลุ่ม (data-en: ข้อความที่สลับเมื่อเปลี่ยนภาษา) */
function Group({ id, th, en, children }: { id: string; th: string; en: string; children: ReactNode }) {
  return (
    <div className="grp" id={id} role="group" aria-labelledby={`${id}L`}>
      <div className="lbl"><span id={`${id}L`} data-en={en}>{th}</span></div>
      <div className="btns">{children}</div>
    </div>
  );
}

const FOLD_KEY = 'tr3d-menu-folded';

/** ปุ่มพับ/กางแถบเมนู (จอกว้างเท่านั้น จอเล็กใช้ปุ่มแซนวิช) จำสถานะไว้ในเบราว์เซอร์ */
function FoldButton() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try { if (localStorage.getItem(FOLD_KEY) === '1') setOpen(false); } catch { /* อ่านไม่ได้: กางไว้ */ }
  }, []);

  const toggle = () => {
    setOpen(!open);
    try { localStorage.setItem(FOLD_KEY, open ? '1' : '0'); } catch { /* บันทึกไม่ได้: พับเฉพาะครั้งนี้ */ }
  };

  return (
    <button className="fold" id="bFold" type="button" aria-expanded={open} onClick={toggle}>
      <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5L6 6l4.5-4.5"/></svg>
      <span data-en="Menu">เมนู</span>
    </button>
  );
}

/** เมนูมุมมอง */
export function ViewMenu({ onCharacters, onTools }: { onCharacters: () => void; onTools: () => void }) {
  return (
    <>
      <button className="burger" id="bMenu" type="button" aria-expanded="false" aria-controls="menu" aria-label="เมนู">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path className="m" d="M4 6h16M4 12h16M4 18h16"/><path className="x" d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
      <nav className="bar" id="menu" aria-label="มุมมอง">
        <FoldButton />
        <div className="row">
          <Group id="gView" th="มุมมอง" en="Views">
            <button id="bFront" type="button" data-en="TOC-RST front">หน้า TOC-RST</button>
            <button id="bOffice" type="button" data-en="Office window">ห้องทำงาน</button>
            <button id="bCC" type="button" data-en="Call Center">ตึก Call Center</button>
            <button id="bSky" type="button" data-en="Sun / Moon">ดวงอาทิตย์/จันทร์</button>
          </Group>
          <Group id="gMsc" th="อาคาร MSC" en="MSC Building">
            <button id="bMsc" type="button" aria-pressed="false" data-en="Floor 1">ชั้น 1</button>
            <button id="bF2" type="button" aria-pressed="false" data-en="Floor 2">ชั้น 2</button>
            <button id="bF3" type="button" aria-pressed="false" data-en="Floor 3">ชั้น 3</button>
            <button id="bF4" type="button" aria-pressed="false" data-en="Floor 4">ชั้น 4</button>
          </Group>
          <Group id="gTool" th="เครื่องมือ" en="Tools">
            <button id="bFence" type="button" aria-pressed="true" data-en="Show fence">แสดงรั้ว</button>
            <button id="bGate" type="button">เปิดประตู</button>
            <button id="bChar" type="button" aria-haspopup="dialog" data-en="Character" onClick={onCharacters}>เลือกตัวละคร</button>
            <button id="bGear" type="button" data-en="Pick tools" onClick={onTools}>หยิบเครื่องมือ</button>
            <button id="bLang" type="button"></button>
          </Group>
        </div>
        <div className="row">
          <Group id="gTr" th="หม้อแปลง" en="Transformers">
            <button id="bHome" type="button" data-en="Overview">ภาพรวม</button>
            <div className="trs" id="trs"></div>
          </Group>
          <Group id="gGen" th="เครื่องกำเนิดไฟฟ้า" en="Generators">
            <div className="trs" id="gns"></div>
            <button id="bGen" type="button" aria-pressed="false" data-en="Room view">ภายในห้อง</button>
            <button id="bRun" type="button" aria-pressed="false">เดินเครื่อง</button>
          </Group>
        </div>
      </nav>
    </>
  );
}

/** เข็มทิศ สภาพอากาศ และมุมมองคนยืน */
export function Tools() {
  return (
    <>
      <button className="compass" id="compass" type="button" title="เข็มทิศ: คลิกเพื่อหันทิศเหนือขึ้นด้านบน" aria-label="เข็มทิศ">
        <svg viewBox="-50 -50 100 100" aria-hidden="true">
          <circle r="48.5" fill="none" stroke="#4d7ba6" strokeWidth="1.5"/>
          <circle r="45" fill="none" stroke="#46d9d0" strokeWidth="3" pathLength="360" strokeDasharray="50 40" strokeDashoffset="-20"/>
          <g id="cRose">
            <g stroke="#7cc4f5" strokeWidth="1.5">
              <line y1="-48" y2="-43"/><line y1="43" y2="48"/><line x1="-48" x2="-43"/><line x1="43" x2="48"/>
            </g>
            <polygon points="0,-30 6,0 0,4 -6,0" fill="#ff5470"/>
            <polygon points="0,30 6,0 0,-4 -6,0" fill="#7f9cb8"/>
            <circle r="3" fill="#081422"/>
          </g>
          <text className="n" id="cN">N</text><text id="cE">E</text><text id="cS">S</text><text id="cW">W</text>
        </svg>
      </button>
      <button className="wx" id="wx" type="button" hidden></button>
      <button className="peg" id="peg" type="button" aria-pressed="false"><svg viewBox="0 0 24 32" aria-hidden="true"><circle cx="12" cy="6" r="4.3" fill="#f2b01e" stroke="#8a5a00" strokeWidth="1.2"/><path d="M6 13q0-3 3-3h6q3 0 3 3v7h-2.4v10h-3v-7h-1.2v7h-3V20H6z" fill="#f2b01e" stroke="#8a5a00" strokeWidth="1.2" strokeLinejoin="round"/></svg></button>
      <div className="pegf" id="pegf" hidden><svg viewBox="0 0 24 32" aria-hidden="true"><circle cx="12" cy="6" r="4.3" fill="#f2b01e" stroke="#8a5a00" strokeWidth="1.2"/><path d="M6 13q0-3 3-3h6q3 0 3 3v7h-2.4v10h-3v-7h-1.2v7h-3V20H6z" fill="#f2b01e" stroke="#8a5a00" strokeWidth="1.2" strokeLinejoin="round"/></svg></div>
      <button className="svx" id="svx" type="button" hidden></button>
    </>
  );
}
