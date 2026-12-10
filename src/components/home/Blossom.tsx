"use client";

/*
 * Cành đào đung đưa ở góc trên. Chrome/Android/Windows: video WebM nền trong suốt (VP9 alpha).
 * iPhone/iPad/Safari KHÔNG đọc được WebM alpha -> hiện ảnh WebP trong suốt + đung đưa bằng CSS.
 * Mặc định (kể cả lúc server dựng trang) là ảnh, chỉ đổi sang video khi chắc chắn trình duyệt chơi được.
 */
import { useEffect, useState } from "react";

const isApple = () => {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true;
  return /Safari/.test(ua) && !/Chrome|Chromium|Android|Edg|OPR|Firefox|FxiOS|CriOS/.test(ua);
};

export function Blossom({ side }: { side: "l" | "r" }) {
  const [video, setVideo] = useState(false);
  useEffect(() => {
    const v = document.createElement("video");
    setVideo(!isApple() && v.canPlayType('video/webm; codecs="vp9"') !== "");
  }, []);
  const cls = `n2h-blossom n2h-blossom--${side}`;
  if (video) {
    return <video className={cls} src="/chi-nhanh-2/canh-dao-lac.webm" poster="/chi-nhanh-2/canh-dao.webp" autoPlay loop muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`${cls} n2h-blossom--img`} src="/chi-nhanh-2/canh-dao.webp" alt="" width={900} height={453} decoding="async" aria-hidden="true" />;
}
