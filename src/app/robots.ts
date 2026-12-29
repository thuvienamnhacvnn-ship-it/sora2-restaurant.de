import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";

/*
 * Bản xem thử (VPS, chưa có tên miền) phải CHẶN máy tìm kiếm.
 * Chỉ khi đặt `SITE_PUBLIC=1` mới cho lập chỉ mục — tức lúc nhà hàng đã
 * duyệt nội dung và site đã có tên miền thật.
 */
/* Bản production trên Vercel là web thật (sora2-restaurant.de) nên luôn mở cho Google. */
const CONG_KHAI = process.env.SITE_PUBLIC === "1" || process.env.VERCEL_ENV === "production";

export default function robots(): MetadataRoute.Robots {
  if (!CONG_KHAI) {
    /* Bot tạo thẻ xem trước khi gửi link vẫn được đọc; máy tìm kiếm thì chặn. */
    return {
      rules: [
        { userAgent: ["facebookexternalhit", "Facebot", "Twitterbot", "WhatsApp", "TelegramBot", "LinkedInBot", "Slackbot-LinkExpanding", "Discordbot"], allow: "/" },
        { userAgent: "*", disallow: "/" },
      ],
    };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
