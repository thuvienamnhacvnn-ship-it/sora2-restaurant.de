/* Ảnh đã chọn cho Galerie, tra tên, tệp ảnh và kích thước theo dữ liệu thực đơn. */
import { categories, menuItems } from "@/data/menu";
import { dishImage, groupImage } from "@/data/menu-images";
import imageSizes from "../../../data/menu-image-sizes.json";
import type { Photo } from "@/data/gallery";

/** ID ổn định của các món có ảnh riêng. */
const MON = [
  "30-bo-luc-lac", "29-sora-fly", "10-goi-cuon-ha-noi", "1-tom-kha-suppe",
  "25-mi-xao", "26-com-rang", "27-nasi-goreng", "29-udon-xao", "3-miso-suppe",
];

/** Ảnh NHÓM 560×420 (một đĩa tổng hợp cho cả nhóm con, in trên thực đơn). */
const NHOM = ["maki", "inside-out", "special-roll", "poke-bowl", "cocktails", "longdrinks"];

const sizes = imageSizes as Record<string, number[]>;

export function foodPhotos(): Photo[] {
  const mon: Photo[] = MON.flatMap((id) => {
    const item = menuItems.find((i) => i.id === id);
    const src = dishImage(id);
    if (!item || !src) return [];
    const [width, height] = sizes[src];
    return [
      {
        id: `mon-${item.id}`,
        src,
        thumb: src,
        width,
        height,
        tags: ["food" as const],
        alt: item.name.de,
      },
    ];
  });

  const nhomCon = categories.flatMap((c) => c.subcategories);
  const nhom: Photo[] = NHOM.flatMap((id) => {
    const sub = nhomCon.find((s) => s.id === id);
    const src = groupImage(id);
    if (!sub || !src) return [];
    const [width, height] = sizes[src];
    return [
      {
        id: `nhom-${id}`,
        src,
        thumb: src,
        width,
        height,
        tags: ["food" as const],
        alt: sub.name.de,
      },
    ];
  });

  return [...mon, ...nhom];
}
