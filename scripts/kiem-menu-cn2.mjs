import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const data = name => JSON.parse(read("data/" + name + ".json"));
const items = data("menu-items");
const categories = data("categories");
const images = data("menu-images");
const groupImages = data("menu-group-images");
const sizes = data("menu-image-sizes");
const byId = new Map(items.map(item => [item.id, item]));
const byNumber = new Map(items.map(item => [item.nr, item]));

assert.equal(byId.size, items.length, "Trùng ID món");
assert.equal(byNumber.size, items.length, "Trùng số món in");
assert.equal(new Set(categories.map(c => c.id)).size, categories.length, "Trùng ID nhóm");

const subIds = new Set();
let total = 0;
for (const category of categories) {
  const members = items.filter(item => item.category === category.id);
  assert.equal(category.itemCount, members.length, category.id);
  let matched = 0;
  for (const sub of category.subcategories) {
    assert(!subIds.has(sub.id), "Trùng ID nhóm con: " + sub.id);
    subIds.add(sub.id);
    const group = members.filter(item => item.subcategory === sub.name.de);
    assert.equal(sub.itemCount, group.length, sub.id);
    if (sub.pieces) assert(group.every(item => item.pieces === sub.pieces), sub.id);
    matched += group.length;
  }
  assert.equal(matched, members.length, "Món chưa được xếp nhóm con: " + category.id);
  total += matched;
}
assert.equal(total, items.length, "Có món chưa được xếp nhóm");

