export type AvatarInfo = { id: string; sex: 'm' | 'f'; th: string; en: string };

/** ตัวละครในหน้าเลือก เรียงตามลำดับที่แสดง (id = ชื่อไฟล์ใน public/avatars/) */
export const AVATARS: AvatarInfo[] = [
  // ทีมงาน 10 คน เรียงซ้ายไปขวาตามรูปถ่ายทีม (หัวและชุดประกอบจาก Rocketbox แล้วทาสีใหม่)
  { id: 'team-01', sex: 'm', th: 'ทีมงาน 1 · แว่น สายคล้องบัตรแดง', en: 'Team 1 · Glasses, red lanyard' },
  { id: 'team-02', sex: 'm', th: 'ทีมงาน 2 · หมวกนิรภัยขาว แว่น', en: 'Team 2 · White helmet, glasses' },
  { id: 'team-03', sex: 'm', th: 'ทีมงาน 3 · เสื้อสะท้อนแสงสีเหลืองเขียว', en: 'Team 3 · Hi-vis vest' },
  { id: 'team-04', sex: 'm', th: 'ทีมงาน 4 · ผมตั้ง หนวดเคราบาง', en: 'Team 4 · Spiky hair, light beard' },
  { id: 'team-05', sex: 'm', th: 'ทีมงาน 5 · ผมสีดอกเลา', en: 'Team 5 · Greying hair' },
  { id: 'team-06', sex: 'm', th: 'ทีมงาน 6 · หนวดเครา กางเกงยีนส์', en: 'Team 6 · Goatee, jeans' },
  { id: 'team-07', sex: 'm', th: 'ทีมงาน 7 · แถบสะท้อนแสงคาดอก', en: 'Team 7 · Chest reflective band' },
  { id: 'team-08', sex: 'm', th: 'ทีมงาน 8 · แว่น สายคล้องบัตรน้ำเงิน', en: 'Team 8 · Glasses, blue lanyard' },
  { id: 'team-09', sex: 'm', th: 'ทีมงาน 9 · ผมปัดขึ้น', en: 'Team 9 · Swept-up hair' },
  { id: 'team-10', sex: 'm', th: 'ทีมงาน 10 · ผมสั้น แว่น แถบคาดอก', en: 'Team 10 · Short hair, glasses, chest band' },
  { id: 'male-adult-12', sex: 'm', th: 'แจ็กเก็ตยีนส์', en: 'Denim jacket' },
  { id: 'female-adult-09', sex: 'f', th: 'เสื้อคลุมสีน้ำตาล', en: 'Brown cardigan' },
  { id: 'male-adult-11', sex: 'm', th: 'เสื้อเชิ้ตสีเข้ม', en: 'Dark shirt' },
  { id: 'construction-male-07', sex: 'm', th: 'ช่างเทคนิค เสื้อสะท้อนแสงสีส้ม', en: 'Technician, orange vest' },
  { id: 'construction-female-01', sex: 'f', th: 'วิศวกรสนาม เสื้อสะท้อนแสงสีเหลือง', en: 'Site engineer, yellow vest' },
  { id: 'construction-male-05', sex: 'm', th: 'ช่างซ่อมบำรุง ชุดสีน้ำเงิน', en: 'Maintenance, blue uniform' },
  { id: 'security-male-01', sex: 'm', th: 'รปภ. ชาย', en: 'Security guard (male)' },
  { id: 'security-female-01', sex: 'f', th: 'รปภ. หญิง', en: 'Security guard (female)' },
  { id: 'business-male-06', sex: 'm', th: 'พนักงานออฟฟิศ เชิ้ตขาว', en: 'Office staff, white shirt' },
  { id: 'business-female-01', sex: 'f', th: 'ผู้จัดการ สูทสีเข้ม', en: 'Manager, dark suit' },
  { id: 'business-male-02', sex: 'm', th: 'ผู้บริหาร สูทกรมท่า', en: 'Executive, navy suit' },
  { id: 'female-adult-14', sex: 'f', th: 'เสื้อไหมพรมสีเทา', en: 'Grey cardigan' },
  { id: 'male-adult-02', sex: 'm', th: 'เสื้อไหมพรมสีครีม', en: 'Cream sweater' },
  { id: 'female-adult-01', sex: 'f', th: 'เสื้อสีชมพู กางเกงยีนส์', en: 'Pink top and jeans' },
  { id: 'male-adult-17', sex: 'm', th: 'แจ็กเก็ตกีฬาสีน้ำเงิน', en: 'Blue sports jacket' },
  { id: 'female-adult-07', sex: 'f', th: 'แจ็กเก็ตสีน้ำตาลเข้ม', en: 'Dark brown jacket' },
  { id: 'male-adult-13', sex: 'm', th: 'เสื้อไหมพรมลายข้าวหลามตัด', en: 'Argyle sweater' },
  { id: 'female-adult-12', sex: 'f', th: 'เสื้อฮู้ดสีดำ', en: 'Black hoodie' },
];

const KEY = 'tr3d-avatar';

export const findAvatar = (id: string | null) => AVATARS.find((a) => a.id === id) ?? null;

export function readAvatar(): AvatarInfo | null {
  try {
    return findAvatar(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function saveAvatar(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // เบราว์เซอร์ปิด localStorage: ใช้ตัวที่เลือกไม่ได้หลังเปลี่ยนหน้า
  }
}
