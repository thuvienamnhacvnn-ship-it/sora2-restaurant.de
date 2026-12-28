"use client";

/*
 * Kontakt theo mẫu 6-kontakt.png: bản đồ tối có ghim vàng bên trái, 3 hàng thông tin + form gạch chân + nút đỏ + mạng xã hội bên phải.
 * Bản đồ: ảnh OSM tĩnh (public/anh) chỉnh tối; iframe Google chỉ tải khi khách bấm đồng ý (không tự gửi dữ liệu).
 * Địa chỉ/điện thoại/giờ mở cửa lấy từ data/restaurant.ts.
 */
import Image from "next/image";
import { useState } from "react";
import { directionsHref, embedSrc } from "@/components/contact/maps";
import { Icon } from "@/components/ui/Icon";
import { phoneLabel, restaurant, telHref } from "@/data/restaurant";
import { pick, type Locale } from "@/lib/i18n";
import { tx } from "./text";

const L = {
  de: { address: "Adresse", hours: "Öffnungszeiten", phone: "Telefon", map: "Karte laden", route: "Route planen", consent: "Beim Laden der Karte werden Daten an Google übertragen.", name: "Ihr Name *", mail: "E-Mail-Adresse *", msg: "Ihre Nachricht *", send: "Senden", sent: "Danke! Bitte rufen Sie uns kurz an, damit wir Ihre Nachricht sicher erhalten:" },
  en: { address: "Address", hours: "Opening hours", phone: "Phone", map: "Load map", route: "Get directions", consent: "Loading the map transfers data to Google.", name: "Your name *", mail: "Email address *", msg: "Your message *", send: "Send", sent: "Thank you! Please give us a quick call so we are sure to receive your message:" },
  vi: { address: "Địa chỉ", hours: "Giờ mở cửa", phone: "Điện thoại", map: "Tải bản đồ", route: "Chỉ đường", consent: "Khi tải bản đồ, dữ liệu sẽ được gửi tới Google.", name: "Họ tên *", mail: "E-Mail *", msg: "Lời nhắn *", send: "Gửi", sent: "Cảm ơn! Vui lòng gọi điện để chúng tôi chắc chắn nhận được lời nhắn:" },
} as const;

function Msg() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 4.5h15a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H11l-4 3.5V16H4.5a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1Z" />
    </svg>
  );
}
function Nav() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 3 3 10.5l7.5 2.5L13 21 21 3Z" />
    </svg>
  );
}
function Pin() {
  return (
    <svg viewBox="0 0 40 52" width="40" height="52" aria-hidden="true" className="n2b-pin">
      <path d="M20 1C9.5 1 1.5 9 1.5 19.2 1.5 32 20 51 20 51s18.5-19 18.5-31.8C38.5 9 30.5 1 20 1Z" fill="#e8b24a" />
      <circle cx="20" cy="19" r="7" fill="#1a1208" />
    </svg>
  );
}

export function ContactPage({ locale, mapImage }: { locale: Locale; mapImage: string | null }) {
  const t = tx(locale);
  const l = L[locale];
  const [map, setMap] = useState(false);
  const [sent, setSent] = useState(false);
  const a = restaurant.address;
  const social = [
    { name: "Facebook", icon: "facebook", url: restaurant.facebook },
    { name: "Instagram", icon: "instagram", url: restaurant.instagram ? `https://www.instagram.com/${restaurant.instagram}` : null },
    { name: "TikTok", icon: "tiktok", url: restaurant.tiktok ? `https://www.tiktok.com/@${restaurant.tiktok}` : null },
    { name: "WhatsApp", icon: "whatsapp", url: restaurant.whatsapp ? `https://wa.me/${restaurant.whatsapp.replace(/\D/g, "")}` : null },
  ] as const;
  return (
    <section className="n2b-contact">
      <div className="n2b-contact-grid">
        <div className="n2b-mapcol">
        <div className="n2b-map">
          {map ? (
            <iframe title="Map" src={embedSrc()} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <>
              {mapImage && <Image src={mapImage} alt="" fill sizes="(max-width: 860px) 100vw, 48vw" className="n2b-map-img" />}
              <Pin />
              <span className="n2b-map-city">{mapImage ? a.city : a.street}</span>
              {mapImage && <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="n2b-map-credit">© OpenStreetMap{locale === "en" ? " contributors" : "-Mitwirkende"}</a>}
            </>
          )}
          <a className="n2b-route" href={directionsHref()} target="_blank" rel="noopener noreferrer"><Nav /> {l.route}</a>
        </div>
        {!map && (
          <p className="n2b-consent"><span>{l.consent}</span> <button type="button" onClick={() => setMap(true)}>{l.map}</button></p>
        )}
        </div>
        <div className="n2b-side">
          <dl className="n2b-info">
            <div>
              <Icon name="map-pin" size={36} className="n2b-ico" />
              <dt>{l.address}</dt>
              <dd>{restaurant.name}<br />{a.street}, {a.postalCode} {a.city}</dd>
            </div>
            <div>
              <Icon name="clock" size={36} className="n2b-ico" />
              <dt>{l.hours}</dt>
              <dd>{pick(restaurant.openingHours.text, locale)}</dd>
            </div>
            <div>
              <Icon name="phone" size={36} className="n2b-ico" />
              <dt>{l.phone}</dt>
              <dd>{restaurant.phones.map((p) => (<a key={p.e164} href={telHref(p)}>{p.number} <small>{phoneLabel(p, locale)}</small></a>))}</dd>
            </div>
          </dl>
          <form className="n2b-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <label className="n2b-f"><Icon name="user" size={26} /><input name="name" required autoComplete="name" placeholder={l.name} aria-label={l.name} /></label>
            <label className="n2b-f"><Icon name="mail" size={26} /><input name="mail" type="email" required autoComplete="email" placeholder={l.mail} aria-label={l.mail} /></label>
            <label className="n2b-f n2b-f--wide"><Msg /><textarea name="msg" rows={2} required placeholder={l.msg} aria-label={l.msg} /></label>
            <button type="submit" className="n2b-send">{l.send} <span aria-hidden="true">›</span></button>
            {sent && restaurant.phones[0] && (
              <p className="n2b-done" role="status">{l.sent} <a href={telHref(restaurant.phones[0])}>{restaurant.phones[0].number}</a></p>
            )}
          </form>
          <div className="n2b-social" aria-label="Social Media">
            {social.filter(s => s.icon !== "whatsapp" || s.url).map((s) => {
              const ic = <Icon name={s.icon} size={34} />;
              return s.url
                ? <a key={s.name} href={s.url} aria-label={s.name} target="_blank" rel="noopener noreferrer">{ic}</a>
                : <span key={s.name} aria-label={s.name} aria-disabled="true">{ic}</span>;
            })}
          </div>
        </div>
      </div>
      <p className="sr-only">{t.branch}</p>
    </section>
  );
}
