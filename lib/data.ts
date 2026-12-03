import type { OrderStatus, Priority, StockStatus } from "./status";

/* ───────── Utilizatori ───────── */
export type User = { id: string; name: string; role: string; email: string; color: string; active: boolean; lastSeen: string };
export const USERS: User[] = [
  { id: "u1", name: "Andrei Popescu", role: "Administrator", email: "andrei@unprint.md", color: "bg-navy-800", active: true, lastSeen: "acum" },
  { id: "u2", name: "Ion Macovei", role: "Producție", email: "ioana@unprint.md", color: "bg-magenta", active: true, lastSeen: "acum 12 min" },
  { id: "u3", name: "Mihai Stratan", role: "Grafician DTP", email: "mihai@unprint.md", color: "bg-cyan", active: true, lastSeen: "acum 1 oră" },
  { id: "u4", name: "Diana Cojocaru", role: "Vânzări / Front-office", email: "elena@unprint.md", color: "bg-tangerine", active: true, lastSeen: "ieri, 18:40" },
  { id: "u5", name: "Radu Ciobanu", role: "Gestionar depozit", email: "radu@unprint.md", color: "bg-emerald-600", active: false, lastSeen: "28 nov." },
];
export const CURRENT_USER = USERS[0]!;
export const userById = (id: string) => USERS.find((u) => u.id === id) ?? USERS[0]!;

/* ───────── Servicii ───────── */
export type ServiceKind =
  | "flyer" | "card" | "sticker" | "banner" | "rollup" | "mug" | "tshirt" | "cap" | "brochure" | "calendar" | "poster" | "folder" | "label" | "sign" | "bag";

export type Service = {
  id: string;
  name: string;
  kind: ServiceKind;
  category: string;
  unit: string;
  price: number;
  cost: number;
  active: boolean;
  sold: number;
  revenue: number;
  recipe: { materialId: string; qty: number }[];
};

export const SERVICE_CATEGORIES = [
  { id: "sublimare", name: "Sublimare & căni", color: "bg-magenta" },
  { id: "textile", name: "Textile personalizate", color: "bg-tangerine" },
  { id: "digital", name: "Tipar digital", color: "bg-cyan" },
  { id: "decor", name: "Tablouri & decorațiuni", color: "bg-violet-500" },
  { id: "papetarie", name: "Papetărie & promo", color: "bg-sun-400" },
  { id: "sign", name: "Tipar mare format / sign", color: "bg-emerald-500" },
];