function itemRef(id) {
  assert(byId.has(id), "ID món không tồn tại: " + id);
}
function asset(src) {
  assert(existsSync(new URL("../public/" + src.replace(/^\//, ""), import.meta.url)), "Thiếu ảnh: " + src);
}

for (const [id, src] of Object.entries(images)) {
  itemRef(id);
  asset(src);
  assert(sizes[src], "Thiếu kích thước ảnh: " + src);
}
for (const [id, src] of Object.entries(groupImages)) {
  assert(subIds.has(id), "ID nhóm con không tồn tại: " + id);
  asset(src);
  assert(sizes[src], "Thiếu kích thước ảnh: " + src);
}
Object.keys(sizes).forEach(asset);
items.forEach(item => { if (item.image) asset(item.image); });
const featured = data("menu-noi-bat");
for (const id of [featured.chef, ...featured.beliebt]) {
  itemRef(id);
  assert(images[id], "Món nổi bật thiếu ảnh: " + id);
}
data("restaurant-updates").newDishIds.forEach(itemRef);
for (const { image } of data("restaurant-updates").offers) asset(image);
for (const { id, src } of data("chi-nhanh-2-slides").slides) {
  itemRef(id);
  asset(src);
}
for (const { id } of data("hero-dishes").dishes) asset("/dishes/" + id + ".webp");
const plateSizes = data("day-dia");
const plateRefs = read("src/components/home/BeMonAn.tsx").match(/const BO_BA[^=]*= \[([\s\S]*?)\];/)[1];
for (const [, id] of plateRefs.matchAll(/"([^"]+)"/g)) {
  assert(plateSizes[id], "Thiếu kích thước đĩa: " + id);
  asset("/mon-be/v2/" + id + ".webp");
}
const categoryPhotoPaths = read("src/components/menu/du-lieu.ts").match(/const ANH_DANH_MUC[^=]*= \{([\s\S]*?)\};/)[1];
for (const [, src] of categoryPhotoPaths.matchAll(/"(\/[^"]+)"/g)) asset(src);
for (const [, src] of read("src/components/home/HomeHero2.tsx").matchAll(/(?:src|video): "(\/[^"]+)"/g)) asset(src);
const pedestal = data("be-tru").anh.replace(/^public\//, "");
asset(pedestal);

const galleryRefs = read("src/components/gallery/food.ts").match(/const MON = \[([\s\S]*?)\]/)[1];
for (const [, id] of galleryRefs.matchAll(/"([^"]+)"/g)) {
  itemRef(id);
  assert(images[id], "Món gallery thiếu ảnh: " + id);
}
const groupRefs = read("src/components/gallery/food.ts").match(/const NHOM = \[([^\]]+)\]/)[1];
for (const [, id] of groupRefs.matchAll(/"([^"]+)"/g)) {
  assert(groupImages[id], "Nhóm gallery thiếu ảnh: " + id);
}
for (const [, src] of read("src/n2/GalleryPage.tsx").matchAll(/T\("([^"]+)"/g)) asset(src);

// Giá chép ở lượt đối chiếu thứ hai, từng trang và theo thứ tự lựa chọn in (cent).
const pricesByPage = `
3 1:490/590/650/650 2:490/590/650/650 3:490/590
4 4:650 5:750 6:650 7:750
5 8:790 9:650 10:490/590/650 11:650
6 12:990/1090/1290 13:690/750/990 14:750 15:2490
7 16:1490/1690/1790/2150/1990/1750/1890 17:1490/1690/1790/2150/1990/1750/1890 18:1490/1690/1790/2150/1990/1750/1890
8 19:1490/1690/1790/2150/1990/1750/1890 20:1490/1690/1790/1990/2150/1750/1890 21:1450/1650/1750/1850/2150/2050/1950
9 22:1990 23:2290 24:2690
10 25:1490/1590/1790 26:1490/1590/1790 27:1890 28:1490/1690/1790/2190/1890/1790
11 29:2050/2090/2150/2190/2290/2190
12 30:1590/1690/1890/2090/2190/1890 31:1490/1690/1790/1890/2190/2090
13 32:1590/1690/1890/2090/2190/1890 33:1490/1690/1790/1890/2190/1890
14 34:1490/1690/1790/2190/1890/2090/2190 35:2290 36:2490 37:1950/2290/2490/2450/2690/2990
15 38:550 39:550 40:550
17 130:550 131:570 132:550 133:600 134:580 135:540 139:580 140:540
18 144:530 146:470 147:470 149:470 200:1790 201:1890 203:2300
19 190:1490 191:1690 192:1990 193:1490 194:1290
20 100:550 101:560 102:560 103:580 104:590 105:610 106:560 107:550 108:560 109:570 110:570 111:610
21 112:540 113:540 114:580 116:610 119:480 120:480 121:480 122:480 123:480 124:480 126:480
22 151:990 152:990 153:990 154:1030 155:1040 156:940 157:940 158:1040 159:1040
23 160:940 161:1020 162:1020 163:1030 163a:1040 164:840 166:840 167:840 168:890
24 170:1500 171:1500 172:1500 173:1500 174:1500
25 175:1500 176:1500 177:1500 178:1500 179a:1500 179b:1500 179c:1500
26 180:1400 181:1400 181b:1340 182:1300 182a:1500 182b:1300
27 183:1440 184:1400 185:1300 186:1500 187:1440 188:1540 189:1350 189a:1440
28 S100:850 S101:860 S102:860 S103:880 S104:890 S105:910 S106:860
29 S107:850 S108:860 S109:870 S110:870 S111:910 S112:840 S113:840 S114:880
30 S116:910 S119:780 S120:780 S121:780 S122:780 S123:780 S124:780 S126:780
31 301:1540 302:2040 303:2040 304:3190 305:4540 306:4050 307:5350 308:6850 309:9290
32 310:10500 311:1690 312:1950 313:2390 314:2200 315:2100
34 400:690 401:690 402:690 403:690 404:690 424:690 425:690 426:690 427:690 410:300/450 411:300/450
35 420:650 421:650 422:650 423:650 430:300/420 431:300/420 432:790
36 440:450 441:490 442:490 443:490 444:490 445:420 450:350 451:250 452:350 453:440 454:500 455:550
37 460:690 461:690 462:650 463:650 464:650 465:650 466:650
38 470:790 471:750 472:790 473:790 474:890 475:890 476:890
39 480:430/690/2200 481:430/690/2200 482:470/780 483:450/750 484:800 485:750 486:440/740/2200 490:440/740/2200 492:440/740/2200 493:440/740 494:740
40 500:480 501:480 510:480 511:350 512:400 513:400 514:400 515:790 520:700 521:700 522:700
`;
const seen = new Set();
let priceCount = 0;
for (const row of pricesByPage.trim().split("\n")) {
  const [page, ...entries] = row.split(" ");
  const order = [];
  for (const entry of entries) {
    const [nr, priceList] = entry.split(":");
    const item = byNumber.get(nr);
    assert(item, `Trang ${page} thiếu món ${nr}`);
    assert(!seen.has(nr), `Trùng số món ${nr} ở bảng đối chiếu`);
    seen.add(nr);
    order.push(nr);
    const prices = item.variants?.map(v => v.price) ?? item.sizes?.map(s => s.price) ?? [item.price];
    assert(prices.every(price => typeof price === "number" && Number.isFinite(price) && price > 0), `Giá thiếu ở món ${nr}`);
    assert.equal(prices.map(price => Math.round(price * 100)).join("/"), priceList, `Giá trang ${page}, món ${nr}`);
    priceCount += prices.length;
  }
  assert.deepEqual(items.filter(i => i.sourcePage === +page).map(i => i.nr), order, `Thứ tự món trang ${page}`);
}
assert.equal(seen.size, items.length, "Có món ngoài bảng đối chiếu PDF");

console.log(categories.map(c => `${c.name.de} ${c.itemCount}`).join(" · "));
const withoutPhoto = items.filter(i => !i.image && !images[i.id]);
console.log(`${items.length} mục, ${priceCount} mức giá, ${withoutPhoto.length} mục chưa có ảnh riêng.`);
if (process.argv.includes("--thieu-anh")) {
  for (const { nr, category, name } of withoutPhoto) console.log(`${nr}\t${category}\t${name.de}`);
}

