"use client";

/*
 * Thanh menu viên thuốc bo tròn hai đầu, cách mép trên 1cm.
 * Điện thoại: thanh rút gọn (logo + nút mở danh sách).
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { restaurant } from "@/data/restaurant";
import { href, LOCALES, type Locale } from "@/lib/i18n";
import { NAV_ITEMS, tx } from "./text";

const YOUTUBE =
  "M21.6 7.2a2.5 2.5 0 0 0-1.75-1.77C18.3 5 12 5 12 5s-6.3 0-7.85.43A2.5 2.5 0 0 0 2.4 7.2C2 8.76 2 12 2 12s0 3.24.4 4.8a2.5 2.5 0 0 0 1.75 1.77C5.7 19 12 19 12 19s6.3 0 7.85-.43a2.5 2.5 0 0 0 1.75-1.77C22 15.24 22 12 22 12s0-3.24-.4-4.8ZM10 15V9l5.2 3-5.2 3Z";

function Socials() {
  const items = [
    { name: "Instagram", url: restaurant.instagram ? `https://www.instagram.com/${restaurant.instagram}` : null, icon: <Icon name="instagram" size={22} /> },
    { name: "TikTok", url: restaurant.tiktok ? `https://www.tiktok.com/@${restaurant.tiktok}` : null, icon: <Icon name="tiktok" size={20} /> },
    { name: "YouTube", url: null as string | null, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={YOUTUBE} /></svg> },
  ];
  return (
    <div className="n2-pill-social" aria-label="Social Media">
      {items.map((it) =>
        it.url ? (
          <a key={it.name} href={it.url} aria-label={it.name} target="_blank" rel="noopener noreferrer">{it.icon}</a>
        ) : (
          <span key={it.name} aria-label={it.name} aria-disabled="true">{it.icon}</span>
        ),
      )}
    </div>
  );
}

function Lang({ pathname, locale }: { pathname: string; locale: Locale }) {
  return (
    <div className="n2-pill-lang">
      {LOCALES.map((code, i) => (
        <span key={code}>
          {i > 0 && <i aria-hidden="true">|</i>}
          <Link href={switchLocale(pathname, code)} hrefLang={code} aria-current={code === locale ? "true" : undefined}>
            {code.toUpperCase()}
          </Link>
        </span>
      ))}
    </div>
  );
}

function switchLocale(pathname: string, next: Locale): string {
  const rest = pathname.replace(/^\/(de|en|vi)(?=\/|$)/, "");
  return `/${next}${rest}`;
}

export function N2Nav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const t = tx(locale);
  return (
    <header className="n2-top">
      <div className="n2-pill">
        <Link href={href("/", locale)} className="n2-pill-logo" aria-label="SoRa — Home" onClick={() => setOpen(false)}>
          SoRa
        </Link>
        <nav className={`n2-pill-nav${open ? " is-open" : ""}`} aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const target = href(item.path, locale);
            const active = item.path === "/" ? pathname === target : pathname.startsWith(target);
            return (
              <Link key={item.key} href={target} aria-current={active ? "page" : undefined} className={active ? "is-active" : undefined} onClick={() => setOpen(false)}>
                {t.nav[item.key]}
              </Link>
            );
          })}
          <div className="n2-pill-extra">
            <Socials />
            <Lang pathname={pathname} locale={locale} />
          </div>
        </nav>
        <div className="n2-pill-end">
          <Socials />
          <Lang pathname={pathname} locale={locale} />
          <button type="button" className="n2-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <i /><i /><i />
          </button>
        </div>
      </div>
    </header>
  );
}
