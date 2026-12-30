export type AvatarInfo = { id: string; sex: 'm' | 'f'; th: string; en: string };

/** ตัวละครในหน้าเลือก เรียงตามลำดับที่แสดง (id = ชื่อไฟล์ใน public/avatars/) */
export const AVATARS: AvatarInfo[] = [
  // ทีมงาน: 10 คนแรกเรียงซ้ายไปขวาตามรูปถ่ายทีม (หัวและชุดประกอบจาก Rocketbox แล้วทาสีใหม่)
  { id: 'team-01', sex: 'm', th: 'Theerawat', en: 'Theerawat' },
  { id: 'team-02', sex: 'm', th: 'Vorapong', en: 'Vorapong' },
  { id: 'team-03', sex: 'm', th: 'Phoochit', en: 'Phoochit' },
  { id: 'team-04', sex: 'm', th: 'Teerakij', en: 'Teerakij' },
  { id: 'team-05', sex: 'm', th: 'Suthas', en: 'Suthas' },
  { id: 'team-06', sex: 'm', th: 'Piradet', en: 'Piradet' },
  { id: 'team-07', sex: 'm', th: 'Sittichai', en: 'Sittichai' },
  { id: 'team-08', sex: 'm', th: 'Winai', en: 'Winai' },
  { id: 'team-09', sex: 'm', th: 'Phaisan', en: 'Phaisan' },
  { id: 'team-10', sex: 'm', th: 'Doonyakit', en: 'Doonyakit' },
  { id: 'team-11', sex: 'm', th: 'Krishnapon', en: 'Krishnapon' },
  { id: 'fireman-01', sex: 'm', th: 'นักดับเพลิง', en: 'Fireman' },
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
