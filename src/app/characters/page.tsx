import { redirect } from 'next/navigation';

/** ลิงก์เดิมของหน้าเลือกตัวละคร: ตอนนี้เป็นหน้าต่างในฉากหลัก */
export default function Page() {
  redirect('/?characters');
}
