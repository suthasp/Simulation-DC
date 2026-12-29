'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { AVATARS, readAvatar, type AvatarInfo } from '@/avatars/catalog';
import css from './CharacterDialog.module.css';

const CharacterStage = dynamic(() => import('./CharacterStage'), { ssr: false });

/** หน้าต่างเลือกตัวละคร เปิดทับฉาก TOC-RST (โหลดเฉพาะฝั่งเบราว์เซอร์) */
export default function CharacterDialog({ onClose, onStart }: { onClose: () => void; onStart: (avatar: AvatarInfo) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(() => readAvatar() ?? AVATARS[0]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const onStatus = useCallback((s: typeof status) => setStatus(s), []);
  const [en] = useState(() => document.documentElement.lang === 'en'); // ภาษาเดียวกับฉากหลัก
  const t = (th: string, eng: string) => (en ? eng : th);

  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    el.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    return () => el.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={css.dialog}
      aria-labelledby="chTitle"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()} // คลิกฉากหลังนอกหน้าต่าง
      onKeyDown={(e) => e.stopPropagation()} // ปุ่มลัดของฉากต้องไม่ทำงานระหว่างเลือก
    >
      <div className={css.body}>
        <section className={css.stage} aria-label={t('ตัวละครที่เลือก', 'Selected character')}>
          <CharacterStage avatar={selected} onStatus={onStatus} />
          {status !== 'ready' && (
            <p className={css.status} role="status">
              {status === 'loading'
                ? t('กำลังโหลดตัวละคร…', 'Loading character…')
                : t('โหลดตัวละครไม่ได้ ลองเลือกตัวอื่น', 'Could not load this character. Try another one.')}
            </p>
          )}
        </section>

        <section className={css.panel}>
          <header className={css.head}>
            <h2 id="chTitle">{t('เลือกตัวละคร', 'Choose your character')}</h2>
            <button type="button" className={css.close} aria-label={t('ปิด', 'Close')} onClick={onClose}>✕</button>
          </header>
          <div className={css.grid}>
            {AVATARS.map((a) => (
              <button
                key={a.id}
                type="button"
                className={css.tile}
                aria-pressed={a.id === selected.id}
                aria-label={t(a.th, a.en)}
                onClick={() => setSelected(a)}
              >
                <Image src={`/avatars/thumbs/${a.id}.webp`} alt="" width={300} height={380} unoptimized loading="eager" />
              </button>
            ))}
          </div>
          <footer className={css.footer}>
            <p aria-live="polite">{t(selected.th, selected.en)}</p>
            <button type="button" className={css.start} disabled={status !== 'ready'} onClick={() => onStart(selected)}>
              {t('เดินใน TOC-RST', 'Walk in TOC-RST')} <span aria-hidden="true">›</span>
            </button>
          </footer>
        </section>
      </div>
    </dialog>
  );
}
