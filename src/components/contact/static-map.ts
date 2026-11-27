import { existsSync } from "node:fs";
import { join } from "node:path";

export function staticMapImages() {
  const find = (zoom: number) => {
    const path = `/anh/kontakt-karte-waldshut-z${zoom}.webp`;
    return existsSync(join(process.cwd(), "public", path)) ? path : null;
  };
  return { normal: find(17), retina: find(18) };
}

