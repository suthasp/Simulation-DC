// สินค้าในร้าน 7-Eleven: ขวด กระป๋อง ถ้วย ถุง กล่อง แบบสามมิติ
//   ฉลากทุกชนิดวาดรวมในภาพเดียว (atlas) แล้ววางซ้ำด้วย InstancedMesh หนึ่งก้อนต่อหนึ่งชนิด
//   ชื่อบนฉลากเป็นชื่อประเภทสินค้า ไม่ใช่ยี่ห้อจริง
import * as THREE from 'three';

const T = 192, COLS = 10, FONT = '"Noto Sans Thai",Tahoma,"Leelawadee UI",sans-serif';

// ── ลวดลายฉลาก: วาดในช่อง T×T (บน = ส่วนบนของสินค้า, กลางแนวนอน = ด้านหน้า) ──
const words = (g, t, x, y, px, col, max) => {
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${px}px ${FONT}`;
  t.split('\n').forEach((s, i, a) => g.fillText(s, x, y + (i - (a.length - 1) / 2) * px * 1.15, max));
};
const blob = (g, col, x, y, rx, ry = rx, a = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const sheen = (g, y0, y1) => {
  for(const [x, w, a] of [[62, 7, .5], [73, 3, .3], [128, 5, .28]]){ g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y0, w, y1 - y0); }
};
// ขวด: ฝา ตัวขวด (เห็นน้ำข้างใน) ฉลากคาด
const bottle = (cap, body, label, txt, ink = '#fff', acc = null, l0 = .4, l1 = .72) => g => {
  g.fillStyle = body; g.fillRect(0, 0, T, T); sheen(g, T * .12, T);
  g.fillStyle = 'rgba(0,0,0,.10)'; for(const y of [.8, .86, .92]) g.fillRect(0, T * y, T, 3);
  g.fillStyle = cap; g.fillRect(0, 0, T, T * .115); g.fillStyle = 'rgba(0,0,0,.18)'; for(let x = 0; x < T; x += 8) g.fillRect(x, T * .02, 2, T * .09);
  g.fillStyle = label; g.fillRect(0, T * l0, T, T * (l1 - l0));
  if(acc){ g.fillStyle = acc; g.fillRect(0, T * l0, T, 7); g.fillRect(0, T * l1 - 7, T, 7); }
  words(g, txt, T / 2, T * (l0 + l1) / 2, 25, ink, 74);
};
const can = (c0, c1, txt, ink = '#fff', acc = null) => g => {
  const q = g.createLinearGradient(0, 0, 0, T); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(0, 0, T, T);
  if(acc) blob(g, acc, T / 2, T * .52, 40, 52); sheen(g, 16, T - 8); words(g, txt, T / 2, T * .52, 28, ink, 76);
  g.fillStyle = '#c4c9cd'; g.fillRect(0, 0, T, 14); g.fillRect(0, T - 8, T, 8);
};
const carton = (top, body, txt, ink, art) => g => {
  g.fillStyle = body; g.fillRect(0, 0, T, T); g.fillStyle = top; g.fillRect(0, 0, T, T * .36);
  blob(g, '#fff', T / 2, T * .7, 52, 38); if(art) for(const [x, y] of [[76, 136], [108, 128], [98, 150]]) blob(g, art, x, y, 14);
  words(g, txt, T / 2, T * .19, 34, ink, 150);
};
// ถ้วยบะหมี่: ฝากระดาษ ชามบะหมี่กลางฉลาก
const cup = (c, txt, soup, ink = '#fff') => g => {
  g.fillStyle = c; g.fillRect(0, 0, T, T); g.fillStyle = '#f3f1ea'; g.fillRect(0, 0, T, 20); g.fillRect(0, T - 18, T, 18);
  words(g, txt, T / 2, T * .27, 24, ink, 82); blob(g, '#fff', T / 2, T * .64, 38, 30); blob(g, soup, T / 2, T * .63, 32, 24);
  g.strokeStyle = '#f7dc84'; g.lineWidth = 3; for(let i = 0; i < 5; i++){ g.beginPath(); g.arc(80 + i * 8, 122, 10, .3, 2.8); g.stroke(); }
  blob(g, '#3f9a48', 108, 114, 5); blob(g, '#e0673c', 84, 112, 7, 5);
};
// ถุง: ขอบซีลบน-ล่าง ชื่อ ภาพของกิน
const bag = (c0, c1, txt, ink, food, kind) => g => {
  const q = g.createLinearGradient(0, 0, T, T); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(0, 0, T, T);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, T, 11); g.fillRect(0, T - 11, T, 11); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(20, 0); g.lineTo(56, 0); g.lineTo(22, T); g.lineTo(4, T); g.fill();
  words(g, txt, T / 2, T * .28, txt.includes('\n') ? 30 : 38, ink, 160);
  if(kind === 'noodle'){ blob(g, '#fff', T / 2, 136, 62, 38); blob(g, food, T / 2, 132, 54, 30); g.strokeStyle = '#fbe08a'; g.lineWidth = 5; for(let i = 0; i < 6; i++){ g.beginPath(); g.arc(62 + i * 14, 128, 15, .2, 2.9); g.stroke(); } blob(g, '#d9412f', 122, 122, 10, 6); blob(g, '#3f9a48', 74, 120, 7); }
  else for(const [x, y, a] of [[60, 118, .3], [100, 108, -.5], [134, 126, .8], [78, 146, -.2], [118, 150, .4]]) kind === 'stick' ? blob(g, food, x, y, 28, 7, a) : kind === 'dot' ? blob(g, food, x, y, 12) : blob(g, food, x, y, 24, 16, a);
};
const pack = (c, band, txt, ink, art) => g => {
  g.fillStyle = c; g.fillRect(0, 0, T, T); g.fillStyle = band; g.fillRect(0, T * .1, T, T * .4); words(g, txt, T / 2, T * .3, txt.includes('\n') ? 30 : 38, ink, 166);
  if(art) for(let i = 0; i < 3; i++){ blob(g, art, 46 + i * 50, 140, 24); blob(g, 'rgba(255,255,255,.3)', 40 + i * 50, 133, 8); }
};
// ถาดอาหารพร้อมทาน: ฟิล์มใส ข้าว กับข้าว แถบชื่อ
const meal = (c, txt, top, bits) => g => {
  g.fillStyle = '#23211f'; g.fillRect(0, 0, T, T); blob(g, '#f6f2e4', 62, 118, 50, 44); blob(g, top, 124, 116, 52, 46);
  for(let i = 0; i < 14; i++) blob(g, bits[i % bits.length], 90 + (i * 37) % 72, 84 + (i * 53) % 66, 8, 5, i); blob(g, '#fff', 62, 112, 26, 24); blob(g, '#f4a81d', 62, 112, 11);
  g.fillStyle = c; g.fillRect(0, 0, T, 58); words(g, txt, T / 2, 30, 30, '#fff', 176); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(130, 58); g.lineTo(160, 58); g.lineTo(100, T); g.lineTo(70, T); g.fill();
};
const wedge = (bread, fill) => g => {   // แซนด์วิชสามเหลี่ยมในซองใส
  g.fillStyle = bread; g.fillRect(0, 0, T, T); fill.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 15; g.beginPath(); g.moveTo(0, 88 + i * 15); for(let x = 0; x <= T; x += 24) g.lineTo(x, 88 + i * 15 + (x / 24 % 2 ? 5 : -4)); g.stroke(); });
  g.fillStyle = '#e8f0ea'; g.fillRect(0, T - 34, T, 34); words(g, 'แซนด์วิช', T / 2, T - 16, 26, '#1f6b3f', 150);
};
const onigiri = (c, txt) => g => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, T, T); g.fillStyle = '#1c2a20'; g.fillRect(56, 92, 80, 100); g.fillStyle = c; g.fillRect(0, 104, T, 44); words(g, txt, T / 2, 127, 26, '#fff', 116); };

// ── รายการสินค้า: [รูปทรง, กว้าง, สูง, ลึก (ม.), ฉลาก] ──
const KINDS = {
  // น้ำดื่มและเครื่องดื่ม
  waterA: ['bottle', .064, .22, 0, bottle('#f4f7f9', '#cfe4ee', '#1f5fb4', 'น้ำดื่ม', '#fff', '#8cc8ee')],
  waterB: ['bottle', .064, .22, 0, bottle('#2f7fd0', '#d6e8f0', '#f6f8fa', 'น้ำดื่ม', '#1a4f9c', '#d8262c')],
  waterC: ['bottle', .062, .225, 0, bottle('#2f9a5a', '#cfe8e0', '#2c8f56', 'น้ำแร่', '#fff', '#d6efc0')],
  waterBig: ['bottle', .088, .31, 0, bottle('#f4f7f9', '#cbe1ec', '#1b4f9e', 'น้ำดื่ม\n1.5 ล.', '#fff', '#e9c44a', .34, .6)],
  waterBig2: ['bottle', .088, .31, 0, bottle('#d8262c', '#d3e6ee', '#f3f6f8', 'น้ำดื่ม\n1.5 ล.', '#c0262c', '#2f7fd0', .34, .6)],
  greenTea: ['bottle', .064, .22, 0, bottle('#f2f2ea', '#b9b23a', '#2d8a3e', 'ชาเขียว', '#fff', '#cfe38a', .22, .8)],
  honeyTea: ['bottle', .064, .22, 0, bottle('#f0b52e', '#c98a22', '#f3c13a', 'ชาเขียว\nน้ำผึ้ง', '#5a3510', '#3c8f3f', .22, .8)],
  lemonTea: ['bottle', .064, .22, 0, bottle('#d8262c', '#b5571c', '#c22a25', 'ชา\nมะนาว', '#ffe27a', '#ffe27a', .22, .8)],
  cola: ['bottle', .066, .225, 0, bottle('#d8161e', '#2a120c', '#d8161e', 'โคล่า', '#fff', '#fff')],
  colaBig: ['bottle', .092, .315, 0, bottle('#d8161e', '#2a120c', '#d8161e', 'โคล่า\n1.45 ล.', '#fff', '#fff', .34, .62)],
  orange: ['bottle', .066, .225, 0, bottle('#f07a1c', '#ee8420', '#f6f1e2', 'ส้มซ่า', '#e0601a', '#3f9a48')],
  strawb: ['bottle', .066, .225, 0, bottle('#d8262c', '#dc2f3c', '#f6e9ec', 'น้ำแดง', '#c81f35', '#f08aa0')],
  lime: ['bottle', .066, .225, 0, bottle('#1f8a3c', '#4fae58', '#1f8a3c', 'เลมอน\nไลม์', '#fff', '#ffe13a')],
  sport: ['bottle', .07, .21, 0, bottle('#1f56b8', '#cfe3ee', '#1f56b8', 'เกลือแร่', '#fff', '#fff', .3, .78)],
  vitC: ['bottle', .05, .15, 0, bottle('#f4f4f0', '#f2c21c', '#f7e7a0', 'วิตามิน\nซี', '#d8601a', '#e8871c', .3, .82)],
  vitB: ['bottle', .05, .15, 0, bottle('#f4f4f0', '#e25a8a', '#fbd9e4', 'คอลลา\nเจน', '#b8285e', '#e25a8a', .3, .82)],
  juiceO: ['bottle', .072, .2, 0, bottle('#3f9a48', '#f39a1e', '#fff7e2', 'น้ำส้ม\n100%', '#e06a14', '#3f9a48', .32, .76)],
  juiceG: ['bottle', .072, .2, 0, bottle('#f4f4f0', '#7a2a5c', '#f3e6f0', 'น้ำองุ่น', '#7a2a5c', '#7a2a5c', .32, .76)],
  energy: ['bottle', .054, .145, 0, bottle('#e7c234', '#4a2208', '#d8262c', 'ชูกำลัง', '#ffe13a', '#ffe13a', .36, .86)],
  energyB: ['bottle', .054, .145, 0, bottle('#c9ccd0', '#3a1c08', '#1f4fa0', 'ชูกำลัง', '#fff', '#e7c234', .36, .86)],
  beerBt: ['bottle', .072, .27, 0, bottle('#d9b45a', '#3c2008', '#f2ead2', 'เบียร์', '#7a2a1c', '#c9a03a', .46, .78)],
  beerG: ['bottle', .072, .27, 0, bottle('#c9ccd0', '#1e5a2c', '#f3f3ec', 'เบียร์', '#1e6a34', '#1e6a34', .46, .78)],
  canCola: ['can', .066, .122, 0, can('#e01c24', '#a80f16', 'โคล่า')],
  canSoda: ['can', .066, .122, 0, can('#f3f5f7', '#cfd8e0', 'โซดา', '#1f4fa0', '#fff')],
  canCoffee: ['can', .054, .13, 0, can('#6b3a1c', '#2e160a', 'กาแฟ', '#f2d9a0')],
  canLatte: ['can', .054, .13, 0, can('#e8d2ac', '#b98a54', 'ลาเต้', '#4a2412')],
  canBlack: ['can', .054, .13, 0, can('#2b2d31', '#0e0f11', 'กาแฟ\nดำ', '#e8c65a')],
  canBeerG: ['can', .066, .165, 0, can('#1e7a3a', '#0f4f24', 'เบียร์', '#fff', '#c0262c')],
  canBeerY: ['can', .066, .165, 0, can('#f0d58a', '#c79a34', 'เบียร์', '#7a1c14', '#fbf3da')],
  canBeerW: ['can', .066, .165, 0, can('#f4f5f3', '#d3d8da', 'เบียร์', '#1f4fa0')],
  milk: ['box', .056, .125, .04, carton('#2f7fd0', '#cfe4f5', 'นมสด', '#fff', '#7ab4e6')],
  milkCh: ['box', .056, .125, .04, carton('#5a2f18', '#e9d6c2', 'ช็อกโกแลต', '#fff', '#5a2f18')],
  milkSt: ['box', .056, .125, .04, carton('#e8658e', '#fbe2ea', 'สตรอเบอร์รี่', '#fff', '#d8263c')],
  soy: ['box', .056, .125, .04, carton('#3f9a48', '#f3eeda', 'นมถั่วเหลือง', '#fff', '#d9b45a')],
  milkBt: ['bottle', .085, .2, 0, bottle('#2f7fd0', '#fafaf6', '#2f7fd0', 'นมสด', '#fff', '#a9d2f2', .36, .74)],
  milkBtL: ['bottle', .085, .2, 0, bottle('#3f9a48', '#fafaf6', '#4aa554', 'พร่อง\nมันเนย', '#fff', '#cdebc4', .36, .74)],
  milkBtC: ['bottle', .085, .2, 0, bottle('#5a2f18', '#8a5a3a', '#5a2f18', 'รสช็อก', '#fff', '#e9d6c2', .36, .74)],
  yogDr: ['bottle', .046, .105, 0, bottle('#e8658e', '#fbe9ee', '#e8658e', 'โยเกิร์ต', '#fff', '#fff', .34, .84)],
  yogDrB: ['bottle', .046, .105, 0, bottle('#7a5ac0', '#efe9f8', '#7a5ac0', 'บลูเบอร์รี่', '#fff', '#fff', .34, .84)],
  yogCup: ['cup', .078, .07, 0, cup('#f3f6fa', 'โยเกิร์ต', '#e86a86', '#c0285a')],
  // อาหารพร้อมทาน
  mealA: ['tray', .17, .15, .04, meal('#c0262c', 'กะเพราไก่ไข่ดาว', '#7a4520', ['#2f7a34', '#c0262c', '#94602c'])],
  mealB: ['tray', .17, .15, .04, meal('#2f7a3c', 'แกงเขียวหวาน', '#a9bf6a', ['#4f8a3a', '#f0ead2', '#c0262c'])],
  mealC: ['tray', .17, .15, .04, meal('#d9761c', 'ข้าวผัดกุ้ง', '#e6b45a', ['#f0835a', '#4f9a3a', '#f2d06a'])],
  mealD: ['tray', .17, .15, .04, meal('#6a3a8a', 'สปาเกตตี', '#d8501f', ['#f2d06a', '#b8341a', '#4f9a3a'])],
  mealE: ['tray', .17, .15, .04, meal('#1f5fa8', 'เกี๊ยวกุ้ง', '#f1d9b0', ['#f5e6c8', '#f0a07a', '#4f9a3a'])],
  sandA: ['wedge', .13, .13, .07, wedge('#f1dfb8', ['#7ab648', '#f2a0a0', '#f6d24a'])],
  sandB: ['wedge', .13, .13, .07, wedge('#c99a5c', ['#fbf3da', '#f2c33a', '#7ab648'])],
  oniA: ['wedge', .1, .095, .04, onigiri('#d8262c', 'แซลมอน')],
  oniB: ['wedge', .1, .095, .04, onigiri('#e08a1c', 'ทูน่า')],
  sausage: ['bag', .13, .17, .03, bag('#fbe9d2', '#f2c9a0', 'ไส้กรอก', '#b8281c', '#c8552c', 'stick')],
  salad: ['cup', .13, .075, 0, cup('#cfe6b8', 'สลัด', '#6fae3c', '#2f6a24')],
  // บะหมี่และขนม
  cupTom: ['cup', .096, .108, 0, cup('#d8262c', 'ต้มยำกุ้ง', '#e8602c')],
  cupPork: ['cup', .096, .108, 0, cup('#1f8a4a', 'หมูสับ', '#e8b45a')],
  cupSea: ['cup', .096, .108, 0, cup('#1f5fb4', 'ซีฟู้ด', '#f0c890')],
  cupSpicy: ['cup', .096, .108, 0, cup('#26211f', 'เผ็ดเกาหลี', '#d8341c', '#ffce3a')],
  nooTom: ['bag', .13, .115, .035, bag('#e8382c', '#b81a1c', 'ต้มยำกุ้ง', '#ffe27a', '#e8602c', 'noodle')],
  nooPork: ['bag', .13, .115, .035, bag('#f0c12e', '#e09a1c', 'หมูสับ', '#b81a1c', '#e8b45a', 'noodle')],
  nooDuck: ['bag', .13, .115, .035, bag('#3f9a48', '#1f6b34', 'เป็ดพะโล้', '#fff', '#9a5a2c', 'noodle')],
  nooKor: ['bag', .15, .15, .04, bag('#2a2624', '#101010', 'รามยอน\nเผ็ดมาก', '#ff5a3a', '#d8341c', 'noodle')],
  chipY: ['bag', .155, .215, .07, bag('#fbd23a', '#f0a81c', 'มันฝรั่ง', '#c0201c', '#f6dc7a')],
  chipG: ['bag', .155, .215, .07, bag('#5ab84a', '#2a7f34', 'โนริ\nสาหร่าย', '#fff', '#f2dc86')],
  chipR: ['bag', .155, .215, .07, bag('#ea3a2c', '#a8161a', 'บาร์บีคิว', '#ffe27a', '#e8a04a')],
  chipB: ['bag', .155, .215, .07, bag('#3a8ade', '#1a4a9c', 'ชีส', '#fff', '#f6c23a')],
  prawn: ['bag', .155, .2, .065, bag('#f58ab0', '#d8457a', 'ข้าวเกรียบ\nกุ้ง', '#fff', '#f8d6b8', 'stick')],
  corn: ['bag', .15, .19, .065, bag('#8a4ac0', '#5a2494', 'ข้าวโพด\nอบกรอบ', '#ffe13a', '#f8c83a', 'dot')],
  seaweed: ['bag', .12, .16, .03, bag('#1a3a26', '#0c2014', 'สาหร่าย\nทอด', '#d9f0a0', '#3a6a3a', 'stick')],
  candy: ['bag', .12, .15, .03, bag('#fce0ea', '#f2a0c0', 'เยลลี่', '#b8285e', '#e0389a', 'dot')],
  peanut: ['bag', .12, .15, .035, bag('#e8d2a4', '#b9844a', 'ถั่วอบ', '#5a2f10', '#d9a45a', 'dot')],
  cookie: ['box', .16, .11, .05, pack('#1f4fa0', '#173b7a', 'คุกกี้ครีม', '#fff', '#2a1a14')],
  wafer: ['box', .16, .11, .05, pack('#d8262c', '#a8161c', 'เวเฟอร์', '#ffe27a', '#d9a45a')],
  stickBox: ['box', .09, .16, .03, pack('#e8658e', '#d23c6c', 'แท่งเคลือบ', '#fff', '#f6b8cc')],
  choc: ['box', .11, .06, .02, pack('#4a2412', '#6a341a', 'ช็อกโกแลต', '#f0c86a')],
  gum: ['box', .06, .08, .02, pack('#2fa8b8', '#1c7f90', 'หมากฝรั่ง', '#fff', '#d6f2f4')],
  bread: ['bag', .2, .15, .09, bag('#fdf3df', '#f2d6a2', 'ขนมปัง', '#b8501c', '#c98a4a')],
  bun: ['bag', .14, .11, .06, bag('#fff0f0', '#f6c8a0', 'ขนมปังไส้', '#a8301c', '#d08a44')],
  // เครื่องปรุงและของใช้
  tuna: ['can', .086, .05, 0, can('#1f5fb4', '#173f80', 'ทูน่า')],
  fish: ['can', .066, .105, 0, can('#d8262c', '#b01a20', 'ปลา\nกระป๋อง', '#ffe27a')],
  sauce: ['bottle', .066, .24, 0, bottle('#d8262c', '#3a1408', '#f0b52e', 'ซอส\nปรุงรส', '#7a1c14', '#d8262c', .4, .78)],
  chili: ['bottle', .066, .23, 0, bottle('#2f8a3c', '#d8341c', '#f6f1e2', 'ซอสพริก', '#c0201c', '#2f8a3c', .4, .78)],
  shampB: ['flat', .078, .2, .045, bottle('#1f56b8', '#2f8fe0', '#e8f3fc', 'แชมพู', '#1f56b8', null, .36, .8)],
  shampP: ['flat', .078, .2, .045, bottle('#f4f4f0', '#e88ab0', '#fbe6ee', 'ครีมนวด', '#b8285e', null, .36, .8)],
  soapG: ['flat', .084, .21, .05, bottle('#f4f4f0', '#58b878', '#eefaf0', 'ครีม\nอาบน้ำ', '#1f7a44', null, .36, .8)],
  tooth: ['box', .17, .042, .036, pack('#fff', '#d8262c', 'ยาสีฟัน', '#fff')],
  deterg: ['bag', .17, .24, .06, bag('#2f7fe0', '#123f9a', 'ผงซักฟอก', '#fff', '#8ad0f8', 'dot')],
  soften: ['bag', .15, .22, .05, bag('#f5b8d8', '#c86ab0', 'ปรับผ้า\nนุ่ม', '#fff', '#fbe2f0', 'dot')],
  tissue: ['box', .21, .1, .11, pack('#eaf3fa', '#8cc0e4', 'กระดาษทิชชู', '#fff', '#fff')],
};
const NAMES = Object.keys(KINDS), ROWS = Math.ceil(NAMES.length / COLS);

// ── รูปทรง: ฐานอยู่ที่ y=0 ด้านหน้าหัน +z  uv 0..1 ในช่องของตัวเอง ──
const PROFILE = [[1, 0], [1, .3], [.95, .34], [1, .38], [1, .7], [.44, .86], [.44, .9], [.5, .9], [.5, 1], [0, 1]];   // [รัศมี, สูง] ของขวด
function lathe(r, h, prof, n = 9){
  const g = new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a * r, b * h)), n), p = g.attributes.position, u = g.attributes.uv;
  for(let i = 0; i < p.count; i++) u.setY(i, p.getY(i) / h * .98 + .01);
  g.rotateY(Math.PI); return g;                                  // กลางฉลาก (u=.5) หันหน้า
}
function solid(g, w, h){                                         // กล่อง/สามเหลี่ยม: ด้านหน้าเป็นฉลากเต็ม ด้านอื่นใช้สีขอบฉลาก
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for(let i = 0; i < p.count; i++){ if(n.getZ(i) > .9) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h); else u.setXY(i, .03, n.getY(i) > .5 ? .97 : p.getY(i) / h); }
  return g;
}
const SHAPE = {
  bottle: (w, h) => lathe(w / 2, h, PROFILE),
  flat: (w, h, d) => lathe(w / 2, h, [[.9, 0], [1, .06], [1, .7], [.8, .82], [.42, .88], [.42, 1], [0, 1]]).scale(1, 1, d / w),
  can: (w, h) => lathe(w / 2, h, [[.86, 0], [1, .05], [1, .92], [.84, .985], [.8, .97], [0, .97]]),
  cup: (w, h) => lathe(w / 2, h, [[.74, 0], [.96, .9], [1.02, .9], [1.02, .97], [0, .985]]),
  box: (w, h, d) => solid(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), w, h),
  tray: (w, h, d) => solid(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), w, h).rotateX(-.35),
  wedge: (w, h, d) => solid(new THREE.ExtrudeGeometry(new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w * .08, h], [-w * .08, h]].map(q => new THREE.Vector2(...q))), {depth:d, bevelEnabled:false}).translate(0, 0, -d / 2), w, h),
  bag: (w, h, d) => {                                            // ถุงพอง: หน้าโค้ง ขอบแบน
    const g = new THREE.PlaneGeometry(w, h, 4, 4), p = g.attributes.position;
    for(let i = 0; i < p.count; i++){ const x = p.getX(i) / w * 2, y = p.getY(i) / h * 2; p.setZ(i, d * ((1 - x * x) * (1 - y ** 4) - .5)); p.setX(i, p.getX(i) * (1 - .05 * (1 - y ** 4))); }
    g.translate(0, h / 2, 0); g.computeVertexNormals(); return g; },
};
const WIDE = {bottle:y => y > .885 ? .5 : y > .84 ? .46 : y > .7 ? 1 - (y - .7) * 3.9 : 1, wedge:y => 1 - .84 * y, flat:y => y > .86 ? .42 : 1, cup:y => .76 + .24 * y};   // เงาของรูปทรง ใช้ตอนวาดภาพแถวหลัง

export function createGoods(aniso){
  const atlas = document.createElement('canvas'); atlas.width = COLS * T; atlas.height = ROWS * T;
  const ag = atlas.getContext('2d'), kinds = {};
  NAMES.forEach((id, i) => {
    const [shape, w, h, d, draw] = KINDS[id], cx = i % COLS * T, cy = (i / COLS | 0) * T;
    ag.save(); ag.beginPath(); ag.rect(cx, cy, T, T); ag.clip(); ag.translate(cx, cy); draw(ag); ag.restore();
    const g = SHAPE[shape](w, h, d), u = g.attributes.uv, pad = .02;
    for(let k = 0; k < u.count; k++) u.setXY(k, (cx + T * (pad + (1 - 2 * pad) * u.getX(k))) / atlas.width, 1 - (cy + T * (1 - pad - (1 - 2 * pad) * u.getY(k))) / atlas.height);
    kinds[id] = {id, shape, w, h, d:shape === 'tray' ? .1 : d || w, cx, cy, g, at:[]};
  });
  const map = new THREE.CanvasTexture(atlas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso;

  let s = 71; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  // เรียงสินค้าเป็นช่วง ๆ ช่วงละหลายหน้า (facing) ให้เต็มความกว้าง x0..x1
  const fill = (ids, x0, x1, room, put) => {
    let x = x0, i = 0;
    while(i < 400){ const k = kinds[ids[i++ % ids.length]], pitch = k.w * 1.07 + .003, n = Math.max(2, Math.round((.24 + rnd() * .16) / pitch));
      if(k.h > room) continue;
      for(let j = 0; j < n; j++){ if(x + pitch > x1) return; put(k, x + pitch / 2); x += pitch; } }
  };
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  return {
    map,
    // วางสินค้าหนึ่งชั้น: p = กลุ่มที่ชั้นอยู่, y = ผิวชั้น, z = ขอบหน้าชั้น, room = ความสูงช่อง, deep = จำนวนแถวลึก
    shelf(p, ids, x0, x1, y, z, room, deep = 1){
      p.updateWorldMatrix(true, false);
      fill(ids, x0, x1, room, (k, x) => {
        for(let r = 0; r < deep; r++){ if(r && rnd() < .06) break;                                 // บางช่องของหมดแถวหลัง
          e.set(0, (rnd() - .5) * .16, 0); v.set(x, y, z - .012 - k.d / 2 - r * (k.d * 1.08) - rnd() * .008);
          k.at.push(m.compose(v, q.setFromEuler(e), one).premultiply(p.matrixWorld).clone()); } });
    },
    // ภาพสินค้าทั้งแผง (ฉากหลังชั้น และตัวแทนตอนมองจากไกล): rows = [[รายการ, y, สูงช่อง], ...] จากพื้นแผง
    backing(rows, W, H, px = 200){
      const c = document.createElement('canvas'); c.width = Math.round(W * px); c.height = Math.round(H * px); const g = c.getContext('2d');
      g.fillStyle = '#5b6268'; g.fillRect(0, 0, c.width, c.height);
      for(const [ids, y, room] of rows){
        fill(ids, 0, W, room, (k, x) => { const N = WIDE[k.shape] ? 14 : 1, f = WIDE[k.shape] || (() => 1), round = !['box', 'bag', 'tray', 'wedge'].includes(k.shape);
          for(let i = 0; i < N; i++){ const t = (i + .5) / N, w = k.w * f(1 - t), sw = round ? T * .5 : T; g.drawImage(atlas, k.cx + (T - sw) / 2, k.cy + T * i / N, sw, T / N, (x - w / 2) * px, (H - y - k.h * (1 - i / N)) * px, w * px, k.h / N * px + .6); } });
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, (H - y - room) * px, c.width, room * px);     // แถวหลังอยู่ในเงา
        g.fillStyle = '#d9dcdd'; g.fillRect(0, (H - y) * px, c.width, 4);
      }
      return c;
    },
    build(mat){
      const G = new THREE.Group(); G.name = 'sevenGoods'; let n = 0;
      for(const k of Object.values(kinds)){ if(!k.at.length){ k.g.dispose(); continue; }
        const o = new THREE.InstancedMesh(k.g, mat, k.at.length); k.at.forEach((a, i) => o.setMatrixAt(i, a)); n += k.at.length; k.at = [];
        o.receiveShadow = true; o.userData.noHit = true; o.computeBoundingSphere(); G.add(o); }
      G.userData.count = n; return G;
    },
  };
}