export const SERVICES: Service[] = [
  { id: "s1", name: "Cană personalizată 330 ml", kind: "mug", category: "Sublimare & căni", unit: "buc", price: 120, cost: 40, active: true, sold: 180, revenue: 21600, recipe: [{ materialId: "m1", qty: 1 }, { materialId: "m3", qty: 1 }, { materialId: "m4", qty: 1 }, { materialId: "m5", qty: 0.0007 }] },
  { id: "s2", name: "Tricou personalizat (DTF)", kind: "tshirt", category: "Textile personalizate", unit: "buc", price: 150, cost: 70, active: true, sold: 96, revenue: 14400, recipe: [{ materialId: "m2", qty: 1 }, { materialId: "m7", qty: 0.3 }] },
  { id: "s3", name: "Tipar digital A4 / A5 color", kind: "flyer", category: "Tipar digital", unit: "foaie", price: 2, cost: 0.5, active: true, sold: 2500, revenue: 5000, recipe: [{ materialId: "m9", qty: 1 }, { materialId: "m10", qty: 0.002 }] },
  { id: "s4", name: "Tablou personalizat pe pânză A3", kind: "poster", category: "Tablouri & decorațiuni", unit: "buc", price: 250, cost: 120, active: true, sold: 28, revenue: 7000, recipe: [{ materialId: "m11", qty: 0.15 }, { materialId: "m12", qty: 1 }] },
  { id: "s5", name: "Cărți de vizită 350 g/m², 100 buc", kind: "card", category: "Papetărie & promo", unit: "set", price: 90, cost: 28, active: true, sold: 64, revenue: 5760, recipe: [{ materialId: "m13", qty: 6 }] },
  { id: "s6", name: "Ramă foto A4 personalizată", kind: "folder", category: "Tablouri & decorațiuni", unit: "buc", price: 140, cost: 62, active: true, sold: 41, revenue: 5740, recipe: [{ materialId: "m6", qty: 1 }, { materialId: "m3", qty: 1 }] },
  { id: "s7", name: "Brelocuri personalizate", kind: "label", category: "Papetărie & promo", unit: "buc", price: 8, cost: 3, active: true, sold: 420, revenue: 3360, recipe: [] },
  { id: "s8", name: "Autocolante vinil, tăiere contur", kind: "sticker", category: "Tipar mare format / sign", unit: "m²", price: 180, cost: 65, active: true, sold: 22, revenue: 3960, recipe: [{ materialId: "m8", qty: 1.1 }] },
  { id: "s9", name: "Banner frontlit cu capse", kind: "banner", category: "Tipar mare format / sign", unit: "m²", price: 160, cost: 58, active: true, sold: 34, revenue: 5440, recipe: [{ materialId: "m14", qty: 1.05 }] },
  { id: "s10", name: "Roll-up 85×200 cm cu geantă", kind: "rollup", category: "Tipar mare format / sign", unit: "buc", price: 1400, cost: 760, active: true, sold: 6, revenue: 8400, recipe: [] },
  { id: "s11", name: "Șapcă personalizată", kind: "cap", category: "Textile personalizate", unit: "buc", price: 130, cost: 62, active: true, sold: 30, revenue: 3900, recipe: [{ materialId: "m7", qty: 0.1 }] },
  { id: "s12", name: "Calendar de perete A3", kind: "calendar", category: "Tipar digital", unit: "buc", price: 120, cost: 48, active: true, sold: 40, revenue: 4800, recipe: [{ materialId: "m9", qty: 13 }] },
  { id: "s13", name: "Sacoșă bumbac personalizată", kind: "bag", category: "Textile personalizate", unit: "buc", price: 85, cost: 40, active: false, sold: 12, revenue: 1020, recipe: [{ materialId: "m7", qty: 0.15 }] },
];
export const serviceById = (id: string) => SERVICES.find((s) => s.id === id);

/* ───────── Materiale / depozit ───────── */
export type Material = {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  min: number;
  price: number;
  supplier: string;
  location: string;
};

export const MATERIAL_CATEGORIES = ["Sublimare", "Textile", "Ambalaje", "Consumabile", "Decorațiuni", "Tipar / Sign", "Hârtie"];

