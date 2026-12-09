"use client";

/*
 * Reservierung (mẫu 3): nửa trái ảnh sảnh + hoa đào + câu giới thiệu, nửa phải form đặt bàn.
 * Chưa có backend nhận đặt bàn (bản gốc cũng "xác nhận qua điện thoại"): bấm gửi thì
 * hiện tóm tắt + nút gọi số của quán, không giả vờ đã gửi.
 */
import Image from "next/image";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { phoneLabel, restaurant, telHref } from "@/data/restaurant";
import type { Locale } from "@/lib/i18n";
import { tx } from "./text";

const SLOTS = ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "22:00"];

const L = {
  de: {
    title: "Tisch reservieren",
    time: "Uhrzeit", guests: "Anzahl Personen", range: "1 – 12 Personen",
    name: "Ihr Name *", phone: "Telefonnummer *", mail: "E-Mail-Adresse",
    note: "Anmerkungen (z. B. Geburtstag, Allergien, besondere Wünsche)",
    submit: "Reservierung anfragen",
    hint: "Bestätigung telefonisch",
    done: "Ihre Anfrage ist vorbereitet. Bitte bestätigen Sie den Tisch kurz telefonisch:",
    sum: "Ihre Reservierung", pers: "Personen", call: "Jetzt anrufen", cal: "In den Kalender", wa: "Per WhatsApp senden", event: "Tischreservierung SoRa",
    q1: "Japan trifft", q2: "Vietnam.",
    d1: "Kulinarische Begegnung", d2: "zweier Kulturen.",
  },
  en: {
    title: "Book a table",
    time: "Time", guests: "Number of guests", range: "1 – 12 guests",
    name: "Your name *", phone: "Phone number *", mail: "Email address",
    note: "Notes (e.g. birthday, allergies, special requests)",
    submit: "Request reservation",
    hint: "Confirmation by phone",
    done: "Your request is ready. Please confirm the table with a short phone call:",
    sum: "Your reservation", pers: "guests", call: "Call now", cal: "Add to calendar", wa: "Send via WhatsApp", event: "SoRa table reservation",
    q1: "Japan meets", q2: "Vietnam.",
    d1: "A culinary encounter", d2: "of two cultures.",
  },
  vi: {
    title: "Đặt bàn",
    time: "Giờ", guests: "Số khách", range: "1 – 12 khách",
    name: "Họ tên *", phone: "Số điện thoại *", mail: "Địa chỉ E-Mail",
    note: "Ghi chú (sinh nhật, dị ứng, yêu cầu đặc biệt)",
    submit: "Gửi yêu cầu đặt bàn",
    hint: "Quán xác nhận qua điện thoại",
    done: "Yêu cầu đã được chuẩn bị. Vui lòng gọi xác nhận bàn:",
    sum: "Thông tin đặt bàn", pers: "khách", call: "Gọi ngay", cal: "Thêm vào lịch", wa: "Gửi qua WhatsApp", event: "Đặt bàn SoRa",
    q1: "Nhật gặp", q2: "Việt.",
    d1: "Gặp gỡ ẩm thực", d2: "của hai nền văn hóa.",
  },
} as const;

const BSC = String.fromCharCode(92, 44);
const BSR = String.fromCharCode(13, 10);
const pad = (n: number) => String(n).padStart(2, "0");

