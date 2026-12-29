/* Khung chung bộ template mới: thanh menu viên thuốc + nội dung + khung app mobile + chân trang. */
import type { ReactNode } from "react";
import { Consent } from "@/components/consent/Consent";
import { CartProvider } from "@/components/cart/CartProvider";
import { directionsHref } from "@/components/contact/maps";
import { restaurant, telHref } from "@/data/restaurant";
import type { Locale } from "@/lib/i18n";
import { N2Footer } from "./Footer";
import { N2Nav } from "./Nav";
import { MobileApp } from "./ShellExtras";

export function N2Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const route = directionsHref();
  const phone = restaurant.phones[0];
  const hrs = restaurant.openingHours.schema?.[0];
  return (
    <div className="n2">
      <N2Nav locale={locale} />
      <CartProvider locale={locale}>
        <main id="inhalt" className="n2-main">{children}</main>
        <MobileApp locale={locale} tel={phone ? telHref(phone) : null} route={route} hours={hrs ? { open: hrs.open, close: hrs.close } : null} />
      </CartProvider>
      <N2Footer locale={locale} />
      <Consent locale={locale} />
    </div>
  );
}
