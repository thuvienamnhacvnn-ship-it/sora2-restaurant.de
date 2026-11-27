/*
 * HERO trang chủ (mẫu 1-home): ảnh sảnh có màn hình gắn tường, hoa đào góc trên hai bên,
 * tiêu đề serif 2 dòng + chỉ vàng + 2 nút, màn hình chiếu luân phiên 4 ảnh.
 * Nền: /chi-nhanh-2/nen-hero-v2.webp (màn hình đen sẵn, được MonitorScreen phủ lên).
 */
import Image from "next/image";
import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import { tx } from "@/n2/text";
import { SoRaLogo } from "@/components/shell/SoRaLogo";
import { MonitorScreen, type Slide } from "./MonitorScreen";

const NEN = "/chi-nhanh-2/hero-plate-v4.webp";

const SLIDES: Slide[] = [
  { src: "/mon/video/sushi.webp", video: "/mon/video/sushi.mp4", name: "Sushi" },
  { src: "/mon/video/mon-nong.webp", video: "/mon/video/mon-nong.mp4", name: "Wok" },
  { src: "/mon/video/pho.webp", video: "/mon/video/pho.mp4", name: "Phở" },
  { src: "/mon/video/nem-ran.webp", video: "/mon/video/nem-ran.mp4", name: "Nem rán" },
];

const Chevron = () => (
  <svg width="9" height="15" viewBox="0 0 9 15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m1.5 1.5 6 6-6 6" /></svg>
);

export function HomeHero2({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const [l1, l2] = locale === "vi" ? ["Nhật gặp", "Việt."] : locale === "en" ? ["Japan meets", "Vietnam."] : ["Japan trifft", "Vietnam."];
  return (
    <section className="n2h">
      <div className="n2h-stage">
        <Image src={NEN} alt="" fill priority sizes="100vw" className="n2h-bg" aria-hidden="true" />
        <Image src={NEN} alt="" width={1672} height={941} sizes="100vw" loading="eager" className="n2h-bg2" aria-hidden="true" />
        <Image src="/chi-nhanh-2/hero-plate-mobile-v4.webp" alt="" width={852} height={1846} sizes="100vw" loading="eager" className="n2h-mob" aria-hidden="true" />
        <Image src="/chi-nhanh-2/chu-sora-restaurant.webp" alt="SoRa Restaurant — Sushi Bar & Vietnamese Cuisine" width={1600} height={336} sizes="24vw" priority className="n2h-sign" />
        <div className="n2h-screen">
          <MonitorScreen slides={SLIDES} label={t.screen} />
        </div>
      </div>
      <video className="n2h-blossom n2h-blossom--l" src="/chi-nhanh-2/canh-dao-lac.webm" poster="/chi-nhanh-2/canh-dao.png" autoPlay loop muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
      <video className="n2h-blossom n2h-blossom--r" src="/chi-nhanh-2/canh-dao-lac.webm" poster="/chi-nhanh-2/canh-dao.png" autoPlay loop muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />

      <div className="n2h-text">
        <span className="n2h-logo"><SoRaLogo size={384} priority /></span>
        <h1>{l1}<br />{l2}</h1>
        <span className="n2h-rule" aria-hidden="true" />
        <div className="n2h-btns">
          <Link href={href("/reservierung", locale)} className="n2h-btn n2h-btn--red">{t.reserve}<Chevron /></Link>
          <Link href={href("/speisekarte", locale)} className="n2h-btn">{t.seeMenu}<Chevron /></Link>
        </div>
      </div>
    </section>
  );
}
