// ข้อมูลหม้อแปลงและ Generator ที่แสดงในการ์ด (แก้ตัวเลขโหลดที่ไฟล์นี้)
// load = MDB Used KW (ตารางโหลด 15 ธ.ค. 69)
export const TR = [
  {name:'TR1', brand:'เจริญชัย', kva:1500, kw:1200, mdb:'MDB11A', load:431, temp:43},
  {name:'TR2', brand:'เจริญชัย', kva:1500, kw:1200, mdb:'MDB11B', load:360, temp:43},
  {name:'TR3', brand:'เจริญชัย', kva:1500, kw:1200, mdb:'MDB13A', load:633, temp:47},
  {name:'TR4', brand:'เจริญชัย', kva:1500, kw:1200, mdb:'MDB13B', load:645, temp:48},
  {name:'TR5', brand:'เจริญชัย', kva:2000, kw:1600, mdb:'MDB14A', load:727, temp:54},
  {name:'TR6', brand:'เจริญชัย', kva:2000, kw:1600, mdb:'MDB14B', load:623, temp:49},
  {name:'TR7', brand:'QTC', kva:2000, kw:1600, mdb:'MDB12A', load:844, temp:57},
  {name:'TR8', brand:'QTC', kva:2000, kw:1600, mdb:'MDB12B', load:769, temp:54},
];
// Generator GEN1–GEN8 (ตารางโหลด 15 ธ.ค. 69): load = kW รวมทุก EMDB ที่เครื่องจ่าย, emdb = ตู้ที่จ่าย, tr = หม้อแปลงที่สำรองให้
export const GEN = {
  1:{n:'GEN No.1', b:'Cummins', kva:2000, kw:1600, load:839, emdb:'EMDB12A1 + 12A2', tr:'TR7'},
  2:{n:'GEN No.2', b:'Cummins', kva:2000, kw:1600, load:760, emdb:'EMDB12B1 + 12B2', tr:'TR8'},
  3:{n:'GEN No.3', b:'MTU', kva:1500, kw:1200, load:436, emdb:'EMDB11A', tr:'TR1'},
  4:{n:'GEN No.4', b:'Cummins', kva:1500, kw:1200, load:396, emdb:'EMDB11B', tr:'TR2'},
  5:{n:'GEN No.5', b:'Cummins', kva:2500, kw:2000, load:750, emdb:'EMDB13A + 13A2', tr:'TR3'},
  6:{n:'GEN No.6', b:'Cummins', kva:2500, kw:2000, load:768, emdb:'EMDB13B + 13B2', tr:'TR4'},
  7:{n:'GEN No.7', b:'Cummins', kva:2000, kw:1600, load:620, emdb:'EMDB14B', tr:'TR6'},
  8:{n:'GEN No.8', b:'Atlanta Power', kva:2000, kw:1600, load:729, emdb:'EMDB14A1 + 14A2', tr:'TR5'},
};
