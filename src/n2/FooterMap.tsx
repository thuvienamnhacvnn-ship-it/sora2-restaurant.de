"use client";

/*
 * Bản đồ chân trang: ảnh lớn có ghim + thanh chức năng (chỉ đường Google, Apple Karten,
 * sao chép địa chỉ, chia sẻ). Không nạp dịch vụ bên thứ ba cho tới khi khách bấm.
 */
import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Locale } from "@/lib/i18n";

const T = {
  de: { route: "Route", apple: "Apple Karten", copy: "Adresse kopieren", copied: "Kopiert ✓", share: "Teilen", credit: "© OpenStreetMap-Mitwirkende", open: "Karte öffnen", shareText: "SoRa Restaurant" },
  en: { route: "Directions", apple: "Apple Maps", copy: "Copy address", copied: "Copied ✓", share: "Share", credit: "© OpenStreetMap contributors", open: "Open map", shareText: "SoRa Restaurant" },
  vi: { route: "Chỉ đường", apple: "Apple Maps", copy: "Sao chép địa chỉ", copied: "Đã chép ✓", share: "Chia sẻ", credit: "© OpenStreetMap-Mitwirkende", open: "Mở bản đồ", shareText: "SoRa Restaurant" },
} as const;

export function FooterMap({ locale, image, retina, address, googleHref }: { locale: Locale; image: string | null; retina: string | null; address: string; googleHref: string }) {
  const t = T[locale];
  const [copied, setCopied] = useState(false);
  const apple = `https://maps.apple.com/?daddr=${encodeURIComponent(address)}&dirflg=d`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* trình duyệt chặn clipboard: bỏ qua */ }
  };
  const share = async () => {
    const data = { title: t.shareText, text: `${t.shareText} · ${address}`, url: googleHref };
    if (navigator.share) { try { await navigator.share(data); } catch { /* khách huỷ */ } } else { void copy(); }
  };
  return (
    <div className="n2f-map">
      <a href={googleHref} target="_blank" rel="noopener noreferrer" className="n2f-map-img" aria-label={t.open}>
        {image && <Image src={retina ?? image} alt="" fill sizes="(max-width: 860px) 100vw, 520px" />}
        <span className="n2f-pin" aria-hidden="true"><i /></span>
        <span className="n2f-map-credit">{t.credit}</span>
        <span className="n2f-map-open">{t.open} <Icon name="arrow-right" size={14} /></span>
      </a>
      <div className="n2f-map-addr"><Icon name="map-pin" size={18} /><span>{address}</span></div>
      <div className="n2f-map-act">
        <a href={googleHref} target="_blank" rel="noopener noreferrer"><Icon name="send" size={18} />{t.route}</a>
        <a href={apple} target="_blank" rel="noopener noreferrer"><Icon name="map-pin" size={18} />{t.apple}</a>
        <button type="button" onClick={copy}><Icon name={copied ? "check" : "book-open"} size={18} />{copied ? t.copied : t.copy}</button>
        <button type="button" onClick={share}><Icon name="globe" size={18} />{t.share}</button>
      </div>
    </div>
  );
}
