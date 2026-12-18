/*
 * Chữ giao diện của bộ template mới (chi nhánh 2). Chỉ nhãn điều hướng/nút,
 * không có nội dung quảng cáo mới ngoài những dòng đã có trên bản gốc/mockup.
 */
import type { Locale } from "@/lib/i18n";

export const NAV_ITEMS = [
  { key: "home", path: "/" },
  { key: "tour", path: "/rundgang" },
  { key: "menu", path: "/speisekarte" },
  { key: "reservation", path: "/reservierung" },
  { key: "gallery", path: "/galerie" },
  { key: "about", path: "/ueber-uns" },
  { key: "contact", path: "/kontakt" },
] as const;

export type NavKey = (typeof NAV_ITEMS)[number]["key"];

const T = {
  de: {
    nav: { home: "Home", tour: "3D-Rundgang", menu: "Speisekarte", reservation: "Reservierung", gallery: "Galerie", about: "Über uns", contact: "Kontakt" },
    branch: "Filiale 2",
    reserve: "Tisch reservieren",
    seeMenu: "Speisekarte",
    kitchen: "Unsere Küche",
    kitchenTitle: "Zwei Kulturen. Ein Genuss.",
    all: "Alle",
    search: "Gericht suchen …",
    imprint: "Impressum",
    privacy: "Datenschutz",
    follow: "Folgen Sie uns",
    screen: "Gerichte auf dem Bildschirm",
    more: "Alle Gerichte",
    loadMore: "Mehr laden",
    empty: "Keine Gerichte gefunden.",
    showAll: "Alle anzeigen",
  },
  en: {
    nav: { home: "Home", tour: "3D tour", menu: "Menu", reservation: "Reservations", gallery: "Gallery", about: "About us", contact: "Contact" },
    branch: "Branch 2",
    reserve: "Book a table",
    seeMenu: "Menu",
    kitchen: "Our kitchen",
    kitchenTitle: "Two cultures. One taste.",
    all: "All",
    search: "Search dishes …",
    imprint: "Legal notice",
    privacy: "Privacy",
    follow: "Follow us",
    screen: "Dishes on the screen",
    more: "All dishes",
    loadMore: "Load more",
    empty: "No dishes found.",
    showAll: "Show all",
  },
  vi: {
    nav: { home: "Trang chủ", tour: "Tour 3D", menu: "Thực đơn", reservation: "Đặt bàn", gallery: "Thư viện", about: "Về chúng tôi", contact: "Liên hệ" },
    branch: "Chi nhánh 2",
    reserve: "Đặt bàn",
    seeMenu: "Thực đơn",
    kitchen: "Bếp của chúng tôi",
    kitchenTitle: "Hai nền văn hóa. Một hương vị.",
    all: "Tất cả",
    search: "Tìm món …",
    imprint: "Impressum",
    privacy: "Datenschutz",
    follow: "Theo dõi chúng tôi",
    screen: "Màn hình giới thiệu món ăn",
    more: "Tất cả món",
    loadMore: "Xem thêm",
    empty: "Không tìm thấy món nào.",
    showAll: "Xem tất cả",
  },
} as const;

export function tx(locale: Locale) {
  return T[locale];
}
