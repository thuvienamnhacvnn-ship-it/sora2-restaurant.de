"use client";

/*
 * Hỏi đồng ý cookie (DSGVO + §25 TDDDG, Google Consent Mode v2) và đếm cú bấm
 * gọi / chỉ đường / WhatsApp.
 *
 * Chưa đặt NEXT_PUBLIC_GOOGLE_TAG_ID (G-… hoặc AW-…) thì KHÔNG hiện gì, không
 * tải gì: trang không dùng cookie theo dõi nên không cần hỏi.
 * Có mã: chỉ tải Google SAU khi khách bấm đồng ý.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { href, type Locale } from "@/lib/i18n";
import s from "./consent.module.css";

const TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID ?? "";
/* Nhãn chuyển đổi Google Ads cho cuộc gọi (chỉ phần sau dấu "/"), nếu có. */
const ADS_CALL = process.env.NEXT_PUBLIC_ADS_CALL_CONVERSION ?? "";
const KEY = "sora-consent";
const OPEN_EVENT = "sora:consent-open";

export const consentActive = TAG_ID !== "";

const C = {
  de: {
    title: "Cookies & Statistik",
    text: "Mit Ihrer Einwilligung nutzen wir Google-Dienste, um zu messen, wie oft angerufen, die Route geöffnet oder WhatsApp genutzt wird und ob unsere Anzeigen dazu führen. Dabei werden Cookies gesetzt und Daten an Google übertragen, auch in die USA. Sie können die Einwilligung jederzeit unter „Cookie-Einstellungen“ widerrufen. Ohne Einwilligung funktioniert die Seite genauso.",
    no: "Ablehnen", yes: "Akzeptieren", more: "Datenschutz", settings: "Cookie-Einstellungen",
  },
  en: {
    title: "Cookies & statistics",
    text: "With your consent we use Google services to measure how often people call us, open the route or use WhatsApp, and whether our ads lead to this. This sets cookies and sends data to Google, including to the USA. You can withdraw your consent at any time under “Cookie settings”. The site works the same without consent.",
    no: "Decline", yes: "Accept", more: "Privacy", settings: "Cookie settings",
  },
  vi: {
    title: "Cookie & thống kê",
    text: "Nếu bạn đồng ý, chúng tôi dùng dịch vụ của Google để đếm số lần bấm gọi, chỉ đường hoặc WhatsApp và xem quảng cáo có mang lại các cú bấm đó không. Khi đó có cookie và dữ liệu được gửi tới Google, kể cả ở Mỹ. Bạn rút lại đồng ý bất cứ lúc nào ở “Cài đặt cookie”. Không đồng ý thì trang vẫn dùng bình thường.",
    no: "Từ chối", yes: "Đồng ý", more: "Quyền riêng tư", settings: "Cài đặt cookie",
  },
} as const;

const text = (locale: Locale) => C[locale];

type Win = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

const MAX_AGE = 365 * 24 * 3600 * 1000;

/* Lưu dạng "granted:<mốc ms>", quá 12 tháng thì hỏi lại. */
function read(): string | null {
  try {
    const [value, at] = (localStorage.getItem(KEY) ?? "").split(":");
    return value && Date.now() - Number(at) < MAX_AGE ? value : null;
  } catch { return null; }
}

function loadGoogle() {
  const w = window as Win;
  if (w.gtag) return;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // gtag.js đòi đúng đối tượng `arguments`, không nhận mảng.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  const granted = { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied", analytics_storage: "granted" };
  const denied = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" };
  w.gtag("consent", "default", denied);
  w.gtag("consent", "update", granted);
  w.gtag("js", new Date());
  w.gtag("config", TAG_ID);
  const el = document.createElement("script");
  el.async = true;
  el.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(TAG_ID)}`;
  document.head.appendChild(el);
}

/* Rút đồng ý: xoá cookie của Google rồi tải lại để gỡ hẳn script đang chạy. */
function withdraw() {
  const host = location.hostname.replace(/^www\./, "");
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (!/^(_ga|_gid|_gcl)/.test(name)) continue;
    for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
  if ((window as Win).gtag) location.reload();
}

export function Consent({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!consentActive) return;
    const stored = read();
    if (stored === "granted") loadGoogle();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage chỉ có ở trình duyệt
    else if (stored !== "denied") setOpen(true);

    const onOpen = () => setOpen(true);
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      const to = link?.getAttribute("href") ?? "";
      const name = to.startsWith("tel:") ? "anruf_klick"
        : to.includes("google.com/maps/dir") ? "route_klick"
        : to.startsWith("https://wa.me/") ? "whatsapp_klick"
        : null;
      const gtag = (window as Win).gtag;
      if (!name || !gtag || read() !== "granted") return;
      gtag("event", name, { page_path: location.pathname });
      if (name === "anruf_klick" && ADS_CALL && TAG_ID.startsWith("AW-")) {
        gtag("event", "conversion", { send_to: `${TAG_ID}/${ADS_CALL}` });
      }
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  if (!open) return null;
  const c = text(locale);
  const choose = (value: "granted" | "denied") => {
    try { localStorage.setItem(KEY, `${value}:${Date.now()}`); } catch { /* Không lưu được thì hỏi lại lần sau. */ }
    setOpen(false);
    if (value === "granted") loadGoogle();
    else withdraw();
  };

  return (
    <section className={s.box} role="dialog" aria-label={c.title} data-consent>
      <h2>{c.title}</h2>
      <p>{c.text} <Link href={href("/datenschutz", locale)}>{c.more}</Link>{" · "}<Link href={href("/impressum", locale)}>Impressum</Link></p>
      {/* Hai nút cùng cỡ, cùng kiểu: từ chối phải dễ như đồng ý. */}
      <div className={s.actions}>
        <button type="button" onClick={() => choose("denied")}>{c.no}</button>
        <button type="button" onClick={() => choose("granted")}>{c.yes}</button>
      </div>
    </section>
  );
}

export function ConsentSettings({ locale, onOpen }: { locale: Locale; onOpen?: () => void }) {
  if (!consentActive) return null;
  return (
    <button type="button" className={s.settings} onClick={() => { onOpen?.(); window.dispatchEvent(new Event(OPEN_EVENT)); }}>
      {text(locale).settings}
    </button>
  );
}