export const MATERIALS: Material[] = [
  { id: "m1", code: "MAT-0001", name: "Cană albă 330 ml", category: "Sublimare", unit: "buc", stock: 100, min: 20, price: 25, supplier: "PrintMarket SRL", location: "Raft A1" },
  { id: "m2", code: "MAT-0002", name: "Tricou alb XL", category: "Textile", unit: "buc", stock: 8, min: 15, price: 85, supplier: "TextilPro SRL", location: "Raft B1" },
  { id: "m3", code: "MAT-0003", name: "Hârtie sublimare A4", category: "Sublimare", unit: "foaie", stock: 200, min: 100, price: 3, supplier: "PrintSupply SRL", location: "Raft A2" },
  { id: "m4", code: "MAT-0004", name: "Cutie ambalaj cană", category: "Ambalaje", unit: "buc", stock: 100, min: 30, price: 4.5, supplier: "PackMold SRL", location: "Raft C1" },
  { id: "m5", code: "MAT-0005", name: "Cerneală sublimare (set CMYK)", category: "Consumabile", unit: "set", stock: 2.5, min: 1, price: 720, supplier: "PrintSupply SRL", location: "Dulap D1" },
  { id: "m6", code: "MAT-0006", name: "Ramă foto A4", category: "Decorațiuni", unit: "buc", stock: 5, min: 10, price: 38, supplier: "DecorArt SRL", location: "Raft C2" },
  { id: "m7", code: "MAT-0007", name: "Folie DTF 60 cm", category: "Textile", unit: "ml", stock: 8, min: 15, price: 42, supplier: "TextilPro SRL", location: "Raft B2" },
  { id: "m8", code: "MAT-0008", name: "Vinil adeziv alb", category: "Tipar / Sign", unit: "ml", stock: 0, min: 10, price: 55, supplier: "SignMaster SRL", location: "Hală E" },
  { id: "m9", code: "MAT-0009", name: "Hârtie lucioasă 170 g/m² A4", category: "Hârtie", unit: "foaie", stock: 1250, min: 500, price: 0.35, supplier: "PrintMarket SRL", location: "Raft A3" },
  { id: "m10", code: "MAT-0010", name: "Toner color (set)", category: "Consumabile", unit: "set", stock: 1, min: 1, price: 2900, supplier: "OfficeTech SRL", location: "Dulap D1" },
  { id: "m11", code: "MAT-0011", name: "Pânză canvas 380 g, rolă 1,1 m", category: "Decorațiuni", unit: "ml", stock: 12, min: 5, price: 210, supplier: "DecorArt SRL", location: "Hală E" },
  { id: "m12", code: "MAT-0012", name: "Șasiu lemn A3", category: "Decorațiuni", unit: "buc", stock: 14, min: 6, price: 45, supplier: "DecorArt SRL", location: "Raft C3" },
  { id: "m13", code: "MAT-0013", name: "Carton 350 g/m² SRA3", category: "Hârtie", unit: "coală", stock: 180, min: 100, price: 2.6, supplier: "PrintMarket SRL", location: "Raft A3" },
  { id: "m14", code: "MAT-0014", name: "Banner frontlit 440 g", category: "Tipar / Sign", unit: "m²", stock: 46, min: 20, price: 38, supplier: "SignMaster SRL", location: "Hală E" },
];
export const materialById = (id: string) => MATERIALS.find((m) => m.id === id);

export const stockStatus = (m: Material): StockStatus => {
  if (m.stock <= 0) return "epuizat";
  if (m.stock < m.min * 0.6) return "scazut";
  if (m.stock < m.min) return "aproape";
  return "ok";
};

export type StockMove = {
  id: string;
  date: string;
  type: "intrare" | "consum" | "ajustare" | "retur";
  materialId: string;
  qty: number;
  ref: string;
  user: string;
};
export const STOCK_MOVES: StockMove[] = [
  { id: "mv1", date: "03 dec. 2026, 11:02", type: "consum", materialId: "m1", qty: -5, ref: "Comanda #00128", user: "u2" },
  { id: "mv2", date: "03 dec. 2026, 10:24", type: "intrare", materialId: "m1", qty: 50, ref: "Aprovizionare AP-0042 · PrintMarket", user: "u5" },
  { id: "mv3", date: "02 dec. 2026, 16:40", type: "intrare", materialId: "m3", qty: 100, ref: "Aprovizionare AP-0041 · PrintSupply", user: "u5" },
  { id: "mv4", date: "02 dec. 2026, 14:18", type: "consum", materialId: "m2", qty: -2, ref: "Comanda #00127", user: "u2" },
  { id: "mv5", date: "02 dec. 2026, 11:30", type: "consum", materialId: "m9", qty: -100, ref: "Comanda #00126", user: "u2" },
  { id: "mv6", date: "01 dec. 2026, 16:48", type: "ajustare", materialId: "m6", qty: -1, ref: "Inventar · ramă spartă", user: "u5" },
  { id: "mv7", date: "01 dec. 2026, 09:15", type: "intrare", materialId: "m12", qty: 10, ref: "Aprovizionare AP-0040 · DecorArt", user: "u5" },
  { id: "mv8", date: "30 nov. 2026, 14:02", type: "retur", materialId: "m2", qty: 1, ref: "Retur comanda #00119", user: "u4" },
  { id: "mv9", date: "29 nov. 2026, 12:20", type: "consum", materialId: "m5", qty: -0.5, ref: "Consum lunar sublimare", user: "u2" },
];

