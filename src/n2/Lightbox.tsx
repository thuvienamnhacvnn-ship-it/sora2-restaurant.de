"use client";

/* Xem ảnh lớn: <dialog> gốc, mũi tên trái/phải + phím, chú thích, đếm số. */
import Image from "next/image";
import { useEffect, useRef } from "react";

export type LbItem = { src: string; alt: string };

export function Lightbox({ items, index, onIndex, onClose }: { items: LbItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const n = items.length;
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  const close = () => { const d = ref.current; if (d?.open) d.close(); else onClose(); };
  const go = (d: number) => onIndex((index + d + n) % n);
  const cur = items[index];
  return (
    <dialog
      ref={ref}
      className="n2-lb"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) close(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); }}
      aria-label={cur.alt}
    >
      <div className="n2-lb-in">
        <button type="button" className="n2-lb-x" onClick={close} aria-label="×">×</button>
        <button type="button" className="n2-lb-nav n2-lb-prev" onClick={() => go(-1)} aria-label="‹">‹</button>
        <div className="n2-lb-img"><Image key={cur.src} src={cur.src} alt={cur.alt} fill sizes="92vw" priority /></div>
        <button type="button" className="n2-lb-nav n2-lb-next" onClick={() => go(1)} aria-label="›">›</button>
        <p className="n2-lb-cap"><span>{cur.alt}</span><i>{index + 1} / {n}</i></p>
      </div>
    </dialog>
  );
}
