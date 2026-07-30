'use client'
import React, { useEffect, useMemo, useState } from "react";
import {
  Ticket, Gift, Lock, Check, X, Plus, Minus, Trash2, Download, Search,
  RotateCcw, ShoppingCart, Store, ShieldCheck, ChevronRight,
  Save, ImageOff, Package, Truck, MapPin, AlertTriangle, ArrowLeft
} from "lucide-react";

/* ------------------------------------------------------------------ *
 *  Bracket Store — storefront + admin on one JSON document.
 *  Admin password is hardcoded on purpose: this is a demo build, not
 *  an auth system. Every rule here would run server-side in production.
 * ------------------------------------------------------------------ */

const ADMIN_PASSWORD = "admin123";
const STORE_KEY = "bracket-store:data";

const today = new Date();
const shift = (days) => new Date(today.getTime() + days * 86400000).toISOString().slice(0, 10);

const SEED = {
  version: 2,
  currency: "₹",
  settings: {
    gstPercent: 18,
    freeShippingAbove: 4999,
    shipping: [
      { id: "std", name: "Standard", days: "4–6 days", price: 79 },
      { id: "exp", name: "Express", days: "1–2 days", price: 199 }
    ]
  },
  categories: ["Keyboards", "Audio", "Displays", "Desk", "Power"],
  products: [
    { id: "p1", sku: "KB-65-BLU", name: "Bracket 65 mechanical keyboard", category: "Keyboards", detail: "hot-swap · linear", price: 6499, mrp: 7999, stock: 14, art: "keys", image: "", blurb: "A 65% board with gasket mounting, hot-swap sockets and a steel plate. Types quiet enough for a shared desk." },
    { id: "p2", sku: "KB-LP-WHT", name: "Slimline wireless keyboard", category: "Keyboards", detail: "low profile · 3 devices", price: 3299, mrp: 3999, stock: 22, art: "keys", image: "", blurb: "Scissor switches, three-device switching and eight weeks on a charge." },
    { id: "p3", sku: "AU-ANC-01", name: "Studio ANC headphones", category: "Audio", detail: "over ear · 40h", price: 8999, mrp: 11999, stock: 6, art: "wave", image: "", blurb: "Hybrid noise cancelling with a wired fallback for calls that cannot drop." },
    { id: "p4", sku: "AU-TWS-02", name: "Pocket earbuds", category: "Audio", detail: "in ear · case charge", price: 2499, mrp: 2999, stock: 31, art: "wave", image: "", blurb: "Six hours a bud, twenty-four with the case. Fast pair, single-bud mode." },
    { id: "p5", sku: "DP-27-4K", name: "27 inch 4K monitor", category: "Displays", detail: "IPS · 60Hz · USB-C", price: 24999, mrp: 29999, stock: 4, art: "screen", image: "", blurb: "One cable for video, data and 65W charging. Factory calibrated sRGB." },
    { id: "p6", sku: "DP-16-PT", name: "Portable 16 inch display", category: "Displays", detail: "travel · kickstand", price: 12499, mrp: 14999, stock: 0, art: "screen", image: "", blurb: "A second screen that fits a laptop sleeve. Runs off a single USB-C port." },
    { id: "p7", sku: "DK-PAD-XL", name: "Desk pad XL", category: "Desk", detail: "900 × 400 mm", price: 1299, mrp: 1599, stock: 48, art: "pad", image: "", blurb: "Stitched edges, cork base, does not curl at the corners." },
    { id: "p8", sku: "DK-ARM-01", name: "Single monitor arm", category: "Desk", detail: "gas spring · VESA", price: 4499, mrp: 5499, stock: 2, art: "arm", image: "", blurb: "Holds up to 9kg, clamps or grommets, routes the cable inside the post." },
    { id: "p9", sku: "PW-GAN-100", name: "100W GaN charger", category: "Power", detail: "3 ports · foldable", price: 3999, mrp: 4699, stock: 19, art: "bolt", image: "", blurb: "Charges a laptop and two phones at once without the brick-in-a-bag problem." },
    { id: "p10", sku: "PW-PB-20K", name: "20000mAh power bank", category: "Power", detail: "65W · display", price: 3499, mrp: 4299, stock: 11, art: "bolt", image: "", blurb: "Enough for a laptop top-up and a full phone. Percentage readout, not four dots." },
    { id: "p11", sku: "AC-HUB-08", name: "8-in-1 USB-C hub", category: "Desk", detail: "HDMI · SD · ethernet", price: 2899, mrp: 3499, stock: 27, art: "hub", image: "", blurb: "Aluminium shell that stays cool, plus gigabit ethernet for hotel wifi days." },
    { id: "p12", sku: "AC-CAM-4K", name: "4K desk webcam", category: "Desk", detail: "autofocus · privacy shutter", price: 5499, mrp: 6499, stock: 9, art: "lens", image: "", blurb: "Sensor large enough for a room lit by one window. Physical shutter." }
  ],
  coupons: [
    { id: "c1", code: "SOLO1", title: "One redemption, ever", kind: "flat", value: 500, maxDiscount: null, minOrder: 2000, startsAt: null, expiresAt: null, totalLimit: 1, perUserLimit: 1, stackable: true, active: true, usedCount: 0, usedBy: {} },
    { id: "c2", code: "FIRSTBUY", title: "One per customer", kind: "percent", value: 15, maxDiscount: 800, minOrder: 0, startsAt: null, expiresAt: null, totalLimit: null, perUserLimit: 1, stackable: true, active: true, usedCount: 3, usedBy: { "old@customer.in": 1 } },
    { id: "c3", code: "LIMITED72", title: "5 uses, 3 days", kind: "percent", value: 20, maxDiscount: 1500, minOrder: 1500, startsAt: shift(-1), expiresAt: shift(3), totalLimit: 5, perUserLimit: null, stackable: true, active: true, usedCount: 3, usedBy: {} },
    { id: "c4", code: "MONSOON24", title: "Monsoon sale 2024", kind: "percent", value: 40, maxDiscount: 2000, minOrder: 0, startsAt: "2024-07-01", expiresAt: "2024-09-30", totalLimit: null, perUserLimit: null, stackable: true, active: true, usedCount: 214, usedBy: {} },
    { id: "c5", code: "PREBOOK", title: "Opens next week", kind: "flat", value: 1000, maxDiscount: null, minOrder: 5000, startsAt: shift(7), expiresAt: shift(21), totalLimit: 50, perUserLimit: 1, stackable: false, active: true, usedCount: 0, usedBy: {} },
    { id: "c6", code: "SAVE10", title: "Stacks with others", kind: "percent", value: 10, maxDiscount: 400, minOrder: 0, startsAt: null, expiresAt: shift(30), totalLimit: null, perUserLimit: null, stackable: true, active: true, usedCount: 41, usedBy: {} },
    { id: "c7", code: "EXTRA50", title: "Stacks with others", kind: "flat", value: 50, maxDiscount: null, minOrder: 0, startsAt: null, expiresAt: shift(30), totalLimit: null, perUserLimit: null, stackable: true, active: true, usedCount: 88, usedBy: {} },
    { id: "c8", code: "MEGA30", title: "Cannot be combined", kind: "percent", value: 30, maxDiscount: 3000, minOrder: 4000, startsAt: null, expiresAt: shift(14), totalLimit: null, perUserLimit: null, stackable: false, active: true, usedCount: 12, usedBy: {} },
    { id: "c9", code: "FREESHIP", title: "Shipping on us", kind: "shipping", value: 0, maxDiscount: null, minOrder: 999, startsAt: null, expiresAt: shift(45), totalLimit: null, perUserLimit: 2, stackable: true, active: true, usedCount: 17, usedBy: {} }
  ],
  giftCards: [
    { id: "g1", code: "GIFT-A1B2-1000", issuedTo: "Diwali giveaway", initialBalance: 1000, balance: 1000, mode: "partial", expiresAt: shift(180), active: true, txns: [] },
    { id: "g2", code: "GIFT-C3D4-0500", issuedTo: "Referral bonus", initialBalance: 500, balance: 0, mode: "partial", expiresAt: shift(90), active: true, txns: [{ at: shift(-12), orderId: "ORD-1041", amount: 500 }] },
    { id: "g3", code: "GIFT-E5F6-0750", issuedTo: "Workshop prize", initialBalance: 750, balance: 750, mode: "full", expiresAt: shift(60), active: true, txns: [] },
    { id: "g4", code: "GIFT-OLD9-0300", issuedTo: "2024 campaign", initialBalance: 300, balance: 300, mode: "partial", expiresAt: "2024-12-31", active: true, txns: [] }
  ],
  orders: []
};

/* ---------------------------- helpers ---------------------------- */

