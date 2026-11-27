/* Băng phim món ăn: chạy ngang liên tục, vô tận (CSS thuần, không cần JS). Rê chuột thì dừng. */
import Image from "next/image";
import Link from "next/link";

export type KItem = { id: string; name: string; price: string; src: string };

export function FilmStrip({ items, to }: { items: KItem[]; to: string }) {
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
    <div className="n2-film" style={{ ["--n" as string]: items.length }}>
      <div className="n2-film-track">
        <div className="n2-film-set">{frames(false)}</div>
        <div className="n2-film-set" aria-hidden="true">{frames(true)}</div>
      </div>
    </div>
  );
}
