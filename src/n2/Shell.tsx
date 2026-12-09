/* Khung chung bộ template mới: thanh menu viên thuốc + nội dung + chân trang đầy đủ (nút hành động, liên hệ, bản đồ). */
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/CartProvider";
import { directionsHref } from "@/components/contact/maps";
import { staticMapImages } from "@/components/contact/static-map";
import { SidebarSocial } from "@/components/shell/SidebarSocial";
import { restaurant, telHref } from "@/data/restaurant";
import { href, type Locale } from "@/lib/i18n";
import { N2Nav } from "./Nav";
import { MobileApp, OpenBadge } from "./ShellExtras";
import { NAV_ITEMS, tx } from "./text";

const F = {
  de: { book: "Tisch reservieren", order: "Speisen bestellen", route: "Route & Karte", call: "Anrufen", nav: "Entdecken", visit: "Besuchen Sie uns" },
  en: { book: "Book a table", order: "Order food", route: "Directions & map", call: "Call us", nav: "Explore", visit: "Visit us" },
  vi: { book: "Đặt bàn", order: "Đặt món", route: "Chỉ đường", call: "Gọi ngay", nav: "Khám phá", visit: "Ghé thăm chúng tôi" },
} as const;

export function N2Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = tx(locale);
  const f = F[locale];
  const a = restaurant.address;
  const route = directionsHref();
  const mapImage = staticMapImages().normal;
  const phone = restaurant.phones[0];
  const hrs = restaurant.openingHours.schema?.[0];
  return (
    <div className="n2">
      <N2Nav locale={locale} />
      <CartProvider locale={locale}>
        <main id="inhalt" className="n2-main">{children}</main>
        <MobileApp locale={locale} tel={phone ? telHref(phone) : null} route={route} hours={hrs ? { open: hrs.open, close: hrs.close } : null} />
      </CartProvider>
      <footer className="n2-foot">
        <div className="n2-foot-in">
          <div className="n2-foot-cta">
            <Link href={href("/reservierung", locale)} className="n2-fbtn n2-fbtn--red">{f.book}</Link>
            <Link href={href("/speisekarte", locale)} className="n2-fbtn">{f.order}</Link>
            <a href={route} target="_blank" rel="noopener noreferrer" className="n2-fbtn">{f.route}</a>
            {phone && <a href={telHref(phone)} className="n2-fbtn">{f.call}</a>}
          </div>
          <div className="n2-foot-cols">
            <div className="n2-foot-col">
              <p className="n2-foot-brand">SoRa <span>{t.branch}</span></p>
              <p className="n2-foot-tag">Japanese &amp; Vietnamese Cuisine</p>
              <p className="n2-foot-h">{t.follow}</p>
              <SidebarSocial />
            </div>
            <div className="n2-foot-col">
              <p className="n2-foot-h">{f.nav}</p>
              <nav className="n2-foot-nav" aria-label="Footer">
                {NAV_ITEMS.map((i) => (
                  <Link key={i.key} href={href(i.path, locale)}>{t.nav[i.key]}</Link>
                ))}
              </nav>
            </div>
            <div className="n2-foot-col">
              <p className="n2-foot-h">{f.visit}</p>
              <address className="n2-foot-addr">
                <span>{a.street}</span>
                <span>{a.postalCode} {a.city}</span>
                {restaurant.phones.map((p) => (<a key={p.e164} href={telHref(p)}>{p.number}</a>))}
                <span className="n2-foot-hours">{locale === "en" && hrs ? `Mon – Sun: ${hrs.open} – ${hrs.close}` : restaurant.openingHours.text[locale === "vi" ? "vi" : "de"]}</span>
                {hrs && <OpenBadge locale={locale} open={hrs.open} close={hrs.close} />}
              </address>
            </div>
            <div className="n2-foot-col n2-foot-find">
              <a href={route} target="_blank" rel="noopener noreferrer" className="n2-foot-map" aria-label={f.route}>
                {mapImage && <Image src={mapImage} alt="" fill sizes="300px" />}
                <span className="n2-foot-pin" aria-hidden="true" />
                <span className="n2-foot-map-caption">{mapImage ? (locale === "en" ? "© OpenStreetMap contributors" : "© OpenStreetMap-Mitwirkende") : a.street}</span>
              </a>
            </div>
          </div>
          <div className="n2-foot-bar">
            <p>© {new Date().getFullYear()} SoRa · Japanese &amp; Vietnamese Cuisine</p>
            <p className="n2-foot-legal">
              <Link href={href("/impressum", locale)}>{t.imprint}</Link>
              <Link href={href("/datenschutz", locale)}>{t.privacy}</Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
