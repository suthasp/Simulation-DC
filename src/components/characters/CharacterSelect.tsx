'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AVATARS, readAvatar, saveAvatar } from '@/avatars/catalog';
import { drawCity } from './drawCity';
import css from './CharacterSelect.module.css';

const CharacterStage = dynamic(() => import('./CharacterStage'), { ssr: false });

const LANG_KEY = 'tr3d-lang'; // ใช้ร่วมกับหน้าฉากหลัก
type Lang = 'th' | 'en';

function City() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let timer: ReturnType<typeof setTimeout>;
    const draw = () => drawCity(canvas, window.innerWidth, window.innerHeight);
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(draw, 150);
    };
    draw();
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  return <canvas ref={ref} className={css.city} aria-hidden="true" />;
}

export function CharacterSelect() {
  const [selected, setSelected] = useState(AVATARS[0]);
  const [lang, setLang] = useState<Lang>('th');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const onStatus = useCallback((s: typeof status) => setStatus(s), []);

  // อ่านค่าที่จำไว้หลัง hydrate เพื่อให้ HTML จาก server ตรงกับครั้งแรกในเบราว์เซอร์
  useEffect(() => {
    const saved = readAvatar();
    if (saved) setSelected(saved);
    try {
      if (localStorage.getItem(LANG_KEY) === 'en') setLang('en');
    } catch {
      // ไม่มี localStorage: ใช้ภาษาไทย
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const changeLang = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // จำภาษาไม่ได้ แต่ยังสลับได้
    }
  };
  const t = (th: string, en: string) => (lang === 'en' ? en : th);

  return (
    <main className={css.page}>
      <City />

      <div className={css.lang} role="group" aria-label={t('ภาษา', 'Language')}>
        <button type="button" lang="th" aria-pressed={lang === 'th'} onClick={() => changeLang('th')}>ไทย</button>
        <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => changeLang('en')}>English</button>
      </div>

      <section className={css.stage} aria-label={t('ตัวละครที่เลือก', 'Selected character')}>
        <CharacterStage avatar={selected} onStatus={onStatus} />
        {status !== 'ready' && (
          <p className={css.status} role="status">
            {status === 'loading'
              ? t('กำลังโหลดตัวละคร…', 'Loading character…')
              : t('โหลดตัวละครไม่ได้ ลองเลือกใหม่อีกครั้ง', 'Could not load this character. Try selecting it again.')}
          </p>
        )}
      </section>

      <section className={css.panel}>
        <h1>{t('เลือกตัวละคร', 'Choose your character')}</h1>
        <div className={css.grid}>
          {AVATARS.map((a, i) => (
            <button
              key={a.id}
              type="button"
              className={css.tile}
              aria-pressed={a.id === selected.id}
              aria-label={t(a.th, a.en)}
              onClick={() => setSelected(a)}
            >
              <Image src={`/avatars/thumbs/${a.id}.webp`} alt="" width={300} height={380} unoptimized loading={i < 9 ? 'eager' : 'lazy'} />
            </button>
          ))}
        </div>
        <div className={css.footer}>
          <p aria-live="polite">{t(selected.th, selected.en)}</p>
          <Link className={css.start} href="/?walk=1" onClick={() => saveAvatar(selected.id)}>
            {t('เดินใน TOC-RST', 'Walk in TOC-RST')} <span aria-hidden="true">›</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
