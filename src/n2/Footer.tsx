/* Chân trang: thương hiệu + mạng xã hội, nút nhanh, giờ mở cả tuần (hôm nay sáng lên), bản đồ lớn, liên kết, pháp lý. */
import Image from "next/image";
import Link from "next/link";
import { ConsentSettings } from "@/components/consent/Consent";
import { directionsHref } from "@/components/contact/maps";
import { staticMapImages } from "@/components/contact/static-map";
import { Icon } from "@/components/ui/Icon";
import { restaurant, telHref } from "@/data/restaurant";
import { href, type Locale } from "@/lib/i18n";
import { FooterMap } from "./FooterMap";
import { OpenBadge } from "./ShellExtras";
import { NAV_ITEMS, tx } from "./text";
import { TodayRow } from "./TodayRow";

const F = {
  de: { book: "Tisch reservieren", order: "Speisen bestellen", call: "Anrufen", wa: "WhatsApp", nav: "Entdecken", visit: "Besuchen Sie uns", hours: "Öffnungszeiten", days: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"], find: "So finden Sie uns" },
  en: { book: "Book a table", order: "Order food", call: "Call us", wa: "WhatsApp", nav: "Explore", visit: "Visit us", hours: "Opening hours", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], find: "Find us" },
  vi: { book: "Đặt bàn", order: "Đặt món", call: "Gọi ngay", wa: "WhatsApp", nav: "Khám phá", visit: "Ghé thăm chúng tôi", hours: "Giờ mở cửa", days: ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"], find: "Đường đến quán" },
} as const;

export function N2Footer({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const f = F[locale];
  const a = restaurant.address;
  const phone = restaurant.phones[0];
  const hrs = restaurant.openingHours.schema?.[0];
  const maps = staticMapImages();
  const waNum = (restaurant.whatsapp ?? phone?.e164 ?? "").replace(/\D/g, "");
  const full = `${a.street}, ${a.postalCode} ${a.city}`;
  return (
    <footer className="n2-foot n2f">
      <div className="n2f-in">
        <div className="n2f-brand">
          <Image src="/logo/logo-96.webp" alt="SoRa" width={72} height={72} className="n2f-logo" />
          <p className="n2f-name">SoRa <span>{t.branch}</span></p>
          <p className="n2f-tag">Japanese &amp; Vietnamese Cuisine</p>
          <div className="n2f-soc" aria-label={t.follow}>
            {restaurant.facebook ? <a href={restaurant.facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Icon name="facebook" size={20} /></a> : <span aria-label="Facebook" aria-disabled="true"><Icon name="facebook" size={20} /></span>}
            {restaurant.instagram && <a href={`https://www.instagram.com/${restaurant.instagram}`} aria-label="Instagram" target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={20} /></a>}
            {restaurant.tiktok && <a href={`https://www.tiktok.com/@${restaurant.tiktok}`} aria-label="TikTok" target="_blank" rel="noopener noreferrer"><Icon name="tiktok" size={18} /></a>}
            {waNum && <a href={`https://wa.me/${waNum}`} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={20} /></a>}
          </div>
        </div>

        <div className="n2f-cta">
          <Link href={href("/reservierung", locale)} className="is-red"><Icon name="calendar" size={20} />{f.book}</Link>
          <Link href={href("/speisekarte", locale)}><Icon name="utensils" size={20} />{f.order}</Link>
          {phone && <a href={telHref(phone)}><Icon name="phone" size={20} />{f.call}</a>}
          {waNum && <a href={`https://wa.me/${waNum}`} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={20} />{f.wa}</a>}
        </div>

        <section className="n2f-card n2f-hours" aria-label={f.hours}>
          <h2 className="n2f-h"><Icon name="clock" size={16} />{f.hours}</h2>
          {hrs && <OpenBadge locale={locale} open={hrs.open} close={hrs.close} />}
          <ul>
            {f.days.map((d, i) => (
              <TodayRow key={d} index={i} day={d} time={hrs ? `${hrs.open} – ${hrs.close}` : ""} />
            ))}
          </ul>
        </section>

        <section className="n2f-card n2f-find" aria-label={f.find}>
          <h2 className="n2f-h"><Icon name="map-pin" size={16} />{f.find}</h2>
          <FooterMap locale={locale} image={maps.normal} retina={maps.retina} address={full} googleHref={directionsHref()} />
        </section>

        <nav className="n2f-nav" aria-label="Footer">
          <h2 className="n2f-h">{f.nav}</h2>
          <div>
            {NAV_ITEMS.map((i) => (
              <Link key={i.key} href={href(i.path, locale)}>{t.nav[i.key]}</Link>
            ))}
          </div>
        </nav>

        <div className="n2f-bar">
          <p>© {new Date().getFullYear()} SoRa · Japanese &amp; Vietnamese Cuisine</p>
          <p className="n2f-legal">
            <Link href={href("/impressum", locale)}>{t.imprint}</Link>
            <Link href={href("/datenschutz", locale)}>{t.privacy}</Link>
            <ConsentSettings locale={locale} />
          </p>
        </div>
      </div>
    </footer>
  );
}
