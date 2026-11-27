"use client";

/*
 * HIỆU ỨNG CHUYỂN TRANG chi nhánh 2 — các vì sao lấp lánh tỏa sáng từ chỗ bấm
 * (thay cánh hoa đào của chi nhánh 1). Canvas phủ màn, chỉ chạy lúc chuyển
 * trang; link vẫn do next/link xử lý. Bỏ qua khi bật "giảm chuyển động",
 * bấm kèm Ctrl/Shift, link ngoài, link cùng trang.
 */
import { useEffect, useRef } from "react";

const THOI_LUONG = 2400;
const NHA = 900;
const MAN = 0.45;
const MAN_MAU = "#07060a";
const VANG = [255, 236, 190];
const TRANG = [255, 250, 240];
const DIEM_ANH_TOI_DA = 3.2e6;

const kep01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const raBac3 = (t: number) => 1 - Math.pow(1 - t, 3);

type Sao = {
  goc: number;
  xa: number;
  tre: number;
  bay: number;
  r: number;
  nhay: number;
  pha: number;
  vang: boolean;
  xoay: number;
};

/** Ngôi sao 4 cánh nhọn (lấp lánh). */
function veSao(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, xoay: number) {
  const b = r * 0.16;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = xoay + (i * Math.PI) / 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const c2 = Math.cos(a + Math.PI / 4);
    const s2 = Math.sin(a + Math.PI / 4);
    if (i === 0) ctx.moveTo(x + c * r, y + s * r);
    else ctx.lineTo(x + c * r, y + s * r);
    ctx.lineTo(x + c2 * b * 1.4, y + s2 * b * 1.4);
  }
  ctx.closePath();
}

function laChuyenTrang(a: HTMLAnchorElement, e: MouseEvent): boolean {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  if (a.target && a.target !== "_self") return false;
  if (a.hasAttribute("download") || a.dataset.noTransition !== undefined) return false;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  if (!/^\/(de|en|vi)(\/|$)/.test(url.pathname)) return false;
  if (url.pathname === window.location.pathname) return false;
  return true;
}

export function ChuyenTrangSao() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const giam = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const toa = (ox: number, oy: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      cancelAnimationFrame(raf);
      const W = window.innerWidth;
      const H = window.innerHeight;
      const nho = W < 700;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(DIEM_ANH_TOI_DA / (W * H)));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.display = "block";
      const xaNhat = Math.max(
        Math.hypot(ox, oy),
        Math.hypot(W - ox, oy),
        Math.hypot(ox, H - oy),
        Math.hypot(W - ox, H - oy),
      );
      const n = nho ? 140 : 320;
      const ds: Sao[] = [];
      for (let i = 0; i < n; i++) {
        const u = Math.random();
        ds.push({
          goc: Math.random() * Math.PI * 2,
          xa: xaNhat * (0.03 + 0.97 * Math.pow(u, 1.7)),
          tre: Math.random() * NHA,
          bay: 900 + Math.random() * 700,
          r: (nho ? 4 : 5) + Math.pow(Math.random(), 2.2) * (nho ? 16 : 26),
          nhay: 3 + Math.random() * 6,
          pha: Math.random() * Math.PI * 2,
          vang: Math.random() < 0.6,
          xoay: Math.random() * Math.PI,
        });
      }
      let batDau = 0;
      const khung = (luc: number) => {
        if (!batDau) batDau = luc;
        const t = luc - batDau;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        if (t >= THOI_LUONG) {
          canvas.style.display = "none";
          return;
        }
        const tan = 1 - Math.pow(kep01((t - 1300) / (THOI_LUONG - 1300)), 1.5);
        const man = MAN * Math.min(kep01(t / 220), 1 - kep01((t - 700) / 1500));
        if (man > 0.005) {
          ctx.globalAlpha = man;
          ctx.fillStyle = MAN_MAU;
          ctx.fillRect(0, 0, W, H);
        }
        // Chớp sáng ở chỗ bấm: vòng sáng nở ra rồi tan.
        const chop = kep01(t / 500);
        if (chop < 1) {
          const rr = 40 + 260 * raBac3(chop);
          const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, rr);
          g.addColorStop(0, "rgba(255,244,214,0.85)");
          g.addColorStop(1, "rgba(255,244,214,0)");
          ctx.globalAlpha = 1 - chop;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ox, oy, rr, 0, Math.PI * 2);
          ctx.fill();
        }
        for (const p of ds) {
          const lt = t - p.tre;
          if (lt <= 0) continue;
          const s = lt / 1000;
          const ra = p.xa * raBac3(kep01(lt / p.bay));
          const x = ox + Math.cos(p.goc) * ra;
          const y = oy + Math.sin(p.goc) * ra;
          const r = p.r * (0.3 + 0.7 * raBac3(kep01(lt / 300)));
          if (x < -r || x > W + r || y < -r || y > H + r) continue;
          // Lấp lánh: độ sáng dao động nhanh, có lúc gần tắt.
          const nhay = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(s * p.nhay + p.pha), 1.5);
          const a = kep01(lt / 80) * tan * nhay;
          if (a < 0.02) continue;
          const m = p.vang ? VANG : TRANG;
          ctx.globalAlpha = a;
          ctx.fillStyle = `rgb(${m[0]},${m[1]},${m[2]})`;
          veSao(ctx, x, y, r, p.xoay + s * 0.4);
          ctx.fill();
          if (r > 14) {
            const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.1);
            g.addColorStop(0, `rgba(${m[0]},${m[1]},${m[2]},0.5)`);
            g.addColorStop(1, `rgba(${m[0]},${m[1]},${m[2]},0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, r * 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        raf = requestAnimationFrame(khung);
      };
      raf = requestAnimationFrame(khung);
    };

    const khiBam = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || giam.matches || !laChuyenTrang(a, e)) return;
      let x = e.clientX;
      let y = e.clientY;
      if (!e.detail || (x === 0 && y === 0)) {
        const r = a.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
      toa(x, y);
    };

    document.addEventListener("click", khiBam, true);
    return () => {
      document.removeEventListener("click", khiBam, true);
      cancelAnimationFrame(raf);
      canvas.style.display = "none";
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      data-chuyen-trang
      className="pointer-events-none fixed inset-0 z-[2000] h-dvh w-screen"
      style={{ display: "none" }}
    />
  );
}