export function ReservationPage({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const l = L[locale];
  const days = useMemo(() => {
    const out: { iso: string; wd: string; dm: string }[] = [];
    const fmtW = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : locale === "en" ? "en-GB" : "de-DE", { weekday: "short" });
    const base = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      out.push({ iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, wd: fmtW.format(d).replace(".", ""), dm: `${pad(d.getDate())}.${pad(d.getMonth() + 1)}` });
    }
    return out;
  }, [locale]);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("19:30");
  const [guests, setGuests] = useState(4);
  const [sent, setSent] = useState(false);
  const [who, setWho] = useState("");
  const dayVal = day || days[0]?.iso;
  const phone = restaurant.phones[0];
  const dayLabel = days.find((d) => d.iso === dayVal)?.dm ?? "";
  const downloadIcs = () => {
    const [y, mo, d] = (dayVal ?? "").split("-");
    const [h, mi] = slot.split(":");
    const start = `${y}${mo}${d}T${h}${mi}00`;
    const endH = pad(Math.min(23, Number(h) + 2));
    const a = restaurant.address;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SoRa//Reservierung//DE", "BEGIN:VEVENT", `UID:${start}-${guests}@sora`,
      `DTSTAMP:${start}`, `DTSTART:${start}`, `DTEND:${y}${mo}${d}T${endH}${mi}00`, `SUMMARY:${l.event} (${guests})`,
      `LOCATION:${a.street}${BSC} ${a.postalCode} ${a.city}`, "END:VEVENT", "END:VCALENDAR"].join(BSR);
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url; link.download = "sora-reservierung.ics"; link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="n2-res">
      <div className="n2-res-photo">
        <Image src="/chi-nhanh-2/res-plate-v3.webp" alt="" fill priority sizes="50vw" className="n2-led-d" />
        <Image src="/chi-nhanh-2/day-portrait-top-v1.webp" alt="" fill priority sizes="100vw" className="n2-led-m" />
        <p className="n2-res-quote n2-res-quote--d">{l.d1}<br />{l.d2}</p>
        <p className="n2-res-quote n2-res-quote--m">{l.q1} {l.q2}</p>
      </div>
      <div className="n2-res-panel">
        <p className="n2-res-eyebrow"><span>{t.branch}</span><i aria-hidden="true" /></p>
        <h1 className="n2-res-title">{l.title}</h1>
        <form onSubmit={(e) => { e.preventDefault(); setWho(String(new FormData(e.currentTarget).get("name") ?? "")); setSent(true); }} className="n2-rform">
          <div className="n2-days" role="group" aria-label={t.nav.reservation}>
            {days.map((d) => (
              <button type="button" key={d.iso} aria-pressed={dayVal === d.iso} onClick={() => setDay(d.iso)}>
                <span>{d.wd}</span><span>{d.dm}</span>
              </button>
            ))}
          </div>
          <p className="n2-rlabel">{l.time}</p>
          <div className="n2-slots" role="group" aria-label={l.time}>
            {SLOTS.map((s) => (
              <button type="button" key={s} aria-pressed={slot === s} onClick={() => setSlot(s)}>{s}</button>
            ))}
          </div>
          <p className="n2-rlabel n2-rlabel--guests">{l.guests}</p>
          <div className="n2-step">
            <div className="n2-step-box">
              <button type="button" aria-label="-" onClick={() => setGuests((g) => Math.max(1, g - 1))}>−</button>
              <output>{guests}</output>
              <button type="button" aria-label="+" onClick={() => setGuests((g) => Math.min(12, g + 1))}>+</button>
            </div>
            <span>{l.range}</span>
          </div>
          <div className="n2-rfields">
            <label className="n2-rf"><Icon name="user" size={24} /><input name="name" required autoComplete="name" placeholder={l.name} aria-label={l.name} /></label>
            <label className="n2-rf"><Icon name="phone" size={24} /><input name="tel" type="tel" required autoComplete="tel" placeholder={l.phone} aria-label={l.phone} /></label>
            <label className="n2-rf n2-rf--wide"><Icon name="mail" size={24} /><input name="mail" type="email" autoComplete="email" placeholder={l.mail} aria-label={l.mail} /></label>
            <label className="n2-rf n2-rf--wide n2-rf--note">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4.5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1Z" /></svg>
              <textarea name="note" rows={2} placeholder={l.note} aria-label={l.note} />
            </label>
          </div>
          <button type="submit" className="n2-rsubmit" disabled={!slot}>
            {l.submit}
            <svg width="9" height="15" viewBox="0 0 9 15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m1.5 1.5 6 6-6 6" /></svg>
          </button>
          <p className="n2-rhint"><i aria-hidden="true" /><span><Icon name="phone" size={22} />{l.hint}</span><i aria-hidden="true" /></p>
          {sent && phone && (
            <div className="n2-form-done" role="status">
              <p className="n2-sum-t">{l.sum}</p>
              <p className="n2-sum-l"><b>{who}</b> · {dayLabel} · {slot} · {guests} {l.pers}</p>
              <p>{l.done}</p>
              <div className="n2-sum-act">
                <a className="n2-fbtn n2-fbtn--red" href={telHref(phone)}>{l.call} · {phoneLabel(phone, locale)}</a>
                <button type="button" className="n2-fbtn" onClick={downloadIcs}>{l.cal}</button>
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
