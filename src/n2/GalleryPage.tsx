"use client";

/*
 * Galerie theo mẫu 4-galerie.png: hàng lọc viên thuốc + mosaic 4 cột (3-3-2-3 ô, ô video lớn dưới ô rộng).
 * Ảnh thật có sẵn trong public/ (anh, dishes, hero, video). Lọc khác "Alle" -> lưới đều các ảnh khớp nhãn.
 */
import Image from "next/image";
import { tm } from "@/lib/i18n";
import { useState } from "react";
import { video } from "@/data/gallery";
import type { Locale } from "@/lib/i18n";
import { tx } from "./text";
import { Lightbox } from "./Lightbox";

type Tag = "food" | "restaurant" | "bar" | "events";
type Tile = { src: string; alt: string; tags: Tag[] };

const FILTERS = {
  de: { food: "Speisen", restaurant: "Restaurant", bar: "Getränke", events: "Events" },
  en: { food: "Food", restaurant: "Restaurant", bar: "Drinks", events: "Events" },
  vi: { food: "Món ăn", restaurant: "Nhà hàng", bar: "Đồ uống", events: "Sự kiện" },
} as const;

const T = (src: string, alt: string, tags: Tag[]): Tile => ({ src, alt, tags });

/** Thứ tự = thứ tự ô trong mẫu: mỗi cột từ trên xuống. Cột 3 hàng 2 là video. */
const COL1: Tile[] = [
  T("/dishes/pho-rind.webp", "Pho mit Rindfleisch", ["food"]),
  T("/hero/sora-dia-sushi.webp", "Sushi-Platte", ["food"]),
  T("/mon/7-ebi-tempura.webp", "Ebi Tempura", ["food"]),
];
const COL2: Tile[] = [
  T("/dishes/sushi-sashimi-mix.webp", "Sushi und Sashimi", ["food"]),
  T("/hero/restaurant-lounge.png", "Gastraum mit Laternen", ["restaurant"]),
  T("/mon/33-chuoi-chien-gion.webp", "Chuoi Chien Gion", ["food"]),
];
const COL3_TOP: Tile = T("/chi-nhanh-2/hero-plate-v3.webp", "Rote Deckenskulptur im Eingangsbereich", ["restaurant", "events"]);
const COL4: Tile[] = [
  T("/mon/cn2-29-sora-fly.webp", "SoRa Fly", ["food"]),
  T("/mon/nhom/cocktails.webp", "Cocktails", ["bar"]),
  T("/chi-nhanh-2/res-plate-v3.webp", "Kirschblüten über dem Eingang", ["events", "restaurant"]),
];
/** Ảnh thêm chỉ hiện khi lọc, để mỗi nhãn có đủ ảnh. */
const EXTRA: Tile[] = [
  T("/mon/30-bo-luc-lac.webp", "Bo Luc Lac", ["food"]),
  T("/anh/restaurant-05.webp", "Tischreihen im Gastraum", ["restaurant"]),
  T("/anh/restaurant-07.webp", "Rote Deckenskulptur im Gastraum", ["restaurant", "events"]),
  T("/anh/restaurant-03.webp", "Bar mit Gläsern und Flaschen", ["bar"]),
  T("/anh/danh-muc/getraenke.webp", "Wein und Karaffe", ["bar"]),
  T("/anh/restaurant-01.webp", "Gastraum mit Kirschblütendach", ["restaurant", "events"]),
  T("/anh/restaurant-02.webp", "Blick entlang der Bar", ["bar", "restaurant"]),
  T("/anh/restaurant-04.webp", "Sushi-Vitrine an der Bar", ["bar"]),
  T("/anh/restaurant-06.webp", "Sushi-Theke", ["bar"]),
];

const WEIGHTS = { c1: [243, 157, 148], c2: [243, 157, 148], c4: [238, 156, 156] };

