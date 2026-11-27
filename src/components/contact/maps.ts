/* Link và iframe dùng địa chỉ của chi nhánh; CID chỉ dùng khi có hồ sơ Google tương ứng. */
import { restaurant } from "@/data/restaurant";

function diaChiTimKiem(): string {
  const a = restaurant.address;
  return `${a.street}, ${a.postalCode} ${a.city}`;
}

/** Mở chỉ đường đến địa chỉ chi nhánh. */
export function directionsHref(): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    diaChiTimKiem()
  )}`;
}

/*
 * Nguồn cho iframe. Công tắc bật/tắt cả khối là `banDoDaXacNhan` trong JSON.
 * `hl=de` cố ý giữ tiếng Đức cả ở bản VI: tên phố Đức mà dịch thì khách cầm
 * điện thoại hỏi đường không ai hiểu.
 */
export function embedSrc(): string {
  const q = restaurant.googleMapsCid
    ? `cid=${restaurant.googleMapsCid}`
    : `q=${encodeURIComponent(diaChiTimKiem())}`;
  return `https://maps.google.com/maps?${q}&z=17&hl=de&output=embed`;
}
