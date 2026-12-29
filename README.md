# Simulation-DC

ระบบจำลอง 3 มิติ TOC-RST สร้างด้วย Next.js, React Three Fiber และ Three.js

## รันในเครื่อง

ต้องใช้ Node.js 20.9 ขึ้นไป

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # ทดสอบ production build
```

## Deploy บน Vercel

1. push repo ขึ้น GitHub
2. ที่ vercel.com เลือก **Add New → Project** แล้ว import repo นี้
3. กด **Deploy** (Vercel รู้จัก Next.js เอง ไม่ต้องตั้งค่าหรือใส่ environment variable)

## โครงสร้าง

| ไฟล์ | หน้าที่ |
| --- | --- |
| `src/sim/data.js` | ข้อมูลหม้อแปลงและ Generator (พิกัด โหลด ตู้ที่จ่าย) |
| `src/sim/createSimulation.js` | โมเดล กล้อง การโต้ตอบ สภาพอากาศ และแอนิเมชัน |
| `src/sim/sevenGoods.js` | สินค้าใน 7-Eleven: ฉลาก รูปทรง และการเรียงบนชั้น (ผังชั้นวางอยู่ที่ `sevenShelves` ใน `createSimulation.js`) |
| `src/components/SceneCanvas.tsx` | `<Canvas>` ของ React Three Fiber |
| `src/components/Simulation.tsx` | เชื่อมฉากเข้ากับ render loop ของ R3F |
| `src/avatars/catalog.ts` | รายชื่อตัวละครในหน้าเลือก (ไทย/อังกฤษ) |
| `src/avatars/rig.ts` | โหลดโมเดล ท่ายืน และท่าเดิน |
| `src/avatars/crowd.ts` | สวมโมเดล Rocketbox ให้คนในฉาก (ท่าทาง การโหลดตามระยะ) เลือกตัวละครของแต่ละคนที่ `folk(...)` ใน `createSimulation.js` |
| `public/avatars/crowd/` | โมเดลและท่าทางของคนในฉาก (ย่อขนาดจาก Rocketbox) |
| `src/components/characters/` | หน้าต่างเลือกตัวละคร (เปิดทับฉากหลัก) |
| `src/components/Hud.tsx` และไฟล์ข้างเคียง | เมนู การ์ดข้อมูล เข็มทิศ |

## ทดลองสภาพอากาศและมุมมองผ่าน URL

- `/?wx=65&cloud=100&hour=14`: `wx` = รหัสอากาศ WMO, `cloud` = เมฆ (%), `hour` = เวลาไทย
- `/#TR5`: เปิดตรงไปที่หม้อแปลงเครื่องนั้น

## ตัวละคร

กดปุ่ม "เลือกตัวละคร" (หรือเปิด `/characters`) แล้วกด "เดินใน TOC-RST" หรือวางหุ่นคนในฉากหลักก็ได้ ตัวที่เลือกจะจำไว้ในเบราว์เซอร์

- คลิกพื้น หรือ `W` `A` `S` `D` = เดิน, `Shift` = เร็วขึ้น, ลาก = หันมอง, ล้อเมาส์ = ซูม (ซูมเข้าสุด = มองจากสายตา)
- เพิ่มตัวละคร: วาง `<id>.glb` ใน `public/avatars/models/` และ `<id>.webp` ใน `public/avatars/thumbs/` แล้วเพิ่มใน `src/avatars/catalog.ts` โมเดลต้องใช้โครงกระดูกของ Rocketbox
- โมเดลมาจาก Microsoft Rocketbox (MIT) ต้องเก็บ `public/avatars/LICENSE.txt` ไว้

## อัปเกรด three.js

ล็อกไว้ที่ 0.180.x เพราะฉากแก้ shader ภายในของ three โดยตรง ก่อนขยับรุ่นให้เทียบภาพกลางวัน กลางคืน และภาพตัดในอาคารก่อน