function Cell({ tile: raw, grow, sizes, m, onOpen, locale }: { locale: Locale; tile: Tile; grow?: number; sizes: string; m?: string; onOpen: (src: string) => void }) {
  const tile = { ...raw, alt: tm(raw.alt, locale) };
  return (
    <figure className="n2b-tile n2b-click" data-m={m} style={grow ? { flexGrow: grow } : undefined}>
      <button type="button" className="n2b-hit" onClick={() => onOpen(tile.src)} aria-label={tile.alt} />
      <Image src={tile.src} alt={tile.alt} fill sizes={sizes} className={tile.src.includes("res-plate") ? "n2b-blossom" : tile.src.includes("dishes") || tile.src.includes("sora-dia") ? "n2b-zoom" : undefined} />
    </figure>
  );
}

export function GalleryPage({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const f = FILTERS[locale];
  const [flt, setFlt] = useState<"all" | Tag>("all");
  const [playing, setPlaying] = useState(false);
  const [lb, setLb] = useState<number | null>(null);

  const all = [...COL1, ...COL2, COL3_TOP, ...COL4, ...EXTRA];
  const shown = all.filter((x) => x.tags.includes(flt as Tag));
  const lbList = flt === "all" ? all : shown;
  const lbItems = (list: Tile[]) => list.map((x) => ({ ...x, alt: tm(x.alt, locale) }));
  const openAt = (src: string) => setLb(Math.max(0, lbList.findIndex((x) => x.src === src)));

  const videoCell = (
    <div className="n2b-tile n2b-video" data-m="7" style={{ flexGrow: 286 }}>
      {playing ? (
        <video src={video.src} poster={video.poster} controls autoPlay playsInline />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={tm(video.alt, locale)}>
          <Image src={video.poster} alt={tm(video.alt, locale)} fill sizes="(max-width: 860px) 100vw, 40vw" />
          <span aria-hidden="true" className="n2b-play"><i /></span>
        </button>
      )}
    </div>
  );

  return (
    <section className="n2b-gal">
      <div className="n2b-chips" role="tablist">
        <button type="button" role="tab" aria-selected={flt === "all"} onClick={() => setFlt("all")}>{t.all}</button>
        {(["food", "restaurant", "bar", "events"] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={flt === k} onClick={() => setFlt(k)}>{f[k]}</button>
        ))}
      </div>
      {flt === "all" ? (
        <div className="n2b-mosaic">
          <div className="n2b-col n2b-col--1">{COL1.map((x, i) => <Cell locale={locale} onOpen={openAt} key={x.src} tile={x} m={["1","5","x"][i]} grow={WEIGHTS.c1[i]} sizes="(max-width: 860px) 50vw, 20vw" />)}</div>
          <div className="n2b-col n2b-col--2">{COL2.map((x, i) => <Cell locale={locale} onOpen={openAt} key={x.src} tile={x} m={["2","x","x"][i]} grow={WEIGHTS.c2[i]} sizes="(max-width: 860px) 50vw, 20vw" />)}</div>
          <div className="n2b-col n2b-col--3">
            <Cell locale={locale} onOpen={openAt} tile={COL3_TOP} m="3" grow={272} sizes="(max-width: 860px) 100vw, 40vw" />
            {videoCell}
          </div>
          <div className="n2b-col n2b-col--4">{COL4.map((x, i) => <Cell locale={locale} onOpen={openAt} key={x.src} tile={x} m={["4","6","x"][i]} grow={WEIGHTS.c4[i]} sizes="(max-width: 860px) 50vw, 20vw" />)}</div>
        </div>
      ) : (
        <div className="n2b-grid">
          {shown.map((x) => <Cell locale={locale} onOpen={openAt} key={x.src} tile={x} sizes="(max-width: 860px) 50vw, 25vw" />)}
        </div>
      )}
      {lb !== null && <Lightbox items={lbItems(lbList)} index={lb} onIndex={setLb} onClose={() => setLb(null)} />}
    </section>
  );
}
