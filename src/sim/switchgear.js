// ตู้ GDB ของ GEN No.5 / No.6 (GB.15 – TIE GB.56 – GB.16) แบบรูปถ่าย: ตู้สีครีม 5 ช่อง ประตูกระจกมุมมนขอบยางดำ เบรกเกอร์ ACB ในตู้ เส้นไดอะแกรมแดง
//   แผ่นเจาะรูบน-ล่าง ไฟสถานะ มิเตอร์ และรางสายเจาะรูโค้งขึ้นเพดาน   พิกัดในกลุ่ม: x = 0..W จากซ้ายไปขวาเมื่อยืนหน้าตู้, หน้าตู้ z = 0 หันไป +z, y = 0 ก้นตู้   ชื่อวัสดุ = คีย์ใน TFM (ขึ้นต้น gb)
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const seq = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // สุ่มของตัวเอง ไม่กระทบลำดับสุ่มของฉาก

/** ผังตู้: ความกว้างแต่ละช่อง (ช่องที่ 3 = แผ่นปิดแคบ) */
const COLS = [.95, .9, .22, .88, .85, .85];
export const GDB = { W: COLS.reduce((a, b) => a + b, 0), D: .8, H: 2.2 };

// ───────── ลายผิว ─────────
/** แผ่นเจาะรู 1 รู ต่อ 1 ภาพ */
export const holeCanvas = (cv) => cv(64, 64, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#e9e7dc'; c.beginPath(); c.arc(32, 34, 19, 0, 7); c.fill(); c.fillStyle = '#1b1d1c'; c.beginPath(); c.arc(32, 32, 17.5, 0, 7); c.fill(); });
/** พื้นรางสายสังกะสีลายเกล็ด พับลอน เจาะรู (1 ภาพ = กว้าง 30 ซม. ยาว 20 ซม.) */
export const trayCanvas = (cv) => cv(384, 256, (c, w, h) => { const r = seq(3307); c.fillStyle = '#8d9294'; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 520; i++){ const x = r() * w, y = r() * h, s = 5 + r() * 15; c.fillStyle = `rgba(${r() < .5 ? '196,202,204' : '92,98,102'},${.1 + r() * .22})`; c.beginPath(); for(let k = 0; k < 5; k++) c.lineTo(x + Math.cos(k * 1.257 + r()) * s, y + Math.sin(k * 1.257 + r()) * s * .7); c.fill(); }
  for(const y of [0, 128]){ const g = c.createLinearGradient(0, y, 0, y + 128); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(.16, 'rgba(255,255,255,0)'); g.addColorStop(.62, 'rgba(0,0,0,0)'); g.addColorStop(.9, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,.1)'); c.fillStyle = g; c.fillRect(0, y, w, 128); }
  for(let i = 0; i < 6; i++){ const x = i * 64 + 32; c.fillStyle = '#0c0e0f'; c.beginPath(); c.ellipse(x, 60, 13, 11, 0, 0, 7); c.fill(); if(i % 2){ c.fillRect(x, 184, 40, 9); } c.beginPath(); c.ellipse(x, 188, 13, 11, 0, 0, 7); c.fill(); } });
/** ตัวหนังสือพ่นบนรางสาย 4 แถว (พื้นใส) */
export const stencilCanvas = (cv) => cv(512, 256, (c, w) => { c.clearRect(0, 0, w, 256); c.fillStyle = 'rgba(96,28,30,.88)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 40px "Arial Narrow",Arial,sans-serif'; ['FROM GB15 TO ATS.13A', 'FROM GEN.5', 'FROM GB16 TO ATS.14A2', 'FROM GB16 TO ATS.13B'].forEach((t, i) => c.fillText(t, w / 2, i * 64 + 32, w - 20)); });
/** เงาสะท้อนบนกระจกบานประตู */
export const glareCanvas = (cv) => cv(256, 256, (c, w) => { c.clearRect(0, 0, w, w); let g = c.createLinearGradient(0, 0, 0, w); g.addColorStop(0, 'rgba(24,42,34,.62)'); g.addColorStop(.3, 'rgba(30,48,40,.34)'); g.addColorStop(.36, 'rgba(40,56,48,.12)'); g.addColorStop(1, 'rgba(30,60,44,.2)'); c.fillStyle = g; c.fillRect(0, 0, w, w);
  g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.12, 'rgba(255,255,255,.1)'); g.addColorStop(.24, 'rgba(255,255,255,.02)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });

/** แผ่นรวมลายหน้าปัด: ช่วงพิกเซล [x, y, w, h] บนภาพ 1024×1024 */
const ART = { acb: [0, 0, 640, 704], pm: [650, 0, 170, 180], am: [830, 0, 180, 180], t15: [650, 190, 256, 80], t56: [650, 280, 256, 80], t16: [650, 370, 256, 80], blue: [650, 460, 160, 90], cal: [820, 460, 160, 130], logo: [650, 600, 170, 150], sw: [830, 600, 120, 90] };
export const panelCanvas = (cv) => cv(1024, 1024, (c) => {
  const at = (k, f) => { const [x, y, w, h] = ART[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); }, R = (s, x, y, w, h) => { c.fillStyle = s; c.fillRect(x, y, w, h); };
  c.textBaseline = 'middle'; c.textAlign = 'center';
  // เบรกเกอร์ ACB แบบถอดได้: กรอบเทาดำ ชุดทริปซ้าย ปุ่ม OFF/ON คันชาร์จสปริง แผ่นพิกัดขวา แผงโยกตู้ด้านล่าง
  at('acb', (w, h) => { R('#3b4247', 0, 0, w, h); R('#4a5258', 0, 0, w, 6); R('#14181b', 44, 40, 552, 470); R('#363d43', 56, 52, 528, 446); R('#2d3439', 56, 52, 528, 70);
    R('#15191c', 408, 118, 50, 380); R('#23292e', 412, 118, 10, 380); R('#444c52', 180, 118, 2, 372); R('#2a3035', 250, 118, 2, 372);
    R('#a9a99f', 64, 176, 104, 304); R('#22272a', 70, 182, 20, 10); R('#22272a', 138, 182, 20, 10); R('#a6d52a', 76, 208, 78, 42); R('#41520f', 84, 220, 34, 5); R('#41520f', 122, 232, 24, 5); R('#262c30', 74, 256, 84, 66); for(let i = 0; i < 4; i++) R('#6b7478', 82, 265 + i * 14, 30 + i * 9, 3);
    for(let i = 0; i < 3; i++) R('#23292c', 74 + i * 30, 338, 22, 16); R('#55594f', 64, 364, 104, 3); for(let i = 0; i < 6; i++){ c.fillStyle = '#3a3f3e'; c.beginPath(); c.arc(82 + i % 3 * 34, 384 + (i / 3 | 0) * 30, 8, 0, 7); c.fill(); } R('#cf3340', 98, 430, 66, 32); R('#e9a7ab', 108, 442, 44, 4);
    R('#121518', 194, 96, 42, 62); c.fillStyle = '#8c9294'; c.beginPath(); c.arc(214, 126, 12, 0, 7); c.fill(); R('#101315', 268, 90, 14, 52); R('#101315', 292, 90, 14, 52); R('#15191c', 204, 330, 34, 10);
    R('#d8323c', 264, 176, 50, 46); c.strokeStyle = '#ffe3e3'; c.lineWidth = 5; c.beginPath(); c.arc(289, 196, 9, 0, 7); c.stroke(); R('#0b0d0f', 346, 176, 50, 46); R('#e8eceb', 369, 186, 5, 20); R('#b9bfc0', 356, 212, 30, 3);
    R('#eceeea', 262, 268, 52, 13); R('#39403f', 272, 272, 30, 4); R('#eceeea', 344, 268, 52, 13); R('#39403f', 354, 272, 30, 4); R('#dfe3e3', 258, 424, 146, 7); c.fillStyle = '#dfe3e3'; c.font = 'italic 700 17px Arial'; c.fillText('ACB', 280, 408);
    R('#c3cacd', 470, 176, 98, 13); for(let i = 0; i < 13; i++) if(i !== 5 && i !== 9) R('#8d979c', 470, 198 + i * 12, 30 + (i * 37) % 60, 3);
    R('#0f1214', 52, 540, 548, 82); R('#2c3338', 60, 548, 532, 66); R('#1a1f22', 206, 552, 56, 58); R('#aab0b0', 216, 578, 20, 28); c.fillStyle = '#d7dada'; c.beginPath(); c.arc(300, 574, 11, 0, 7); c.fill(); c.fillStyle = '#0a0c0d'; c.beginPath(); c.arc(344, 580, 17, 0, 7); c.fill(); R('#b8bebe', 402, 564, 24, 9); R('#7f888b', 432, 558, 26, 42); R('#99a1a3', 474, 566, 26, 34); c.fillStyle = '#121618'; c.beginPath(); c.arc(548, 582, 24, 0, 7); c.fill();
    c.fillStyle = '#171b1e'; for(const [x, y] of [[22, 24], [w - 22, 24], [22, h - 24], [w - 22, h - 24], [22, 340], [w - 22, 340]]){ c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } });
  // มิเตอร์ดิจิทัลจอม่วงอ่อน และมิเตอร์เข็ม
  at('pm', (w, h) => { R('#1b1f23', 0, 0, w, h); R('#cfc6f2', 20, 24, w - 40, 100); R('#7fa9c4', 20, 24, w - 40, 16); c.fillStyle = '#453f63'; c.font = '700 17px Arial'; ['I1', 'I2', 'I3'].forEach((t, i) => { c.fillText(t, 38, 60 + i * 24); c.fillText('0.00', 112, 60 + i * 24); }); for(let i = 0; i < 4; i++) R('#6b7478', 26 + i * 32, 146, 18, 7); });
  at('am', (w, h) => { R('#1c2022', 0, 0, w, h); R('#e8eae4', 9, 9, w - 18, h - 18); c.strokeStyle = '#23282b'; c.lineWidth = 3; c.beginPath(); c.arc(34, h - 40, 104, -PI / 2, 0); c.stroke(); for(let i = 0; i <= 8; i++){ const a = -i * PI / 16; c.beginPath(); c.moveTo(34 + Math.cos(a) * 94, h - 40 + Math.sin(a) * 94); c.lineTo(34 + Math.cos(a) * 110, h - 40 + Math.sin(a) * 110); c.stroke(); } c.fillStyle = '#23282b'; c.font = '700 26px Arial'; c.fillText('A', 70, 84); c.lineWidth = 5; c.beginPath(); c.moveTo(34, h - 34); c.lineTo(126, h - 34); c.stroke(); c.beginPath(); c.arc(w - 32, h - 28, 9, 0, 7); c.fill(); });
  for(const [k, t] of [['t15', 'GB.15'], ['t56', 'TIE GB.56'], ['t16', 'GB.16']]) at(k, (w, h) => { R('#f4f4f2', 0, 0, w, h); c.strokeStyle = '#b8bab8'; c.lineWidth = 3; c.strokeRect(1, 1, w - 2, h - 2); c.fillStyle = '#3d4346'; c.font = '700 46px Arial'; c.fillText(t, w / 2, h / 2 + 3, w - 62); for(const x of [16, w - 16]){ c.beginPath(); c.arc(x, h / 2, 6, 0, 7); c.fill(); } });
  at('blue', (w, h) => { R('#e6eff5', 0, 0, w, h); R('#7fb0d6', 0, h * .5, w, h * .28); R('#5f7f98', 30, 12, 100, 8); R('#8ba4b6', 18, 28, 124, 5); });
  at('cal', (w, h) => { R('#f5f5f3', 0, 0, w, h); R('#6b5550', 42, 14, 76, 16); R('#2b3444', 8, 40, w - 16, 9); for(const y of [60, 76]) R('#a9afb4', 8, y, w - 16, 3); R('#2f3a5e', 6, 94, w - 12, 32); R('#ffffff', 14, 101, w - 28, 18); });
  at('logo', (w, h) => { R('#1c2a52', 0, 0, w, h); c.fillStyle = '#2f58b0'; c.strokeStyle = '#c9d6ee'; c.lineWidth = 5; c.beginPath(); c.ellipse(w / 2, h / 2, 66, 58, 0, 0, 7); c.fill(); c.stroke(); for(let i = 0; i < 3; i++) R('#d5def0', w / 2 - 34 + i * 4, h / 2 - 20 + i * 15, 66 - i * 8, 7); });
  at('sw', (w, h) => { R('#eceeea', 0, 0, w, h); R('#8e9696', 14, 10, 24, 6); R('#8e9696', 82, 10, 24, 6); });
});

/** ลายเฉพาะตู้ GB17 / GB.18: เบรกเกอร์รุ่นใหม่จอเรืองแสง โลโก้ ป้าย สติกเกอร์ DANGER เอกสารในซองใส เทปเขียนมือ (ภาพ 1024×1024) */
const ART17 = { mtz: [0, 0, 640, 620], sefa: [650, 0, 200, 170], danger: [860, 0, 150, 300], n17: [650, 180, 200, 76], n7: [650, 266, 200, 66], acbg: [650, 342, 200, 66], out: [650, 418, 200, 66], arrow: [650, 494, 200, 86], doc: [0, 630, 440, 350], tape: [450, 630, 440, 140], pouch: [450, 780, 220, 230], relay: [690, 780, 170, 180], tag: [870, 310, 140, 40] };
export const panel17Canvas = (cv) => cv(1024, 1024, (c) => { const r = seq(1717), at = (k, f) => { const [x, y, w, h] = ART17[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); }, R = (s, x, y, w, h) => { c.fillStyle = s; c.fillRect(x, y, w, h); }, T = (t, x, y, f, s, m) => { c.font = f; c.fillStyle = s; c.fillText(t, x, y, m); };
  c.textAlign = 'center'; c.textBaseline = 'middle';
  at('mtz', (w, h) => { R('#2b3336', 0, 0, w, h); R('#111618', 46, 26, 552, 460); R('#20282a', 58, 38, 528, 436); R('#1a2123', 172, 70, 250, 404); R('#10171a', 424, 60, 40, 414); R('#262f31', 470, 60, 112, 414);
    R('#5c6864', 70, 158, 94, 312); R('#22292a', 76, 166, 82, 146); R('#c8f000', 104, 184, 30, 14); R('#7fbf12', 90, 188, 10, 8); R('#dce9f4', 92, 212, 50, 62); R('#39536b', 96, 222, 40, 4); R('#7c8d9b', 96, 236, 34, 4); R('#7c8d9b', 96, 250, 26, 4); c.fillStyle = '#0f1415'; for(const [x, y, q] of [[92, 334, 11], [142, 334, 11], [117, 322, 9], [117, 346, 9]]){ c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } R('#87948f', 80, 420, 50, 6); R('#dfe6e2', 134, 418, 24, 7);
    R('#0d1213', 196, 96, 56, 62); R('#0d1213', 276, 82, 14, 76); R('#0d1213', 306, 82, 14, 76); R('#c4382c', 262, 166, 62, 44); T('O', 293, 186, '700 26px Arial', '#ffece8'); R('#0b0f10', 344, 166, 44, 44); T('I', 366, 186, '700 26px Arial', '#e6ecea'); R('#c4ccc8', 262, 258, 44, 9); R('#e9eeec', 354, 256, 42, 11);
    T('Schneider', 358, 424, '700 21px Arial', '#e2ebe6'); T('Electric', 368, 442, '12px Arial', '#b3c0ba'); R('#3f8f5a', 480, 412, 74, 26); R('#dfeee4', 482, 440, 70, 12); for(let i = 0; i < 6; i++) R('#66736f', 482, 236 + i * 15, 30 + r() * 50, 3);
    R('#141a1b', 50, 520, 548, 74); R('#232b2d', 58, 527, 532, 60); c.fillStyle = '#dfe5e2'; c.beginPath(); c.ellipse(282, 552, 11, 15, .3, 0, 7); c.fill(); c.fillStyle = '#0a0d0e'; c.beginPath(); c.arc(330, 554, 17, 0, 7); c.fill(); R('#c9d1cd', 388, 540, 24, 8); R('#7f8b87', 410, 548, 30, 6); });
  at('sefa', (w, h) => { R('#c9ccca', 0, 0, w, h); R('#15171b', 7, 7, w - 14, h - 14); c.fillStyle = '#1e3f86'; c.strokeStyle = '#dbe2ee'; c.lineWidth = 6; c.beginPath(); c.ellipse(w / 2, h / 2, 84, 66, 0, 0, 7); c.fill(); c.stroke(); T('SEFA', w / 2 + 8, h / 2 - 8, '900 48px Arial', '#ffffff', 120); R('#b5262b', 34, h / 2 - 14, 18, 5); R('#c5d0e6', 44, h / 2 + 24, 112, 5); });
  at('danger', (w, h) => { R('#17181c', 0, 0, w, h); R('#c8202b', 4, 4, w - 8, 44); T('⚠ DANGER', w / 2, 28, '800 25px Arial', '#ffffff', w - 18); R('#f6f6f4', 6, 50, w - 12, 116); c.strokeStyle = c.fillStyle = '#101114'; c.lineCap = 'round'; c.beginPath(); c.arc(88, 72, 10, 0, 7); c.fill(); const L = (q, ...P) => { c.lineWidth = q; c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.stroke(); }; L(17, [84, 92], [66, 122]); L(9, [84, 90], [112, 104], [124, 84]); L(9, [80, 92], [56, 88], [40, 98]); L(10, [66, 122], [96, 134], [86, 156]); L(10, [64, 124], [40, 154]); L(4, [16, 74], [30, 84], [26, 90], [42, 98]);
    ['Hazardous Voltage.', 'Will shock, burn,', 'or cause death.', 'Do not touch', 'until ALL power', 'is disconnected.'].forEach((t, i) => T(t, w / 2, 184 + i * 20, '700 15px Arial', '#f1f1ef', w - 14)); });
  const plate_ = (k, t, f) => at(k, (w, h) => { R('#eceeea', 0, 0, w, h); c.strokeStyle = '#a9aca8'; c.lineWidth = 3; c.strokeRect(1, 1, w - 2, h - 2); t.forEach((l, i) => T(l, w / 2, h * (i + .5) / t.length + 2, f, '#34393b', w - 62)); for(const x of [15, w - 15]){ c.fillStyle = '#17191a'; c.beginPath(); c.arc(x, h / 2, 7, 0, 7); c.fill(); } });
  plate_('n17', ['GB17'], '700 40px "Arial Narrow",Arial'); plate_('n7', ['GEN-7'], '700 36px "Arial Narrow",Arial'); plate_('acbg', ['ACB-G5'], '700 36px "Arial Narrow",Arial'); plate_('out', ['TO GB.18'], '700 32px "Arial Narrow",Arial'); plate_('arrow', ['INCOMING', '(GB17)'], '700 28px "Arial Narrow",Arial');
  at('doc', (w, h) => { R('#d3d2c6', 0, 0, w, h); c.save(); c.translate(48, 34); c.rotate(-.02); R('#cfc0cb', 0, 0, 358, 280); c.fillStyle = 'rgba(70,60,84,.75)'; for(let i = 0; i < 15; i++) for(let x = 14, y = 18 + i * 17; x < 330;){ const l = 12 + r() * 58; if(r() < .7) c.fillRect(x, y, Math.min(l, 344 - x), 3); x += l + 9; } c.strokeStyle = 'rgba(70,60,84,.6)'; c.lineWidth = 2; for(const y of [32, 118, 220]){ c.beginPath(); c.moveTo(8, y); c.lineTo(350, y); c.stroke(); } c.strokeRect(236, 118, 114, 60); c.restore();
    for(let i = 0; i < 13; i++){ let x = 30 + r() * 390, y = r() * 120; c.strokeStyle = `rgba(255,255,255,${.35 + r() * .5})`; c.lineWidth = 1 + r() * 4; c.beginPath(); c.moveTo(x, y); for(let j = 0; j < 5; j++){ x += (r() - .45) * 14; y += 20 + r() * 36; c.lineTo(x, y); } c.stroke(); } });
  at('tape', (w, h) => { R('#b9b596', 0, 0, w, h); for(let i = 0; i < 30; i++) R(`rgba(${r() < .5 ? '232,228,206' : '132,128,102'},${.1 + r() * .25})`, r() * w, 0, 2 + r() * 14, h); R('rgba(245,243,228,.7)', 0, 0, 22, h); R('rgba(245,243,228,.7)', w - 26, 0, 26, 74); c.save(); c.translate(w / 2, h / 2 + 4); c.rotate(-.03); T('GB.18', 0, 0, '84px "Segoe Print","Comic Sans MS",cursive', '#6d4a52'); c.restore(); });
  at('pouch', (w, h) => { R('#b4b2a0', 0, 0, w, h); for(let i = 0; i < 60; i++){ c.strokeStyle = `rgba(${r() < .6 ? '240,240,228' : '110,106,88'},${.15 + r() * .4})`; c.lineWidth = 1 + r() * 3; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 90, y + (r() - .5) * 50); c.stroke(); } R('rgba(120,112,88,.55)', 0, 48, w, 26); });
  at('relay', (w, h) => { R('#1a1c1f', 0, 0, w, h); R('#2c3034', 10, 10, w - 20, 52); R('#0e0f11', 18, 70, w - 36, 92); const g = c.createLinearGradient(0, 84, 0, 164); g.addColorStop(0, 'rgba(120,0,6,.25)'); g.addColorStop(1, '#ff2030'); c.fillStyle = g; c.fillRect(18, 84, w - 36, 80); R('#ff8c92', 24, 154, w - 48, 6); });
  at('tag', (w, h) => { R('#e4e6e0', 0, 0, w, h); R('#7d8482', 20, 16, w - 40, 7); });
});

/** ลายเฉพาะตู้ GB.18 (Asefa): เบรกเกอร์ MTZ แถบเขียว มิเตอร์ ป้าย ป้ายยี่ห้อ ถุงกุญแจ (ภาพ 1024×1024)  glow = true: วาดเฉพาะส่วนที่เรืองแสง (จอและไฟ LED) */
const ART18 = { mtz8: [0, 0, 640, 660], pm8: [650, 0, 180, 180], v8: [840, 0, 180, 180], sel8: [650, 190, 110, 110], tri: [770, 190, 120, 110], n18: [650, 310, 230, 96], in8: [650, 416, 220, 80], a1: [650, 506, 220, 64], a2: [650, 580, 220, 64], tie: [650, 650, 220, 64], gen8: [650, 720, 220, 64], bus8: [650, 790, 220, 64], brand: [0, 670, 640, 60], bag: [0, 740, 230, 250], on: [890, 190, 60, 40], off: [890, 240, 60, 40], trip: [890, 290, 60, 40], hm: [890, 340, 60, 40], l1: [890, 390, 60, 40], l2: [890, 440, 60, 40], l3: [890, 490, 60, 40] };
export const panel18Canvas = (cv, glow) => cv(1024, 1024, (c) => { const r = seq(1818), at = (k, f) => { const [x, y, w, h] = ART18[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); }, R = (s, x, y, w, h) => { c.fillStyle = s; c.fillRect(x, y, w, h); }, T = (t, x, y, f, s, m) => { c.font = f; c.fillStyle = s; c.fillText(t, x, y, m); }, C = (s, x, y, q) => { c.fillStyle = s; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); };
  if(glow) R('#000', 0, 0, 1024, 1024); c.textAlign = 'center'; c.textBaseline = 'middle';
  const led = () => { R('#b8ff10', 106, 174, 26, 10); R('#eaf3fa', 92, 206, 50, 60); R('#223038', 98, 222, 30, 5); R('#223038', 98, 236, 38, 5); R('#223038', 98, 250, 24, 5); }, scr = () => { R('#dff0fb', 26, 30, 122, 92); R('#2fa57a', 26, 40, 122, 12); };
  if(glow){ at('mtz8', led); at('pm8', scr); return; }
  at('mtz8', (w, h) => { R('#3a4046', 0, 0, w, h); R('#444b52', 0, 0, w, 5); R('#14181b', 42, 42, 548, 480); R('#2c3237', 54, 54, 524, 456); C('#8fb7c8', 68, 118, 6);
    R('#4d5a58', 66, 140, 96, 352); R('#2f7d49', 66, 140, 4, 352); R('#25312d', 74, 148, 82, 124); led(); R('#2f7d49', 72, 276, 84, 58); for(const [x, y, q] of [[88, 306, 11], [140, 306, 11], [114, 290, 10], [114, 320, 10]]) C('#16211b', x, y, q); R('#7e8a86', 100, 380, 32, 32); R('#98a4a0', 82, 440, 44, 5);
    R('#23282c', 172, 80, 238, 412); R('#191d20', 180, 86, 64, 122); R('#191d20', 262, 80, 44, 66); C('#0e1113', 200, 106, 16); R('#1d2226', 414, 74, 34, 170); R('#0a0c0e', 414, 244, 34, 250); R('#262b30', 452, 80, 72, 150);
    R('#cf3434', 262, 164, 60, 42); T('O', 292, 178, '700 24px Arial', '#fff1f0'); T('Push OFF', 292, 198, '9px Arial', '#ffd9d6'); R('#0b0e10', 336, 164, 60, 42); T('I', 366, 178, '700 24px Arial', '#f1f4f4'); T('Push ON', 366, 198, '9px Arial', '#c8cfcf');
    R('#15181a', 258, 248, 136, 22); R('#e6eae8', 264, 251, 42, 15); R('#e6eae8', 350, 251, 40, 15); R('#e7c98b', 350, 251, 18, 15); R('#14181a', 196, 306, 34, 12);
    T('Schneider', 346, 452, '700 21px Arial', '#eef2f0'); T('Electric', 360, 469, '11px Arial', '#b9c2be'); R('#3b4245', 462, 290, 70, 200); for(let i = 0; i < 12; i++) R('#8f999b', 467, 300 + i * 11, 18 + r() * 40, 2.5); R('#2f8a52', 462, 456, 70, 30); R('#dff0e4', 468, 468, 58, 12);
    R('#14181b', 46, 552, 540, 76); R('#24292d', 54, 559, 524, 62); for(const x of [92, 142]) C('#1a1e21', x, 590, 18); R('#121517', 210, 562, 3, 56); C('#e4e8e6', 262, 588, 9); C('#090b0c', 302, 588, 16); c.strokeStyle = '#d9dedc'; c.lineWidth = 5; c.beginPath(); c.moveTo(364, 594); c.lineTo(378, 580); c.stroke(); for(let i = 0; i < 3; i++) R('#aab2b0', 396, 572 + i * 15, 22, 3); R('#121517', 470, 562, 3, 56); C('#14181a', 534, 590, 20);
    for(const [x, y] of [[20, 22], [w - 20, 22], [20, h - 20], [w - 20, h - 20], [w / 2, 20], [w / 2, h - 16], [20, h / 2], [w - 20, h / 2]]) C('#1a1e21', x, y, 5); });
  at('pm8', (w, h) => { R('#17191c', 0, 0, w, h); R('#22262a', 6, 6, w - 12, h - 12); scr(); c.textAlign = 'left'; [['Vavg', '0.00 v'], ['Iavg', '0.000 A'], ['EDelivered', '412.688 kWh'], ['PF', '1.0000']].forEach(([a, b], i) => { T(a, 30, 64 + i * 15, '10px Arial', '#2a3a40'); T(b, 84, 64 + i * 15, '700 11px Arial', '#2a3a40', 62); }); c.textAlign = 'center'; C('#d9dcdc', 34, 146, 3); for(let i = 0; i < 4; i++) R('#3a4045', 52 + i * 24, 140, 14, 8); });
  at('v8', (w, h) => { R('#1c1f22', 0, 0, w, h); R('#e4e5df', 10, 10, w - 20, h - 20); c.strokeStyle = '#2a2e30'; c.lineWidth = 3; const x0 = w - 42, y0 = h - 40; c.beginPath(); c.arc(x0, y0, 96, PI, PI * 1.5); c.stroke(); for(let i = 0; i <= 8; i++){ const a = PI + i * PI / 16; c.beginPath(); c.moveTo(x0 + Math.cos(a) * 88, y0 + Math.sin(a) * 88); c.lineTo(x0 + Math.cos(a) * 102, y0 + Math.sin(a) * 102); c.stroke(); } T('V', 38, 40, '700 24px Arial', '#2a2e30'); [['200', 70, 116], ['350', 84, 84], ['400', 108, 62], ['500', 140, 52]].forEach(([t, x, y]) => T(t, x, y, '700 14px Arial', '#2a2e30')); c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(34, y0 + 2); c.stroke(); C('#111315', x0, y0, 12); });
  at('sel8', (w, h) => { R('#1c1f22', 0, 0, w, h); R('#eceeea', 7, 7, w - 14, h - 14); [['0', 55, 18], ['L1-N', 84, 28], ['L1-L2', 24, 88], ['L2-N', 88, 60]].forEach(([t, x, y]) => T(t, x, y, '700 11px Arial', '#2a2e30')); });
  at('tri', (w, h) => { R('#84877a', 0, 0, w, h); c.lineJoin = 'round'; c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w - 10, h - 10); c.lineTo(10, h - 10); c.closePath(); c.fillStyle = '#e8a63c'; c.strokeStyle = '#17181a'; c.lineWidth = 11; c.stroke(); c.fill(); c.fillStyle = '#17181a'; c.beginPath(); [[64, 34], [48, 66], [60, 66], [54, 92], [76, 58], [63, 58], [72, 36]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.fill(); });
  for(const [k, t, f] of [['n18', ['GB.18'], 58], ['in8', ['INCOMING FROM', 'GEN.8'], 25], ['a1', ['ATS.14A1'], 34], ['a2', ['ATS.14A2'], 34], ['tie', ['TIE TO GB17'], 32], ['gen8', ['GENERATOR LINE'], 28], ['bus8', ['MAIN BUSBAR'], 28]]) at(k, (w, h) => { R('#f0f1ee', 0, 0, w, h); c.strokeStyle = '#a9aca8'; c.lineWidth = 3; c.strokeRect(1, 1, w - 2, h - 2); t.forEach((l, i) => T(l, w / 2, h * (i + .5) / t.length + 2, `600 ${f}px "Arial Narrow",Arial`, '#2c3133', w - 56)); for(const x of [15, w - 15]) C('#17191a', x, h / 2, 7); });
  at('brand', (w, h) => { R('#1c1f23', 0, 0, w, h); R('#16388c', 0, 5, 424, h - 10); T('MODULAR SWITCHBOARDS', 212, h / 2 + 2, '700 27px Arial', '#5f86d6', 404); c.fillStyle = '#5b8fd8'; c.strokeStyle = '#d6e2f4'; c.lineWidth = 3; c.beginPath(); c.ellipse(447, h / 2, 20, 17, 0, 0, 7); c.fill(); c.stroke(); T('ASEFA PLC.', 556, h / 2 + 2, '700 29px Arial', '#f2f4f6', 160); });
  at('bag', (w, h) => { R('#b9b8b0', 0, 0, w, h); for(let i = 0; i < 46; i++){ c.strokeStyle = `rgba(${r() < .7 ? '250,250,246' : '130,130,124'},${.2 + r() * .45})`; c.lineWidth = 1 + r() * 4; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 60, y + (r() - .3) * 90); c.stroke(); } c.strokeStyle = '#6d6a64'; c.lineWidth = 12; c.beginPath(); c.arc(74, 176, 28, 0, 7); c.stroke(); R('#5d5a54', 100, 196, 92, 14); R('#5d5a54', 158, 208, 12, 14); });
  for(const [k, t] of [['on', 'CB ON'], ['off', 'CB OFF'], ['trip', 'CB TRIP'], ['hm', 'H   A'], ['l1', 'L1'], ['l2', 'L2'], ['l3', 'L3']]) at(k, (w, h) => { R('#eceeea', 0, 0, w, h); T(t, w / 2, h / 2 + 1, '700 17px "Arial Narrow",Arial', '#3a4042', w - 6); });
});
/** ลายเฉพาะแถวตู้ GB11–GB14 (Asefa): ป้ายชื่อ ป้าย SPD มิเตอร์จอสัมผัส ป้ายยี่ห้อ เอกสารข้างตู้ (ภาพ 512×512) */
const ART11 = { 'GB.11': [0, 0, 160, 56], 'GB.12': [170, 0, 160, 56], 'GB.13': [340, 0, 160, 56], 'GB.14B': [0, 66, 160, 56], TIE: [170, 66, 160, 56], spd: [340, 66, 166, 56], asefa: [0, 132, 190, 130], touch: [200, 132, 150, 150], paper: [360, 132, 140, 190], warn: [0, 272, 110, 100] };
export const panel11Canvas = (cv) => cv(512, 512, (c) => { const at = (k, f) => { const [x, y, w, h] = ART11[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); }, R = (s, x, y, w, h) => { c.fillStyle = s; c.fillRect(x, y, w, h); }, T = (t, x, y, f, s, m) => { c.font = f; c.fillStyle = s; c.fillText(t, x, y, m); };
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for(const k of ['GB.11', 'GB.12', 'GB.13', 'GB.14B', 'TIE']) at(k, (w, h) => { R('#f3f4f1', 0, 0, w, h); c.strokeStyle = '#b3b6b2'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); T(k, w / 2, h / 2 + 2, '600 33px "Arial Narrow",Arial', '#3a4043', w - 44); for(const x of [11, w - 11]){ c.fillStyle = '#17191a'; c.beginPath(); c.arc(x, h / 2, 5, 0, 7); c.fill(); } });
  at('spd', (w, h) => { R('#17191c', 0, 0, w, h); T('Surge Protective Device', w / 2, 19, '700 14px Arial', '#f2f4f2', w - 10); T('(SPD)', w / 2, 39, '700 15px Arial', '#f2f4f2'); });
  at('asefa', (w, h) => { R('#c9ccca', 0, 0, w, h); R('#15171b', 5, 5, w - 10, h - 10); c.fillStyle = '#1f4699'; c.strokeStyle = '#e1e8f2'; c.lineWidth = 5; c.beginPath(); c.ellipse(w / 2, h / 2, 82, 52, 0, 0, 7); c.fill(); c.stroke(); T('ASEFA', w / 2, h / 2 - 4, 'italic 900 40px Arial', '#ffffff', 134); R('#c5d0e6', 44, h / 2 + 22, 102, 4); R('#c0262e', 36, h / 2 - 28, 22, 5); });
  at('touch', (w, h) => { R('#15171a', 0, 0, w, h); R('#f0dfe2', 20, 20, 110, 96); R('#c9414d', 20, 20, 110, 14); for(let i = 0; i < 4; i++){ R('#8d6a70', 28, 44 + i * 17, 34, 4); R('#4a3a3e', 76, 42 + i * 17, 44 - i * 6, 7); } for(let i = 0; i < 4; i++) R('#3a4045', 26 + i * 27, 126, 16, 6); });
  at('paper', (w, h) => { R('#eceae0', 0, 0, w, h); for(let i = 0; i < 15; i++) R('#8f9192', 14, 20 + i * 11, 60 + (i * 37) % 52, 2); R('#3b5a92', 14, 8, 60, 6); });
  at('warn', (w, h) => { R('#86867a', 0, 0, w, h); c.lineJoin = 'round'; c.beginPath(); c.moveTo(w / 2, 9); c.lineTo(w - 9, h - 9); c.lineTo(9, h - 9); c.closePath(); c.fillStyle = '#e9b21f'; c.strokeStyle = '#17181a'; c.lineWidth = 9; c.stroke(); c.fill(); c.fillStyle = '#17181a'; c.beginPath(); [[58, 30], [43, 60], [54, 60], [49, 84], [69, 53], [57, 53], [65, 32]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.fill(); });
});
/** แสงฟุ้งของไฟเขียวที่ติดอยู่ */
export const haloCanvas = (cv) => cv(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, 'rgba(225,255,238,1)'); g.addColorStop(.17, 'rgba(120,255,170,.95)'); g.addColorStop(.34, 'rgba(20,235,90,.5)'); g.addColorStop(1, 'rgba(0,220,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
/** แถบระบายอากาศดำลายหกเหลี่ยมสลับสี่เหลี่ยมคางหมู เจาะรูถี่ (1 ภาพ = 1 ช่วงลาย) */
export const hexVentCanvas = (cv) => cv(256, 144, (c, w, h) => { c.fillStyle = '#262a30'; c.fillRect(0, 0, w, h); const P = (p) => { c.save(); c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = '#101215'; c.fill(); c.strokeStyle = '#4a5058'; c.lineWidth = 3; c.stroke(); c.clip(); c.fillStyle = '#343a41'; for(let j = 0; j < 22; j++) for(let i = 0; i < 38; i++){ c.beginPath(); c.arc(i * 7 + (j % 2) * 3.5, j * 7, 1.7, 0, 7); c.fill(); } c.restore(); };
  P([0, 1, 2, 3, 4, 5].map(i => [64 + Math.cos(i * PI / 3) * 58, 72 + Math.sin(i * PI / 3) * 62])); P([[126, 14], [254, 14], [236, 56], [144, 56]]); P([[144, 88], [236, 88], [254, 130], [126, 130]]); });

// ───────── เครื่องมือสร้าง ─────────
/** สี่เหลี่ยมมุมมนใน Path/Shape */
const rr = (S, x0, x1, y0, y1, r) => { S.moveTo(x0 + r, y0); S.lineTo(x1 - r, y0); S.absarc(x1 - r, y0 + r, r, -PI / 2, 0); S.lineTo(x1, y1 - r); S.absarc(x1 - r, y1 - r, r, 0, PI / 2); S.lineTo(x0 + r, y1); S.absarc(x0 + r, y1 - r, r, PI / 2, PI); S.lineTo(x0, y0 + r); S.absarc(x0 + r, y0 + r, r, PI, PI * 1.5); return S; };
const plate = (S, t) => new THREE.ExtrudeGeometry(S, { depth: t, bevelEnabled: false, curveSegments: 5 });
/** แผ่นลายจาก ART กว้าง w สูง h กลางที่ (x, y, z) หันไป +z */
function art(q, k, w, h, x, y, z){ const n = ART11[k], o = ART17[k], e = ART18[k], [a, b, c, d] = n || e || o || ART[k], S = n ? 512 : 1024, g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, (a + c * U.getX(i)) / S, 1 - (b + d * (1 - U.getY(i))) / S); q.put(n ? 'gqA' : e ? 'gdA' : o ? 'gcA' : 'gbA', g, V(x, y, z)); }
/** แถบเจาะรูระยะ p */
function perf(q, x0, x1, y0, y1, z, p = .0255, m17 = 'gbP'){ const n = Math.max(1, Math.round((x1 - x0) / p)), m = Math.max(1, Math.round((y1 - y0) / p)), g = new THREE.PlaneGeometry(x1 - x0, y1 - y0), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * n, U.getY(i) * m); q.put(m17, g, V((x0 + x1) / 2, (y0 + y1) / 2, z)); }
/** ผิวตามแนวเส้น P = [z, y][] : จุดซ้าย-ขวาจาก f(i, จุด, ทิศตั้งฉาก) */
function ribbon(P, f, u = 1, L = 1){ const A = [], U = [], I = []; let s = 0; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; if(i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); const [c, d] = f(p, n); A.push(...c, ...d); U.push(0, s / L, u, s / L); if(i){ const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }

/** บานประตู: ช่องกระจก W = [x0, x1, y0, y1][] ขอบยางดำ กระจกสะท้อน มือจับฝังดำ */
function door(q, x0, x1, y0, y1, W, hx, hy, m = 'gbC'){
  const S = new THREE.Shape(); rr(S, x0 + .003, x1 - .003, y0 + .003, y1 - .003, .004); for(const [a, b, c, d] of W) S.holes.push(rr(new THREE.Path(), a, b, c, d, .028)); q.put(m, plate(S, .02), V(0, 0, -.002));
  for(const [a, b, c, d] of W){ const G = rr(new THREE.Shape(), a - .011, b + .011, c - .011, d + .011, .036); G.holes.push(rr(new THREE.Path(), a + .009, b - .009, c + .009, d - .009, .022)); q.put('gbK', plate(G, .03), V(0, 0, -.004)); q.put('gbG', new THREE.PlaneGeometry(b - a, d - c), V((a + b) / 2, (c + d) / 2, .006)); }
  q.rbox('gbK', hx - .017, hx + .017, hy - .078, hy + .078, .016, .026, .004); q.rbox('dark', hx - .011, hx + .011, hy - .04, hy + .05, .024, .036, .004); q.rod('zinc', V(hx, hy + .062, .025), V(hx, hy + .062, .029), .007, 12); q.rbox('chrome', hx - .01, hx + .01, hy - .07, hy - .043, .024, .032, .003);
}
/** เบรกเกอร์ในตู้ กลางที่ (x, y) */
function breaker(q, x, y, w = .37, h = .4, k = 'acb'){
  q.span('gbB', x - w / 2, x + w / 2, y - h / 2, y + h / 2, -.1, -.05); art(q, k, w, h, x, y, -.049); const X = (u) => x + (u / 640 - .5) * w, Y = (v) => y + (.5 - v / 704) * h;
  for(const [a, b, c, d] of [[0, 640, 0, 18], [0, 640, 686, 704], [0, 18, 0, 704], [622, 640, 0, 704]]) q.span('gbB', X(a), X(b), Y(d), Y(c), -.05, -.041);   // ขอบกรอบ
  q.rbox('dark', X(424), X(454), Y(330), Y(130), -.05, -.036, .004); q.rod('dark', V(X(344), Y(580), -.05), V(X(344), Y(580), -.04), .009, 12);
}
/** ไฟสถานะ/ปุ่ม มีป้ายขาวเล็กใต้ดวง */
function lamp(q, m, x, y, z = -.062){ q.span('white', x - .0145, x + .0145, y - .03, y + .012, z, z + .002); q.rod('zinc', V(x, y, z), V(x, y, z + .008), .0135, 14); q.rod(m, V(x, y, z + .008), V(x, y, z + .02), .0115, 14, .0085); if(m === 'dark') q.span('white', x - .0012, x + .0012, y - .001, y + .009, z + .02, z + .021); }

/** รางสายเจาะรู: ขึ้นจากหลังคาตู้แล้วโค้งมาด้านหน้าเข้าหารางใหญ่ใต้ฝ้า  t = แถวตัวหนังสือ */
function riser(q, x0, x1, H, top, t){
  const P = [], zb = -.42, r = Math.min(.68, top - H - .3), n = 14; P.push([zb, H - .01]); for(let k = 0; k <= n; k++){ const a = k / n * PI / 2; P.push([zb + r - Math.cos(a) * r, top - r + Math.sin(a) * r]); } P.push([zb + r + .16, top]); const w = x1 - x0;
  q.put('gbT', ribbon(P, (p) => [[x0, p[1], p[0]], [x1, p[1], p[0]]], Math.max(1, Math.round(w / .3)), .2));
  for(const x of [x0, x1]) q.put('gbS', ribbon(P, (p, d) => [[x, p[1] + d[1] * .02, p[0] + d[0] * .02], [x, p[1] - d[1] * .09, p[0] - d[0] * .09]]));
  for(let i = 0, m = Math.floor((w - .08) / .062); i <= m; i++) q.wire('gbK', P.map((p, j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return V(x0 + .04 + i * (w - .08) / m, p[1] + (b[0] - a[0]) / l * .035, p[0] - (b[1] - a[1]) / l * .035); }), .024, 22);   // สายไฟในราง
  for(const x of [x0, x1]) for(const y of [H + .12, H + .24]) q.rod('zinc', V(x, y, zb + .012), V(x, y, zb + .032), .008, 8);
  { const g = new THREE.PlaneGeometry(Math.min(.34, w - .04), .042), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setY(i, 1 - (t + 1 - U.getY(i)) / 4); q.put('gbW', g, V((x0 + x1) / 2, H + .2, zb + .012)); }
}

/** ตู้ทั้งแถว  top = ระดับรางสายใต้ฝ้า (จากก้นตู้)  long = [x0, x1] ช่วงรางใหญ่ตามแนวหน้าตู้ */
export function buildGdb({ TF }, root, { top, long }){
  const p = new THREE.Group(); root.add(p); const q = TF.begin(), { W, D, H } = GDB, yD = .14, yM = 1.665, yT = 2.075;
  // โครงตู้: หลัง ข้าง หลังคา แผ่นกั้นระหว่างช่อง แผงด้านในหลังประตู
  q.span('gbC', 0, W, .02, H, -D, -.125); q.span('gbC', -.001, .02, .02, H, -.125, 0); q.span('gbC', W - .02, W + .001, .02, H, -.125, 0); q.span('gbC', 0, W, yT, H, -.125, -.004); q.span('gbC', 0, W, .02, yD, -.125, -.004); q.span('gbC', 0, W, yM - .02, yM + .02, -.125, -.004);
  q.span('wood', .01, W - .01, 0, .022, -D + .01, -.01); q.rbox('gbC', -.006, W + .006, H, H + .012, -D - .006, .006, .004);
  q.span('gbI', .02, W - .02, yD, yM - .02, -.125, -.1); q.span('gbI', .02, W - .02, yM + .02, yT, -.125, -.064);
  for(const [y, a, b] of [[yM, 0, W], [yT + .003, 0, W], [yD - .002, 0, W]]) q.span('dark', a + .004, b - .004, y - .004, y + .004, -.004, .001);
  let x = 0; COLS.forEach((w, i) => { const a = x, b = x += w, n = i > 2 ? i - 1 : i, X = (k) => a + w * k; if(i) { q.span('gbC', a - .012, a + .012, .02, H, -.125, -.004); q.span('dark', a - .0025, a + .0025, .025, H, -.004, .0165); }
    // แผ่นเจาะรูบนและล่าง (ด้านบนเว้นขอบขวาเรียบ)
    if(i !== 2){ const e = i === 1 ? b + COLS[2] : b; q.span('gbC', a + .003, e - .003, yT + .008, H - .002, -.004, .016); perf(q, a + .012, a + (e - a) * (i === 5 ? .84 : .86), yT + .016, H - .012, .0172); q.span('gbC', a + .003, e - .003, .025, yD - .005, -.004, .016); perf(q, a + .012, e - .012, .03, yD - .01, .0172); }
    if(i === 2){ q.span('gbC', a + .003, b - .003, yD + .003, yT - .003, -.004, .016); for(const y of [.27, 1.05, 1.96]) for(const k of [.28, .76]){ q.rod('zinc', V(X(k), y, .016), V(X(k), y, .021), .008, 12); q.rod('dark', V(X(k), y, .021), V(X(k), y, .0215), .003, 6); }
      const m = X(.5), R = (x0, x1, y0, y1) => q.span('gbR', x0, x1, y0, y1, .0183, .0195); R(a + .004, m + .006, .949, .961); R(m - .006, m + .006, .949, 1.618); R(m - .006, b - .004, 1.606, 1.618); return; }
    // ประตูบน (ช่องมิเตอร์/ไฟสถานะ) และประตูล่าง (เบรกเกอร์ 2 ตัว)
    const u = [X(.165), X(.845), 1.735, 2.0], hA = [X(.17), X(.85), 1.07, 1.575], hB = [X(.175), X(.85), .32, .815]; door(q, a, b, yM, yT, [u], X(.075), 1.87); door(q, a, b, yD, yM, [hA, hB], X(.075), .875);
    const bx = X([.6, .66, .555, .52, .44][n]); breaker(q, bx, 1.315); breaker(q, bx, .565);
    // เส้นไดอะแกรมแดง: ขึ้น-ลงจากเบรกเกอร์ เส้นแนวนอนเชื่อมบัส
    const v = X([.52, .56, .575, .56, .52][n]), z = .0183, red = (x0, x1, y0, y1, d = z) => q.span('gbR', x0, x1, y0, y1, d, d + .0012); red(v - .006, v + .006, hB[3] + .012, hA[2] - .012); for(const [y0, y1] of [[1.08, 1.114], [.766, .805]]) red(bx - .005, bx + .005, y0, y1, -.099);
    const yh = .955; if(n === 0) red(v, b - .004, yh - .006, yh + .006); if(n === 1) red(a + .004, b - .004, yh - .006, yh + .006); if(n === 2){ red(v, b - .004, yh - .006, yh + .006); red(a + .004, v + .006, 1.606, 1.618); red(v - .006, v + .006, 1.588, 1.618); } if(n === 3) red(a + .004, b - .004, yh - .006, yh + .006); if(n === 4) red(a + .004, v, yh - .006, yh + .006);
    // ป้ายชื่อช่อง สติกเกอร์สอบเทียบ
    if(n === 1) art(q, 't15', .105, .033, b - .07, 2.045, .0186); if(n === 2) art(q, 't56', .105, .033, b - .07, 2.045, .0186); if(n === 3) art(q, 't16', .105, .033, b - .07, 2.045, .0186);
    art(q, 'cal', .072, .058, b - .05, 1.622, .0186); art(q, 'blue', .056, .031, a + .045, 1.642, .0186);
    // อุปกรณ์หลังกระจกประตูบน
    const ly = 1.875, dy = .073, dx = .046, L = (m, k, j) => m && lamp(q, m, X(k[0]) + k[1] * dx, ly - j * dy), T = -.0635;
    if(n === 0){ L('gbr', [.62, 0], 0); L('gby', [.62, 1.7], 0); art(q, 'sw', .05, .012, X(.62), ly + .045, T); }
    if(n === 4){ L('gbGL', [.26, 0], 0); L('gbr', [.26, 1.3], 0); L('gby', [.26, 2.6], 0); }
    if(n === 2){ ['gbg', 'gbRL', 'gby'].forEach((m, k) => L(m, [.38, k * 1.35], 0)); ['white', 'gbg', 'dark'].forEach((m, k) => L(m, [.38, k * 1.35], 1)); }
    if(n === 1 || n === 3){ const k0 = n === 1 ? .47 : .33; ['gbGL', 'gbr', 'gby', 'white'].forEach((m, k) => L(m, [k0, k], 0)); ['gbGL', n === 1 ? 'gbr' : 'gbRL', n === 1 ? 'gby' : 'gbYL', 'dark'].forEach((m, k) => L(m, [k0, k], 1));
      for(const [m, k] of [['gby', .31], ['dark', .39], ['gby', .5], ['gbr', .63], ['gby', .7], ['dark', .77]]) lamp(q, m, X(k), 1.965); const mx = X(n === 1 ? .73 : .66), my = ly - .025; q.rbox('dark', mx - .056, mx + .056, my - .058, my + .058, -.064, -.04, .006); art(q, 'pm', .1, .104, mx, my, -.0395);
      const ax = X(n === 1 ? .345 : .215); q.rbox('dark', ax - .056, ax + .056, my - .05, my + .062, -.064, -.045, .004); art(q, 'am', .106, .106, ax, my + .006, -.0445); art(q, 'sw', .05, .036, ax, my - .083, T); q.rod('dark', V(ax, my - .085, T), V(ax, my - .085, T + .018), .011, 12); if(n === 1) lamp(q, 'dark', X(.235), ly); }
    if(n === 4) art(q, 'logo', .062, .056, b - .05, 2.138, .0186); });
  // รางสายเจาะรูเหนือตู้ เสาท่อขาว และรางใหญ่ใต้ฝ้าแนวหน้าตู้
  riser(q, 1.02, 1.32, H + .01, top, 0); riser(q, 1.34, 1.98, H + .01, top, 1); riser(q, 2.62, 2.98, H + .01, top, 2); riser(q, 3.0, 3.34, H + .01, top, 3);
  q.span('white', 2.18, 2.25, H, top + .11, -.32, -.27); q.end(p);
  { const g = TF.begin(), z0 = .34, z1 = .86, L = long[1] - long[0], y = top - .02, f = new THREE.PlaneGeometry(z1 - z0, L), U = f.attributes.uv; for(let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * 2, U.getY(i) * Math.round(L / .2)); f.rotateX(PI / 2).rotateY(PI / 2); g.put('gbT', f, V((long[0] + long[1]) / 2, y, (z0 + z1) / 2));
    for(const z of [z0, z1]) g.span('gbS', long[0], long[1], y - .012, y + .08, z - .002, z + .002); for(let k = 0; k < 6; k++) g.span('gbK', long[0], long[1], y + .012, y + .055, z0 + .05 + k * .078, z0 + .095 + k * .078); for(let X = long[0] + .5; X < long[1]; X += 1.8) for(const z of [z0 - .02, z1 + .02]) g.rod('zinc', V(X, y - .03, z), V(X, top + .11, z), .006, 6), g.span('zinc', X - .02, X + .02, y - .035, y - .012, z0 - .03, z1 + .03); g.end(p); }
}

/** ตู้ GB17 / GB.18 ของ GEN No.7 แบบรูปถ่าย: 3 ช่อง (ประตูกระจก+เบรกเกอร์ 2 ตัว / ประตูทึบ GB17 / ประตูทึบขอบดำ) แกนเดียวกับ buildGdb  top = ระดับใต้ฝ้า (จากก้นตู้) */
const C17 = [.825, .41, .4];
export const GB17 = { W: C17.reduce((a, b) => a + b, 0), D: .7, H: 2.2 };
export function buildGb17({ TF }, root, { top }){
  const q = TF.begin(), { W, D, H } = GB17, yD = .16, yM = 1.658, yT = 2.089, C = 'gcC', K = 'gcK', a1 = C17[0], a2 = a1 + C17[1], X = (k) => a1 * k, z = .0183, Z = .0186;
  // โครงตู้ ฐาน แผงด้านในหลังประตูกระจก
  q.span(C, 0, W, .03, H, -D, -.125); q.span(C, a1, W, .03, H, -.125, -.004); q.span(C, 0, .02, .03, H, -.125, -.002); q.span(C, a1 - .02, a1, .03, H, -.125, -.002); for(const [y0, y1] of [[.03, yD], [yM - .02, yM + .02], [yT, H]]) q.span(C, 0, a1, y0, y1, -.125, -.004);
  q.span('gbI', .02, a1 - .02, yD, yM - .02, -.125, -.1); q.span('gbI', .02, a1 - .02, yM + .02, yT, -.125, -.064); q.rbox(C, -.005, a2 - .002, H, H + .012, -D - .005, .017, .004); q.rbox(K, a2 + .002, W + .005, H, H + .012, -D - .005, .017, .004);
  q.span(C, .025, W - .025, 0, .06, -D + .02, -.012); for(const x of [.05, .075, a1 - .05, a1 - .025, a1 + .03, a1 + .055, a2 - .055, a2 - .03, a2 + .03, a2 + .055, W - .075, W - .05]) q.nut(V(x, .03, -.012), V(0, 0, 1), .009);
  // แผ่นเจาะรูบน-ล่างทีละช่อง และประตู
  [[0, a1, C, 'gcP', .86], [a1, a2, C, 'gcP', .72], [a2, W, K, 'gcQ', .72]].forEach(([a, b, m, h, e]) => { q.span(m, a + .003, b - .003, yT + .006, H - .001, -.004, .016); perf(q, a + .01, a + (b - a) * e, yT + .012, H - .01, .0172, .0245, h); q.span(m, a + .003, b - .003, .058, yD - .005, -.004, .016); perf(q, a + .01, b - .01, .062, yD - .008, .0172, .0245, h); });
  for(const x of [a1, a2]) q.span('dark', x - .003, x + .003, .06, H, -.004, .008); for(const [y, b] of [[yM, a1], [yT + .001, W], [yD - .002, W]]) q.span('dark', .003, b - .003, y - .003, y + .003, -.004, .004);
  const U = [X(.155), X(.84), 1.732, 2.005], A = [X(.16), X(.845), 1.12, 1.59], B = [X(.17), X(.85), .351, .796]; door(q, 0, a1, yM, yT, [U], X(.085), 1.873, C); door(q, 0, a1, yD, yM, [A, B], X(.09), .88, C); door(q, a1, a2, yD, yT, [], a1 + C17[1] * .17, 1.09, C); door(q, a2, W, yD, yT, [], a2 + C17[2] * .19, 1.1, C);
  // เบรกเกอร์ 2 ตัว ป้าย และพวงกุญแจที่ตัวบน
  const ba = X(.55), bb = X(.56); breaker(q, ba, 1.343, .345, .35); breaker(q, bb, .622, .335, .33, 'mtz'); art(q, 'n7', .05, .0165, ba, 1.538, -.098); art(q, 'acbg', .05, .0165, ba + .01, 1.146, -.047); art(q, 'out', .05, .0165, bb, .436, -.098);
  { const x = ba - .075, y = 1.37; q.rod('zinc', V(x, y, -.05), V(x, y, -.034), .008, 12); q.wire('dark', [V(x, y + .02, -.036), V(x - .006, y - .02, -.032), V(x + .002, y - .045, -.034)], .0022, 10); q.rod('chrome', V(x, y - .055, -.036), V(x, y - .055, -.033), .009, 14); q.span('chrome', x - .003, x + .003, y - .095, y - .06, -.036, -.033); }
  // เส้นไดอะแกรม: แดงคล้ำบนช่องซ้าย แดงสดบนช่อง GB17 มีสะพานโค้งข้ามจุดแดง และลูกศรขึ้น
  const red = (x0, x1, y0, y1, d = z, m = 'gcR') => q.span(m, x0, x1, y0, y1, d, d + .0012), v = X(.49), yh = .835, hx = X(.795), hr = .033, t = .005; red(v - t, v + t, B[3] + .012, A[2] - .012); red(v, hx - hr + t, yh - t, yh + t); red(hx + hr - t, a1 - .004, yh - t, yh + t); red(ba - t, ba + t, 1.548, A[3], -.099); red(bb - t, bb + t, B[2], .426, -.099);
  { const S = new THREE.Shape(); S.absarc(0, 0, hr + t, 0, PI); S.absarc(0, 0, hr - t, PI, 0, true); q.put('gcR', new THREE.ShapeGeometry(S, 20), V(hx, yh, z + .001)); q.put('gbR', new THREE.CircleGeometry(.0125, 24), V(hx, yh + .008, z + .001)); }
  { const x = a1 + C17[1] * .5; red(a1 + .004, x + t, yh - t, yh + t, z, 'gbR'); red(x - t, x + t, yh, 1.035, z, 'gbR'); q.put('gbR', new THREE.ShapeGeometry(new THREE.Shape([[-.021, 1.03], [.021, 1.03], [0, 1.072]].map(([a, b]) => new THREE.Vector2(a, b)))), V(x, 0, z + .0008)); art(q, 'arrow', .05, .0215, x, .985, z + .002); }
  // ป้าย โลโก้ สติกเกอร์ เอกสาร เทปเขียนมือ
  art(q, 'n17', .084, .032, a2 - .055, 2.062, Z); art(q, 'sefa', .088, .075, a2 - .058, 2.146, Z); art(q, 'danger', .048, .096, X(.09), .748, Z); art(q, 'danger', .048, .096, a1 + C17[1] * .17, .96, Z); art(q, 'blue', .05, .028, .03, 1.632, Z);
  q.span('gbI', a2 + .076, a2 + .312, 1.366, 1.556, .018, .0195); art(q, 'doc', .236, .19, a2 + .194, 1.461, .0205); art(q, 'tape', .18, .055, X(.5), .272, Z); art(q, 'pouch', .088, .125, .05, 1.425, Z);
  // แผงมิเตอร์หลังกระจกบน
  const ly = 1.888, T = -.0635; [['white', .27], ['gby', .34], ['gbg', .407], ['gbGL', .476], ['gbr', .544], ['gby', .613], ['gbr', .68], ['gby', .75], ['gcB', .815]].forEach(([m, k]) => lamp(q, m, X(k), ly)); for(const k of [.34, .75]) art(q, 'tag', .04, .0095, X(k), 1.93, T); art(q, 'tag', .045, .01, X(.553), 1.752, T);
  q.rbox('dark', X(.35) - .046, X(.35) + .046, 1.752, 1.844, -.064, -.045, .004); art(q, 'am', .086, .086, X(.35), 1.798, -.0445); for(const k of [.476, .615]){ art(q, 'sw', .042, .046, X(k), 1.806, T); q.rod('dark', V(X(k), 1.806, T), V(X(k), 1.806, T + .018), .0125, 14); q.put('dark', new THREE.BoxGeometry(.008, .032, .012), V(X(k), 1.812, T + .022), Q(0, 0, .5)); }
  q.rbox('dark', X(.75) - .046, X(.75) + .046, 1.75, 1.852, -.064, -.036, .004); art(q, 'relay', .084, .094, X(.75), 1.801, -.0355); q.span('gbRL', X(.75) - .034, X(.75) + .034, 1.757, 1.762, -.036, -.0335);
  // กล่องท่อสังกะสีครอบบัสบาร์ขึ้นฝ้า และท่อร้อยสายหลังตู้
  { const x0 = X(.5), x1 = X(.965), z0 = -.55, z1 = -.2; q.span('gcD', x0, x1, H + .01, top, z0, z1); for(let y = H + .155; y < top; y += .62) q.rbox('gcD', x0 - .018, x1 + .018, y, y + .035, z0 - .018, z1 + .018, .003), q.span('dark', x0 - .012, x1 + .012, y + .015, y + .019, z0 - .019, z1 + .019); q.rbox('gcD', x0 - .02, x1 + .02, H + .01, H + .03, z0 - .02, z1 + .02, .003); for(const x of [x0 + .03, (x0 + x1) / 2, x1 - .03]) q.nut(V(x, H + .172, z1 + .018), V(0, 0, 1), .006); }
  for(const [k, r] of [[.12, .045], [.32, .028], [.44, .028]]){ const x = a1 + .02 + k; q.rod('coV', V(x, H + .01, -.4), V(x, top, -.4), r, 14); q.rod('zinc', V(x, H + .012, -.4), V(x, H + .04, -.4), r + .012, 14); } for(const x of [a2 + .2, a2 + .27]) q.span('coT', x, x + .04, H + .012, top, -.46, -.42);
  q.end(root);
}

/** ตู้ GB.18 ของ GEN No.8 แบบรูปถ่าย (Asefa): 2 ช่อง ประตูกระจกเหลี่ยมเต็มความสูง คาดดำลายหกเหลี่ยมบน-ล่าง เบรกเกอร์ 3 ตัว เส้นไดอะแกรมแดง   แกนเดียวกับ buildGdb  top = ระดับฝ้า (จากก้นตู้) */
export const GB18 = { W: 1.64, D: .8, H: 2.2 };
export function buildGb18({ TF }, root, { top }){
  const q = TF.begin(), { W, D, H } = GB18, w = W / 2, C = 'gdC', K = 'gcK', yD = .15, yT = 2.082, zi = -.1, Z = .0186, y0 = .215, y1 = 2.0, ga = .21, gb = .785;
  q.span(C, 0, W, .05, H - .01, -D, -.14); for(const x of [0, w - .012, W - .02]) q.span(C, x, x + (x && x < W - .1 ? .024 : .02), .05, H - .01, -.14, -.003); q.span(C, 0, W, .05, yD, -.14, -.004); q.span(C, 0, W, yT, H - .01, -.14, -.004); q.rbox(K, -.004, W + .004, H - .012, H, -D - .004, .02, .004);
  q.span(C, .03, W - .03, 0, .055, -D + .02, -.01); for(const x of [.055, .085, w - .06, w - .03, w + .03, w + .06, W - .085, W - .055]) q.nut(V(x, .028, -.01), V(0, 0, 1), .01);
  q.span('gdI', .02, W - .02, yD, yT, -.14, zi); q.span('dark', w - .003, w + .003, .055, H, -.004, .012);
  const red = (a, b, c, d, z = zi) => q.span('gbR', a, b, c, d, z + .0015, z + .003), lampAt = (m, x, y, tag, up = 1) => { art(q, tag, .031, .021, x, y + up * .025, zi + .002); q.span('white', x - .0155, x + .0155, y - .016, y + .016, zi, zi + .0018); q.rod('zinc', V(x, y, zi), V(x, y, zi + .009), .0148, 16); q.rod(m, V(x, y, zi + .009), V(x, y, zi + .024), .0128, 16, .0105); if(m === 'gbGL') q.put('gdL', new THREE.PlaneGeometry(.085, .085), V(x, y, zi + .027)); };
  for(let k = 0; k < 2; k++){ const x0 = k * w, x1 = x0 + w, X = (u) => x0 + u * w, a = X(ga), b = X(gb);
    // คาดดำบน-ล่างลายหกเหลี่ยม
    for(const [c, d, e, f] of [[yT + .006, H - .001, H - .068, H - .01], [.057, yD - .006, .078, .136]]){ q.span(K, x0 + .003, x1 - .003, c, d, -.004, .02); const g = new THREE.PlaneGeometry(w - .06, f - e), U = g.attributes.uv; for(let i = 0; i < 4; i++) U.setX(i, U.getX(i) * 7.5); q.put('gdH', g, V((x0 + x1) / 2, (e + f) / 2, .0212)); }
    // บานประตูกระจกขอบเหลี่ยม ขอบขาวบาง
    { const S = new THREE.Shape([[x0 + .003, yD], [x1 - .003, yD], [x1 - .003, yT], [x0 + .003, yT]].map(p => new THREE.Vector2(...p))); S.holes.push(new THREE.Path([[a, y0], [a, y1], [b, y1], [b, y0]].map(p => new THREE.Vector2(...p)))); q.put(C, plate(S, .02), V(0, 0, -.002)); }
    for(const [c, d, e, f] of [[a - .003, a + .001, y0, y1], [b - .001, b + .003, y0, y1], [a, b, y0 - .003, y0 + .001], [a, b, y1 - .001, y1 + .003]]) q.span('ivory', c, d, e, f, .012, .0192); q.put('gbG', new THREE.PlaneGeometry(b - a, y1 - y0), V((a + b) / 2, (y0 + y1) / 2, .008));
    { const h = X(.09), y = 1.05; q.rbox('gbK', h - .019, h + .019, y - .08, y + .08, .016, .03, .004); q.rbox('dark', h - .013, h + .011, y - .06, y + .058, .028, .044, .005); q.rod('gbK', V(h - .001, y + .045, .03), V(h - .001, y + .045, .046), .017, 18); q.rod('chrome', V(h - .001, y + .045, .046), V(h - .001, y + .045, .048), .0075, 14); q.rod('chrome', V(h, y - .045, .044), V(h, y - .045, .047), .0095, 16); q.span('dark', h - .0012, h + .0012, y - .051, y - .039, .047, .0475); art(q, 'danger', .05, .1, X(.157), y - .008, Z); }
    // แนวต่อแผงด้านใน
    for(const y of [1.955, 1.66, 1.055, .873, .28]){ q.span('dark', X(.03), X(.97), y - .004, y + .003, zi, zi + .002); q.span('gdI', X(.03), X(.97), y + .003, y + .012, zi, zi + .006); }
    if(!k){                                                                                          // ช่องซ้าย: รับไฟจาก GEN.8
      art(q, 'n18', .086, .036, x1 - .05, yT - .024, Z); q.put('gdB', new THREE.PlaneGeometry(.088, .118), V(X(.107), .902, .0225), Q(0, 0, -.06)); art(q, 'bag', .084, .112, X(.107), .902, .024);
      [['l1', .353], ['l2', .42], ['l3', .49], ['l1', .627], ['l2', .693], ['l3', .757]].forEach(([t, u]) => lampAt('chrome', X(u), 1.885, t, -1)); art(q, 'gen8', .058, .017, X(.42), 1.921, zi + .002); art(q, 'bus8', .058, .017, X(.693), 1.921, zi + .002);
      q.rbox('dark', X(.355) - .051, X(.355) + .051, 1.742, 1.844, zi, zi + .026, .006); art(q, 'pm8', .096, .096, X(.355), 1.793, zi + .0268); q.rbox('dark', X(.495) - .047, X(.495) + .047, 1.747, 1.841, zi, zi + .018, .004); art(q, 'v8', .09, .09, X(.495), 1.794, zi + .0188);
      art(q, 'sel8', .046, .046, X(.495), 1.706, zi + .002); q.rod('dark', V(X(.495), 1.706, zi), V(X(.495), 1.706, zi + .02), .013, 16); q.put('dark', new THREE.BoxGeometry(.01, .036, .012), V(X(.495), 1.706, zi + .024), Q(0, 0, .65));
      const u = X(.56); art(q, 'tri', .06, .055, u, 1.618, zi + .002); q.put('gbR', new THREE.ShapeGeometry(new THREE.Shape([[-.022, 1.588], [.022, 1.588], [.006, 1.56], [.006, 1.535], [-.006, 1.535], [-.006, 1.56]].map(p => new THREE.Vector2(...p)))), V(u, 0, zi + .0035)); art(q, 'in8', .05, .02, u, 1.546, zi + .005);
      [['gbGL', .645, 'on'], ['gbr', .686, 'off'], ['gby', .727, 'trip'], ['dark', .766, 'hm']].forEach(([m, x, t]) => lampAt(m, X(x), 1.606, t)); q.span('white', X(.766) - .0012, X(.766) + .0012, 1.608, 1.616, zi + .024, zi + .0255);
      acb(X(.565), 1.345); const v = X(.58); red(v - .0055, v + .0055, .58, 1.165); red(v, w - .015, .955, .966); art(q, 'tie', .05, .0145, v, .572, zi + .0035);
      { const x = X(.36), y = .967; q.rod('chrome', V(x, y, zi), V(x, y, zi + .016), .012, 14); q.put('chrome', new THREE.BoxGeometry(.05, .009, .008), V(x - .008, y, zi + .02), Q(0, 0, .08)); }   // หูบิดล็อกแผง
      { const X0 = X(.565) - .086, y = 1.405; q.rod('chrome', V(X0, y, zi + .055), V(X0, y, zi + .058), .0105, 16); q.span('chrome', X0 - .003, X0 + .003, y - .04, y - .008, zi + .055, zi + .058); q.rod('zinc', V(X0, y + .032, zi + .05), V(X0, y + .032, zi + .062), .008, 12); }   // กุญแจเสียบค้าง
    } else {                                                                                       // ช่องขวา: จ่ายไป ATS.14A1 / ATS.14A2
      art(q, 'brand', .37, .0335, x1 - .19, yT + .029, .0215); const v = X(.446); acb(v, 1.362); acb(v, .538, .335, .34);
      art(q, 'a1', .05, .0145, v, 1.561, zi + .0035); art(q, 'a2', .05, .0145, v, .724, zi + .0035); red(v - .0055, v + .0055, .732, 1.18); red(x0 + .015, v, .955, .966); for(const y of [1.608, .82]) [['gbGL', .575, 'on'], ['gbr', .613, 'off'], ['gby', .651, 'trip']].forEach(([m, x, t]) => lampAt(m, X(x), y, t)); } }
  function acb(x, y, bw = .345, h = .356){ q.span('gbB', x - bw / 2, x + bw / 2, y - h / 2, y + h / 2, zi, zi + .05); art(q, 'mtz8', bw, h, x, y, zi + .051); for(const [a, b, c, d] of [[0, 640, 0, 20], [0, 640, 640, 660], [0, 20, 0, 660], [620, 640, 0, 660]]) q.span('gbB', x + (a / 640 - .5) * bw, x + (b / 640 - .5) * bw, y + (.5 - d / 660) * h, y + (.5 - c / 660) * h, zi + .05, zi + .06); q.rbox('dark', x + (418 / 640 - .5) * bw, x + (446 / 640 - .5) * bw, y + (.5 - 244 / 660) * h, y + (.5 - 78 / 660) * h, zi + .05, zi + .066, .004); }
  // รางสายสังกะสีขึ้นฝ้าหลังตู้ สายดำ และขดสายบนหลังคาตู้
  for(const [x0, x1] of [[.44, .76], [1.08, 1.4]]){ const z = -.4, P = [[z, H], [z, top]]; q.put('gbT', ribbon(P, (p) => [[x0, p[1], p[0]], [x1, p[1], p[0]]], 1, .2)); for(const x of [x0, x1]) q.span('gbS', x - .002, x + .002, H, top, z - .09, z + .02); for(let i = 0; i < 6; i++) q.rod('gbK', V(x0 + .035 + i * .05, H - .01, z - .045), V(x0 + .035 + i * .05, top, z - .045), .021, 9); for(const y of [H + .3, H + .8]) if(y < top) q.span('zinc', x0 - .04, x1 + .04, y, y + .035, z - .13, z - .09); }
  for(let i = 0; i < 7; i++) q.put('rubber', new THREE.TorusGeometry(.055, .009, 7, 22), V(.98 + i * .021, H + .06, -.14), Q(0, PI / 2 + (i % 3 - 1) * .12, 0));
  q.end(root);
}

/** แถวตู้ GB11 – GB14 ของ GEN No.1/No.2 แบบรูปถ่าย (Asefa): 2 ชุด ชุดละ 4 ช่อง แต่ละช่องมีประตูเล็กบน (มิเตอร์/ไฟสถานะ) และประตูสูงกระจก 2 บาน
 *   แกนเดียวกับ buildGdb  sets = [[x ขอบช่อง 5 ค่า]] ต่อชุด  D = ลึก  top = ระดับฝ้า (จากก้นตู้) */
const C11 = [['GB.11', 'mtr', 'acb', 'acb'], ['', '', 'spd', 'acb'], ['TIE', 'tie', 'acb', 'spd'], ['GB.12', 'mtr', 'acb', 'acb'], ['GB.13', 'mtr', 'acb', 'acb'], ['', '', 'spd', 'acb'], ['TIE', 'tie', 'acb', 'spd'], ['GB.14B', 'full', 'acb', 'acb']];
export const GB11H = 2.2;
export function buildGb11({ TF }, root, { sets, D, top }){
  const q = TF.begin(), H = GB11H, C = 'gbC', yD = .19, yB = .05, yM = 1.665, yT = 2.06, Z = .0186, z = .0183, t = .005;
  const red = (x0, x1, y0, y1, d = z) => q.span('gbR', Math.min(x0, x1), Math.max(x0, x1), y0, y1, d, d + .0012);
  // ช่องลมบานเกล็ดข้าง/หลังตู้: ร่องเฉียง
  const slots = (x, s, zc, yc, n, w) => { for(let r = 0; r < 2; r++) for(let i = 0; i < n; i++) q.put('dark', new THREE.BoxGeometry(.004, .085, .013), V(x + s * .0015, yc + r * .11, zc + (i - (n - 1) / 2) * w), Q(-.3, 0, 0)); };
  sets.forEach((B, g) => { const x0 = B[0], x1 = B[4];
    // โครงตู้ ฐาน หลังคา แผงด้านในหลังประตู
    q.span(C, x0, x1, yB, H, -D, -.125); for(const x of [x0, x1 - .02]) q.span(C, x, x + .02, yB, H, -.125, -.002); for(const [a, b] of [[yB, yD], [yM - .02, yM + .02], [yT, H]]) q.span(C, x0, x1, a, b, -.125, -.004); q.span(C, x0 + .015, x1 - .015, 0, yB, -D + .02, -.012); q.rbox(C, x0 - .004, x1 + .004, H, H + .014, -D - .006, .02, .004);
    q.span('gbI', x0 + .02, x1 - .02, yD, yM - .02, -.125, -.1); q.span('gbI', x0 + .02, x1 - .02, yM + .02, yT, -.125, -.064); for(const y of [yM, yT + .002, yD - .002]) q.span('dark', x0 + .004, x1 - .004, y - .003, y + .003, -.004, .002);
    for(let k = 0; k < 4; k++){ const a = B[k], b = B[k + 1], w = b - a, X = (u) => a + w * u, [name, up, wa, wb] = C11[g * 4 + k], m = X(.5);
      if(k){ q.span(C, a - .012, a + .012, yB, H, -.125, -.004); q.span('dark', a - .0025, a + .0025, yB, H, -.004, .01); }
      for(const [c, d, r, e] of [[yT + .006, H - .002, 3, k === 3 ? b - .125 : b - .02], [yB + .006, yD - .006, 3, b - .02]]){ q.span(C, a + .003, b - .003, c, d, -.004, .016); const h = .034 * r; perf(q, a + .02, e, (c + d) / 2 - h / 2, (c + d) / 2 + h / 2, .0172, .034); }
      for(const x of [a + .05, a + .085, b - .085, b - .05]) q.nut(V(x, .027, -.012), V(0, 0, 1), .009);
      // ประตูบน-ล่าง ช่องกระจกขอบยางดำ
      const u = [X(.19), X(.83), 1.735, 1.99], A = [X(.2), X(.83), 1.08, 1.575], F = [X(.2), X(.83), .32, .8]; door(q, a, b, yM, yT, [u], X(.075), 1.87); door(q, a, b, yD, yM, [A, F], X(.08), .92);
      art(q, 'danger', .046, .092, X(.08), .785, Z); if(name) art(q, name, .1, .035, b - .068, 2.034, Z); art(q, 'cal', .07, .057, b - .05, 1.618, Z); art(q, 'blue', .054, .03, a + .045, 1.637, Z);
      if(k === 3) art(q, 'asefa', .105, .072, b - .063, (yT + H) / 2 + .002, .0178);
      if(g && k === 3){ const P = V(X(.08), .975, .05), E = V(X(.08) - .062, .925, .125); q.rod('dark', V(X(.08), .975, .03), V(X(.08), .975, .062), .014, 14); q.rod('gbK', P, E, .0115, 10, .009); q.rod('gbK', E, V(E.x - .012, E.y - .014, E.z + .008), .009, 10, .006); }   // คันมือจับที่ดึงออกค้างไว้
      // หลังกระจกล่าง: เบรกเกอร์ หรือผังป้องกันไฟกระชาก
      const bx = X(.6), bw = Math.min(.38, w * .46); for(const [kind, W] of [[wa, A], [wb, F]]){ const yc = (W[2] + W[3]) / 2, d = -.099;
        if(kind === 'acb'){ breaker(q, bx, yc + .005, bw, bw * 1.08, W === A ? 'acb' : 'mtz'); red(bx - t, bx + t, W[2] - .02, yc - bw * .54, d); red(bx - t, bx + t, yc + bw * .55, W[3] + .02, d); }
        else { const s = X(.66), e = Math.min(.17, w * .2), pos = W === A; red(s - t, s + t, pos ? W[2] - .02 : W[2] + .1, pos ? yc + .09 : yc + .08, d); if(!pos){ red(s, s + e - .03, W[2] + .1 - t, W[2] + .1 + t, d); red(s + e - .03 - t, s + e - .03 + t, W[2] + .1, W[3] + .02, d); }
          const ty = pos ? yc + .09 : yc + .08; q.put('gbR', new THREE.ShapeGeometry(new THREE.Shape([[-.018, 0], [.018, 0], [0, .034]].map((p) => new THREE.Vector2(...p)))), V(s, ty, d + .0015)); art(q, 'warn', .055, .05, s, ty + .068, d + .001); art(q, 'spd', .125, .042, s, yc - .01, d + .003); } }
      // แผงมิเตอร์หลังกระจกบน
      const ly = 1.885, dx = .047, L = (n, x, y) => lamp(q, n, x, y), pm = (x, s = .1) => { q.rbox('dark', x - s * .56, x + s * .56, 1.858 - s * .58, 1.858 + s * .58, -.064, -.042, .005); art(q, 'pm8', s, s * 1.04, x, 1.858, -.0415); };
      if(up === 'mtr'){ pm(X(.45)); const s = X(.45) + .09; ['gbGL', 'gby', 'gbr'].forEach((n, i) => L(n, s + i * .045, ly)); ['gbr', 'gby', 'dark'].forEach((n, i) => L(n, s + i * .045, ly - .07)); }
      if(up === 'tie'){ ['gbg', 'gbRL', 'gby'].forEach((n, i) => L(n, m + (i - .2) * dx, ly)); ['white', 'gbg', 'dark'].forEach((n, i) => L(n, m + (i - .2) * dx, ly - .07)); }
      if(up === 'full'){ pm(X(.35), .105); ['gbGL', 'gbr', 'gby', 'white'].forEach((n, i) => L(n, X(.5) + i * dx * .86, ly)); ['gbGL', 'gbr', 'gby', 'dark'].forEach((n, i) => L(n, X(.5) + i * dx * .86, ly - .07)); const x = X(.755); q.rbox('dark', x - .06, x + .06, 1.806, 1.926, -.064, -.034, .006); art(q, 'touch', .112, .112, x, 1.866, -.0335); L('dark', X(.25), 1.85); L('dark', X(.36), 1.765); ['gbr', 'gby', 'gbr', 'gby'].forEach((n, i) => L(n, X(.3) + i * .11, 1.962)); }
      // เส้นไดอะแกรมแดงบนบานประตู
      const yh = .94, v = m; red(v - t, v + t, F[3] + .012, A[2] - .012);
      if(k === 0) red(v, b - .003, yh - t, yh + t); if(k === 1){ const e = b - w * .07; red(a + .003, e + t, yh - t, yh + t); red(e - t, e + t, yh, 1.632); red(e, b - .003, 1.622, 1.632); } if(k === 2){ red(a + .003, v + t, 1.622, 1.632); red(v - t, v + t, A[3] + .012, 1.632); red(v, b - .003, yh - t, yh + t); } if(k === 3) red(a + .003, v, yh - t, yh + t);
      // หลังตู้: แผ่นฝาแยกช่อง ร่องลม
      q.span('dark', a - .002, a + .002, yB, H, -D - .0015, -D); for(const y of [.5, 1.85]) for(let i = 0; i < 9; i++) q.put('dark', new THREE.BoxGeometry(.012, .085, .004), V(m + (i - 4) * .032, y, -D - .001), Q(0, 0, .3)); for(const y of [.14, 1.1, 2.1]) for(const x of [a + .05, b - .05]) q.rod('zinc', V(x, y, -D), V(x, y, -D - .006), .009, 10);
    }
    // ข้างตู้: ร่องลม มือจับฝังดำ แนวต่อแผ่น เอกสารติดข้าง
    for(const [x, s] of g ? [[x1, 1]] : [[x0, -1]]){ slots(x, s, -D * .55, 1.84, 11, .036); slots(x, s, -D * .55, .24, 11, .036); q.span('dark', x - .001, x + .001, 1.155, 1.159, -D + .01, -.01);
      for(const [y, zz] of [[1.62, -.13], [1.62, -D + .1], [.55, -.13], [.55, -D + .1]]){ q.span('gbK', x - .004, x + .004, y - .065, y + .065, zz - .022, zz + .022); q.span('chrome', x - .005, x + .0055, y - .045, y - .02, zz - .01, zz + .01); }
      const o = new THREE.PlaneGeometry(.15, .2), U = o.attributes.uv, [pa, pb, pc, pd] = ART11.paper; for(let i = 0; i < 4; i++) U.setXY(i, (pa + pc * U.getX(i)) / 512, 1 - (pb + pd * (1 - U.getY(i))) / 512); q.put('gqA', o, V(x + s * .003, 1.38, -D * .6), Q(0, s * PI / 2, 0)); }
    // รางสายเจาะรูและกล่องสังกะสีจากหลังคาตู้ขึ้นฝ้า เสาเหล็กรับราง
    const zb = -D + .34, W = x1 - x0; [[.05, .2, 1], [.27, .44, 0], [.5, .67, 1], [.74, .95, 0]].forEach(([a, b, box]) => { const A = x0 + W * a, E = x0 + W * b;
      if(box){ q.span('gcD', A, E, H + .01, top, zb - .22, zb); for(let y = H + .3; y < top - .1; y += .6) q.rbox('gcD', A - .016, E + .016, y, y + .035, zb - .236, zb + .016, .003); return; }
      q.put('gbT', ribbon([[zb, H], [zb, top]], (p) => [[A, p[1], p[0]], [E, p[1], p[0]]], Math.max(1, Math.round((E - A) / .3)), .2)); for(const x of [A, E]) q.span('gbS', x - .002, x + .002, H, top, zb - .1, zb + .02); for(let i = 0, n = Math.floor((E - A) / .07); i < n; i++) q.rod('gbK', V(A + .04 + i * .07, H - .01, zb - .05), V(A + .04 + i * .07, top, zb - .05), .022, 8); });
    for(const u of [.235, .705]){ const x = x0 + W * u; q.span('gqS', x - .05, x + .05, H + .01, top, zb + .06, zb + .066); for(const k of [-.05, .044]) q.span('gqS', x + k, x + k + .006, H + .01, top, zb, zb + .066); q.span('gqS', x - .08, x + .08, H + .012, H + .02, zb - .03, zb + .1); }
  });
  q.end(root);
}

/** พื้นอีพ็อกซี่สีเขียวของห้อง GEN No.1–No.4 (ทั้งห้องในภาพเดียว 2048×1024 = ยาว×กว้าง เมตร): เงา ลายลูกกลิ้ง รอยถลอกเห็นพื้นปูน คราบ และรอยขีด */
export const epoxyCanvas = (cv, W, H) => cv(2048, 1024, (c, w, h) => { const r = seq(4711), S = w / W, blob = (x, y, q, f, n = 11) => { c.fillStyle = f; c.beginPath(); const P = []; for(let i = 0; i < n; i++){ const a = i / n * PI * 2, k = q * (.55 + r() * .6); P.push([x + Math.cos(a) * k * 1.5, y + Math.sin(a) * k]); } P.forEach((v, i) => { const u = P[(i + 1) % n], m = [(v[0] + u[0]) / 2, (v[1] + u[1]) / 2]; i ? c.quadraticCurveTo(...v, ...m) : c.moveTo(...m); }); const u = P[1]; c.quadraticCurveTo(...P[0], (P[0][0] + u[0]) / 2, (P[0][1] + u[1]) / 2); c.closePath(); c.fill(); };
  const soft = (x, y, q, a, k) => { const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(${a},${k})`); g.addColorStop(1, `rgba(${a},0)`); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); };
  c.fillStyle = '#8ccb8b'; c.fillRect(0, 0, w, h);
  for(let i = 0; i < 90; i++) soft(r() * w, r() * h, 60 + r() * 190, r() < .5 ? '178,226,168' : '84,148,98', .14 + r() * .2);
  for(let i = 0; i < 120; i++){ c.fillStyle = `rgba(${r() < .5 ? '190,232,182' : '98,166,108'},${.03 + r() * .06})`; c.fillRect(r() * w, r() * h, S * (1 + r() * 3), S * .25); }        // แนวลูกกลิ้ง
  for(let i = 0; i < 26; i++) soft(r() * w, r() * h, 20 + r() * 60, '70,92,72', .12 + r() * .14);                                                                                      // คราบ
  for(let i = 0; i < 64; i++){ const x = r() * w, y = r() * h; for(let k = 0, n = 1 + r() * 5; k < n; k++){ const a = x + (r() - .5) * S * 1.1, b = y + (r() - .5) * S * .5, q = S * (.012 + r() * r() * .075); blob(a, b, q * 1.16, 'rgba(198,234,190,.75)'); blob(a, b, q, r() < .7 ? '#8b7f80' : '#a39a90'); } }   // สีลอกเห็นปูน
  for(let i = 0; i < 900; i++){ c.fillStyle = r() < .6 ? 'rgba(96,104,92,.45)' : 'rgba(214,240,206,.5)'; c.beginPath(); c.arc(r() * w, r() * h, .4 + r() * 1.1, 0, 7); c.fill(); }
  c.lineCap = 'round'; for(let i = 0; i < 150; i++){ c.strokeStyle = `rgba(${r() < .5 ? '206,238,200' : '78,112,84'},${.15 + r() * .3})`; c.lineWidth = .6 + r() * 1.3; let x = r() * w, y = r() * h; const a = r() * 6.28, l = S * (.1 + r() * .6); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 9, y + Math.sin(a) * l * .5 + r() * 9, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });
