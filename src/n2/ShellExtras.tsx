"use client";

/*
 * Tiện ích toàn trang: huy hiệu mở/đóng cửa (giờ Berlin) và KHUNG APP MOBILE:
 * thanh trên trong suốt (logo + tên giữa, đổi ngôn ngữ EN/DE góc phải) và thanh menu đáy chuẩn app
 * (Menü · Tisch · [ĐẶT MÓN nổi bật giữa] · Events · Mehr).
 */
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { ConsentSettings } from "@/components/consent/Consent";
import { Icon } from "@/components/ui/Icon";
import { restaurant } from "@/data/restaurant";
import { href, type Locale } from "@/lib/i18n";

const L = {
  de: { open: "Jetzt geöffnet", closed: "Geschlossen", until: "bis", opens: "öffnet um", top: "Nach oben" },
  en: { open: "Open now", closed: "Closed", until: "until", opens: "opens at", top: "Back to top" },
  vi: { open: "Đang mở cửa", closed: "Đã đóng cửa", until: "đến", opens: "mở lúc", top: "Lên đầu trang" },
} as const;

const D = {
  de: { menu: "Menü", table: "Tisch", order: "Bestellen", events: "Events", more: "Mehr", cart: "Warenkorb öffnen", nav: "App-Navigation", close: "Schließen", call: "Anrufen", route: "Route", home: "Startseite", tour: "3D-Rundgang", gallery: "Galerie", about: "Über uns", contact: "Kontakt", lang: "Sprache", imprint: "Impressum", privacy: "Datenschutz" },
  en: { menu: "Menu", table: "Book", order: "Order", events: "Events", more: "More", cart: "Open basket", nav: "App navigation", close: "Close", call: "Call us", route: "Directions", home: "Home", tour: "3D tour", gallery: "Gallery", about: "About us", contact: "Contact", lang: "Language", imprint: "Legal notice", privacy: "Privacy" },
  vi: { menu: "Thực đơn", table: "Đặt bàn", order: "Đặt món", events: "Sự kiện", more: "Thêm", cart: "Mở giỏ hàng", nav: "Điều hướng", close: "Đóng", call: "Gọi ngay", route: "Chỉ đường", home: "Trang chủ", tour: "Tour 3D", gallery: "Thư viện", about: "Về chúng tôi", contact: "Liên hệ", lang: "Ngôn ngữ", imprint: "Impressum", privacy: "Datenschutz" },
} as const;

const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

export function OpenBadge({ locale, open, close }: { locale: Locale; open: string; close: string }) {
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

const rest = (pathname: string) => pathname.replace(/^\/(de|en|vi)(?=\/|$)/, "");

export function MobileApp({ locale, tel, route, hours }: { locale: Locale; tel: string | null; route: string; hours?: { open: string; close: string } | null }) {
  const d = D[locale];
  const pathname = usePathname();
  const cart = useCart();
  const sheet = useRef<HTMLDialogElement>(null);
  const [top, setTop] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => { setTop(window.scrollY > 700); setSolid(window.scrollY > 48); };
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  const isHome = pathname === href("/", locale);
  const on = (path: string) => pathname.startsWith(href(path, locale));
  const moreOn = ["/galerie", "/ueber-uns", "/kontakt", "/impressum", "/datenschutz"].some(on);
  const close = () => sheet.current?.close();
  const waNum = (restaurant.whatsapp ?? restaurant.phones[0]?.e164 ?? "").replace(/\D/g, "");
  const wa = waNum ? `https://wa.me/${waNum}` : null;
  const left = [
    { path: "/speisekarte", icon: "utensils", label: d.menu },
    { path: "/reservierung", icon: "calendar", label: d.table },
  ] as const;
  return (
    <>
      <header className={`n2-mtop${isHome ? " is-home" : ""}${solid ? " is-solid" : ""}`}>
        <span className="n2-msoc">
          {restaurant.facebook ? <a href={restaurant.facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Icon name="facebook" size={18} /></a> : <span aria-label="Facebook" aria-disabled="true"><Icon name="facebook" size={18} /></span>}
          {restaurant.instagram && <a href={`https://www.instagram.com/${restaurant.instagram}`} aria-label="Instagram" target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={18} /></a>}
          {restaurant.tiktok && <a href={`https://www.tiktok.com/@${restaurant.tiktok}`} aria-label="TikTok" target="_blank" rel="noopener noreferrer"><Icon name="tiktok" size={16} /></a>}
          {wa && <a href={wa} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={18} /></a>}
        </span>
        {isHome && !solid ? (
          <span />
        ) : (
          <Link href={href("/", locale)} className="n2-mbrand" aria-label="SoRa — Home">
            <Image src="/logo/logo-96.webp" alt="" width={72} height={72} priority />
          </Link>
        )}
        <div className="n2-mlang" role="group" aria-label={d.lang}>
          {(["en", "de"] as const).map((code) => (
            <Link key={code} href={`/${code}${rest(pathname)}`} hrefLang={code} aria-current={code === locale ? "true" : undefined}>
              {code.toUpperCase()}
            </Link>
          ))}
        </div>
      </header>

      <button type="button" className={`n2-totop${top ? " is-on" : ""}`} aria-label={L[locale].top} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} tabIndex={top ? 0 : -1}>↑</button>

      <nav className="n2-dock" aria-label={d.nav}>
        {left.map((it) => (
          <Link key={it.path} href={href(it.path, locale)} aria-current={on(it.path) ? "page" : undefined}>
            <Icon name={it.icon} size={22} />
            <span>{it.label}</span>
          </Link>
        ))}
        <button type="button" className="n2-dock-main" data-mobile-top-cart aria-label={`${d.order} – ${d.cart}`} onClick={cart.open}>
          <b><Icon name="shopping-cart" size={26} />{cart.count > 0 && <i>{cart.count}</i>}</b>
          <span>{d.order}</span>
        </button>
        {tel ? (
          <a href={tel} aria-label={`${d.call} ${restaurant.phones[0]?.number ?? ""}`}>
            <Icon name="phone" size={22} />
            <span>{d.call}</span>
          </a>
        ) : (
          <Link href={href("/kontakt", locale)} aria-current={on("/kontakt") ? "page" : undefined}>
            <Icon name="map-pin" size={22} />
            <span>{d.contact}</span>
          </Link>
        )}
        <button type="button" className={moreOn ? "is-on" : undefined} aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>
          <Icon name="menu" size={22} />
          <span>{d.more}</span>
        </button>
      </nav>

      <dialog ref={sheet} className="n2-sheet" aria-label={d.more} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="n2-sheet-body">
          <span className="n2-sheet-grip" aria-hidden="true" />
          {hours && <OpenBadge locale={locale} open={hours.open} close={hours.close} />}
          <div className="n2-sheet-grid">
            <Link href={href("/", locale)} onClick={close}><Icon name="home" size={22} />{d.home}</Link>
            <Link href={href("/ueber-uns/angebote", locale)} onClick={close}><Icon name="gift" size={22} />{d.events}</Link>
            <Link href={href("/rundgang", locale)} onClick={close}><Icon name="map-pin" size={22} />{d.tour}</Link>
            <Link href={href("/galerie", locale)} onClick={close}><Icon name="images" size={22} />{d.gallery}</Link>
            <Link href={href("/ueber-uns", locale)} onClick={close}><Icon name="users" size={22} />{d.about}</Link>
            <Link href={href("/kontakt", locale)} onClick={close}><Icon name="mail" size={22} />{d.contact}</Link>
            <Link href={href("/reservierung", locale)} onClick={close}><Icon name="calendar" size={22} />{d.table}</Link>
          </div>
          <div className="n2-sheet-act">
            {tel && <a href={tel}><Icon name="phone" size={20} />{d.call}<small>{restaurant.phones[0]?.number}</small></a>}
            <a href={route} target="_blank" rel="noopener noreferrer"><Icon name="send" size={20} />{d.route}</a>
          </div>
          <div className="n2-sheet-lang" role="group" aria-label={d.lang}>
            {(["de", "en", "vi"] as const).map((code) => (
              <Link key={code} href={`/${code}${rest(pathname)}`} hrefLang={code} aria-current={code === locale ? "true" : undefined} onClick={close}>{code.toUpperCase()}</Link>
            ))}
          </div>
          <div className="n2-sheet-foot">
            <span className="n2-sheet-soc">
              {restaurant.facebook ? <a href={restaurant.facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Icon name="facebook" size={22} /></a> : <span aria-label="Facebook" aria-disabled="true"><Icon name="facebook" size={22} /></span>}
              {restaurant.instagram && <a href={`https://www.instagram.com/${restaurant.instagram}`} aria-label="Instagram" target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={22} /></a>}
              {restaurant.tiktok && <a href={`https://www.tiktok.com/@${restaurant.tiktok}`} aria-label="TikTok" target="_blank" rel="noopener noreferrer"><Icon name="tiktok" size={20} /></a>}
            </span>
            <span className="n2-sheet-legal">
              <Link href={href("/impressum", locale)} onClick={close}>{d.imprint}</Link>
              <Link href={href("/datenschutz", locale)} onClick={close}>{d.privacy}</Link>
              <ConsentSettings locale={locale} onOpen={close} />
            </span>
          </div>
          <button type="button" className="n2-sheet-x" onClick={close}>{d.close}</button>
        </div>
      </dialog>
    </>
  );
}
