/** วาดฉากหลังเมืองยามเย็น: ท้องฟ้าม่วงชมพู เมืองกลับหัวด้านบน ตึกมีไฟ และพื้นสะท้อนแสง */
export function drawCity(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(dpr, dpr);

  let seed = 11;
  const rnd = (a = 0, b = 1) => {
    seed = (seed * 16807) % 2147483647;
    return a + ((b - a) * seed) / 2147483647;
  };
  const horizon = h * (w <= 760 ? 0.38 : 0.74); // จอแคบ: ตัวละครอยู่ครึ่งบน (ตรงกับ CharacterSelect.module.css)

  const gradient = (y0: number, y1: number, stops: [number, string][]) => {
    const q = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([t, c]) => q.addColorStop(t, c));
    return q;
  };

  g.fillStyle = gradient(0, horizon, [
    [0, '#2a1c55'], [0.3, '#6b3f94'], [0.55, '#b96aae'], [0.8, '#f09a9c'], [1, '#ffc78f'],
  ]);
  g.fillRect(0, 0, w, horizon);

  // เมฆบางเป็นริ้วแนวนอน
  for (let i = 0; i < 46; i++) {
    const y = rnd(h * 0.12, h * 0.56);
    const rx = rnd(w * 0.08, w * 0.32);
    g.save();
    g.translate(rnd(0, w), y);
    g.scale(rx, rnd(3, 13));
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    const color = rnd() < 0.5 ? '255,176,196' : '98,54,140';
    q.addColorStop(0, `rgba(${color},${rnd(0.12, 0.32)})`);
    q.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = q;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  // ตึกหนึ่งหลัง: base = แนวฐาน, dir = -1 ตั้งขึ้น / 1 ห้อยลงมาจากด้านบน
  const tower = (x: number, bw: number, bh: number, base: number, dir: 1 | -1, body: string, light: number) => {
    const top = dir < 0 ? base - bh : base;
    g.fillStyle = body;
    g.fillRect(x, top, bw, bh);
    const setback = bw * rnd(0.12, 0.3);
    const crown = bh * rnd(0.05, 0.14);
    g.fillRect(x + setback, dir < 0 ? top - crown : top + bh, bw - setback * 2, crown);
    if (rnd() < 0.35) g.fillRect(x + bw / 2 - 0.7, dir < 0 ? top - crown * 2.2 : top + bh, 1.4, crown * 2.2);
    const step = Math.max(3.2, bw / 13);
    for (let yy = top + 4; yy < top + bh - 3; yy += step * 1.15) {
      for (let xx = x + 3; xx < x + bw - 3; xx += step) {
        if (rnd() > light) continue;
        g.fillStyle = `rgba(255,${rnd(176, 226) | 0},${rnd(104, 172) | 0},${rnd(0.35, 0.95)})`;
        g.fillRect(xx, yy, step * 0.5, step * 0.42);
      }
    }
    // ไฟเส้นขอบตึกเด่น
    if (bw > 34 && rnd() < 0.6) {
      g.fillStyle = 'rgba(255,205,120,.75)';
      g.fillRect(x, top, 1.4, bh);
      g.fillRect(x + bw - 1.4, top, 1.4, bh);
    }
  };

  const row = (base: number, dir: 1 | -1, min: number, max: number, wMin: number, wMax: number, body: string, light: number) => {
    for (let x = -20; x < w + 20; ) {
      const bw = rnd(wMin, wMax);
      tower(x, bw, h * rnd(min, max), base, dir, body, light);
      x += bw + rnd(-4, wMin * 0.5);
    }
  };

  row(0, 1, 0.03, 0.12, 18, 42, '#4d3277', 0.16);
  row(0, 1, 0.02, 0.2, 26, 58, '#33225c', 0.3);
  row(horizon, -1, 0.1, 0.24, 14, 34, '#7a4a86', 0.12);
  row(horizon, -1, 0.08, 0.32, 22, 50, '#49306d', 0.28);
  for (let x = rnd(10, 60); x < w; x += rnd(130, 250)) tower(x, rnd(38, 64), h * rnd(0.28, 0.46), horizon, -1, '#2c1f4d', 0.46);
  row(horizon, -1, 0.03, 0.1, 26, 60, '#231a3f', 0.36);

  // แนวต้นไม้ริมน้ำพร้อมไฟ
  for (let x = -10; x < w + 10; x += rnd(7, 15)) {
    g.fillStyle = rnd() < 0.5 ? '#16241f' : '#1d3026';
    g.beginPath();
    g.arc(x, horizon - 2, rnd(6, 14), 0, Math.PI * 2);
    g.fill();
    if (rnd() < 0.4) {
      g.fillStyle = 'rgba(255,214,130,.9)';
      g.fillRect(x, horizon - rnd(3, 11), 2, 2);
    }
  }

  // พื้นสะท้อน: ภาพเหนือขอบฟ้ากลับหัว ทับด้วยสีเข้ม
  g.save();
  g.beginPath();
  g.rect(0, horizon, w, h - horizon);
  g.clip();
  g.filter = 'blur(5px)';
  g.translate(0, horizon * 2);
  g.scale(1, -1);
  g.drawImage(canvas, 0, 0, canvas.width, Math.round(horizon * dpr), 0, 0, w, horizon);
  g.restore();
  g.fillStyle = gradient(horizon, h, [[0, 'rgba(30,18,52,.38)'], [1, 'rgba(20,12,40,.86)']]);
  g.fillRect(0, horizon, w, h - horizon);

  // เส้นแผ่นพื้นตามระยะลึก
  g.strokeStyle = 'rgba(12,6,28,.5)';
  g.lineWidth = 1;
  for (let i = -16; i <= 16; i++) {
    g.beginPath();
    g.moveTo(w / 2 + i * w * 0.05, horizon);
    g.lineTo(w / 2 + i * w * 0.24, h);
    g.stroke();
  }
  for (let i = 1; i < 8; i++) {
    const y = horizon + (h - horizon) * (i / 7.5) ** 1.9;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
}
