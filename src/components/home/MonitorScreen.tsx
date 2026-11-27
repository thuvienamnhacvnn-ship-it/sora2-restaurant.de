"use client";

/*
 * Màn hình gắn tường (mẫu 1): khung đen mảnh, 4 video món (mỗi video 10 giây) chạy luân phiên,
 * 4 chấm tròn ở đáy. Không chữ đè lên hình. Video tắt tiếng, tự phát, hết video thì sang món kế.
 * Slide không có `video` thì hiện ảnh tĩnh và đổi sau 4,5 giây (dự phòng).
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Slide = { src: string; name: string; contain?: boolean; video?: string };

export function MonitorScreen({ slides, label }: { slides: Slide[]; label: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const next = () => setI((v) => (v + 1) % slides.length);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // phát video của slide đang hiện từ đầu, dừng các video còn lại
  useEffect(() => {
    vids.current.forEach((v, k) => {
      if (!v) return;
      if (k === i && !paused && !still) {
        if (v.paused && v.currentTime >= v.duration - 0.05) v.currentTime = 0;
        void v.play().catch(() => {});
      } else if (k !== i) {
        v.pause();
        v.currentTime = 0;
      } else {
        v.pause();
      }
    });
  }, [i, paused, still]);

  // dự phòng: slide ảnh tĩnh, hoặc video không phát được -> đổi sau thời gian cố định
  useEffect(() => {
    if (paused || still || slides.length < 2) return;
    const s = slides[i];
    const t = window.setTimeout(next, s.video ? 11500 : 4500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, paused, still, slides.length]);

  if (!slides.length) return null;
  return (
    <figure className="n2m" aria-label={label} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="n2m-screen" aria-live="off">
        {slides.map((s, k) => (
          <div key={s.src} className={`n2m-slide${k === i ? " is-on" : ""}${s.contain ? " is-contain" : ""}`} aria-hidden={k !== i}>
            {s.video ? (
              <video
                ref={(el) => { vids.current[k] = el; }}
                className="n2m-front n2m-video"
                src={s.video}
                poster={s.src}
                muted
                playsInline
                preload={k === 0 ? "auto" : "metadata"}
                onEnded={() => { if (k === i && !paused) next(); }}
                aria-label={s.name}
              />
            ) : (
              <Image src={s.src} alt={s.name} fill sizes="(max-width: 860px) 100vw, 40vw" priority={k === 0} className="n2m-front" />
            )}
          </div>
        ))}
        <div className="n2m-dots" role="tablist">
          {slides.map((s, k) => (
            <button key={s.src} type="button" aria-label={s.name} aria-selected={k === i} onClick={() => setI(k)} />
          ))}
        </div>
      </div>
    </figure>
  );
}