export type Supply = { id: string; nr: string; date: string; supplier: string; items: number; value: number; status: "receptionata" | "partiala" | "asteptare"; invoice: string };
export const SUPPLIES: Supply[] = [
  { id: "a1", nr: "AP-0042", date: "03 dec. 2026", supplier: "PrintMarket SRL", items: 2, value: 1450, status: "receptionata", invoice: "PM-22814" },
  { id: "a2", nr: "AP-0041", date: "02 dec. 2026", supplier: "PrintSupply SRL", items: 2, value: 1020, status: "receptionata", invoice: "PS-3301" },
  { id: "a3", nr: "AP-0040", date: "01 dec. 2026", supplier: "DecorArt SRL", items: 3, value: 830, status: "partiala", invoice: "DA-1877" },
  { id: "a4", nr: "AP-0043", date: "03 dec. 2026", supplier: "TextilPro SRL", items: 2, value: 1960, status: "asteptare", invoice: "—" },
  { id: "a5", nr: "AP-0039", date: "24 nov. 2026", supplier: "SignMaster SRL", items: 2, value: 1310, status: "receptionata", invoice: "SM-5512" },
];

export const SUPPLIERS = ["PrintMarket SRL", "PrintSupply SRL", "TextilPro SRL", "PackMold SRL", "DecorArt SRL", "SignMaster SRL", "OfficeTech SRL"];

/* ───────── Clienți ───────── */
export type Client = { id: string; name: string; type: "PJ" | "PF"; contact: string; phone: string; email: string; city: string; orders: number; total: number; idno?: string };
export const CLIENTS: Client[] = [
  { id: "c1", name: "Maria Rusu", type: "PF", contact: "Maria Rusu", phone: "+373 69 123 456", email: "maria.rusu@exemplu.md", city: "Chișinău, bd. Dacia 45, ap. 12", orders: 6, total: 2840 },
  { id: "c2", name: "Andrei Popa", type: "PF", contact: "Andrei Popa", phone: "+373 68 456 789", email: "andrei.popa@exemplu.md", city: "Chișinău, str. Ismail 88", orders: 3, total: 1150 },
  { id: "c3", name: "Elena Luca", type: "PF", contact: "Elena Luca", phone: "+373 79 222 333", email: "elena.luca@exemplu.md", city: "Chișinău, Botanica", orders: 4, total: 980 },
  { id: "c4", name: "Ion Ceban", type: "PF", contact: "Ion Ceban", phone: "+373 69 777 888", email: "", city: "Ialoveni", orders: 2, total: 1050 },
  { id: "c5", name: "Vasile Rotaru", type: "PF", contact: "Vasile Rotaru", phone: "+373 60 111 222", email: "v.rotaru@exemplu.md", city: "Chișinău, Râșcani", orders: 5, total: 2210 },
  { id: "c6", name: "Cafeneaua Aroma SRL", type: "PJ", contact: "Cristina Gîrla", phone: "+373 68 333 444", email: "office@exemplu.md", city: "Chișinău, str. 31 August 1989, 78", orders: 9, total: 6420, idno: "1018600012345" },
  { id: "c7", name: "Dorin Toma", type: "PF", contact: "Dorin Toma", phone: "+373 69 555 666", email: "", city: "Bălți", orders: 1, total: 1200 },
  { id: "c8", name: "Liceul Teoretic „M. Eminescu”", type: "PJ", contact: "Natalia Ivancu", phone: "+373 69 777 000", email: "secretariat@exemplu.md", city: "Chișinău, Centru", orders: 3, total: 4350, idno: "1012620004567" },
  { id: "c9", name: "Alexandru Sava", type: "PF", contact: "Alexandru Sava", phone: "+373 68 444 111", email: "a.sava@exemplu.md", city: "Chișinău, Ciocana", orders: 2, total: 1300 },
  { id: "c10", name: "Irina Moraru", type: "PF", contact: "Irina Moraru", phone: "+373 78 999 333", email: "", city: "Chișinău, Buiucani", orders: 1, total: 300 },
];
export const clientByName = (name: string) => CLIENTS.find((c) => c.name === name);

