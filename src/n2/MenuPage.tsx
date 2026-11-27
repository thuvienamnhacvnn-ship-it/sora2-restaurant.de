"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { categories, displayPrice, itemDescription, itemName, menuItems, type MenuItem } from "@/data/menu";
import { dishImage, groupImage } from "@/data/menu-images";
import { pick, type Locale, tm } from "@/lib/i18n";
import { tx } from "./text";
import { DishDialog } from "./DishDialog";

function MenuEntries({ items, groupPieces, locale, onOpen }: { items: MenuItem[]; groupPieces?: number; locale: Locale; onOpen: (item: MenuItem) => void }) {
  if (!items.length) return null;
  return (
    <ul className="n2-menu-grid">
      {items.map((item) => {
        const src = dishImage(item.id);
        const name = itemName(item, locale);
        const desc = itemDescription(item, locale);
        const price = displayPrice(item, locale);
        const sizes = item.sizes?.map(size => tm(size.label, locale)).join(" / ")
          ?? (item.pieces && !groupPieces ? `${item.pieces} ${locale === "vi" ? "miếng" : locale === "en" ? "pcs" : "Stk."}` : "");
        return (
          <li key={item.id} className={src ? "n2-card" : "n2-menu-entry"}>
            <button type="button" className="n2-card-hit" onClick={() => onOpen(item)} aria-label={`${item.nr} · ${name}`} />
            {src && (
              <div className="n2-card-img">
                <Image src={src} alt="" fill sizes="(max-width: 860px) 45vw, 31vw" />
              </div>
            )}
            <div className="n2-menu-entry-body">
              <span className="n2-menu-nr">{item.nr}</span>
              <div className="n2-menu-entry-text">
                <p className="n2-menu-name">{name}</p>
                {desc && <p className="n2-menu-desc">{desc}</p>}
                {sizes && <p className="n2-menu-size">{sizes}</p>}
              </div>
              {!price.onRequest && <b className="n2-menu-price">{price.from ? (locale === "vi" ? "từ " : locale === "en" ? "from " : "ab ") : ""}{price.text}</b>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function MenuPage({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const [cat, setCat] = useState<string | null>(null);
  const [subcategoryId, setSubcategoryId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(24);
  const [open, setOpen] = useState<MenuItem | null>(null);
  const subcategories = categories.find(c => c.id === cat)?.subcategories ?? [];
  const subcategoryName = subcategories.find(s => s.id === subcategoryId)?.name.de;
  const chooseCategory = (id: string | null) => {
    setCat(id);
    setSubcategoryId(null);
    setShown(24);
  };
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return menuItems.filter((m) => {
      if (cat && m.category !== cat) return false;
      if (subcategoryName && m.subcategory !== subcategoryName) return false;
      if (!needle) return true;
      return `${m.nr} ${itemName(m, locale)} ${itemDescription(m, locale)}`.toLowerCase().includes(needle);
    });
  }, [cat, locale, q, subcategoryName]);
  const visible = list.slice(0, shown);
  const pieces = locale === "vi" ? "miếng" : locale === "en" ? "pcs" : "Stk.";

  return (
    <section className="n2-menu">
      <div className="n2-menu-wrap">
        <div className="n2-menu-bar">
          <div className="n2-chips" role="tablist">
            <button type="button" role="tab" aria-selected={cat === null} onClick={() => chooseCategory(null)}>{t.all}</button>
            {categories.map((c) => (
              <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} onClick={() => chooseCategory(c.id)}>
                {pick(c.name, locale)}
              </button>
            ))}
          </div>
          <label className="n2-search">
            <Icon name="search" size={19} />
            <span className="sr-only">{t.search}</span>
            <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setShown(24); }} placeholder={t.search} />
          </label>
        </div>
        {subcategories.length > 1 && (
          <div className="n2-chips n2-menu-subgroups" role="group" aria-label={locale === "vi" ? "Nhóm món" : "Unterkategorien"}>
            <button type="button" aria-pressed={subcategoryId === null} onClick={() => { setSubcategoryId(null); setShown(24); }}>{t.all}</button>
            {subcategories.map(sub => (
              <button key={sub.id} type="button" aria-pressed={subcategoryId === sub.id} onClick={() => { setSubcategoryId(sub.id); setShown(24); }}>
                {pick(sub.name, locale)}
              </button>
            ))}
          </div>
        )}
        {list.length === 0 && (
          <div className="n2-empty" role="status">
            <p>{t.empty}</p>
            <button type="button" onClick={() => { chooseCategory(null); setQ(""); }}>{t.showAll}</button>
          </div>
        )}
        {categories.map((category) => {
          const members = visible.filter(item => item.category === category.id);
          if (!members.length) return null;
          const hasSubgroups = category.subcategories.length > 1;
          return (
            <section className="n2-menu-category" key={category.id} aria-labelledby={`menu-${category.id}`}>
              {hasSubgroups && <h2 className="n2-menu-category-title" id={`menu-${category.id}`}>{pick(category.name, locale)}</h2>}
              {category.subcategories.map((sub) => {
                const items = members.filter(item => item.subcategory === sub.name.de);
                if (!items.length) return null;
                const src = groupImage(sub.id);
                const fullGroup = menuItems.filter(item => item.category === category.id && item.subcategory === sub.name.de);
                const volumes = [...new Set(fullGroup.flatMap(item => item.sizes?.map(size => size.label) ?? []))];
                const note = sub.note && pick(sub.note, locale);
                const info = [sub.pieces && `${sub.pieces} ${pieces}`, ...volumes.map(v => tm(v, locale)).filter(volume => !note?.includes(volume))].filter(Boolean).join(" / ");
                const Heading = hasSubgroups ? "h3" : "h2";
                return (
                  <div className="n2-menu-group" key={sub.id}>
                    <header className="n2-menu-group-head">
                      <div>
                        <Heading id={hasSubgroups ? undefined : `menu-${category.id}`}>{pick(sub.name, locale)}</Heading>
                        {info && <p className="n2-menu-size">{info}</p>}
                        {note && <p className="n2-menu-desc">{note}</p>}
                      </div>
                      {src && <div className="n2-menu-group-img"><Image src={src} alt="" fill sizes="(max-width: 860px) 92vw, 340px" /></div>}
                    </header>
                    <MenuEntries items={items.filter(item => dishImage(item.id))} groupPieces={sub.pieces} locale={locale} onOpen={setOpen} />
                    <MenuEntries items={items.filter(item => !dishImage(item.id))} groupPieces={sub.pieces} locale={locale} onOpen={setOpen} />
                  </div>
                );
              })}
            </section>
          );
        })}
        {list.length > shown && (
          <div className="n2-more">
            <button type="button" onClick={() => setShown((n) => n + 24)}>{t.loadMore}</button>
          </div>
        )}
      </div>
      {open && <DishDialog key={open.id} item={open} src={dishImage(open.id)} locale={locale} onClose={() => setOpen(null)} />}
    </section>
  );
}
