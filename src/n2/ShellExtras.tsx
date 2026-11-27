"use client";

/* Tiện ích toàn trang: huy hiệu mở/đóng cửa (giờ Berlin), thanh hành động mobile (Đặt bàn · Gọi · Chỉ đường), nút lên đầu trang. */
import Link from "next/link";
import { useEffect, useState } from "react";

const L = {
  de: { open: "Jetzt geöffnet", closed: "Geschlossen", until: "bis", opens: "öffnet um", book: "Reservieren", call: "Anrufen", route: "Route", top: "Nach oben" },
  vi: { open: "Đang mở cửa", closed: "Đã đóng cửa", until: "đến", opens: "mở lúc", book: "Đặt bàn", call: "Gọi", route: "Chỉ đường", top: "Lên đầu trang" },
} as const;

const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

export function OpenBadge({ locale, open, close }: { locale: "de" | "vi"; open: string; close: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const f = () => {
      const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      setNow((Number(p.find((x) => x.type === "hour")?.value) % 24) * 60 + Number(p.find((x) => x.type === "minute")?.value));
    };
    f();
    const t = window.setInterval(f, 60000);
    return () => window.clearInterval(t);
  }, []);
  if (now === null) return null;
  const l = L[locale];
  const isOpen = now >= toMin(open) && now < toMin(close);
  return (
    <p className={`n2-open${isOpen ? " is-open" : ""}`} role="status">
      <i aria-hidden="true" />
      {isOpen ? `${l.open} · ${l.until} ${close}` : `${l.closed} · ${l.opens} ${open}`}
    </p>
  );
}

export function MobileActions({ locale, reserveHref, tel, route }: { locale: "de" | "vi"; reserveHref: string; tel: string | null; route: string }) {
  const l = L[locale];
  const [top, setTop] = useState(false);
  useEffect(() => {
    const f = () => setTop(window.scrollY > 700);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <>
      <button type="button" className={`n2-totop${top ? " is-on" : ""}`} aria-label={l.top} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} tabIndex={top ? 0 : -1}>↑</button>
      <nav className="n2-mbar" aria-label="Aktionen">
        <Link href={reserveHref} className="is-red">{l.book}</Link>
        {tel && <a href={tel}>{l.call}</a>}
        <a href={route} target="_blank" rel="noopener noreferrer">{l.route}</a>
      </nav>
    </>
  );
}
