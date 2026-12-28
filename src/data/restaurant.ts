/*
 * Thông tin nhà hàng — đọc từ data/restaurant-info.json.
 * Nguồn: bìa trước + bìa sau thực đơn in thật, đã xác minh.
 *
 * LUẬT: trường nào `null` thì ẨN khối tương ứng. Không điền giả, không suy đoán.
 * Dùng các hàm `has*()` bên dưới để quyết định hiện/ẩn, đừng tự kiểm tra lẻ.
 */
import raw from "../../data/restaurant-info.json";
import { getT, type Locale } from "@/lib/i18n";

export type Phone = { label: string; number: string; e164: string };

export const restaurant = {
  name: raw.name,
  tagline: raw.tagline,
  address: raw.address,
  phones: raw.phones as Phone[],
  openingHours: raw.openingHours,
  email: raw.email as string | null,
  whatsapp: raw.whatsapp as string | null,
  instagram: raw.instagram as string | null,
  tiktok: raw.tiktok as string | null,
  /** Link đầy đủ tới fanpage. null = icon hiện nhưng chưa bấm được. */
  facebook: raw.facebook as string | null,
  /*
   * CÔNG TẮC khối bản đồ, không mang địa chỉ. Trước đây chỗ này là
   * `googleMapsUrl` + `googleMapsPlaceUrl`, mỗi trường chứa sẵn một URL có
   * địa chỉ gõ tay — hai nguồn sự thật cạnh `address`. Link thật dựng tại chỗ
   * từ `address` trong MapBlock.tsx.
   */
  banDoDaXacNhan: raw.banDoDaXacNhan as boolean,
  /** Chỉ dùng khi nào mua khoá Maps Embed API; chưa ai đọc trường này. */
  googleMapsFtid: raw.googleMapsFtid as string | null,
  /** Toạ độ quán từ Nominatim — tâm của ảnh bản đồ tĩnh ở Kontakt. */
  toaDo: (raw.toaDo ?? null) as { lat: number; lng: number } | null,
  /** Mã hồ sơ Google của quán, dạng thập phân — dựng link `maps?cid=…`. */
  googleMapsCid: (raw.googleMapsCid ?? null) as string | null,
};

export const hasEmail = () => Boolean(restaurant.email);
export const hasWhatsapp = () => Boolean(restaurant.whatsapp);
export const hasInstagram = () => Boolean(restaurant.instagram);
export const hasTiktok = () => Boolean(restaurant.tiktok);
export const hasMap = () => restaurant.banDoDaXacNhan === true;

/** Dịch nhãn loại số. Hotline giữ nguyên như trên bìa thực đơn. */
export function phoneLabel(phone: Phone, locale: Locale): string {
  const t = getT(locale);
  if (phone.label === "Mobil") return t("common.mobile");
  if (phone.label === "Festnetz") return t("common.landline");
  return phone.label;
}

export function addressLines(): string[] {
  const a = restaurant.address;
  return [restaurant.name, a.street, `${a.postalCode} ${a.city}`];
}

/** Dùng số quốc tế cho liên kết gọi điện. */
export function telHref(phone: Phone): string {
  return `tel:${(phone.e164 || phone.number).replace(/[^\d+]/g, "")}`;
}
