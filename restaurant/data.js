// The restaurant's content. A real restaurant would edit the dishes here, and connect the tables to its booking system.
// fits: v = vegetarian, g = no gluten, d = no dairy, n = no nuts
const MENU = {
  "To start": [
    { id: "bread", name: "Sourdough from the embers", text: "Smoked butter, sea salt", price: 6, fits: "vn" },
    { id: "radicchio", name: "Radicchio and pear", text: "Walnuts, blue cheese, honey vinegar", price: 11, fits: "vg" },
    { id: "prawns", name: "Grilled prawns", text: "Garlic, chilli, charred toast", price: 14, fits: "dn" },
  ],
  "From the fire": [
    { id: "ribeye", name: "Ribeye on the bone, for two", text: "Rosemary, sweet potato wedges, two mustards", price: 68, fits: "gdn" },
    { id: "tbone", name: "T-bone, sliced", text: "Cracked pepper, sea salt", price: 39, fits: "gdn" },
    { id: "shoulder", name: "Twelve-hour beef shoulder", text: "Pulled at the table, lime, pink onions", price: 27, fits: "gdn" },
    { id: "flatbread", name: "Beef shoulder flatbread", text: "Pickled cabbage, soft cheese, coriander", price: 17, fits: "n" },
    { id: "cabbage", name: "Red cabbage in the coals", text: "Lime, coriander, sesame dressing", price: 16, fits: "vgdn" },
  ],
  "On the side": [
    { id: "wedges", name: "Sweet potato wedges", text: "Smoked paprika", price: 6, fits: "vgdn" },
    { id: "onions", name: "Pink pickled onions", text: "Made here every morning", price: 4, fits: "vgdn" },
  ],
  "To finish": [
    { id: "cake", name: "Chocolate and burnt meringue", text: "Three layers, torched to order", price: 10, fits: "vn" },
    { id: "strawberries", name: "Strawberries, nothing else", text: "From June to September", price: 8, fits: "vgdn" },
  ],
};
const DISHES = Object.values(MENU).flat();
// Where each dish sits in the photo of the table, in percent
const TABLE = { ribeye: [18, 17], wedges: [33, 27], flatbread: [71, 28], shoulder: [91, 47], onions: [72, 57], tbone: [40, 78], radicchio: [14.500, 78], cabbage: [82, 83] };
const PLACES = {
  candle: { name: "Near the fire", text: "Warm and lively, for two to four", max: 4, photo: "candle" },
  window: { name: "By the window", text: "Quiet, for two", max: 2, photo: "window" },
  long: { name: "The long table", text: "Shared, for up to eight", max: 8, photo: "long" },
};
// 0 is Sunday. Closed on Monday.
const HOURS = { 0: [[12, 14.5], [17.5, 21]], 2: [[17.5, 21.5]], 3: [[17.5, 21.5]], 4: [[17.5, 21.5]], 5: [[17.5, 22]], 6: [[12, 14.5], [17.5, 22]] };

const pad = (n) => String(n).padStart(2, "0");
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const clock = (h) => `${h | 0}:${pad(Math.round((h % 1) * 60))}`;
function dayName(d) {
  const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return dayKey(d) === dayKey(now) ? "Today" : dayKey(d) === dayKey(next) ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "long" });
}
const dayDate = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long" });

// Example tables: always the same answer for the same place, day and time.
function isFree(place, date, h, guests) {
  if (guests > PLACES[place].max) return false;
  let x = 11;
  for (const c of `${place}${dayKey(date)}${h}`) x = (x * 33 + c.charCodeAt(0)) >>> 0;
  return (x ^ (x >>> 9)) % 100 < 46;
}
function times(date, guests, now = new Date()) {
  const list = [];
  for (const [from, to] of HOURS[date.getDay()] || []) for (let h = from; h <= to; h += 0.5) {
    const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, h * 60);
    if (at - now > 30 * 60000) list.push({ h, places: Object.keys(PLACES).filter((p) => isFree(p, date, h, guests)) });
  }
  return list;
}
function openDays(count, guests, now = new Date()) {
  const days = [];
  for (let i = 0; i < 40 && days.length < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (times(d, guests, now).some((t) => t.places.length)) days.push(d);
  }
  return days;
}
const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };
const $ = (id) => document.getElementById(id);
