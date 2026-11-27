/* Ảnh riêng theo ID món. Ảnh đại diện theo ID nhóm con, dùng ở tiêu đề nhóm. */
import images from "../../data/menu-images.json";
import groupImages from "../../data/menu-group-images.json";

const BY_ITEM: Record<string, string> = images;
const BY_GROUP: Record<string, string> = groupImages;

/** Ảnh riêng của một món. `null` nếu chưa cắt được ảnh cho món đó. */
export function dishImage(itemId: string): string | null {
  return BY_ITEM[itemId] ?? null;
}

/** Ảnh đại diện một nhóm con — dùng cho tiêu đề nhóm, KHÔNG cho thẻ món. */
export function groupImage(subcategoryId: string): string | null {
  return BY_GROUP[subcategoryId] ?? null;
}

export const DISH_IMAGE_COUNT = Object.keys(BY_ITEM).length;
export const GROUP_IMAGE_COUNT = Object.keys(BY_GROUP).length;