const clone = (o) => JSON.parse(JSON.stringify(o));
const money = (n) => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");
const dateText = (s) =>
  s ? new Date(s + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
const stamp = (iso) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const endOfDay = (s) => new Date(s + "T23:59:59").getTime();
const startOfDay = (s) => new Date(s + "T00:00:00").getTime();
const uid = (p) => p + "_" + Math.random().toString(36).slice(2, 8);
const STAGES = ["Placed", "Packed", "Shipped", "Delivered"];

function couponState(c) {
  const now = Date.now();
  if (!c.active) return { label: "Turned off", tone: "off" };
  if (c.expiresAt && endOfDay(c.expiresAt) < now) return { label: "Expired", tone: "dead" };
  if (c.startsAt && startOfDay(c.startsAt) > now) return { label: "Scheduled", tone: "wait" };
  if (c.totalLimit != null && c.usedCount >= c.totalLimit) return { label: "Fully claimed", tone: "gone" };
  return { label: "Live", tone: "live" };
}

function giftState(g) {
  const now = Date.now();
  if (!g.active) return { label: "Blocked", tone: "off" };
  if (g.expiresAt && endOfDay(g.expiresAt) < now) return { label: "Expired", tone: "dead" };
  if (g.balance <= 0) return { label: "Drained", tone: "gone" };
  return { label: "Loaded", tone: "live" };
}

function stockState(p) {
  if (p.stock <= 0) return { label: "Out of stock", tone: "gone" };
  if (p.stock <= 3) return { label: "Only " + p.stock + " left", tone: "wait" };
  return { label: "In stock", tone: "live" };
}

/* Coupon gates. Every one is returned so the storefront can show which
   gate blocked the code instead of a generic failure. */
function checkCoupon(code, ctx) {
  const { data, appliedCodes, customer, subtotal, remaining, shippingCost } = ctx;
  const clean = String(code || "").trim().toUpperCase();
  const c = data.coupons.find((x) => x.code.toUpperCase() === clean);
  const checks = [];
  const gate = (label, ok, detail) => checks.push({ label, ok, detail });

  if (!c) {
    return { ok: false, coupon: null, checks: [{ label: "Code recognised", ok: false, detail: "No coupon matches " + (clean || "an empty code") }] };
  }
  gate("Code recognised", true, c.title);
  gate("Switched on", !!c.active, c.active ? "Live in admin" : "Turned off in admin");

  const startOk = !c.startsAt || startOfDay(c.startsAt) <= Date.now();
  gate("Start date reached", startOk, c.startsAt ? "Opens " + dateText(c.startsAt) : "No start date");

  const endOk = !c.expiresAt || endOfDay(c.expiresAt) >= Date.now();
  gate("Inside validity", endOk, c.expiresAt ? "Valid till " + dateText(c.expiresAt) : "No expiry");

  const totalOk = c.totalLimit == null || c.usedCount < c.totalLimit;
  gate("Redemptions left", totalOk, c.totalLimit == null ? "No overall cap" : c.usedCount + " of " + c.totalLimit + " claimed");

  const mine = (c.usedBy || {})[customer] || 0;
  const userOk = c.perUserLimit == null || mine < c.perUserLimit;
  gate("Left for this customer", userOk, c.perUserLimit == null ? "No per-customer cap" : mine + " of " + c.perUserLimit + " used by " + customer);

  const minOk = subtotal >= (c.minOrder || 0);
  gate("Cart meets minimum", minOk, c.minOrder ? "Needs " + money(c.minOrder) + ", cart is " + money(subtotal) : "No minimum");

  const already = appliedCodes.includes(c.code);
  gate("Not already applied", !already, already ? "Already on this order" : "First time on this order");

  const others = appliedCodes.filter((x) => x !== c.code).map((x) => data.coupons.find((k) => k.code === x)).filter(Boolean);
  let stackOk = true;
  let stackDetail = "Only coupon on this order";
  if (others.length) {
    const exclusive = others.find((o) => !o.stackable);
    if (!c.stackable) {
      stackOk = false;
      stackDetail = c.code + " has to be used on its own";
    } else if (exclusive) {
      stackOk = false;
      stackDetail = exclusive.code + " has to be used on its own";
    } else {
      stackDetail = "Stacks on top of " + others.map((o) => o.code).join(", ");
    }
  }
  gate("Stacking allowed", stackOk, stackDetail);

  if (c.kind === "shipping") {
    gate("Shipping is chargeable", shippingCost > 0, shippingCost > 0 ? money(shippingCost) + " freight on this order" : "Shipping is already free here");
  } else {
    gate("Amount left to discount", remaining > 0, remaining > 0 ? money(remaining) + " of goods still charged" : "Goods are already down to zero");
  }

  return { ok: checks.every((k) => k.ok), coupon: c, checks };
}

function checkGift(code, ctx) {
  const { data, appliedGifts, payable } = ctx;
  const clean = String(code || "").trim().toUpperCase();
  const g = data.giftCards.find((x) => x.code.toUpperCase() === clean);
  const checks = [];
  const gate = (label, ok, detail) => checks.push({ label, ok, detail });

  if (!g) {
    return { ok: false, gift: null, checks: [{ label: "Card recognised", ok: false, detail: "No gift card matches " + (clean || "an empty code") }] };
  }
  gate("Card recognised", true, g.issuedTo || "Gift card");
  gate("Not blocked", !!g.active, g.active ? "Active" : "Blocked in admin");

  const endOk = !g.expiresAt || endOfDay(g.expiresAt) >= Date.now();
  gate("Inside validity", endOk, g.expiresAt ? "Valid till " + dateText(g.expiresAt) : "No expiry");
  gate("Balance available", g.balance > 0, money(g.balance) + " of " + money(g.initialBalance) + " left");

  const already = appliedGifts.includes(g.code);
  gate("Not already applied", !already, already ? "Already on this order" : "First time on this order");
  gate("Amount left to pay", payable > 0, payable > 0 ? money(payable) + " still payable" : "Order is already down to zero");

  if (g.mode === "full") gate("Full-balance card", true, "Whole " + money(g.balance) + " is spent in one go");
  return { ok: checks.every((k) => k.ok), gift: g, checks };
}

/* Runs the money: goods, coupons, freight, GST, then gift cards as a
   payment instrument. Returns a line-by-line breakdown for the receipt. */
function computeOrder(data, cart, appliedCodes, appliedGifts, shippingId) {
  const gstPercent = data.settings.gstPercent;
  const items = Object.keys(cart)
    .map((id) => {
      const p = data.products.find((x) => x.id === id);
      return p ? { ...p, qty: cart[id], line: p.price * cart[id] } : null;
    })
    .filter(Boolean);

  const subtotal = items.reduce((s, i) => s + i.line, 0);
  const mrpTotal = items.reduce((s, i) => s + (i.mrp || i.price) * i.qty, 0);
  const method = data.settings.shipping.find((m) => m.id === shippingId) || data.settings.shipping[0];

  let running = subtotal;
  let freeShip = false;
  const couponLines = [];

  appliedCodes.forEach((code) => {
    const c = data.coupons.find((x) => x.code === code);
    if (!c) return;
    if (c.kind === "shipping") {
      freeShip = true;
      couponLines.push({ code: c.code, amount: 0, kind: "shipping", note: "freight waived", stackable: c.stackable });
      return;
    }
    let amount;
    let note;
    if (c.kind === "percent") {
      const raw = Math.round((running * c.value) / 100);
      amount = c.maxDiscount != null ? Math.min(raw, c.maxDiscount) : raw;
      note = c.value + "% of " + money(running) + (amount < raw ? " · capped at " + money(c.maxDiscount) : "");
    } else {
      amount = Math.min(c.value, running);
      note = "flat " + money(c.value) + (amount < c.value ? " · trimmed to what's left" : "");
    }
    running -= amount;
    couponLines.push({ code: c.code, amount, kind: c.kind, note, stackable: c.stackable });
  });

  const couponTotal = couponLines.reduce((s, l) => s + l.amount, 0);
  const goods = running;

  const threshold = data.settings.freeShippingAbove;
  const overThreshold = threshold != null && subtotal >= threshold;
  const shippingBase = items.length ? method.price : 0;
  const waived = shippingBase > 0 && (freeShip || overThreshold);
  const shippingCost = waived ? 0 : shippingBase;
  const shippingNote = !shippingBase
    ? "nothing to ship"
    : freeShip
      ? "waived by coupon"
      : overThreshold
        ? "order above " + money(threshold)
        : method.name + " · " + method.days;

  const gst = Math.round(((goods + shippingCost) * gstPercent) / 100);
  const payable = goods + shippingCost + gst;

  let left = payable;
  const giftLines = [];
  appliedGifts.forEach((code) => {
    const g = data.giftCards.find((x) => x.code === code);
    if (!g) return;
    const applied = Math.min(g.balance, left);
    const spent = g.mode === "full" ? g.balance : applied;
    left -= applied;
    giftLines.push({ code: g.code, applied, spent, forfeited: spent - applied, balanceAfter: g.balance - spent, mode: g.mode });
  });

  const giftTotal = giftLines.reduce((s, l) => s + l.applied, 0);

  return {
    items, subtotal, mrpTotal, couponLines, couponTotal, goods,
    method, shippingBase, shippingCost, shippingWaived: waived, shippingNote,
    gstPercent, gst, payable, giftLines, giftTotal, due: left,
    saved: mrpTotal - subtotal + couponTotal + (waived ? shippingBase : 0)
  };
}

/* Cart can go stale when admin edits stock mid-session. */
function stockIssues(data, cart) {
  return Object.keys(cart)
    .map((id) => {
      const p = data.products.find((x) => x.id === id);
      if (!p) return { id, name: "Removed item", want: cart[id], have: 0 };
      if (p.stock < cart[id]) return { id, name: p.name, want: cart[id], have: p.stock };
      return null;
    })
    .filter(Boolean);
}

/* ---------------------------- UI atoms ---------------------------- */

const TONES = {
  live: "bg-blue-50 text-blue-800 ring-blue-200",
  wait: "bg-amber-50 text-amber-800 ring-amber-200",
  dead: "bg-slate-100 text-slate-500 ring-slate-200",
  gone: "bg-rose-50 text-rose-700 ring-rose-200",
  off: "bg-slate-100 text-slate-500 ring-slate-200"
};

const Badge = ({ tone = "live", children }) => (
  <span className={"inline-flex items-center rounded px-2 py-0.5 cd-11 font-semibold uppercase tracking-wider ring-1 " + TONES[tone]}>
    {children}
  </span>
);

const Eyebrow = ({ children, className = "" }) => (
  <p className={"cd-mono cd-11 uppercase tracking-widest text-blue-700 " + className}>{children}</p>
);

const inputCls =
  "w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1 block cd-11 font-semibold uppercase tracking-wider text-slate-500">{label}</span>
    {children}
    {hint ? <span className="mt-1 block cd-11 text-slate-400">{hint}</span> : null}
  </label>
);

const Primary = ({ children, className = "", ...rest }) => (
  <button
    {...rest}
    className={"inline-flex items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 " + className}
  >
    {children}
  </button>
);

const Ghost = ({ children, className = "", ...rest }) => (
  <button
    {...rest}
    className={"inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-40 " + className}
  >
    {children}
  </button>
);

const Card = ({ children, className = "" }) => (
  <section className={"rounded-lg border border-slate-200 bg-white " + className}>{children}</section>
);

const Empty = ({ icon: Icon, title, body, action }) => (
  <div className="mx-auto max-w-md pt-6 text-center">
    <Card className="p-8">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
        <Icon size={20} />
      </span>
      <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{body}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </Card>
  </div>
);

/* ------------------------- product artwork -------------------------
   Covers are drawn from each product's own shape, so the catalogue has
   pictures with nothing to download. A photo URL on the product takes
   over the cover when it is set. */

const INK = { bg: "#eff6ff", pale: "#dbeafe", mid: "#93c5fd", line: "#60a5fa", ink: "#2563eb", deep: "#1d4ed8", paper: "#ffffff" };

const ART = {
  keys: (
    <g>
      <rect x="34" y="52" width="252" height="98" rx="12" fill={INK.paper} stroke={INK.mid} strokeWidth="3" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4, 5, 6].map((c) => (
          <rect key={r + "-" + c} x={50 + c * 33} y={66 + r * 28} width="26" height="21" rx="5"
            fill={(r === 1 && c === 3) || (r === 0 && c === 6) ? INK.ink : INK.pale} />
        ))
      )}
      <rect x="116" y="150" width="88" height="8" rx="4" fill={INK.mid} />
    </g>
  ),
  wave: (
    <g>
      <circle cx="160" cy="100" r="62" fill="none" stroke={INK.pale} strokeWidth="16" />
      <circle cx="160" cy="100" r="62" fill="none" stroke={INK.ink} strokeWidth="16" strokeDasharray="150 260" strokeLinecap="round" transform="rotate(-120 160 100)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={132 + i * 14} y={100 - (i % 2 ? 26 : 14)} width="7" height={(i % 2 ? 52 : 28)} rx="3.5" fill={INK.deep} />
      ))}
    </g>
  ),
  screen: (
    <g>
      <rect x="40" y="34" width="240" height="118" rx="10" fill={INK.paper} stroke={INK.mid} strokeWidth="3" />
      <rect x="54" y="48" width="212" height="90" rx="5" fill={INK.pale} />
      <rect x="70" y="64" width="96" height="58" rx="4" fill={INK.ink} />
      <rect x="178" y="64" width="72" height="10" rx="5" fill={INK.mid} />
      <rect x="178" y="82" width="52" height="10" rx="5" fill={INK.mid} />
      <path d="M148 152 h24 l8 22 h-40 z" fill={INK.mid} />
      <rect x="112" y="172" width="96" height="9" rx="4.5" fill={INK.deep} />
    </g>
  ),
  pad: (
    <g>
      <rect x="30" y="66" width="260" height="76" rx="10" fill={INK.pale} />
      <rect x="42" y="54" width="236" height="76" rx="10" fill={INK.paper} stroke={INK.ink} strokeWidth="3" />
      <rect x="66" y="76" width="104" height="34" rx="6" fill={INK.pale} />
      <circle cx="216" cy="94" r="17" fill={INK.ink} />
      <circle cx="216" cy="94" r="6" fill={INK.paper} />
    </g>
  ),
  arm: (
    <g>
      <rect x="44" y="150" width="60" height="16" rx="6" fill={INK.deep} />
      <rect x="66" y="52" width="14" height="102" rx="7" fill={INK.mid} />
      <path d="M73 66 H196" stroke={INK.ink} strokeWidth="12" strokeLinecap="round" />
      <circle cx="73" cy="66" r="11" fill={INK.deep} />
      <rect x="188" y="40" width="88" height="72" rx="8" fill={INK.paper} stroke={INK.ink} strokeWidth="3" />
      <rect x="200" y="52" width="64" height="48" rx="4" fill={INK.pale} />
    </g>
  ),
  bolt: (
    <g>
      <rect x="104" y="34" width="112" height="132" rx="20" fill={INK.paper} stroke={INK.ink} strokeWidth="3" />
      <path d="M168 58 L134 106 h20 l-10 40 34 -50 h-20 z" fill={INK.deep} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={124 + i * 26} y="140" width="18" height="8" rx="4" fill={i === 0 ? INK.ink : INK.pale} />
      ))}
      <rect x="140" y="20" width="12" height="18" rx="4" fill={INK.mid} />
      <rect x="168" y="20" width="12" height="18" rx="4" fill={INK.mid} />
    </g>
  ),
  hub: (
    <g>
      <rect x="96" y="76" width="128" height="48" rx="12" fill={INK.ink} />
      <path d="M96 100 H44 M224 100 H276 M160 76 V40 M160 124 V160" stroke={INK.mid} strokeWidth="8" strokeLinecap="round" />
      {[[38, 100], [282, 100], [160, 34], [160, 166]].map(([x, y], i) => (
        <rect key={i} x={x - 13} y={y - 9} width="26" height="18" rx="5" fill={INK.paper} stroke={INK.deep} strokeWidth="3" />
      ))}
      <rect x="116" y="94" width="88" height="12" rx="6" fill={INK.paper} opacity="0.55" />
    </g>
  ),
  lens: (
    <g>
      <circle cx="160" cy="100" r="60" fill={INK.paper} stroke={INK.ink} strokeWidth="3" />
      <circle cx="160" cy="100" r="42" fill={INK.pale} />
      <circle cx="160" cy="100" r="24" fill={INK.deep} />
      <circle cx="150" cy="88" r="7" fill={INK.paper} opacity="0.85" />
      <rect x="120" y="26" width="80" height="14" rx="7" fill={INK.mid} />
    </g>
  )
};

