"use client";

/*
 * Thanh menu ngang chi nhánh 2 — thay sidebar dọc.
 * Viên thuốc bo tròn hoàn toàn hai đầu, nằm cách mép trên header đúng 1cm.
 * Khổ điện thoại dùng MobileNav như cũ (thanh này ẩn dưới 768px).
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SoRaLogo } from "./SoRaLogo";
import { SidebarSocial } from "./SidebarSocial";
import { NAV, type NavKey } from "@/data/site";
import { href, type Locale, LOCALES } from "@/lib/i18n";

export function TopNavPill({
  locale,
  labels,
  navLabel,
  languageLabel,
}: {
  locale: Locale;
  labels: Record<NavKey, string>;
  navLabel: string;
  languageLabel: string;
}) {
  const pathname = usePathname();
  return (
    <header className="sora2-top" aria-label={navLabel}>
      <div className="sora2-pill">
        <Link href={href("/", locale)} className="sora2-pill-logo" aria-label="SoRa — Home">
          <SoRaLogo size={40} priority />
          <span className="sora2-pill-branch">{locale === "vi" ? "Chi nhánh 2" : "Filiale 2"}</span>
        </Link>
        <nav className="sora2-pill-nav" aria-label={navLabel}>
          {NAV.map((item) => {
            const target = href(item.path, locale);
            const active = item.path === "/" ? pathname === target : pathname.startsWith(target);
            return (
              <Link key={item.key} href={target} aria-current={active ? "page" : undefined} className={active ? "is-active" : undefined}>
                {labels[item.key]}
              </Link>
            );
          })}
        </nav>
        <div className="sora2-pill-end">
          <SidebarSocial />
          <div className="sora2-pill-lang" aria-label={languageLabel}>
            {LOCALES.map((code, i) => (
              <span key={code}>
                {i > 0 && <i aria-hidden="true">|</i>}
                <Link href={switchLocale(pathname, code)} hrefLang={code} aria-current={code === locale ? "true" : undefined}>
                  {code.toUpperCase()}
                </Link>
              </span>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

function switchLocale(pathname: string, next: Locale): string {
  const rest = pathname.replace(/^\/(de|en|vi)(?=\/|$)/, "");
  return `/${next}${rest}`;
}