/* ───────── Comenzi ───────── */
export type OrderItem = { serviceId: string; label: string; qty: number; unit: string; price: number; note?: string };
export type Order = {
  id: string;
  nr: string;
  date: string;
  client: string;
  phone: string;
  items: OrderItem[];
  deadline: string;
  deadlineState?: "today" | "late" | "soon";
  status: OrderStatus;
  priority: Priority;
  owner: string;
  delivery: "ridicare" | "livrare";
  paid: boolean;
};

export const orderTotal = (o: Pick<Order, "items">) => o.items.reduce((s, i) => s + i.qty * i.price, 0);

export const ORDERS: Order[] = [
  { id: "00128", nr: "#00128", date: "03 dec. 2026", client: "Maria Rusu", phone: "+373 69 123 456", items: [{ serviceId: "s1", label: "Cană personalizată 330 ml", note: "Sublimare, design personalizat", qty: 5, unit: "buc", price: 120 }], deadline: "05 dec.", deadlineState: "soon", status: "in_lucru", priority: "urgenta", owner: "u2", delivery: "livrare", paid: false },
  { id: "00127", nr: "#00127", date: "03 dec. 2026", client: "Andrei Popa", phone: "+373 68 456 789", items: [{ serviceId: "s2", label: "Tricou personalizat (DTF)", qty: 2, unit: "buc", price: 250 }], deadline: "03 dec.", deadlineState: "today", status: "finalizata", priority: "normala", owner: "u2", delivery: "ridicare", paid: true },
  { id: "00126", nr: "#00126", date: "02 dec. 2026", client: "Elena Luca", phone: "+373 79 222 333", items: [{ serviceId: "s3", label: "Tipar A4 color", qty: 100, unit: "foi", price: 2.5 }], deadline: "04 dec.", status: "noua", priority: "normala", owner: "u4", delivery: "ridicare", paid: false },
  { id: "00125", nr: "#00125", date: "02 dec. 2026", client: "Ion Ceban", phone: "+373 69 777 888", items: [{ serviceId: "s4", label: "Tablou personalizat A3", qty: 2, unit: "buc", price: 250 }, { serviceId: "s6", label: "Ramă foto A4 personalizată", qty: 1, unit: "buc", price: 200 }], deadline: "04 dec.", deadlineState: "soon", status: "in_lucru", priority: "express", owner: "u3", delivery: "livrare", paid: false },
  { id: "00124", nr: "#00124", date: "01 dec. 2026", client: "Vasile Rotaru", phone: "+373 60 111 222", items: [{ serviceId: "s5", label: "Cărți de vizită 350 g/m² (5×100 buc)", qty: 5, unit: "set", price: 90 }], deadline: "02 dec.", status: "finalizata", priority: "normala", owner: "u2", delivery: "ridicare", paid: true },
  { id: "00123", nr: "#00123", date: "01 dec. 2026", client: "Cafeneaua Aroma SRL", phone: "+373 68 333 444", items: [{ serviceId: "s7", label: "Brelocuri personalizate", qty: 40, unit: "buc", price: 8 }], deadline: "06 dec.", status: "in_lucru", priority: "normala", owner: "u3", delivery: "livrare", paid: true },
  { id: "00122", nr: "#00122", date: "30 nov. 2026", client: "Dorin Toma", phone: "+373 69 555 666", items: [{ serviceId: "s9", label: "Banner frontlit 3×2,5 m", qty: 7.5, unit: "m²", price: 160 }], deadline: "02 dec.", status: "livrata", priority: "normala", owner: "u3", delivery: "livrare", paid: true },
  { id: "00121", nr: "#00121", date: "30 nov. 2026", client: "Liceul Teoretic „M. Eminescu”", phone: "+373 69 777 000", items: [{ serviceId: "s12", label: "Calendar de perete A3", qty: 2, unit: "buc", price: 120 }, { serviceId: "s1", label: "Cană personalizată", qty: 1, unit: "buc", price: 110 }], deadline: "01 dec.", deadlineState: "late", status: "in_lucru", priority: "urgenta", owner: "u4", delivery: "ridicare", paid: true },
  { id: "00120", nr: "#00120", date: "29 nov. 2026", client: "Alexandru Sava", phone: "+373 68 444 111", items: [{ serviceId: "s2", label: "Tricou personalizat (DTF)", qty: 6, unit: "buc", price: 150 }], deadline: "05 dec.", status: "in_lucru", priority: "normala", owner: "u2", delivery: "livrare", paid: false },
  { id: "00119", nr: "#00119", date: "29 nov. 2026", client: "Irina Moraru", phone: "+373 78 999 333", items: [{ serviceId: "s4", label: "Tablou canvas 30×40", qty: 1, unit: "buc", price: 300 }], deadline: "08 dec.", status: "noua", priority: "normala", owner: "u4", delivery: "ridicare", paid: false },
  { id: "00118", nr: "#00118", date: "27 nov. 2026", client: "Cafeneaua Aroma SRL", phone: "+373 68 333 444", items: [{ serviceId: "s1", label: "Cană cu logo", qty: 24, unit: "buc", price: 100 }, { serviceId: "s8", label: "Autocolante vinil", qty: 2, unit: "m²", price: 180 }], deadline: "30 nov.", status: "inchisa", priority: "normala", owner: "u2", delivery: "livrare", paid: true },
  { id: "00117", nr: "#00117", date: "26 nov. 2026", client: "Vasile Rotaru", phone: "+373 60 111 222", items: [{ serviceId: "s3", label: "Tipar A5 flyere", qty: 300, unit: "foi", price: 1.8 }], deadline: "27 nov.", status: "inchisa", priority: "normala", owner: "u3", delivery: "ridicare", paid: true },
  { id: "00116", nr: "#00116", date: "25 nov. 2026", client: "Maria Rusu", phone: "+373 69 123 456", items: [{ serviceId: "s6", label: "Ramă foto A4", qty: 2, unit: "buc", price: 140 }], deadline: "27 nov.", status: "livrata", priority: "normala", owner: "u2", delivery: "livrare", paid: true },
];
export const orderById = (id: string) => ORDERS.find((o) => o.id === id || o.nr === id);

