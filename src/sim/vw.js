// รถโฟล์คคลาสสิก: โฟล์คเต่า (beetle) ตู้หน้าวี (T1 กระจกหน้าแยกสองบาน) ตู้แตงโม (T2 กระจกหน้าโค้งบานเดียว)  ตามรูปถ่าย
//   แกนเดียวกับ cars.js: +x = หน้ารถ, +y = บน, +z = ขวาของรถ  สีทุกส่วนอยู่ที่จุด (วัสดุ paint ใช้สีขาว)
import { beetle } from './beetle';
import { bus } from './bus';

/** รุ่นที่ใช้จอด: h/w = ครึ่งยาว/ครึ่งกว้าง, g = ช่วงห้องโดยสาร (กล่องกันชน), front/rear = [x, y] ป้ายทะเบียน */
export const VW = {
  'vw-beetle': { base: 'beetle', c1: 0xe89c00, rim: 0x1b1c1e, seat: 0x3a2c22, h: 2.03, w: .78, g: { R: -1.1, F: 1.1 }, front: [2.03, .42], rear: [-1.7, .6], pl: [.35, .16] },
  'vw-beetle-rack': { base: 'beetle', c1: 0xdcd5bd, rim: 0xdcd5bd, seat: 0x7a2f22, rack: 1, h: 2.03, w: .78, g: { R: -1.1, F: 1.1 }, front: [2.03, .42], rear: [-1.7, .6], pl: [.35, .16] },
  'vw-t1': { base: 't1', c1: 0x3a6a92, c2: 0xdcd8cc, c3: 0x5b7f9f, seat: 0x3b2f28, rust: 1, rack: 1, h: 2.2, w: .875, g: { R: -2.1, F: 2.3 }, front: [2.23, .44], rear: [-2.13, .76], pl: [.35, .16] },
  'vw-t2': { base: 't2', c1: 0xf0bc00, c2: 0xefece2, seat: 0x2e2a27, rack: 1, spare: 1, h: 2.27, w: .87, g: { R: -2.2, F: 2.4 }, front: [2.305, .44], rear: [-2.225, .76], pl: [.35, .16] },
  'vw-t2-green': { base: 't2', c1: 0x2f7349, c2: 0xefece2, seat: 0xb08a5a, wheel: 'cap', rim: 0xe6e2d6, h: 2.27, w: .87, g: { R: -2.2, F: 2.4 }, front: [2.305, .44], rear: [-2.225, .76], pl: [.35, .16] },
};
export const vwKit = (type, hi) => (VW[type].base === 'beetle' ? beetle : bus)(VW[type], hi);
