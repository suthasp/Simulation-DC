/** Nameplate หม้อแปลง */
export function Nameplate() {
  return (
    <>
      <aside className="np" id="np" role="dialog" aria-label="Nameplate หม้อแปลง" hidden>
        <button id="npX" type="button" aria-label="ปิด">✕</button>
        <div className="hd"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M20 3 37 20 20 37 3 20Z M20 10 30 20 20 30 10 20Z M12 14 28 26 M28 14 12 26" fill="none" stroke="#2b2a26" strokeWidth="2.5"/></svg>
          <div><b>Transformer</b><small>T.S. 384-2543</small></div></div>
        <table><tbody>
          <tr><td>Three phase</td><td>According to IEC 60076</td></tr>
          <tr><td>Frequency 50 <u>Hz</u></td><td>Type of cooling <i>ONAN</i></td></tr>
          <tr><td>Rate kVA <i>2000</i></td><td>Vector group <i><u>Dyn 11</u></i></td></tr>
          <tr><td>Pri.volt. <i>22000</i></td><td>Sec.volt. <i>400/230</i></td></tr>
          <tr><td>Pri.amp. <i>52.49</i></td><td>Sec.amp. <i>2886.75</i></td></tr>
          <tr><td>%Imped.at 75 °C <i id="npZ">5.60</i></td><td>Ambient temp. <i>40</i> °C</td></tr>
          <tr><td>Temp.rise:winding <i>65</i> °C</td><td>Top oil <i>60</i> °C</td></tr>
          <tr><td>Oil <i>1015</i> ℓ</td><td>Total wt. <i>4645</i> <u>kg</u></td></tr>
          <tr><td>Serial no. <i id="npS">FB200890</i></td><td>Date <i>2008</i> &nbsp; <i>10</i></td></tr>
        </tbody></table>
        <table><tbody>
          <tr><th style={{ width: '50%' }}>Connection diagram</th><th colSpan={2}>Vector diagram</th></tr>
          <tr><td rowSpan={2}><svg viewBox="0 0 220 120" aria-label="Connection diagram"><g fill="none" stroke="#2b2a26" strokeWidth="1.6" fontSize="9" fontFamily="Arial">
            <g id="npW"><path d="M8 18H20M20 10h50v16H20Z M80 10h40v16H80Z M70 18h10"/><text x="24" y="35" stroke="none" fill="#2b2a26">8 7 6 5 4 3 2 1</text><path d="M160 10h40v16h-40Z M150 18h10 M200 18h12"/><text x="160" y="35" stroke="none" fill="#2b2a26">1</text><text x="196" y="35" stroke="none" fill="#2b2a26">2</text></g>
            <use href="#npW" y="40"/><use href="#npW" y="80"/>
            <text x="0" y="22" stroke="none" fill="#2b2a26">A</text><text x="0" y="62" stroke="none" fill="#2b2a26">B</text><text x="0" y="102" stroke="none" fill="#2b2a26">C</text>
            <text x="214" y="22" stroke="none" fill="#2b2a26">a</text><text x="214" y="62" stroke="none" fill="#2b2a26">b</text><text x="214" y="102" stroke="none" fill="#2b2a26">c</text><text x="140" y="8" stroke="none" fill="#2b2a26">n</text>
            <path d="M150 18V98 M150 4V18"/></g></svg></td>
            <th>HV.side</th><th>LV.side</th></tr>
          <tr><td><svg viewBox="0 0 100 90" aria-label="HV delta"><g fill="none" stroke="#2b2a26" strokeWidth="2" fontSize="11" fontFamily="Arial"><path d="M50 14 84 74H16Z"/><path d="M50 14V36" strokeDasharray="3 3"/>
            <text x="46" y="10" stroke="none" fill="#2b2a26">A₂</text><text x="2" y="84" stroke="none" fill="#2b2a26">C₂</text><text x="84" y="84" stroke="none" fill="#2b2a26">B₂</text></g></svg></td>
            <td><svg viewBox="0 0 100 90" aria-label="LV star"><g fill="none" stroke="#2b2a26" strokeWidth="2" fontSize="11" fontFamily="Arial"><path d="M46 45 28 22 M46 45H86 M46 45 28 70"/>
            <text x="16" y="18" stroke="none" fill="#2b2a26">a₂</text><text x="86" y="42" stroke="none" fill="#2b2a26">b₂</text><text x="16" y="84" stroke="none" fill="#2b2a26">c₂</text><text x="34" y="49" stroke="none" fill="#2b2a26">n</text></g></svg></td></tr>
        </tbody></table>
        <table className="c"><tbody>
          <tr><th colSpan={3}>HV.side</th><th colSpan={2}>LV.side</th></tr>
          <tr><th>Pos.</th><th>Connect</th><th>Voltage</th><th>Terminal</th><th>Voltage</th></tr>
          <tr><td>1</td><td>5 – 4</td><td><i>23100</i></td><td rowSpan={3}><u>a</u> TO <u>b</u><br /><u>b</u> TO <u>c</u><br /><u>c</u> TO <u>a</u></td><td rowSpan={3}><i>400</i></td></tr>
          <tr><td>2</td><td>5 – 3</td><td><i>22550</i></td></tr>
          <tr><td>3</td><td>6 – 3</td><td><i>22000</i></td></tr>
          <tr><td>4</td><td>6 – 2</td><td><i>21450</i></td><td rowSpan={2}><u>a b c</u><br />TO <u>n</u></td><td rowSpan={2}><i>230</i></td></tr>
          <tr><td>5</td><td>7 – 2</td><td><i>20900</i></td></tr>
        </tbody></table>
        <div className="ft">Charoenchai Transformer Co.,Ltd.<br />Bangkok Thailand</div>
      </aside>
    </>
  );
}

/** คาถาบูชาองค์ท้าวมหาพรหม */
export function Mantra() {
  return (
    <>
      <aside className="kata" id="kata" role="dialog" aria-labelledby="kataT" hidden>
        <button id="kataX" type="button" aria-label="ปิด">✕</button>
        <h3 id="kataT">คาถาบูชา องค์ท้าวมหาพรหม <small>(แบบเต็ม)</small></h3>
        <p>โอมปะระเมสะนะมัสการัมองการะนิสสะวะรังพรหมเรสสะยัม<br />ภูปัสสะวะวิษณุ ไวยะทานะโมโทติลูกปัมทะระมา<br />ยิกยานัง ยะไวยะลา คะมุลัม สะทา นันตะระ วิมุสะตินัน<br />นะมัตเต นะมัตเตร จะ อะการังตโถวาจะ<br />เอตามาตาระยัต ตะมัน ตะรามา กัตถะนารัมลา จะสะระวะ<br />ปะติตัม สัมโภทะกลโล ทิวะยัม มะตัมยะ</p>
        <h3>คาถาบูชา องค์ท้าวมหาพรหม <small>(แบบย่อ)</small></h3>
        <p>อะหังวะโต พรหมะเถโร อะโตวะหัง นิตินะตังลาภัง สิทธิโส</p>
        <h3>บทลา หลังถวายอาหาร, ผลไม้ <small>(ตั้งนะโม ๓ จบ)</small></h3>
        <p>เสสัง มังคะลา ยาจามิ</p>
      </aside>
    </>
  );
}