/** Materiale consumate estimate din rețetele serviciilor. */
export function orderMaterials(o: Order) {
  const map = new Map<string, number>();
  for (const it of o.items) for (const r of serviceById(it.serviceId)?.recipe ?? []) map.set(r.materialId, (map.get(r.materialId) ?? 0) + r.qty * it.qty);
  return [...map].map(([id, qty]) => ({ material: materialById(id)!, qty: Math.round(qty * 10000) / 10000 }));
}
export function orderExpenses(o: Order) {
  return o.delivery === "livrare"
    ? [{ name: "Livrare curier – Chișinău", type: "Transport / curier", amount: 40 }, { name: "Ajustare design personalizat", type: "Design grafic", amount: 50 }]
    : [{ name: "Ajustare design personalizat", type: "Design grafic", amount: 50 }];
}

export const ORDER_COUNTS = { noua: 12, in_lucru: 24, finalizata: 18, livrata: 56, inchisa: 262 } as const;

/* ───────── Financiar (MDL) ───────── */
export const SALES_12M = [
  { label: "Ian", sales: 15400, profit: 4100, direct: 9200, prev: 12100 },
  { label: "Feb", sales: 16800, profit: 4600, direct: 10100, prev: 13000 },
  { label: "Mar", sales: 18200, profit: 5300, direct: 11000, prev: 14600 },
  { label: "Apr", sales: 19900, profit: 5900, direct: 12100, prev: 15200 },
  { label: "Mai", sales: 21500, profit: 6700, direct: 13000, prev: 16900 },
  { label: "Iun", sales: 20400, profit: 6200, direct: 12400, prev: 17400 },
  { label: "Iul", sales: 22000, profit: 6900, direct: 13000, prev: 18100 },
  { label: "Aug", sales: 27500, profit: 9100, direct: 16500, prev: 20300 },
  { label: "Sep", sales: 32000, profit: 11300, direct: 20800, prev: 24800 },
  { label: "Oct", sales: 39000, profit: 14700, direct: 25000, prev: 31200 },
  { label: "Noi", sales: 43200, profit: 16600, direct: 27000, prev: 35900 },
  { label: "Dec", sales: 48500, profit: 19525, direct: 34025, prev: 40100 },
];

