/** เมนูมุมมอง */
export function ViewMenu({ onCharacters }: { onCharacters: () => void }) {
  return (
    <>
      <button className="burger" id="bMenu" type="button" aria-expanded="false" aria-controls="menu" aria-label="เมนู">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path className="m" d="M4 6h16M4 12h16M4 18h16"/><path className="x" d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
      <nav className="bar" id="menu" aria-label="มุมมอง">
        <div className="row">
          <button id="bHome" type="button" data-en="TR View">มุมมอง TR</button>
          <div className="trs" id="trs"></div>
          <button id="bFront" type="button" data-en="TOC-RST front view">มุมมองหน้า TOC-RST</button>
          <button id="bOffice" type="button" data-en="Office window">มองจากห้องทำงาน</button>
          <button id="bCC" type="button" data-en="Call Center window">มองจากตึก Call Center</button>
          <button id="bGen" type="button" aria-pressed="false" data-en="Generator room">ภายในห้อง Generator</button>
          <button id="bMsc" type="button" aria-pressed="false" data-en="MSC Building 1F">อาคาร MSC ชั้น 1</button>
          <button id="bF4" type="button" aria-pressed="false" data-en="MSC Building 4F">อาคาร MSC ชั้น 4</button>
        </div>
        <div className="row">
          <div className="trs" id="gns"></div>
          <button id="bRun" type="button" aria-pressed="false">เดินเครื่อง Generator</button>
          <button id="bSky" type="button" data-en="Sun / Moon">ดวงอาทิตย์/ดวงจันทร์</button>
          <button id="bFence" type="button" aria-pressed="true" data-en="Show fence">แสดงรั้ว</button>
          <button id="bGate" type="button">เปิดประตู</button>
          <button id="bChar" type="button" aria-haspopup="dialog" data-en="Choose character" onClick={onCharacters}>เลือกตัวละคร</button>
          <button id="bLang" type="button"></button>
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
          <circle r="46" fill="none" stroke="#8a929a" strokeWidth="1.5"/>
          <g id="cRose">
            <g stroke="#8a929a" strokeWidth="1.2">
              <line y1="-46" y2="-40"/><line y1="40" y2="46"/><line x1="-46" x2="-40"/><line x1="40" x2="46"/>
            </g>
            <polygon points="0,-30 6,0 0,4 -6,0" fill="#c62828"/>
            <polygon points="0,30 6,0 0,-4 -6,0" fill="#5b6570"/>
            <circle r="3" fill="#2b3440"/>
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
