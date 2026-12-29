/** การ์ดข้อมูลหม้อแปลงและ Generator (createSimulation เติมค่าให้ผ่าน id) */
export function InfoCards() {
  return (
    <>
      <aside className="card" id="card" aria-live="polite" hidden>
        <h2 id="cName"></h2>
        <dl>
          <dt data-en="Brand">ยี่ห้อ</dt><dd id="cBrand"></dd>
          <dt data-en="Rating">พิกัด</dt><dd id="cKva"></dd>
          <dt data-en="Max power">กำลังสูงสุด</dt><dd id="cKw"></dd>
          <dt data-en="Actual load">โหลดใช้งานจริง</dt><dd id="cLoad"></dd>
          <dt data-en="Voltage">แรงดัน</dt><dd>22 kV / 400 V</dd>
          <dt data-en="Supplies">จ่ายให้</dt><dd id="cMdb"></dd>
          <dt data-en="Temperature">อุณหภูมิ</dt><dd id="cTemp"></dd>
        </dl>
      </aside>

      <aside className="card" id="gcard" aria-live="polite" hidden>
        <h2 id="gName"></h2>
        <dl>
          <dt data-en="Brand">ยี่ห้อ</dt><dd id="gBrand"></dd>
          <dt data-en="Rating">พิกัด</dt><dd id="gKva"></dd>
          <dt data-en="Max power">กำลังสูงสุด</dt><dd id="gKw"></dd>
          <dt data-en="Actual load">โหลดใช้งานจริง</dt><dd id="gLoad"></dd>
          <dt data-en="Supplies">จ่ายให้</dt><dd id="gEmdb"></dd>
          <dt data-en="Backs up">สำรองให้</dt><dd id="gTr"></dd>
          <dt data-en="Voltage">แรงดัน</dt><dd>400 / 230 V</dd>
          <dt data-en="Location">ที่ตั้ง</dt><dd id="gLoc"></dd>
          <dt data-en="Status">สถานะ</dt><dd id="gStat"></dd>
        </dl>
      </aside>
    </>
  );
}
