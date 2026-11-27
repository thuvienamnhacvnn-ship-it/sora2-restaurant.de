"use client";

/* Hộp chi tiết món (<dialog> gốc): ảnh lớn, mô tả, biến thể + giá, dị ứng, nút đặt bàn. */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { DishPurchase } from "@/components/cart/DishPurchase";
import { explainAllergens, MENU_DISCLAIMER } from "@/data/allergens";
import { categoryById, itemDescription, itemName, type MenuItem } from "@/data/menu";
import { href, pick, type Locale } from "@/lib/i18n";

const L = {
  de: { close: "Schließen", allerg: "Allergene & Zusatzstoffe", reserve: "Tisch reservieren", spice: "Schärfe", pieces: "Stk.", unknown: "Code ohne Erklärung in der gedruckten Karte. Bitte fragen Sie uns." },
  en: { close: "Close", allerg: "Allergens & additives", reserve: "Book a table", spice: "Spice level", pieces: "pcs", unknown: "Code not explained in the printed menu. Please ask us." },
  vi: { close: "Đóng", allerg: "Dị ứng & phụ gia", reserve: "Đặt bàn", spice: "Độ cay", pieces: "miếng", unknown: "Mã chưa có chú giải trên thực đơn in. Vui lòng hỏi nhà hàng." },
} as const;
const SPICE: Record<string, string> = { mild: "🌶", medium: "🌶🌶", hot: "🌶🌶🌶" };

export function DishDialog({ item, src, locale, onClose }: { item: MenuItem; src?: string | null; locale: Locale; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const l = L[locale];
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  const close = () => { const d = ref.current; if (d?.open) d.close(); else onClose(); };
  const desc = itemDescription(item, locale);
  const allCodes = (codes: string[]) => explainAllergens(codes, locale)
    .map((a) => a.text ? `${a.code} ${a.text}` : a.code)
    .join(" · ");
  const hasUnknown = explainAllergens(
    [...item.allergens, ...(item.variants ?? []).flatMap(v => v.allergens ?? [])], locale
  ).some(a => a.kind === "unknown");
  const sub = categoryById(item.category)?.subcategories.find(s => s.name.de === item.subcategory);
  return (
    <dialog ref={ref} className="n2-dd" onClose={onClose} onClick={(e) => { if (e.target === ref.current) close(); }} aria-label={itemName(item, locale)}>
      <div className={src ? "n2-dd-in" : "n2-dd-in n2-dd-in--text"}>
        <button type="button" className="n2-dd-x" onClick={close} aria-label={l.close}>×</button>
        {src && <div className="n2-dd-img"><Image src={src} alt={itemName(item, locale)} fill sizes="(max-width: 860px) 92vw, 520px" /></div>}
        <div className="n2-dd-body">
          <p className="n2-dd-nr">{locale === "en" ? "No." : "Nr."} {item.nr}{item.pieces ? ` · ${item.pieces} ${l.pieces}` : ""}</p>
          <h3>{itemName(item, locale)}</h3>
          {sub?.note && <p className="n2-dd-desc">{pick(sub.note, locale)}</p>}
          {desc && <p className="n2-dd-desc">{desc}</p>}
          {SPICE[item.spice] && <p className="n2-dd-spice">{l.spice}: {SPICE[item.spice]}</p>}
          {item.allergens.length > 0 && <p className="n2-dd-al"><b>{l.allerg}:</b> {allCodes(item.allergens)}</p>}
          {item.variants?.map(v => v.allergens?.length ? (
            <p className="n2-dd-al" key={v.code}><b>{v.code} · {pick(v.name, locale)}</b> · {allCodes(v.allergens)}</p>
          ) : null)}
          {hasUnknown && <p className="n2-dd-al">{l.unknown}</p>}
          <DishPurchase item={item} locale={locale} close={close} />
          <div className="n2-dd-act">
            <Link href={href("/reservierung", locale)} className="n2-fbtn">{l.reserve}</Link>
          </div>
          <p className="n2-dd-note">{MENU_DISCLAIMER[locale === "en" ? "en" : "de"]}</p>
        </div>
      </div>
    </dialog>
  );
}
