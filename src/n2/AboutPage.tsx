/*
 * Über uns theo mẫu 5-ueber-uns.png: ảnh đôi bên trái + khối "Unsere Geschichte" bên phải,
 * hàng 3 trụ cột 01/02/03, dải ảnh quán với nút "Tisch reservieren".
 * Chưa có chữ giới thiệu do Sếp duyệt: STORY / QUOTE để rỗng thì đoạn chữ + câu trích tự ẩn;
 * ba trụ cột chỉ có TIÊU ĐỀ (PILLARS), phần mô tả để trống chờ chữ Sếp duyệt. Khi có chữ thật điền vào các hằng dưới.
 */
import Image from "next/image";
import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import { tx } from "./text";

const STORY: Record<Locale, string> = { de: "", en: "", vi: "" };
const QUOTE: Record<Locale, string> = { de: "", en: "", vi: "" };
const HEAD = { de: ["Zwei kulinarische Kulturen.", "Eine gemeinsame Leidenschaft."], en: ["Two culinary cultures.", "One shared passion."], vi: ["Hai nền ẩm thực.", "Một niềm đam mê chung."] } as const;
const PILLARS = { de: ["Frische", "Handwerk", "Gastfreundschaft"], en: ["Freshness", "Craft", "Hospitality"], vi: ["Tươi ngon", "Thủ công", "Hiếu khách"] } as const;
const LABEL = { de: "Unsere Geschichte", en: "Our story", vi: "Câu chuyện của chúng tôi" } as const;

export function AboutPage({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const story = STORY[locale];
  const quote = QUOTE[locale];
  const pillars = [
    { n: "01", title: PILLARS[locale][0] },
    { n: "02", title: PILLARS[locale][1] },
    { n: "03", title: PILLARS[locale][2] },
  ];
  return (
    <>
      <section className="n2b-about">
        <div className="n2b-about-top">
          <div className="n2b-about-photos">
            <span className="n2b-about-big"><Image src="/anh/restaurant-01.webp" alt="" fill sizes="(max-width: 860px) 90vw, 44vw" className="n2-led-d" /><Image src="/chi-nhanh-2/day-portrait-mid-v2.webp" alt="" fill sizes="90vw" className="n2-led-m" /></span>
            <span className="n2b-about-small"><Image src="/chi-nhanh-2/res-plate-v3.webp" alt="" fill sizes="20vw" className="n2b-blossom n2-led-d" /><Image src="/chi-nhanh-2/day-portrait-top-v1.webp" alt="" fill sizes="40vw" className="n2-led-m" /></span>
          </div>
          <div className="n2b-about-text">
            <p className="n2b-eyebrow"><i /><span>{LABEL[locale]}</span><i /></p>
            <h2 className="n2b-h2"><span className="n2b-h-d">{HEAD[locale][0]}<br />{HEAD[locale][1]}</span><span className="n2b-h-m">{t.kitchenTitle}</span></h2>
            {story && <p className="n2b-about-p">{story}</p>}
            {quote && <p className="n2b-quote"><i /><span>&ldquo;</span><em>{quote}</em><span>&rdquo;</span><i /></p>}
          </div>
        </div>
        <ul className="n2b-pillars">
          {pillars.map((p) => (
            <li key={p.n}>
              <b>{p.n}</b>
              <span className="n2b-pillar-t">{p.title}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="n2b-strip">
        <Image src="/hero/restaurant-lounge.png" alt="" fill sizes="100vw" className="n2-led-d" /><Image src="/chi-nhanh-2/day-strip-v1.webp" alt="" fill sizes="100vw" className="n2-led-m" />
        <Link href={href("/reservierung", locale)} className="n2b-reserve">{t.reserve} <span aria-hidden="true">›</span></Link>
      </section>
    </>
  );
}
