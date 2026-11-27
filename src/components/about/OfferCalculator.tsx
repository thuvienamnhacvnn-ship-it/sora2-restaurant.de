"use client";
import { useState } from "react";
import type { RestaurantOffer } from "@/data/restaurant-updates";
import s from "./about-hub.module.css";
export function OfferCalculator({ offer, locale }: { offer: RestaurantOffer; locale: string }) {
  const en = locale === "en";
  const [value, setValue] = useState("");
  const amount = Number(value.replace(",", "."));
  const valid = value.trim() !== "" && Number.isFinite(amount) && amount >= 0;
  const currency = (n: number) => new Intl.NumberFormat(en ? "en-GB" : "de-DE", { style: "currency", currency: "EUR" }).format(n);
  const sushi = offer.kind === "sushi";
  return <div className={s.calculator}>
    <h3>{sushi ? (en ? "Do you get the sushi gift?" : "Ist dein Sushi-Geschenk dabei?") : (en ? "Calculate your opening discount" : "Deinen Eröffnungsrabatt berechnen")}</h3>
    <label htmlFor={`amount-${offer.id}`}>{sushi ? (en ? "Value of your sushi order" : "Wert deiner Sushi-Bestellung") : (en ? "Amount before discount" : "Betrag vor Rabatt")}</label>
    <div className={s.amount}><input id={`amount-${offer.id}`} inputMode="decimal" type="text" autoComplete="off" placeholder="0,00" value={value} onChange={e=>setValue(e.target.value)} /><span>€</span></div>
    <div aria-live="polite" className={s.calculation}>
      {!valid ? <p>{en ? "Enter an amount to see your benefit." : "Betrag eingeben und Vorteil ansehen."}</p> : sushi ?
        amount > (offer.thresholdEuro ?? 100) ? <p><strong>{en ? "Your gift: a dish worth" : "Dein Geschenk: ein Gericht im Wert von"} {currency(offer.giftValueEuro ?? 15)}.</strong></p> : <p>{en ? "The gift applies to sushi orders" : "Das Geschenk gilt bei einem Sushi-Bestellwert"} <strong>{en ? "over" : "über"} {currency(offer.thresholdEuro ?? 100)}</strong>.</p>
        : <p><strong>{currency(amount*(offer.discountPercent ?? 10)/100)} {en ? "discount" : "Rabatt"}</strong><br />{en ? "Amount after discount" : "Betrag nach Rabatt"}: {currency(amount*(1-(offer.discountPercent ?? 10)/100))}</p>}
    </div>
    <small>{en ? "Example calculation. The discount is applied in the restaurant during the offer period." : "Rechenbeispiel für die Aktion. Die Abrechnung erfolgt im Restaurant während des Aktionszeitraums."}</small>
  </div>;
}
