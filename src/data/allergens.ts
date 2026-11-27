/* Chú giải mã dị ứng và phụ gia in ở trang 2 của Sora 2.pdf. */

export type AllergenKind = "allergen" | "additive";

export type AllergenEntry = {
  code: string;
  kind: AllergenKind;
  de: string;
  vi: string;
};

const A = (code: string, de: string, vi: string): AllergenEntry => ({
  code,
  kind: "allergen",
  de,
  vi,
});
const Z = (code: string, de: string, vi: string): AllergenEntry => ({
  code,
  kind: "additive",
  de,
  vi,
});

export const ALLERGENS: AllergenEntry[] = [
  A("A", "Glutenhaltiges Getreide", "Ngũ cốc có gluten"),
  A("A1", "Weizen", "Lúa mì"),
  A("A2", "Gerste", "Lúa mạch"),
  A("B", "Krebstiere", "Giáp xác"),
  A("C", "Eier", "Trứng"),
  A("D", "Fisch", "Cá"),
  A("E", "Erdnüsse", "Đậu phộng"),
  A("F", "Sojabohnen", "Đậu nành"),
  A("G", "Milch", "Sữa"),
  A("H", "Schalenfrüchte", "Hạt cứng"),
  A("I", "Sellerie", "Cần tây"),
  A("J", "Senf", "Mù tạt"),
  A("K", "Sesamsamen", "Hạt mè"),
  A("L", "Schwefeldioxid und Sulphite", "Lưu huỳnh dioxit và sulfite"),
  A("M", "Lupinen", "Đậu lupin"),
  A("N", "Weichtiere", "Thân mềm"),
  Z("1", "Farbstoff", "Phẩm màu"),
  Z("2", "Konservierungsstoff", "Chất bảo quản"),
  Z("3", "Süßungsmittel", "Chất tạo ngọt"),
  Z("4", "koffeinhaltig", "Có caffeine"),
  Z("5", "Säuerungsmittel", "Chất điều chỉnh độ chua"),
  Z("6", "Stabilisator", "Chất ổn định"),
  Z("7", "Antioxidationsmittel", "Chất chống oxy hoá"),
  Z("8", "chininhaltig", "Có quinine"),
  Z("9", "Taurin", "Có taurine"),
  Z("10", "Geschmacksverstärker", "Chất điều vị"),
  Z("11", "enthält eine Phenylalaninquelle", "Chứa nguồn phenylalanine"),
];

const BY_CODE = new Map(ALLERGENS.map((a) => [a.code, a]));

export function allergenEntry(code: string): AllergenEntry | undefined {
  return BY_CODE.get(code);
}

/** Tên tiếng Anh (danh mục dị ứng EU + phụ gia như in trên thực đơn). */
const EN: Record<string, string> = {
  A: "Cereals containing gluten", A1: "Wheat", A2: "Barley", B: "Crustaceans", C: "Eggs", D: "Fish", E: "Peanuts", F: "Soybeans", G: "Milk",
  H: "Tree nuts", I: "Celery", J: "Mustard", K: "Sesame seeds", L: "Sulphur dioxide and sulphites", M: "Lupin", N: "Molluscs",
  "1": "Colouring", "2": "Preservative", "3": "Sweetener", "4": "Contains caffeine", "5": "Acidifier", "6": "Stabiliser", "7": "Antioxidant",
  "8": "Contains quinine", "9": "Taurine", "10": "Flavour enhancer", "11": "Contains a source of phenylalanine",
};

/** Giải nghĩa một mảng mã; mã lạ (nếu có) vẫn giữ lại, không nuốt mất. */
export function explainAllergens(
  codes: string[],
  locale: "de" | "en" | "vi"
): { code: string; text: string; kind: AllergenKind | "unknown" }[] {
  return codes.map((code) => {
    const hit = BY_CODE.get(code);
    if (!hit) return { code, text: "", kind: "unknown" as const };
    return { code, text: locale === "vi" ? hit.vi : locale === "en" ? (EN[code] ?? hit.de) : hit.de, kind: hit.kind };
  });
}

/**
 * Miễn trừ in ở chân thực đơn — nhà hàng tự ghi, chép nguyên văn.
 * Phải hiện trên trang Speisekarte.
 */
export const MENU_DISCLAIMER = {
  de: "Alle Preisangaben in Euro inkl. MwSt. Irrtümer sowie Druck- und Satzfehler vorbehalten. Alle Angaben ohne Gewähr. Abbildungen dienen nur zur Illustration und können vom Original abweichen.",
  en: "All prices are stated in EUR and include VAT. Errors, including typographical and wording errors, are reserved. All information is provided without guarantee. Images are for illustrative purposes only and may differ from the actual product.",
};