export const KPI = {
  sales: { value: 48500, delta: 12.8, spark: [22, 27.5, 32, 39, 43.2, 48.5] },
  materials: { value: 12125, delta: 9.4, spark: [6, 7, 8.2, 9.8, 11, 12.1] },
  extra: { value: 2350, delta: 9.2, spark: [1.2, 1.4, 1.6, 1.9, 2.1, 2.35] },
  directProfit: { value: 34025, delta: 18.4, spark: [13, 16.5, 20.8, 25, 27, 34] },
  opProfit: { value: 19525, delta: 10.6, spark: [6.9, 9.1, 11.3, 14.7, 16.6, 19.5] },
  stock: { value: 18640, delta: 6.8, spark: [15.2, 16.1, 16.8, 17.2, 17.45, 18.64] },
};

export const GENERAL_EXPENSES = [
  { name: "Chirie spațiu producție", category: "Spațiu", amount: 6500, recurring: true },
  { name: "Salarii", category: "Personal", amount: 5500, recurring: true },
  { name: "Utilități (curent, apă, încălzire)", category: "Spațiu", amount: 1200, recurring: true },
  { name: "Contabilitate", category: "Servicii", amount: 600, recurring: true },
  { name: "Internet & software", category: "Servicii", amount: 400, recurring: true },
  { name: "Marketing online", category: "Marketing", amount: 300, recurring: false },
];

export const EXPENSE_STRUCTURE = [
  { name: "Materiale consumate", value: 12125, color: "#7c3aed" },
  { name: "Cheltuieli suplimentare", value: 2350, color: "#0aa3dc" },
  { name: "Cheltuieli generale", value: 14500, color: "#ffc81f" },
];

/* ───────── Notificări ───────── */
export type Notification = { id: string; title: string; body: string; time: string; kind: "order" | "stock" | "finance" | "system"; unread: boolean; href?: string };
export const NOTIFICATIONS: Notification[] = [
  { id: "n1", title: "Comandă nouă #00128", body: "Maria Rusu · 600,00 MDL · termen 05 dec.", time: "acum 8 min", kind: "order", unread: true, href: "/comenzi/00128" },
  { id: "n2", title: "Epuizat: Vinil adeziv alb", body: "0 ml în stoc · prag minim 10 ml.", time: "acum 34 min", kind: "stock", unread: true, href: "/depozit" },
  { id: "n3", title: "Termen depășit · #00121", body: "Liceul Teoretic „M. Eminescu” – termen 01 dec.", time: "acum 1 oră", kind: "order", unread: true, href: "/comenzi/00121" },
  { id: "n4", title: "Aprovizionare recepționată", body: "AP-0042 · PrintMarket SRL · 1.450,00 MDL", time: "ieri, 17:05", kind: "stock", unread: false, href: "/depozit" },
  { id: "n5", title: "Obiectiv lunar atins 81%", body: "Vânzări 48.500 MDL din ținta de 60.000 MDL.", time: "ieri, 09:00", kind: "finance", unread: false, href: "/rapoarte" },
  { id: "n6", title: "Backup automat finalizat", body: "Copia de siguranță zilnică a fost salvată.", time: "02 dec., 03:00", kind: "system", unread: false, href: "/setari" },
];