const ART_KEYS = Object.keys(ART);

const Cover = ({ art, className = "" }) => (
  <svg viewBox="0 0 320 200" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="200" fill={INK.bg} />
    {ART[art] || ART.hub}
  </svg>
);

function ProductArt({ p, className = "" }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [p.image]);
  if (p.image && !broken) {
    return <img src={p.image} alt={p.name} onError={() => setBroken(true)} className={"h-full w-full object-cover " + className} />;
  }
  return <Cover art={p.art} className={"h-full w-full " + className} />;
}

const Thumb = ({ p, className = "h-14 w-20" }) => (
  <div className={"shrink-0 overflow-hidden rounded-md border border-slate-200 bg-blue-50 " + className}>
    <ProductArt p={p} />
  </div>
);

/* ---------------------------- rule trace ---------------------------- */

const Trace = ({ result, onClose }) => {
  if (!result) return null;
  return (
    <div className={"rounded-lg border p-4 " + (result.ok ? "border-blue-200 bg-blue-50" : "border-rose-200 bg-rose-50")}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <Eyebrow className={result.ok ? "" : "text-rose-700"}>Rule check · {result.label}</Eyebrow>
          <p className={"cd-mono text-lg font-bold " + (result.ok ? "text-blue-900" : "text-rose-800")}>
            {result.ok ? "Applied" : "Rejected"}
          </p>
        </div>
        <button onClick={onClose} aria-label="Close rule check" className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700">
          <X size={16} />
        </button>
      </div>
      <ul className="space-y-1.5">
        {result.checks.map((k, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span className={"mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white " + (k.ok ? "bg-blue-600" : "bg-rose-500")}>
              {k.ok ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
            </span>
            <span className={k.ok ? "text-slate-700" : "font-semibold text-rose-800"}>
              {k.label}
              <span className="cd-mono ml-2 cd-12 font-normal text-slate-500">{k.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ---------------------------- receipt ---------------------------- */

const Row = ({ label, note, value, strong, negative, muted }) => (
  <div className="flex items-baseline justify-between gap-3 py-1">
    <div className="min-w-0">
      <p className={"cd-mono truncate cd-13 " + (strong ? "font-bold text-slate-900" : muted ? "text-slate-500" : "text-slate-700")}>{label}</p>
      {note ? <p className="cd-mono cd-11 text-slate-400">{note}</p> : null}
    </div>
    <p className={"cd-mono cd-num shrink-0 cd-13 " + (negative ? "text-blue-700" : strong ? "font-bold text-slate-900" : "text-slate-700")}>
      {negative ? "−" : ""}
      {typeof value === "number" ? money(value) : value}
    </p>
  </div>
);

function Receipt({ order, title = "Order summary", footer }) {
  return (
    <div>
      <div className="border border-b-0 border-blue-100 bg-white p-5">
        <Eyebrow>{title}</Eyebrow>
        <div className="cd-dash-top mt-3 pt-3">
          {order.items.length === 0 ? (
            <p className="cd-mono py-4 text-center cd-13 text-slate-400">Nothing in the cart yet</p>
          ) : (
            order.items.map((i) => <Row key={i.id} label={i.name} note={i.qty + " × " + money(i.price)} value={i.line} />)
          )}
        </div>

        <div className="cd-dash-top mt-2 pt-2">
          <Row label="Goods" value={order.subtotal} strong />
        </div>

        {order.couponLines.length > 0 && (
          <div className="cd-dash-top mt-2 pt-2">
            {order.couponLines.map((l) => (
              <Row key={l.code} label={l.code} note={l.note} value={l.kind === "shipping" ? "waived" : l.amount} negative={l.kind !== "shipping"} />
            ))}
          </div>
        )}

        <div className="cd-dash-top mt-2 pt-2">
          <Row label="Freight" note={order.shippingNote} value={order.shippingCost} muted={order.shippingCost === 0} />
          <Row label={"GST " + order.gstPercent + "%"} note="on goods and freight" value={order.gst} muted />
        </div>

        {order.giftLines.length > 0 && (
          <div className="cd-dash-top mt-2 pt-2">
            {order.giftLines.map((l) => (
              <Row
                key={l.code}
                label={l.code}
                note={(l.mode === "full" ? "full balance card · " : "") + money(l.balanceAfter) + " left" + (l.forfeited > 0 ? " · " + money(l.forfeited) + " forfeited" : "")}
                value={l.applied}
                negative
              />
            ))}
          </div>
        )}

        <div className="cd-dash-top mt-3 flex items-baseline justify-between pt-3">
          <p className="cd-mono text-sm font-bold uppercase tracking-wider text-blue-900">Amount due</p>
          <p className="cd-mono cd-num text-2xl font-bold text-blue-900">{money(order.due)}</p>
        </div>
        {order.saved > 0 ? (
          <p className="cd-mono cd-11 mt-1 text-right text-blue-700">you save {money(order.saved)}</p>
        ) : null}
        {footer}
      </div>
      <div className="cd-tear" />
    </div>
  );
}

/* ---------------------------- shared cart ---------------------------- */

function CartLines({ items, onQty, onRemove, onOpen }) {
  return (
    <div className="divide-y divide-slate-100">
      {items.map((i) => {
        const capped = i.qty >= i.stock;
        return (
          <div key={i.id} className="flex items-center gap-3 py-3">
            <button onClick={() => onOpen && onOpen(i.id)} className="shrink-0" aria-label={"Open " + i.name}>
              <Thumb p={i} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{i.name}</p>
              <p className="cd-mono cd-11 uppercase tracking-wider text-slate-400">{i.sku} · {i.detail}</p>
              <p className="cd-mono cd-11 text-slate-500">
                {money(i.price)} each
                {capped ? <span className="text-amber-700"> · stock capped at {i.stock}</span> : null}
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center rounded-md border border-slate-200">
                <button onClick={() => onQty(i.id, -1)} aria-label={"One fewer " + i.name} className="px-2 py-1 text-slate-500 hover:text-blue-700">
                  <Minus size={14} />
                </button>
                <span className="cd-mono w-8 text-center text-sm font-bold text-slate-900">{i.qty}</span>
                <button onClick={() => onQty(i.id, 1)} disabled={capped} aria-label={"One more " + i.name} className="px-2 py-1 text-slate-500 hover:text-blue-700 disabled:text-slate-200">
                  <Plus size={14} />
                </button>
              </div>
              <p className="cd-mono cd-num w-20 text-right text-sm font-bold text-slate-900">{money(i.line)}</p>
              {onRemove ? (
                <button onClick={() => onRemove(i.id)} aria-label={"Remove " + i.name} className="rounded p-1 text-slate-300 hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 size={15} />
                </button>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* Where an order has got to. */
function StatusRail({ order }) {
  if (order.status === "Cancelled") {
    return (
      <div className="rounded-md border border-rose-200 bg-rose-50 p-4">
        <Eyebrow className="text-rose-700">Cancelled</Eyebrow>
        <p className="mt-1 text-sm text-rose-800">Stock was returned and the codes on this order were released.</p>
      </div>
    );
  }
  const at = STAGES.indexOf(order.status);
  return (
    <ol className="space-y-0">
      {STAGES.map((stage, i) => {
        const done = i <= at;
        const hit = (order.history || []).find((h) => h.status === stage);
        return (
          <li key={stage} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className={"flex h-6 w-6 items-center justify-center rounded-full text-white " + (done ? "bg-blue-700" : "bg-slate-200")}>
                {done ? <Check size={13} strokeWidth={3} /> : <span className="cd-mono cd-11 text-slate-500">{i + 1}</span>}
              </span>
              {i < STAGES.length - 1 ? <span className={"w-0.5 flex-1 " + (i < at ? "bg-blue-700" : "bg-slate-200")} /> : null}
            </div>
            <div className="pb-5">
              <p className={"text-sm font-semibold " + (done ? "text-slate-900" : "text-slate-400")}>{stage}</p>
              <p className="cd-mono cd-11 text-slate-400">{hit ? stamp(hit.at) : "pending"}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------------------- catalogue ---------------------------- */

function Shop({ data, cart, add, go, filters, setFilters }) {
  const { q, cat, sort } = filters;
  const set = (patch) => setFilters({ ...filters, ...patch });

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = data.products.filter((p) => {
      const catOk = cat === "All" || p.category === cat;
      const qOk =
        !needle ||
        (p.name + " " + p.sku + " " + p.category + " " + (p.blurb || "")).toLowerCase().includes(needle);
      return catOk && qOk;
    });
    out = out.slice().sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      if (sort === "stock") return b.stock - a.stock;
      return a.name.localeCompare(b.name);
    });
    return out;
  }, [data.products, q, cat, sort]);

  const liveOffers = data.coupons.filter((c) => couponState(c).tone === "live");

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Eyebrow>Bracket Store</Eyebrow>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Desk hardware, and a checkout that shows its working.
          </h1>
          <p className="mt-3 max-w-xl text-slate-600">
            Free freight above {money(data.settings.freeShippingAbove)}. Every coupon and gift card runs through
            the same gates at checkout, and the desk tells you which gate let it through or turned it away.
          </p>
        </div>
        <Card className="p-4">
          <Eyebrow className="mb-2">Codes worth trying</Eyebrow>
          <div className="flex flex-wrap gap-1.5">
            {liveOffers.map((c) => (
              <span key={c.id} className="cd-mono cd-code rounded bg-blue-50 px-2 py-1 cd-12 font-bold text-blue-800 ring-1 ring-blue-200">
                {c.code}
              </span>
            ))}
          </div>
          <p className="cd-mono cd-11 mt-3 text-slate-400">
            plus {data.coupons.length - liveOffers.length} expired, scheduled or fully claimed — try those too
          </p>
        </Card>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-2.5 text-slate-400"><Search size={16} /></span>
            <input
              className={inputCls + " pl-9"}
              value={q}
              onChange={(e) => set({ q: e.target.value })}
              placeholder="Search by name, SKU or category"
            />
          </div>
          <select className={inputCls + " sm:w-48"} value={sort} onChange={(e) => set({ sort: e.target.value })}>
            <option value="name">Sort: name</option>
            <option value="low">Sort: price low to high</option>
            <option value="high">Sort: price high to low</option>
            <option value="stock">Sort: most in stock</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["All", ...data.categories].map((c) => (
            <button
              key={c}
              onClick={() => set({ cat: c })}
              className={
                "rounded-md border px-3 py-1.5 cd-12 font-semibold transition-colors " +
                (cat === c ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-800")
              }
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <Empty
          icon={Search}
          title="Nothing matches that"
          body="Try a shorter search, or clear the category filter."
          action={<Ghost onClick={() => setFilters({ q: "", cat: "All", sort: "name" })}>Clear filters</Ghost>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => {
            const st = stockState(p);
            const out = p.stock <= 0;
            return (
              <div key={p.id} className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
                <button onClick={() => go("product", p.id)} className="relative aspect-video w-full border-b border-slate-100 bg-blue-50 text-left">
                  <ProductArt p={p} />
                  {cart[p.id] ? (
                    <span className="cd-mono absolute right-2 top-2 rounded bg-blue-700 px-2 py-1 cd-11 font-bold text-white">
                      {cart[p.id]} in cart
                    </span>
                  ) : null}
                </button>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <button onClick={() => go("product", p.id)} className="text-left font-semibold text-slate-900 hover:text-blue-800">
                      {p.name}
                    </button>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </div>
                  <p className="cd-mono cd-11 uppercase tracking-wider text-slate-400">{p.sku} · {p.detail}</p>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="cd-mono cd-num text-lg font-bold text-slate-900">{money(p.price)}</p>
                      {p.mrp > p.price ? (
                        <p className="cd-mono cd-11 text-slate-400 line-through">{money(p.mrp)}</p>
                      ) : null}
                    </div>
                    <Primary onClick={() => add(p.id)} disabled={out} className="px-3 py-1.5">
                      <Plus size={14} /> {out ? "Sold out" : "Add"}
                    </Primary>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------------------- product page ---------------------------- */

function ProductPage({ data, id, cart, add, go }) {
  const p = data.products.find((x) => x.id === id);
  const [qty, setQty] = useState(1);
  if (!p) {
    return <Empty icon={Package} title="That product is gone" body="It may have been removed in admin." action={<Ghost onClick={() => go("shop")}>Back to the catalogue</Ghost>} />;
  }
  const st = stockState(p);
  const out = p.stock <= 0;
  const inCart = cart[p.id] || 0;
  const room = Math.max(0, p.stock - inCart);
  const related = data.products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3);
  const off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

  return (
    <div className="space-y-8">
      <button onClick={() => go("shop")} className="inline-flex items-center gap-1.5 cd-12 font-semibold text-blue-700 hover:text-blue-900">
        <ArrowLeft size={14} /> All products
      </button>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-blue-50">
          <div className="aspect-video w-full"><ProductArt p={p} /></div>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <Badge>{p.category}</Badge>
            <Badge tone={st.tone}>{st.label}</Badge>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{p.name}</h1>
          <p className="cd-mono cd-12 mt-1 uppercase tracking-wider text-slate-400">{p.sku} · {p.detail}</p>

          <div className="mt-5 flex items-end gap-3">
            <p className="cd-mono cd-num text-3xl font-bold text-slate-900">{money(p.price)}</p>
            {off > 0 ? (
              <>
                <p className="cd-mono cd-num text-slate-400 line-through">{money(p.mrp)}</p>
                <p className="cd-mono cd-12 font-bold text-blue-700">{off}% off</p>
              </>
            ) : null}
          </div>
          <p className="cd-mono cd-11 text-slate-400">inclusive of GST at checkout</p>

          <p className="mt-5 text-slate-600">{p.blurb}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-md border border-slate-200">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="One fewer" className="px-3 py-2 text-slate-500 hover:text-blue-700">
                <Minus size={15} />
              </button>
              <span className="cd-mono w-10 text-center font-bold text-slate-900">{qty}</span>
              <button onClick={() => setQty(Math.min(Math.max(1, room), qty + 1))} disabled={qty >= room} aria-label="One more" className="px-3 py-2 text-slate-500 hover:text-blue-700 disabled:text-slate-200">
                <Plus size={15} />
              </button>
            </div>
            <Primary disabled={out || room === 0} onClick={() => add(p.id, qty)}>
              <ShoppingCart size={15} /> {out ? "Sold out" : room === 0 ? "All stock is in your cart" : "Add to cart"}
            </Primary>
            {inCart > 0 ? (
              <Ghost onClick={() => go("cart")}>{inCart} in cart · open it</Ghost>
            ) : null}
          </div>

          <dl className="cd-mono mt-6 space-y-1 cd-12 text-slate-500">
            <div className="flex justify-between border-t border-slate-100 py-2"><dt>Freight</dt><dd>free above {money(data.settings.freeShippingAbove)}</dd></div>
            <div className="flex justify-between border-t border-slate-100 py-2"><dt>On hand</dt><dd>{p.stock} units</dd></div>
            <div className="flex justify-between border-t border-slate-100 py-2"><dt>Codes</dt><dd>coupons and gift cards apply at checkout</dd></div>
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <div>
          <Eyebrow className="mb-3">More in {p.category}</Eyebrow>
          <div className="grid gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <button key={r.id} onClick={() => { go("product", r.id); setQty(1); }} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left hover:border-blue-300">
                <Thumb p={r} className="h-12 w-16" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{r.name}</p>
                  <p className="cd-mono cd-num cd-12 text-slate-500">{money(r.price)}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------- cart ---------------------------- */

function Cart({ data, cart, setCart, go }) {
  const order = useMemo(() => computeOrder(data, cart, [], [], "std"), [data, cart]);
  const count = order.items.reduce((n, i) => n + i.qty, 0);

  const qty = (id, delta) => {
    const p = data.products.find((x) => x.id === id);
    const next = { ...cart };
    const want = (next[id] || 0) + delta;
    if (want < 1) delete next[id];
    else next[id] = p ? Math.min(want, p.stock) : want;
    setCart(next);
  };
  const remove = (id) => {
    const next = { ...cart };
    delete next[id];
    setCart(next);
  };

  if (order.items.length === 0) {
    return (
      <Empty
        icon={ShoppingCart}
        title="Your cart is empty"
        body="Add something and the coupon fields open up at checkout."
        action={<Primary onClick={() => go("shop")}><Store size={15} /> Browse products</Primary>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Eyebrow>Cart</Eyebrow>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {count} {count === 1 ? "item" : "items"} ready
          </h1>
        </div>
        <Ghost onClick={() => setCart({})}><Trash2 size={14} /> Empty the cart</Ghost>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <CartLines items={order.items} onQty={qty} onRemove={remove} onOpen={(id) => go("product", id)} />
        </Card>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <Eyebrow>Order value</Eyebrow>
            <div className="cd-dash-top mt-3 pt-3">
              <Row label="Goods" note={count + " units"} value={order.subtotal} />
              <Row label="At list price" value={order.mrpTotal} muted />
            </div>
            <div className="cd-dash-top mt-2 flex items-baseline justify-between pt-3">
              <p className="cd-mono text-sm font-bold uppercase tracking-wider text-blue-900">Subtotal</p>
              <p className="cd-mono cd-num text-2xl font-bold text-blue-900">{money(order.subtotal)}</p>
            </div>
            <p className="cd-mono cd-11 mt-2 text-slate-400">
              Freight, GST, coupons and gift cards come next
            </p>
            <Primary className="mt-4 w-full" onClick={() => go("checkout")}>
              <Ticket size={15} /> Checkout
            </Primary>
            <Ghost className="mt-2 w-full" onClick={() => go("shop")}>Keep shopping</Ghost>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- checkout ---------------------------- */

function Checkout({ data, cart, setCart, buyer, setBuyer, applied, setApplied, gifts, setGifts, ship, setShip, onPlace, go, toast }) {
  const [couponInput, setCouponInput] = useState("");
  const [giftInput, setGiftInput] = useState("");
  const [result, setResult] = useState(null);

  const order = useMemo(() => computeOrder(data, cart, applied, gifts, ship), [data, cart, applied, gifts, ship]);
  const issues = stockIssues(data, cart);
  const ctx = {
    data,
    appliedCodes: applied,
    appliedGifts: gifts,
    customer: buyer.email.trim().toLowerCase(),
    subtotal: order.subtotal,
    remaining: order.goods,
    shippingCost: order.shippingCost,
    payable: order.payable
  };

  const missing = !buyer.email.trim() || !buyer.name.trim() || !buyer.line1.trim() || !buyer.city.trim() || !buyer.pin.trim();

  /* A code that passed when it went on can stop qualifying: the cart shrinks
     below the minimum, or admin expires it while the tab is open. Re-check
     every applied code against the cart as it stands now. */
  const staleCoupons = applied.filter((code) => {
    const c = data.coupons.find((x) => x.code === code);
    if (!c) return true;
    if (couponState(c).tone !== "live") return true;
    if (order.subtotal < (c.minOrder || 0)) return true;
    if (c.kind === "shipping" && order.shippingBase === 0) return true;
    return false;
  });
  const staleGifts = gifts.filter((code) => {
    const g = data.giftCards.find((x) => x.code === code);
    return !g || giftState(g).tone !== "live";
  });
  const stale = [...staleCoupons, ...staleGifts];
  const dropStale = () => {
    setApplied(applied.filter((c) => !staleCoupons.includes(c)));
    setGifts(gifts.filter((c) => !staleGifts.includes(c)));
    setResult(null);
    toast(stale.length + (stale.length === 1 ? " code removed" : " codes removed"));
  };

  const applyCoupon = () => {
    const r = checkCoupon(couponInput, ctx);
    setResult({ ...r, label: "coupon " + (couponInput.trim().toUpperCase() || "—") });
    if (r.ok) {
      setApplied([...applied, r.coupon.code]);
      setCouponInput("");
      toast(r.coupon.code + " applied");
    }
  };

  const applyGift = () => {
    const r = checkGift(giftInput, ctx);
    setResult({ ...r, label: "gift card " + (giftInput.trim().toUpperCase() || "—") });
    if (r.ok) {
      setGifts([...gifts, r.gift.code]);
      setGiftInput("");
      toast(r.gift.code + " applied");
    }
  };

  const qty = (id, delta) => {
    const p = data.products.find((x) => x.id === id);
    const next = { ...cart };
    const want = (next[id] || 0) + delta;
    if (want < 1) delete next[id];
    else next[id] = p ? Math.min(want, p.stock) : want;
    setCart(next);
  };

  const setB = (k) => (e) => setBuyer({ ...buyer, [k]: e.target.value });

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div>
          <Eyebrow>Checkout</Eyebrow>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Delivery, then codes</h1>
        </div>

        {issues.length > 0 && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-700" />
              <p className="text-sm font-bold text-amber-900">Stock changed while you shopped</p>
            </div>
            <ul className="cd-mono mt-2 space-y-0.5 cd-12 text-amber-900">
              {issues.map((i) => (
                <li key={i.id}>{i.name} — you want {i.want}, only {i.have} on hand</li>
              ))}
            </ul>
            <Ghost className="mt-3" onClick={() => go("cart")}>Fix the cart</Ghost>
          </div>
        )}

        {stale.length > 0 && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-rose-700" />
              <p className="text-sm font-bold text-rose-900">
                {stale.length === 1 ? "A code no longer qualifies" : "Some codes no longer qualify"}
              </p>
            </div>
            <p className="cd-mono cd-12 mt-1 text-rose-800">
              {stale.join(", ")} — the cart or the code changed after it went on.
            </p>
            <Ghost className="mt-3" onClick={dropStale}>Remove them</Ghost>
          </div>
        )}

        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <Eyebrow>Cart</Eyebrow>
            {order.items.length > 0 ? (
              <button onClick={() => go("cart")} className="cd-mono cd-11 uppercase tracking-wider text-blue-700 hover:text-blue-900">
                Open cart
              </button>
            ) : null}
          </div>
          {order.items.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-slate-500">The cart is empty.</p>
              <Ghost className="mt-3" onClick={() => go("shop")}><Store size={14} /> Browse products</Ghost>
            </div>
          ) : (
            <CartLines items={order.items} onQty={qty} onOpen={(id) => go("product", id)} />
          )}
        </Card>

        <Card className="p-5">
          <Eyebrow className="mb-4">Deliver to</Eyebrow>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><input className={inputCls} value={buyer.name} onChange={setB("name")} placeholder="Ravi Dwivedi" /></Field>
            <Field label="Email" hint="Per-customer coupon limits count against this address.">
              <input className={inputCls} value={buyer.email} onChange={setB("email")} placeholder="you@example.in" />
            </Field>
            <Field label="Phone"><input className={inputCls} value={buyer.phone} onChange={setB("phone")} placeholder="98xxxxxxxx" /></Field>
            <Field label="PIN code"><input className={inputCls} value={buyer.pin} onChange={setB("pin")} placeholder="201301" /></Field>
            <div className="sm:col-span-2">
              <Field label="Address"><input className={inputCls} value={buyer.line1} onChange={setB("line1")} placeholder="Flat, street, landmark" /></Field>
            </div>
            <Field label="City"><input className={inputCls} value={buyer.city} onChange={setB("city")} placeholder="Noida" /></Field>
            <Field label="State"><input className={inputCls} value={buyer.state} onChange={setB("state")} placeholder="Uttar Pradesh" /></Field>
          </div>
        </Card>

        <Card className="p-5">
          <Eyebrow className="mb-4">Freight</Eyebrow>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.settings.shipping.map((m) => {
              const chosen = ship === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setShip(m.id)}
                  className={"flex items-center justify-between gap-3 rounded-md border p-3 text-left transition-colors " + (chosen ? "border-blue-700 bg-blue-50" : "border-slate-200 bg-white hover:border-blue-300")}
                >
                  <span className="flex items-center gap-2">
                    <Truck size={16} className={chosen ? "text-blue-700" : "text-slate-400"} />
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">{m.name}</span>
                      <span className="cd-mono cd-11 text-slate-500">{m.days}</span>
                    </span>
                  </span>
                  <span className="cd-mono cd-num text-sm font-bold text-slate-900">{money(m.price)}</span>
                </button>
              );
            })}
          </div>
          <p className="cd-mono cd-11 mt-3 text-slate-400">
            {order.shippingWaived ? "Freight waived on this order — " + order.shippingNote : "Free above " + money(data.settings.freeShippingAbove) + ", or with a freight coupon"}
          </p>
        </Card>

        <Card className="p-5">
          <Eyebrow className="mb-4">Coupon code</Eyebrow>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className={inputCls + " cd-mono cd-code uppercase"}
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
              placeholder="SAVE10"
            />
            <Primary onClick={applyCoupon} disabled={!couponInput.trim()} className="sm:w-32">
              <Ticket size={15} /> Apply
            </Primary>
          </div>
          {applied.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {applied.map((code) => (
                <span key={code} className="cd-mono flex items-center gap-2 rounded bg-blue-50 px-2.5 py-1 cd-12 font-bold text-blue-800 ring-1 ring-blue-200">
                  {code}
                  <button onClick={() => { setApplied(applied.filter((x) => x !== code)); setResult(null); }} aria-label={"Remove " + code}>
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="cd-dash-top mt-5 pt-5">
            <Eyebrow className="mb-4">Gift card</Eyebrow>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className={inputCls + " cd-mono cd-code uppercase"}
                value={giftInput}
                onChange={(e) => setGiftInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applyGift()}
                placeholder="GIFT-A1B2-1000"
              />
              <Primary onClick={applyGift} disabled={!giftInput.trim()} className="sm:w-32">
                <Gift size={15} /> Redeem
              </Primary>
            </div>
            {gifts.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {gifts.map((code) => (
                  <span key={code} className="cd-mono flex items-center gap-2 rounded bg-blue-50 px-2.5 py-1 cd-12 font-bold text-blue-800 ring-1 ring-blue-200">
                    {code}
                    <button onClick={() => { setGifts(gifts.filter((x) => x !== code)); setResult(null); }} aria-label={"Remove " + code}>
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Trace result={result} onClose={() => setResult(null)} />
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <Receipt
          order={order}
          footer={
            <div className="mt-5">
              <Primary className="w-full" disabled={order.items.length === 0 || missing || issues.length > 0 || stale.length > 0} onClick={() => onPlace(order)}>
                <ShoppingCart size={15} /> Place order
              </Primary>
              <p className="cd-mono cd-11 mt-2 text-center text-slate-400">
                {order.items.length === 0
                  ? "Add something to the cart first"
                  : issues.length > 0
                    ? "Fix the stock warning to continue"
                    : stale.length > 0
                      ? "Clear the codes that stopped qualifying"
                      : missing
                        ? "Name, email and address are needed"
                        : "Placing the order moves stock and redeems the codes"}
              </p>
            </div>
          }
        />
      </div>
    </div>
  );
}

/* ---------------------------- confirmation ---------------------------- */

function Placed({ order, go }) {
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-white">
          <Check size={18} strokeWidth={3} />
        </span>
        <div>
          <p className="font-bold text-slate-900">Order placed</p>
          <p className="cd-mono cd-11 text-slate-500">{order.id} · {order.customer}</p>
        </div>
      </div>

      <Card className="p-5">
        <Eyebrow className="mb-3">Where it is</Eyebrow>
        <StatusRail order={order} />
        <div className="cd-dash-top flex items-start gap-2 pt-3">
          <MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />
          <p className="cd-mono cd-12 text-slate-600">
            {order.address.name}, {order.address.line1}, {order.address.city} {order.address.pin}
            <span className="block text-slate-400">{order.shipping.name} · {order.shipping.days}</span>
          </p>
        </div>
      </Card>

      <Receipt order={order} title={"Paid · " + order.id} />

      <div className="flex gap-2">
        <Primary className="flex-1" onClick={() => go("shop")}>Keep shopping</Primary>
        <Ghost className="flex-1" onClick={() => go("orders")}>Track orders</Ghost>
      </div>
    </div>
  );
}

/* ---------------------------- order tracking ---------------------------- */

function Orders({ data, email, setEmail, go }) {
  const key = email.trim().toLowerCase();
  const mine = data.orders.filter((o) => o.customer === key).slice().reverse();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Eyebrow>Your orders</Eyebrow>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Track an order</h1>
      </div>

      <Card className="p-5">
        <Field label="Email used at checkout">
          <input className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.in" />
        </Field>
      </Card>

      {mine.length === 0 ? (
        <Empty
          icon={Package}
          title="No orders on that email"
          body="Place one from the catalogue and it shows up here with a status rail."
          action={<Primary onClick={() => go("shop")}><Store size={15} /> Browse products</Primary>}
        />
      ) : (
        mine.map((o) => (
          <Card key={o.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="cd-mono font-bold text-slate-900">{o.id}</p>
                <p className="cd-mono cd-11 text-slate-500">{stamp(o.at)} · {o.items.length} {o.items.length === 1 ? "line" : "lines"}</p>
              </div>
              <div className="text-right">
                <p className="cd-mono cd-num text-lg font-bold text-slate-900">{money(o.due)}</p>
                <Badge tone={o.status === "Cancelled" ? "gone" : o.status === "Delivered" ? "live" : "wait"}>{o.status}</Badge>
              </div>
            </div>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div><StatusRail order={o} /></div>
              <div>
                {o.items.map((i) => (
                  <div key={i.id} className="flex items-baseline justify-between gap-2 border-b border-slate-100 py-1.5">
                    <p className="cd-mono cd-12 truncate text-slate-700">{i.qty} × {i.name}</p>
                    <p className="cd-mono cd-num cd-12 shrink-0 text-slate-500">{money(i.line)}</p>
                  </div>
                ))}
                {(o.couponLines.length > 0 || o.giftLines.length > 0) && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {[...o.couponLines.map((l) => l.code), ...o.giftLines.map((l) => l.code)].map((code) => (
                      <span key={code} className="cd-mono rounded bg-blue-50 px-1.5 py-0.5 cd-11 font-bold text-blue-800">{code}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

/* ---------------------------- admin ---------------------------- */

const emptyCoupon = { code: "", title: "", kind: "percent", value: "10", maxDiscount: "", minOrder: "", startsAt: "", expiresAt: "", totalLimit: "", perUserLimit: "", stackable: true, active: true };
const emptyGift = { code: "", issuedTo: "", initialBalance: "1000", mode: "partial", expiresAt: "", active: true };
const emptyProduct = { name: "", sku: "", category: "Desk", detail: "", price: "1999", mrp: "2499", stock: "10", image: "", art: "hub", blurb: "" };

const num = (v) => (String(v).trim() === "" ? null : Number(v));

function CouponEditor({ draft, setDraft, onSave, onCancel }) {
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const isShip = draft.kind === "shipping";
  return (
    <Card className="border-blue-200 bg-blue-50 p-5">
      <Eyebrow className="mb-4">{draft.id ? "Edit coupon" : "New coupon"}</Eyebrow>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Code"><input className={inputCls + " cd-mono uppercase"} value={draft.code} onChange={set("code")} placeholder="SAVE10" /></Field>
        <Field label="Description"><input className={inputCls} value={draft.title} onChange={set("title")} placeholder="Stacks with others" /></Field>
        <Field label="Discount type">
          <select className={inputCls} value={draft.kind} onChange={set("kind")}>
            <option value="percent">Percent off goods</option>
            <option value="flat">Flat amount off goods</option>
            <option value="shipping">Free freight</option>
          </select>
        </Field>
        <Field label={isShip ? "Not used" : draft.kind === "percent" ? "Percent" : "Amount ₹"}>
          <input className={inputCls} type="number" value={draft.value} onChange={set("value")} disabled={isShip} />
        </Field>
        <Field label="Discount cap ₹" hint="Percent coupons only. Blank = no cap.">
          <input className={inputCls} type="number" value={draft.maxDiscount} onChange={set("maxDiscount")} placeholder="no cap" disabled={draft.kind !== "percent"} />
        </Field>
        <Field label="Minimum order ₹" hint="Blank = no minimum.">
          <input className={inputCls} type="number" value={draft.minOrder} onChange={set("minOrder")} placeholder="none" />
        </Field>
        <Field label="Starts on" hint="Blank = live immediately."><input className={inputCls} type="date" value={draft.startsAt} onChange={set("startsAt")} /></Field>
        <Field label="Expires on" hint="Blank = never expires."><input className={inputCls} type="date" value={draft.expiresAt} onChange={set("expiresAt")} /></Field>
        <Field label="Total redemptions" hint="1 = one redemption ever. Blank = unlimited.">
          <input className={inputCls} type="number" value={draft.totalLimit} onChange={set("totalLimit")} placeholder="unlimited" />
        </Field>
        <Field label="Per customer" hint="1 = one per customer. Blank = unlimited.">
          <input className={inputCls} type="number" value={draft.perUserLimit} onChange={set("perUserLimit")} placeholder="unlimited" />
        </Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 cd-check" checked={draft.stackable} onChange={set("stackable")} />
          Combines with other coupons
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 cd-check" checked={draft.active} onChange={set("active")} />
          Switched on
        </label>
      </div>
      <div className="mt-5 flex gap-2">
        <Primary onClick={onSave} disabled={!draft.code.trim()}><Save size={14} /> Save coupon</Primary>
        <Ghost onClick={onCancel}>Cancel</Ghost>
      </div>
    </Card>
  );
}

function GiftEditor({ draft, setDraft, onSave, onCancel }) {
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  return (
    <Card className="border-blue-200 bg-blue-50 p-5">
      <Eyebrow className="mb-4">{draft.id ? "Edit gift card" : "Issue gift card"}</Eyebrow>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Code" hint="Leave blank to generate one.">
          <input className={inputCls + " cd-mono uppercase"} value={draft.code} onChange={set("code")} placeholder="GIFT-XXXX-1000" />
        </Field>
        <Field label="Issued for"><input className={inputCls} value={draft.issuedTo} onChange={set("issuedTo")} placeholder="Diwali giveaway" /></Field>
        <Field label={draft.id ? "Balance ₹" : "Loaded value ₹"}>
          <input className={inputCls} type="number" value={draft.initialBalance} onChange={set("initialBalance")} />
        </Field>
        <Field label="Redemption" hint="Part payments spend the balance across orders.">
          <select className={inputCls} value={draft.mode} onChange={set("mode")}>
            <option value="partial">Part payments allowed</option>
            <option value="full">Whole balance in one go</option>
          </select>
        </Field>
        <Field label="Expires on" hint="Blank = never expires."><input className={inputCls} type="date" value={draft.expiresAt} onChange={set("expiresAt")} /></Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 cd-check" checked={draft.active} onChange={set("active")} />
          Active
        </label>
      </div>
      <div className="mt-5 flex gap-2">
        <Primary onClick={onSave}><Save size={14} /> Save gift card</Primary>
        <Ghost onClick={onCancel}>Cancel</Ghost>
      </div>
    </Card>
  );
}

function ProductEditor({ draft, setDraft, categories, onSave, onCancel }) {
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.value });
  return (
    <Card className="border-blue-200 bg-blue-50 p-5">
      <Eyebrow className="mb-4">{draft.id ? "Edit product" : "New product"}</Eyebrow>
      <div className="grid gap-5 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <p className="mb-1 cd-11 font-semibold uppercase tracking-wider text-slate-500">Cover</p>
          <div className="aspect-video w-full overflow-hidden rounded-md border border-blue-200 bg-white">
            <ProductArt p={{ ...draft, name: draft.name || "Cover preview" }} />
          </div>
          <p className="cd-mono cd-11 mt-1 text-slate-400">
            {draft.image ? "Photo URL, cover art if it fails to load" : "Generated cover art"}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
          <Field label="Product name"><input className={inputCls} value={draft.name} onChange={set("name")} placeholder="Bracket 65 mechanical keyboard" /></Field>
          <Field label="SKU"><input className={inputCls + " cd-mono uppercase"} value={draft.sku} onChange={set("sku")} placeholder="KB-65-BLU" /></Field>
          <Field label="Category">
            <select className={inputCls} value={draft.category} onChange={set("category")}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Spec line"><input className={inputCls} value={draft.detail} onChange={set("detail")} placeholder="hot-swap · linear" /></Field>
          <Field label="Selling price ₹"><input className={inputCls} type="number" value={draft.price} onChange={set("price")} /></Field>
          <Field label="List price ₹" hint="Shown struck through when higher."><input className={inputCls} type="number" value={draft.mrp} onChange={set("mrp")} /></Field>
          <Field label="Stock on hand"><input className={inputCls} type="number" value={draft.stock} onChange={set("stock")} /></Field>
          <Field label="Cover art" hint="Used when no photo URL is set.">
            <select className={inputCls} value={draft.art} onChange={set("art")}>
              {ART_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Photo URL" hint="Optional. Stored in the JSON as products[].image."><input className={inputCls} value={draft.image} onChange={set("image")} placeholder="https://…/product.jpg" /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Description"><textarea className={inputCls + " h-20"} value={draft.blurb} onChange={set("blurb")} placeholder="What it is, in a sentence or two." /></Field>
          </div>
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <Primary onClick={onSave} disabled={!draft.name.trim()}><Save size={14} /> Save product</Primary>
        <Ghost onClick={onCancel}>Cancel</Ghost>
      </div>
    </Card>
  );
}

const Kpi = ({ label, value, note }) => (
  <Card className="p-4">
    <p className="cd-11 font-semibold uppercase tracking-wider text-slate-500">{label}</p>
    <p className="cd-mono cd-num mt-1 text-2xl font-bold text-slate-900">{value}</p>
    {note ? <p className="cd-mono cd-11 text-slate-400">{note}</p> : null}
  </Card>
);

function Dashboard({ data, go }) {
  const live = data.orders.filter((o) => o.status !== "Cancelled");
  const revenue = live.reduce((s, o) => s + o.due, 0);
  const discount = live.reduce((s, o) => s + o.couponLines.reduce((x, l) => x + l.amount, 0), 0);
  const giftUsed = live.reduce((s, o) => s + o.giftLines.reduce((x, l) => x + l.applied, 0), 0);
  const liability = data.giftCards.reduce((s, g) => s + g.balance, 0);
  const units = live.reduce((s, o) => s + o.items.reduce((x, i) => x + i.qty, 0), 0);
  const low = data.products.filter((p) => p.stock <= 3);

  const top = {};
  live.forEach((o) => o.items.forEach((i) => { top[i.name] = (top[i.name] || 0) + i.qty; }));
  const ranked = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const peak = ranked.length ? ranked[0][1] : 1;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Revenue collected" value={money(revenue)} note={live.length + " orders, cancellations excluded"} />
        <Kpi label="Average order" value={money(live.length ? revenue / live.length : 0)} note={units + " units shipped"} />
        <Kpi label="Given away in coupons" value={money(discount)} note={money(giftUsed) + " paid by gift card"} />
        <Kpi label="Gift card liability" value={money(liability)} note="unspent balances still owed" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <Eyebrow className="mb-4">Units by product</Eyebrow>
          {ranked.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No orders yet. Place one from the storefront.</p>
          ) : (
            <div className="space-y-2.5">
              {ranked.map(([name, qty]) => (
                <div key={name}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="cd-mono cd-12 truncate text-slate-700">{name}</p>
                    <p className="cd-mono cd-num cd-12 font-bold text-slate-900">{qty}</p>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-blue-600" style={{ width: Math.round((qty / peak) * 100) + "%" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <Eyebrow>Running low</Eyebrow>
            <button onClick={() => go("catalogue")} className="cd-mono cd-11 uppercase tracking-wider text-blue-700 hover:text-blue-900">Open catalogue</button>
          </div>
          {low.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">Every product has more than three units on hand.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {low.map((p) => (
                <div key={p.id} className="flex items-center gap-3 py-2.5">
                  <Thumb p={p} className="h-10 w-14" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="cd-mono cd-11 text-slate-400">{p.sku}</p>
                  </div>
                  <Badge tone={stockState(p).tone}>{stockState(p).label}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Admin({ data, setData, saveState, resetAll, toast }) {
  const [pw, setPw] = useState("");
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("dashboard");
  const [cDraft, setCDraft] = useState(null);
  const [gDraft, setGDraft] = useState(null);
  const [pDraft, setPDraft] = useState(null);
  const [raw, setRaw] = useState("");

  useEffect(() => {
    if (tab === "json") setRaw(JSON.stringify(data, null, 2));
  }, [tab, data]);

  const tryLogin = () => {
    if (pw === ADMIN_PASSWORD) {
      setOpen(true);
      setErr("");
      setPw("");
    } else {
      setErr("That password does not match. It is hardcoded as " + ADMIN_PASSWORD + " in this demo.");
    }
  };

  if (!open) {
    return (
      <div className="mx-auto max-w-sm pt-6">
        <Card className="p-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-700 text-white"><Lock size={17} /></span>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">Admin sign in</h1>
          <p className="mt-1 text-sm text-slate-500">The password is hardcoded for this demo.</p>
          <div className="mt-5 space-y-3">
            <Field label="Password">
              <input className={inputCls} type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && tryLogin()} placeholder="admin123" />
            </Field>
            {err ? <p className="cd-13 font-medium text-rose-700">{err}</p> : null}
            <Primary className="w-full" onClick={tryLogin}><ShieldCheck size={15} /> Sign in</Primary>
          </div>
        </Card>
      </div>
    );
  }

  const writeCoupons = (list) => setData({ ...data, coupons: list });
  const writeGifts = (list) => setData({ ...data, giftCards: list });
  const writeProducts = (list) => setData({ ...data, products: list });

  const saveCoupon = () => {
    const d = cDraft;
    const record = {
      id: d.id || uid("c"),
      code: d.code.trim().toUpperCase(),
      title: d.title.trim() || "Coupon",
      kind: d.kind,
      value: d.kind === "shipping" ? 0 : Number(d.value) || 0,
      maxDiscount: d.kind === "percent" ? num(d.maxDiscount) : null,
      minOrder: num(d.minOrder) || 0,
      startsAt: d.startsAt || null,
      expiresAt: d.expiresAt || null,
      totalLimit: num(d.totalLimit),
      perUserLimit: num(d.perUserLimit),
      stackable: !!d.stackable,
      active: !!d.active,
      usedCount: d.usedCount || 0,
      usedBy: d.usedBy || {}
    };
    if (data.coupons.find((c) => c.code === record.code && c.id !== record.id)) {
      toast(record.code + " already exists");
      return;
    }
    writeCoupons(d.id ? data.coupons.map((c) => (c.id === d.id ? record : c)) : [...data.coupons, record]);
    setCDraft(null);
    toast(record.code + " saved");
  };

  const saveGift = () => {
    const d = gDraft;
    const amount = Number(d.initialBalance) || 0;
    const code = (d.code.trim() || "GIFT-" + Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + String(amount).padStart(4, "0")).toUpperCase();
    const existing = d.id ? data.giftCards.find((g) => g.id === d.id) : null;
    const record = {
      id: d.id || uid("g"),
      code,
      issuedTo: d.issuedTo.trim() || "Gift card",
      initialBalance: existing ? Math.max(existing.initialBalance, amount) : amount,
      balance: amount,
      mode: d.mode,
      expiresAt: d.expiresAt || null,
      active: !!d.active,
      txns: existing ? existing.txns : []
    };
    writeGifts(d.id ? data.giftCards.map((g) => (g.id === d.id ? record : g)) : [...data.giftCards, record]);
    setGDraft(null);
    toast(record.code + " saved");
  };

  const saveProduct = () => {
    const d = pDraft;
    const record = {
      id: d.id || uid("p"),
      sku: (d.sku.trim() || "SKU-" + Math.random().toString(36).slice(2, 6)).toUpperCase(),
      name: d.name.trim(),
      category: d.category,
      detail: d.detail.trim() || "—",
      price: Number(d.price) || 0,
      mrp: Number(d.mrp) || Number(d.price) || 0,
      stock: Math.max(0, Number(d.stock) || 0),
      image: d.image.trim(),
      art: d.art || "hub",
      blurb: d.blurb.trim()
    };
    writeProducts(d.id ? data.products.map((x) => (x.id === d.id ? record : x)) : [...data.products, record]);
    setPDraft(null);
    toast(record.name + " saved");
  };

  const bumpStock = (id, delta) =>
    writeProducts(data.products.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)));

  const advance = (id) => {
    const next = clone(data);
    const o = next.orders.find((x) => x.id === id);
    const i = STAGES.indexOf(o.status);
    if (i < 0 || i >= STAGES.length - 1) return;
    o.status = STAGES[i + 1];
    o.history.push({ status: o.status, at: new Date().toISOString() });
    setData(next);
    toast(o.id + " marked " + o.status);
  };

  const cancelOrder = (id) => {
    const next = clone(data);
    const o = next.orders.find((x) => x.id === id);
    if (!o || o.status === "Cancelled") return;
    o.items.forEach((i) => {
      const p = next.products.find((x) => x.id === i.id);
      if (p) p.stock += i.qty;
    });
    o.couponLines.forEach((l) => {
      const c = next.coupons.find((x) => x.code === l.code);
      if (!c) return;
      c.usedCount = Math.max(0, (c.usedCount || 0) - 1);
      if (c.usedBy && c.usedBy[o.customer]) c.usedBy[o.customer] = Math.max(0, c.usedBy[o.customer] - 1);
    });
    o.giftLines.forEach((l) => {
      const g = next.giftCards.find((x) => x.code === l.code);
      if (!g) return;
      g.balance += l.spent;
      g.txns = g.txns.filter((t) => t.orderId !== o.id);
    });
    o.status = "Cancelled";
    o.history.push({ status: "Cancelled", at: new Date().toISOString() });
    setData(next);
    toast(o.id + " cancelled · stock and codes released");
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "bracket-store-data.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const loadRaw = () => {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.products || !parsed.coupons || !parsed.giftCards || !parsed.settings) throw new Error("missing keys");
      setData(migrate(parsed));
      toast("JSON loaded");
    } catch (e) {
      toast("That is not valid Bracket Store JSON");
    }
  };

  const tabs = [
    ["dashboard", "Dashboard", null],
    ["catalogue", "Catalogue", data.products.length],
    ["coupons", "Coupons", data.coupons.length],
    ["gifts", "Gift cards", data.giftCards.length],
    ["orders", "Orders", data.orders.length],
    ["json", "JSON", null]
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Admin</Eyebrow>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Store desk</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="cd-mono cd-11 text-slate-400">{saveState}</span>
          <Ghost onClick={resetAll}><RotateCcw size={14} /> Reset demo data</Ghost>
          <Ghost onClick={() => setOpen(false)}>Sign out</Ghost>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-slate-200">
        {tabs.map(([k, label, count]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={"-mb-px border-b-2 px-3 py-2 text-sm font-semibold transition-colors " + (tab === k ? "border-blue-700 text-blue-800" : "border-transparent text-slate-500 hover:text-slate-800")}
          >
            {label}
            {count != null ? <span className="cd-mono ml-1.5 cd-11 text-slate-400">{count}</span> : null}
          </button>
        ))}
      </div>

      {tab === "dashboard" && <Dashboard data={data} go={setTab} />}

      {tab === "catalogue" && (
        <div className="space-y-4">
          {pDraft ? (
            <ProductEditor draft={pDraft} setDraft={setPDraft} categories={data.categories} onSave={saveProduct} onCancel={() => setPDraft(null)} />
          ) : (
            <Primary onClick={() => setPDraft({ ...emptyProduct })}><Plus size={15} /> New product</Primary>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.products.map((pr) => (
              <Card key={pr.id} className="overflow-hidden">
                <div className="relative aspect-video w-full border-b border-slate-100 bg-blue-50">
                  <ProductArt p={pr} />
                  {!pr.image ? (
                    <span className="cd-mono absolute left-2 top-2 flex items-center gap-1 rounded bg-white px-1.5 py-0.5 cd-11 font-bold text-slate-500">
                      <ImageOff size={11} /> cover art
                    </span>
                  ) : null}
                  <span className="absolute right-2 top-2"><Badge tone={stockState(pr).tone}>{stockState(pr).label}</Badge></span>
                </div>
                <div className="p-4">
                  <p className="font-semibold text-slate-900">{pr.name}</p>
                  <p className="cd-mono cd-11 uppercase tracking-wider text-slate-400">{pr.sku} · {pr.category}</p>
                  <div className="mt-2 flex items-end justify-between">
                    <div>
                      <p className="cd-mono cd-num text-lg font-bold text-slate-900">{money(pr.price)}</p>
                      {pr.mrp > pr.price ? <p className="cd-mono cd-11 text-slate-400 line-through">{money(pr.mrp)}</p> : null}
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => bumpStock(pr.id, -1)} aria-label="One fewer in stock" className="rounded border border-slate-200 px-1.5 py-1 text-slate-500 hover:text-blue-700"><Minus size={12} /></button>
                      <span className="cd-mono cd-num w-10 text-center cd-12 font-bold text-slate-900">{pr.stock}</span>
                      <button onClick={() => bumpStock(pr.id, 1)} aria-label="One more in stock" className="rounded border border-slate-200 px-1.5 py-1 text-slate-500 hover:text-blue-700"><Plus size={12} /></button>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-1">
                    <Ghost className="px-2 py-1 cd-12" onClick={() => setPDraft({ ...pr, price: String(pr.price), mrp: String(pr.mrp), stock: String(pr.stock), image: pr.image || "", blurb: pr.blurb || "" })}>Edit</Ghost>
                    <Ghost className="px-2 py-1 cd-12 hover:border-rose-300 hover:text-rose-700" onClick={() => writeProducts(data.products.filter((x) => x.id !== pr.id))}><Trash2 size={13} /></Ghost>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "coupons" && (
        <div className="space-y-4">
          {cDraft ? (
            <CouponEditor draft={cDraft} setDraft={setCDraft} onSave={saveCoupon} onCancel={() => setCDraft(null)} />
          ) : (
            <Primary onClick={() => setCDraft({ ...emptyCoupon })}><Plus size={15} /> New coupon</Primary>
          )}

          <Card className="overflow-x-auto">
            <table className="w-full cd-wide text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 cd-11 uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Discount</th>
                  <th className="px-4 py-3 font-semibold">Window</th>
                  <th className="px-4 py-3 font-semibold">Limits</th>
                  <th className="px-4 py-3 font-semibold">Claimed</th>
                  <th className="px-4 py-3 font-semibold">State</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.coupons.map((c) => {
                  const st = couponState(c);
                  return (
                    <tr key={c.id} className="align-top">
                      <td className="px-4 py-3">
                        <p className="cd-mono cd-code font-bold text-blue-800">{c.code}</p>
                        <p className="cd-12 text-slate-500">{c.title}</p>
                      </td>
                      <td className="cd-mono px-4 py-3 cd-13 text-slate-700">
                        {c.kind === "shipping" ? "free freight" : c.kind === "percent" ? c.value + "%" : money(c.value)}
                        {c.maxDiscount != null && c.kind === "percent" ? <span className="text-slate-400"> ≤{money(c.maxDiscount)}</span> : null}
                        <p className="cd-11 text-slate-400">min {c.minOrder ? money(c.minOrder) : "—"}</p>
                      </td>
                      <td className="cd-mono px-4 py-3 cd-12 text-slate-600">
                        {dateText(c.startsAt)} <span className="text-slate-300">→</span> {dateText(c.expiresAt)}
                      </td>
                      <td className="cd-mono px-4 py-3 cd-12 text-slate-600">
                        <p>total {c.totalLimit != null ? c.totalLimit : "∞"}</p>
                        <p>per customer {c.perUserLimit != null ? c.perUserLimit : "∞"}</p>
                        <p className={c.stackable ? "text-slate-400" : "font-bold text-rose-600"}>{c.stackable ? "combines" : "solo only"}</p>
                      </td>
                      <td className="cd-mono cd-num px-4 py-3 cd-13 font-bold text-slate-900">{c.usedCount}</td>
                      <td className="px-4 py-3"><Badge tone={st.tone}>{st.label}</Badge></td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Ghost className="px-2 py-1 cd-12" onClick={() => writeCoupons(data.coupons.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x)))}>
                            {c.active ? "Turn off" : "Turn on"}
                          </Ghost>
                          <Ghost className="px-2 py-1 cd-12" onClick={() => writeCoupons(data.coupons.map((x) => (x.id === c.id ? { ...x, usedCount: 0, usedBy: {} } : x)))}>
                            Reset uses
                          </Ghost>
                          <Ghost
                            className="px-2 py-1 cd-12"
                            onClick={() => setCDraft({
                              ...c,
                              value: String(c.value),
                              maxDiscount: c.maxDiscount == null ? "" : String(c.maxDiscount),
                              minOrder: c.minOrder ? String(c.minOrder) : "",
                              startsAt: c.startsAt || "",
                              expiresAt: c.expiresAt || "",
                              totalLimit: c.totalLimit == null ? "" : String(c.totalLimit),
                              perUserLimit: c.perUserLimit == null ? "" : String(c.perUserLimit)
                            })}
                          >
                            Edit
                          </Ghost>
                          <Ghost className="px-2 py-1 cd-12 hover:border-rose-300 hover:text-rose-700" onClick={() => writeCoupons(data.coupons.filter((x) => x.id !== c.id))}><Trash2 size={13} /></Ghost>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === "gifts" && (
        <div className="space-y-4">
          {gDraft ? (
            <GiftEditor draft={gDraft} setDraft={setGDraft} onSave={saveGift} onCancel={() => setGDraft(null)} />
          ) : (
            <Primary onClick={() => setGDraft({ ...emptyGift })}><Plus size={15} /> Issue gift card</Primary>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.giftCards.map((g) => {
              const st = giftState(g);
              const pct = g.initialBalance ? Math.round((g.balance / g.initialBalance) * 100) : 0;
              return (
                <Card key={g.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="cd-mono cd-code text-sm font-bold text-blue-800">{g.code}</p>
                      <p className="cd-12 text-slate-500">{g.issuedTo}</p>
                    </div>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </div>
                  <p className="cd-mono cd-num mt-3 text-2xl font-bold text-slate-900">{money(g.balance)}</p>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                    <div className="h-1.5 rounded-full bg-blue-600" style={{ width: pct + "%" }} />
                  </div>
                  <dl className="cd-mono mt-3 space-y-0.5 cd-11 text-slate-500">
                    <div className="flex justify-between"><dt>loaded</dt><dd>{money(g.initialBalance)}</dd></div>
                    <div className="flex justify-between"><dt>redemption</dt><dd>{g.mode === "full" ? "one go" : "part payments"}</dd></div>
                    <div className="flex justify-between"><dt>valid till</dt><dd>{g.expiresAt ? dateText(g.expiresAt) : "open"}</dd></div>
                    <div className="flex justify-between"><dt>times used</dt><dd>{g.txns.length}</dd></div>
                  </dl>
                  <div className="mt-4 flex gap-1">
                    <Ghost className="px-2 py-1 cd-12" onClick={() => writeGifts(data.giftCards.map((x) => (x.id === g.id ? { ...x, active: !x.active } : x)))}>
                      {g.active ? "Block" : "Unblock"}
                    </Ghost>
                    <Ghost className="px-2 py-1 cd-12" onClick={() => setGDraft({ id: g.id, code: g.code, issuedTo: g.issuedTo, initialBalance: String(g.balance), mode: g.mode, expiresAt: g.expiresAt || "", active: g.active })}>Edit</Ghost>
                    <Ghost className="px-2 py-1 cd-12 hover:border-rose-300 hover:text-rose-700" onClick={() => writeGifts(data.giftCards.filter((x) => x.id !== g.id))}><Trash2 size={13} /></Ghost>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-3">
          {data.orders.length === 0 ? (
            <Card className="p-5">
              <p className="py-8 text-center text-sm text-slate-500">No orders yet. Place one from the storefront and fulfil it here.</p>
            </Card>
          ) : (
            data.orders.slice().reverse().map((o) => {
              const stage = STAGES.indexOf(o.status);
              const last = stage === STAGES.length - 1;
              return (
                <Card key={o.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="cd-mono font-bold text-slate-900">{o.id}</p>
                        <Badge tone={o.status === "Cancelled" ? "gone" : last ? "live" : "wait"}>{o.status}</Badge>
                      </div>
                      <p className="cd-mono cd-11 text-slate-500">{stamp(o.at)} · {o.customer} · {o.phone || "no phone"}</p>
                      <p className="cd-mono cd-11 text-slate-400">
                        {o.address.line1}, {o.address.city}, {o.address.state} {o.address.pin} · {o.shipping.name}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {o.items.map((i) => (
                          <span key={i.id} className="cd-mono rounded bg-slate-100 px-1.5 py-0.5 cd-11 text-slate-600">{i.qty} × {i.sku}</span>
                        ))}
                        {[...o.couponLines.map((l) => l.code), ...o.giftLines.map((l) => l.code)].map((code) => (
                          <span key={code} className="cd-mono rounded bg-blue-50 px-1.5 py-0.5 cd-11 font-bold text-blue-800">{code}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="cd-mono cd-num text-lg font-bold text-slate-900">{money(o.due)}</p>
                      <p className="cd-mono cd-11 text-slate-400">goods {money(o.subtotal)} · gst {money(o.gst)}</p>
                      <div className="mt-2 flex justify-end gap-1">
                        {o.status !== "Cancelled" && !last ? (
                          <Primary className="px-2 py-1 cd-12" onClick={() => advance(o.id)}>
                            Mark {STAGES[stage + 1]} <ChevronRight size={13} />
                          </Primary>
                        ) : null}
                        {o.status !== "Cancelled" && !last ? (
                          <Ghost className="px-2 py-1 cd-12 hover:border-rose-300 hover:text-rose-700" onClick={() => cancelOrder(o.id)}>Cancel</Ghost>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === "json" && (
        <Card className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <Eyebrow>Data file</Eyebrow>
              <p className="mt-1 cd-13 text-slate-500">
                Products, coupons, gift cards, settings and orders all live in this one document.
              </p>
            </div>
            <div className="flex gap-2">
              <Ghost onClick={download}><Download size={14} /> Download .json</Ghost>
              <Primary onClick={loadRaw}><Save size={14} /> Load this JSON</Primary>
            </div>
          </div>
          <textarea className={inputCls + " cd-mono h-96 cd-12 leading-relaxed"} value={raw} onChange={(e) => setRaw(e.target.value)} spellCheck={false} />
        </Card>
      )}
    </div>
  );
}

/* ---------------------------- shell ---------------------------- */

/* Older saved files predate some fields; fill them in rather than crash. */
function migrate(d) {
  if (!d || !d.products) return d;
  return {
    ...d,
    settings: { ...SEED.settings, ...(d.settings || {}) },
    categories: d.categories && d.categories.length ? d.categories : SEED.categories,
    orders: (d.orders || []).map((o) => ({ status: "Placed", history: [{ status: "Placed", at: o.at }], ...o })),
    products: d.products.map((p, i) => ({
      ...p,
      sku: p.sku || "SKU-" + (i + 1),
      category: p.category || SEED.categories[i % SEED.categories.length],
      mrp: p.mrp || p.price,
      stock: p.stock == null ? 10 : p.stock,
      art: p.art || ART_KEYS[i % ART_KEYS.length],
      image: p.image || "",
      blurb: p.blurb || ""
    }))
  };
}

export default function BracketStore() {
  const [data, setData] = useState(SEED);
  const [route, setRoute] = useState({ name: "shop" });
  const [cart, setCart] = useState({ p1: 1 });
  const [applied, setApplied] = useState([]);
  const [gifts, setGifts] = useState([]);
  const [ship, setShip] = useState("std");
  const [filters, setFilters] = useState({ q: "", cat: "All", sort: "name" });
  const [buyer, setBuyer] = useState({
    name: "Ravi Dwivedi",
    email: "ravi@squarebrackets.in",
    phone: "9800000000",
    line1: "B-12, Sector 62",
    city: "Noida",
    state: "Uttar Pradesh",
    pin: "201301"
  });
  const [placed, setPlaced] = useState(null);
  const [trackEmail, setTrackEmail] = useState("ravi@squarebrackets.in");
  const [note, setNote] = useState("");
  const [saveState, setSaveState] = useState("loading");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await window.storage.get(STORE_KEY);
        const parsed = r && r.value ? JSON.parse(r.value) : null;
        if (alive && parsed && parsed.products) {
          setData(migrate(parsed));
          setSaveState("loaded from storage");
        } else if (alive) setSaveState("saved");
      } catch (e) {
        if (alive) setSaveState("in memory only");
      }
    })();
    return () => { alive = false; };
  }, []);

  const persist = async (next) => {
    setData(next);
    try {
      await window.storage.set(STORE_KEY, JSON.stringify(next));
      setSaveState("saved " + new Date().toLocaleTimeString("en-IN"));
    } catch (e) {
      setSaveState("in memory only");
    }
  };

  const toast = (msg) => setNote(msg);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(""), 2600);
    return () => clearTimeout(t);
  }, [note]);

  const go = (name, id) => {
    setRoute({ name, id });
    if (typeof window !== "undefined" && window.scrollTo) window.scrollTo({ top: 0, behavior: "auto" });
  };

  const add = (id, n = 1) => {
    const p = data.products.find((x) => x.id === id);
    if (!p || p.stock <= 0) return;
    const have = cart[id] || 0;
    const want = Math.min(have + n, p.stock);
    setCart({ ...cart, [id]: want });
    toast(want === have ? p.name + " is capped at " + p.stock : p.name + " added");
  };

  const resetAll = () => {
    persist(clone(SEED));
    setCart({ p1: 1 });
    setApplied([]);
    setGifts([]);
    setPlaced(null);
    toast("Demo data restored");
  };

  const placeOrder = (order) => {
    const next = clone(data);
    const key = buyer.email.trim().toLowerCase();
    const id = "ORD-" + String(1042 + next.orders.length);
    const at = new Date().toISOString();

    order.items.forEach((i) => {
      const p = next.products.find((x) => x.id === i.id);
      if (p) p.stock = Math.max(0, p.stock - i.qty);
    });

    order.couponLines.forEach((l) => {
      const c = next.coupons.find((x) => x.code === l.code);
      if (!c) return;
      c.usedCount = (c.usedCount || 0) + 1;
      c.usedBy = c.usedBy || {};
      c.usedBy[key] = (c.usedBy[key] || 0) + 1;
    });

    order.giftLines.forEach((l) => {
      const g = next.giftCards.find((x) => x.code === l.code);
      if (!g) return;
      g.balance = l.balanceAfter;
      g.txns.push({ at: at.slice(0, 10), orderId: id, amount: l.spent });
    });

    const record = {
      id,
      at,
      customer: key,
      phone: buyer.phone,
      address: { name: buyer.name, line1: buyer.line1, city: buyer.city, state: buyer.state, pin: buyer.pin },
      shipping: { id: order.method.id, name: order.method.name, days: order.method.days, price: order.shippingCost },
      items: order.items.map((i) => ({ id: i.id, sku: i.sku, name: i.name, price: i.price, qty: i.qty, line: i.line })),
      subtotal: order.subtotal,
      mrpTotal: order.mrpTotal,
      couponLines: order.couponLines,
      shippingCost: order.shippingCost,
      shippingNote: order.shippingNote,
      gstPercent: order.gstPercent,
      gst: order.gst,
      giftLines: order.giftLines,
      due: order.due,
      saved: order.saved,
      status: "Placed",
      history: [{ status: "Placed", at }]
    };
    next.orders.push(record);

    persist(next);
    setPlaced(record);
    setCart({});
    setApplied([]);
    setGifts([]);
    setTrackEmail(key);
    go("placed");
  };

  const cartCount = Object.values(cart).reduce((s, n) => s + n, 0);
  const nav = [
    ["shop", "Shop", Store],
    ["cart", "Cart", ShoppingCart],
    ["checkout", "Checkout", Ticket],
    ["orders", "Orders", Truck],
    ["admin", "Admin", Lock]
  ];
  const active = (k) =>
    route.name === k ||
    (k === "shop" && route.name === "product") ||
    (k === "checkout" && route.name === "placed");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <style>{`
        .cd-mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace; }
        .cd-code { letter-spacing: 0.08em; }
        .cd-num { font-variant-numeric: tabular-nums; }
        .cd-11 { font-size: 11px; line-height: 1.5; }
        .cd-12 { font-size: 12px; line-height: 1.5; }
        .cd-13 { font-size: 13px; line-height: 1.55; }
        .cd-wide { min-width: 880px; }
        .cd-check { accent-color: #1d4ed8; }
        .cd-dash-top { border-top: 1px dashed #bfdbfe; }
        .cd-tear {
          height: 9px;
          background: #ffffff;
          -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 12px 100%;
          mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 12px 100%;
          filter: drop-shadow(0 1px 0 #dbeafe);
        }
        button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
          outline: 2px solid #1d4ed8; outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
      `}</style>

      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <button onClick={() => go("shop")} className="flex items-center gap-2">
            <span className="cd-mono flex h-8 w-8 items-center justify-center rounded bg-blue-700 text-sm font-bold text-white">[ ]</span>
            <span className="cd-mono cd-code hidden text-sm font-bold uppercase text-slate-900 sm:inline">Bracket Store</span>
          </button>
          <nav className="flex items-center gap-1">
            {nav.map(([k, label, Icon]) => (
              <button
                key={k}
                onClick={() => go(k)}
                className={"flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-semibold transition-colors sm:px-3 " + (active(k) ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-100")}
              >
                <Icon size={14} />
                <span className="hidden md:inline">{label}</span>
                {k === "cart" && cartCount > 0 ? (
                  <span className="cd-mono rounded bg-blue-700 px-1.5 cd-11 font-bold text-white">{cartCount}</span>
                ) : null}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {route.name === "shop" && (
          <Shop data={data} cart={cart} add={add} go={go} filters={filters} setFilters={setFilters} />
        )}
        {route.name === "product" && <ProductPage data={data} id={route.id} cart={cart} add={add} go={go} />}
        {route.name === "cart" && <Cart data={data} cart={cart} setCart={setCart} go={go} />}
        {route.name === "checkout" && (
          <Checkout
            data={data}
            cart={cart}
            setCart={setCart}
            buyer={buyer}
            setBuyer={setBuyer}
            applied={applied}
            setApplied={setApplied}
            gifts={gifts}
            setGifts={setGifts}
            ship={ship}
            setShip={setShip}
            onPlace={placeOrder}
            go={go}
            toast={toast}
          />
        )}
        {route.name === "placed" && placed && <Placed order={placed} go={go} />}
        {route.name === "orders" && <Orders data={data} email={trackEmail} setEmail={setTrackEmail} go={go} />}
        {route.name === "admin" && (
          <Admin data={data} setData={persist} saveState={saveState} resetAll={resetAll} toast={toast} />
        )}
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10">
        <p className="cd-mono cd-11 text-slate-400">
          Demo build · admin password is hardcoded · one JSON document holds products, codes, stock and orders
        </p>
      </footer>

      {note ? (
        <div className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2">
          <div className="cd-mono rounded-md bg-blue-900 px-4 py-2 cd-13 font-semibold text-white shadow-lg">{note}</div>
        </div>
      ) : null}
    </div>
  );
}
