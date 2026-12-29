import type { Metadata } from 'next';
import { CharacterSelect } from '@/components/characters/CharacterSelect';

export const metadata: Metadata = {
  title: 'เลือกตัวละคร | ระบบจำลอง TOC-RST',
  description: 'เลือกตัวละคร 3 มิติเพื่อเดินสำรวจ TOC-RST',
};

export default function Page() {
  return <CharacterSelect />;
}
