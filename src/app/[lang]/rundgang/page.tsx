/* 3D-RUNDGANG — tour 3D của quán (gói SoRa-3D V5, nằm ở public/sora-3d). Không banner, chỉ cành hoa đào phía trên. */
import type { Metadata } from "next";
import { Blossom } from "@/components/home/Blossom";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { tx } from "@/n2/text";

const COPY = {
  de: { open: "Rundgang im neuen Tab öffnen ↗", note: "Interaktives 3D-Modell" },
  en: { open: "Open the tour in a new tab ↗", note: "Interactive 3D model" },
  vi: { open: "Mở tour ở tab mới ↗", note: "Mô hình 3D tương tác" },
} as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/rundgang">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: tx(lang).nav.tour };
}

export default async function Page({ params }: PageProps<"/[lang]/rundgang">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const c = COPY[lang];
  /* Tour chỉ có DE/VI; EN dùng bản Đức. */
  const q = lang === "vi" ? "vi" : "de";
  const src = `/sora-3d/index.html?lang=${q}`;
  return (
    <section className="n2-tour" aria-label={c.note}>
      <h1 className="sr-only">{tx(lang).nav.tour}</h1>
      <Blossom side="l" />
      <Blossom side="r" />
      <div className="n2-tour-body">
        <iframe
          className="n2-tour-frame"
          src={src}
          title={`SoRa Restaurant – ${c.note}`}
          loading="lazy"
          allow="fullscreen"
          allowFullScreen
        />
        <p className="n2-tour-open">
          <a href={src} target="_blank" rel="noopener noreferrer">{c.open}</a>
        </p>
      </div>
    </section>
  );
}
