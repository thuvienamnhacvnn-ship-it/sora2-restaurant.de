"use client";

/* Băng phim món ăn: chạy ngang liên tục, vô tận. Rê chuột hoặc chạm tay vào thì dừng (thả tay 2,5 giây sau mới chạy lại). */
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

export type KItem = { id: string; name: string; price: string; src: string };

export function FilmStrip({ items, to }: { items: KItem[]; to: string }) {
  const [held, setHeld] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const hold = () => { window.clearTimeout(timer.current); setHeld(true); };
  const release = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setHeld(false), 2500); };
  const frames = (dup: boolean) =>
    items.map((d, k) => (
      <Link key={(dup ? "b" : "a") + d.id} href={to} className="n2-film-frame" tabIndex={dup ? -1 : 0} aria-hidden={dup || undefined}>
        <Image src={d.src} alt={dup ? "" : d.name} fill sizes="(max-width: 860px) 82vw, 33vw" priority={!dup && k < 5} />
        <span className="n2-film-cap">
          <b>{d.name}</b>
          {d.price && <i>{d.price}</i>}
        </span>
      </Link>
    ));
  return (
    <div className={`n2-film${held ? " is-held" : ""}`} style={{ ["--n" as string]: items.length }} onPointerDown={hold} onPointerUp={release} onPointerCancel={release} onTouchStart={hold} onTouchEnd={release} onTouchCancel={release}>
      <div className="n2-film-track">
        <div className="n2-film-set">{frames(false)}</div>
        <div className="n2-film-set" aria-hidden="true">{frames(true)}</div>
      </div>
    </div>
  );
}
