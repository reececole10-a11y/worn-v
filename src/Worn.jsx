import React, { useEffect, useMemo, useRef, useState } from "react";

/* ============================================================
   1. DESIGN SYSTEM
   ============================================================ */

const C = {
  bg: "var(--w-bg)",
  card: "var(--w-card)",
  accent: "var(--w-accent)",
  accentSoft: "var(--w-accentSoft)",
  text: "var(--w-text)",
  sub: "var(--w-sub)",
  faint: "var(--w-faint)",
  line: "var(--w-line)",
  wash: "var(--w-wash)",
  veil: "var(--w-veil)",
  navVeil: "var(--w-navVeil)",
  invBg: "var(--w-invBg)",
  invText: "var(--w-invText)",
  onAccent: "var(--w-onAccent)",
  success: "var(--w-success)",
  warning: "var(--w-warning)",
  danger: "var(--w-danger)",
};

const DONUT_COLORS_LIGHT = ["#3B6FE0", "#E0873B", "#3BB08F", "#B23BE0", "#E03B5F", "#8FB03B", "#3BC5E0", "#E0C23B"];
const DONUT_COLORS_DARK = ["#6BA5FB", "#FBAE6B", "#6BFBD4", "#D46BFB", "#FB6B8C", "#C4FB6B", "#6BE8FB", "#FBE06B"];

function GlobalStyles() {
  return (
    <style>{`
      :root {
        --w-bg: #FAFAF9;
        --w-card: #FFFFFF;
        --w-accent: #3B6FE0;
        --w-accentSoft: #E8EEFC;
        --w-text: #14151A;
        --w-sub: #5B5D66;
        --w-faint: #9A9CA5;
        --w-line: #E7E7E9;
        --w-wash: #F1F1F2;
        --w-veil: rgba(250,250,249,0.82);
        --w-navVeil: rgba(255,255,255,0.78);
        --w-invBg: #14151A;
        --w-invText: #FAFAF9;
        --w-onAccent: #FFFFFF;
        --w-success: #1E8E5A;
        --w-warning: #B7791F;
        --w-danger: #D64545;
      }
      html.dark {
        --w-bg: #0E0E11;
        --w-card: #1A1B20;
        --w-accent: #6BA5FB;
        --w-accentSoft: rgba(107,165,251,0.16);
        --w-text: #F2F2F4;
        --w-sub: #A6A8B3;
        --w-faint: #6B6D78;
        --w-line: #2A2B31;
        --w-wash: #202127;
        --w-veil: rgba(14,14,17,0.82);
        --w-navVeil: rgba(20,21,26,0.78);
        --w-invBg: #F2F2F4;
        --w-invText: #0E0E11;
        --w-onAccent: #0E0E11;
        --w-success: #4ADE80;
        --w-warning: #FBBF24;
        --w-danger: #F87171;
      }
      * { box-sizing: border-box; }
      body { background: var(--w-bg); color: var(--w-text); font-family: 'Inter', system-ui, -apple-system, sans-serif; margin: 0; }
      button { font-family: inherit; }

      @keyframes wFadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes wFadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes wSheetUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes wPop { 0% { transform: scale(.7); opacity: 0; } 60% { transform: scale(1.08); opacity: 1; } 100% { transform: scale(1); } }
      @keyframes wRise { from { opacity: 0; transform: translateY(14px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @keyframes wToast { from { opacity: 0; transform: translate(-50%, 16px); } to { opacity: 1; transform: translate(-50%, 0); } }
      @keyframes wSpin { to { transform: rotate(360deg); } }
      @keyframes wShimmer { 0% { background-position: -200px 0; } 100% { background-position: 200px 0; } }

      .w-press { transition: transform 120ms cubic-bezier(.22,.9,.3,1); }
      .w-press:active { transform: scale(.975); }

      :focus-visible { outline: 2px solid var(--w-accent); outline-offset: 2px; }

      .w-scroll::-webkit-scrollbar { display: none; }
      .w-scroll { scrollbar-width: none; }

      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: .01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: .01ms !important;
        }
      }
    `}</style>
  );
}

/* ============================================================
   2. DATA MODEL / CONSTANTS
   ============================================================ */

const CATEGORIES = ["Hoodie", "Sweater", "Shirt", "Jacket", "Pants", "Shorts", "Shoes", "Hat", "Accessory"];
const CATEGORY_GROUPS = [
  { label: "Tops", categories: ["Hoodie", "Sweater", "Shirt"] },
  { label: "Bottoms", categories: ["Pants", "Shorts"] },
  { label: "Shoes", categories: ["Shoes"] },
  { label: "Layers", categories: ["Jacket", "Hat", "Accessory"] },
];
const SEASONS = ["Spring", "Summer", "Fall", "Winter", "All Season"];
const CONDITIONS = ["New", "Excellent", "Good", "Fair", "Worn"];

function makeId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function isoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function todayISO() {
  return isoDate(new Date());
}
function daysSince(dateISO) {
  if (!dateISO) return Infinity;
  const then = new Date(dateISO + "T00:00:00");
  const now = new Date();
  then.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.round((now - then) / 86400000);
}
function formatMoney(n) {
  return `$${Number(n || 0).toFixed(2)}`;
}
function formatDateLong(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}
function formatDateShort(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function costPerWear(item) {
  if (!item.price || !item.wears) return null;
  return item.price / item.wears;
}

function greetingForHour() {
  const h = new Date().getHours();
  if (h < 5) return "Still up?";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

/* ============================================================
   3. STORAGE — localStorage + IndexedDB photo buckets
   ============================================================ */

const LS_KEYS = { items: "worn_items", log: "worn_log", theme: "worn_theme" };
const PHOTO_BUCKETS = 8;
const DB_NAME = "worn_photos_db";
const DB_VERSION = 1;
const STORE_NAME = "buckets";

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function bucketFor(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % PHOTO_BUCKETS;
}

function openPhotoDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

function getBucket(db, idx) {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(idx);
      req.onsuccess = () => resolve(req.result || {});
      req.onerror = () => resolve({});
    } catch {
      resolve({});
    }
  });
}

function putBucket(db, idx, value) {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(value, idx);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function loadAllPhotos() {
  const map = {};
  try {
    const db = await openPhotoDB();
    for (let i = 0; i < PHOTO_BUCKETS; i++) {
      try {
        Object.assign(map, await getBucket(db, i));
      } catch {
        /* skip corrupt bucket, keep the rest */
      }
    }
  } catch {
    /* IndexedDB unavailable — app runs, photos just don't persist */
  }
  return map;
}

async function savePhoto(id, dataUrl) {
  try {
    const db = await openPhotoDB();
    const idx = bucketFor(id);
    const bucket = await getBucket(db, idx);
    bucket[id] = dataUrl;
    return await putBucket(db, idx, bucket);
  } catch {
    return false;
  }
}

async function deletePhoto(id) {
  try {
    const db = await openPhotoDB();
    const idx = bucketFor(id);
    const bucket = await getBucket(db, idx);
    delete bucket[id];
    return await putBucket(db, idx, bucket);
  } catch {
    return false;
  }
}

/* ============================================================
   4. PHOTO COMPRESSION
   ============================================================ */

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That image couldn't be opened"));
      img.onload = () => {
        const MAX = 640;
        let { width, height } = img;
        if (width >= height && width > MAX) {
          height = Math.round((height * MAX) / width);
          width = MAX;
        } else if (height > width && height > MAX) {
          width = Math.round((width * MAX) / height);
          height = MAX;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ============================================================
   5. CLOTHING SCANNER — three tiers, each a fallback for the last
   ============================================================ */

async function scanTierClaude(dataUrl) {
  const base64 = dataUrl.split(",")[1];
  const res = await fetch("/api/scan", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ image: base64, mediaType: "image/jpeg" }),
  });
  if (!res.ok) throw new Error("scan endpoint unavailable");
  const data = await res.json();
  const block = (data.content || []).find((c) => c.type === "text");
  const text = block ? block.text : "";
  const match = text.match(/\{[\s\S]*\}/);
  const parsed = JSON.parse(match ? match[0] : text);
  return {
    category: CATEGORIES.includes(parsed.category) ? parsed.category : null,
    color: parsed.color || null,
    brand: parsed.brand || null,
    material: parsed.material || null,
    name: parsed.name || null,
    season: SEASONS.includes(parsed.season) ? parsed.season : null,
    price: typeof parsed.price === "number" ? parsed.price : null,
    priceBasis: parsed.priceBasis || null,
    source: "claude",
  };
}

const HF_CATEGORY_MAP = [
  [/sweatshirt|hoodie/i, "Hoodie"],
  [/sweater|cardigan|knit/i, "Sweater"],
  [/jersey|t-shirt|blouse|shirt/i, "Shirt"],
  [/jacket|coat|blazer|parka|windbreaker/i, "Jacket"],
  [/jean|trouser|pant|slacks/i, "Pants"],
  [/short/i, "Shorts"],
  [/running shoe|sneaker|loafer|sandal|clog|boot|shoe/i, "Shoes"],
  [/hat|cap|beanie|sombrero/i, "Hat"],
];

async function scanTierHuggingFace(dataUrl) {
  const base64 = dataUrl.split(",")[1];
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch("https://api-inference.huggingface.co/models/microsoft/resnet-50", {
      method: "POST",
      headers: { "content-type": "application/octet-stream" },
      body: arr,
      signal: controller.signal,
    });
    if (!res.ok) throw new Error("Hugging Face endpoint unavailable");
    const labels = await res.json();
    if (!Array.isArray(labels) || !labels.length) throw new Error("no labels returned");
    const top = labels[0].label || "";
    let category = null;
    for (const [re, cat] of HF_CATEGORY_MAP) {
      if (re.test(top)) {
        category = cat;
        break;
      }
    }
    return { category, color: null, brand: null, material: null, name: null, season: null, price: null, priceBasis: null, source: "huggingface" };
  } finally {
    clearTimeout(timeout);
  }
}

const NAMED_COLORS = [
  ["Black", 20, 20, 20], ["White", 245, 245, 245], ["Gray", 128, 128, 128],
  ["Charcoal", 54, 56, 60], ["Silver", 192, 192, 197], ["Navy", 25, 35, 75],
  ["Blue", 40, 90, 200], ["Light Blue", 140, 190, 230], ["Teal", 30, 130, 130],
  ["Red", 190, 40, 40], ["Maroon", 100, 30, 35], ["Burgundy", 100, 20, 45],
  ["Pink", 230, 150, 180], ["Orange", 220, 120, 40], ["Yellow", 225, 200, 60],
  ["Beige", 210, 190, 155], ["Tan", 190, 160, 115], ["Khaki", 170, 160, 110],
  ["Brown", 100, 65, 40], ["Green", 60, 120, 60], ["Olive", 90, 95, 55],
  ["Purple", 110, 70, 150], ["Cream", 235, 225, 200], ["Gold", 190, 160, 70],
];

function scanTierColor(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error("That image couldn't be opened"));
    img.onload = () => {
      const size = 48;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);
      const buckets = new Map();
      const cx = size / 2, cy = size / 2, maxR = size / 2;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r > maxR * 0.92) continue;
          const weight = 1 - r / maxR;
          const i = (y * size + x) * 4;
          const rr = (data[i] >> 4) << 4;
          const gg = (data[i + 1] >> 4) << 4;
          const bb = (data[i + 2] >> 4) << 4;
          const key = `${rr},${gg},${bb}`;
          buckets.set(key, (buckets.get(key) || 0) + weight);
        }
      }
      let bestKey = null, bestWeight = -1;
      for (const [key, weight] of buckets) {
        if (weight > bestWeight) {
          bestWeight = weight;
          bestKey = key;
        }
      }
      let colorName = "Unknown";
      if (bestKey) {
        const [r, g, b] = bestKey.split(",").map(Number);
        let bestDist = Infinity;
        for (const [name, cr, cg, cb] of NAMED_COLORS) {
          const d = (r - cr) ** 2 * 0.3 + (g - cg) ** 2 * 0.59 + (b - cb) ** 2 * 0.11;
          if (d < bestDist) {
            bestDist = d;
            colorName = name;
          }
        }
      }
      resolve({ category: null, color: colorName, brand: null, material: null, name: null, season: null, price: null, priceBasis: null, source: "color" });
    };
    img.src = dataUrl;
  });
}

async function scanClothing(dataUrl) {
  try {
    return await scanTierClaude(dataUrl);
  } catch {
    /* fall through to Hugging Face */
  }
  try {
    return await scanTierHuggingFace(dataUrl);
  } catch {
    /* fall through to on-device color, which always succeeds */
  }
  try {
    return await scanTierColor(dataUrl);
  } catch {
    return null;
  }
}

/* ============================================================
   6. CALCULATIONS
   ============================================================ */

function computeStreak(log) {
  const dates = new Set(Object.keys(log).filter((k) => log[k].items && log[k].items.length));
  const cursor = new Date();
  if (!dates.has(isoDate(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dates.has(isoDate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function applyOutfitChange(items, log, date, nextIds, note) {
  const prevEntry = log[date];
  const prevIds = prevEntry ? prevEntry.items : [];
  const added = nextIds.filter((id) => !prevIds.includes(id));
  const removed = prevIds.filter((id) => !nextIds.includes(id));

  const nextLog = { ...log };
  if (nextIds.length === 0) delete nextLog[date];
  else nextLog[date] = { items: nextIds, note: note || "" };

  const nextItems = items.map((it) => {
    if (added.includes(it.id)) return { ...it, wears: it.wears + 1, lastWorn: date };
    if (removed.includes(it.id)) {
      const wears = Math.max(0, it.wears - 1);
      let lastWorn = it.lastWorn;
      if (it.lastWorn === date) {
        const dates = Object.keys(nextLog).filter((k) => nextLog[k].items.includes(it.id)).sort();
        lastWorn = dates.length ? dates[dates.length - 1] : null;
      }
      return { ...it, wears, lastWorn };
    }
    return it;
  });

  return { nextItems, nextLog };
}

function removeItemEverywhere(items, log, id) {
  const nextItems = items.filter((it) => it.id !== id);
  const nextLog = {};
  for (const [date, entry] of Object.entries(log)) {
    const nextIds = entry.items.filter((iid) => iid !== id);
    if (nextIds.length) nextLog[date] = { ...entry, items: nextIds };
  }
  return { nextItems, nextLog };
}

/* ============================================================
   7. ICONS
   ============================================================ */

const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
function HomeIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></svg>; }
function ClosetIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 3v18" /></svg>; }
function CalendarIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>; }
function StatsIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><path d="M4 20V10M12 20V4M20 20v-7" /></svg>; }
function ProfileIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" /></svg>; }
function PlusIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>; }
function XIcon({ size = 18 }) { return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>; }
function CheckIcon({ size = 16 }) { return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l6 6L20 6" /></svg>; }
function CameraIcon({ size = 18 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><path d="M4 8h3l2-2h6l2 2h3v11H4z" /><circle cx="12" cy="13" r="3.4" /></svg>; }
function ImageIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5.5-5.5L4 21" /></svg>; }
function HeartIcon({ size = 18, filled }) { return <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7-4.6-9.6-9A5.4 5.4 0 0 1 12 5.6 5.4 5.4 0 0 1 21.6 11c-2.6 4.4-9.6 9-9.6 9z" /></svg>; }
function TrashIcon({ size = 18 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>; }
function SearchIcon({ size = 18 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>; }
function ChevronLeftIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><path d="M15 6l-6 6 6 6" /></svg>; }
function ChevronRightIcon({ size = 20 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><path d="M9 6l6 6-6 6" /></svg>; }
function SunIcon({ size = 18 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" /></svg>; }
function MoonIcon({ size = 18 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><path d="M21 12.5A8.5 8.5 0 1 1 11.5 3a7 7 0 0 0 9.5 9.5z" /></svg>; }
function EditIcon({ size = 16 }) { return <svg viewBox="0 0 24 24" width={size} height={size} {...ic}><path d="M4 20l4.3-1 10-10-3.3-3.3-10 10z" /></svg>; }

/* ============================================================
   8. PRIMITIVES
   ============================================================ */

function Eyebrow({ children, style }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.09em", textTransform: "uppercase", color: C.faint, ...style }}>
      {children}
    </div>
  );
}

function Panel({ children, delay = 0, style, ...rest }) {
  return (
    <div style={{ animation: "wFadeUp 420ms cubic-bezier(.22,.9,.3,1) both", animationDelay: `${delay}ms`, ...style }} {...rest}>
      {children}
    </div>
  );
}

function Card({ children, onClick, style, ...rest }) {
  return (
    <div
      onClick={onClick}
      className={onClick ? "w-press" : undefined}
      style={{
        background: C.card,
        border: `1px solid ${C.line}`,
        borderRadius: 16,
        padding: 16,
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

function IconButton({ label, onClick, children, style }) {
  return (
    <button
      aria-label={label}
      className="w-press"
      onClick={onClick}
      style={{
        width: 36, height: 36, minWidth: 44, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center",
        borderRadius: 999, border: "none", background: C.wash, color: C.text, cursor: "pointer", ...style,
      }}
    >
      {children}
    </button>
  );
}

function Sheet({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 60, display: "flex", alignItems: "flex-end", animation: "wFadeIn 220ms ease both" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-scroll"
        style={{
          background: C.bg, width: "100%", maxHeight: "90vh", overflowY: "auto",
          borderTopLeftRadius: 20, borderTopRightRadius: 20,
          padding: "18px 20px calc(24px + env(safe-area-inset-bottom))",
          animation: "wSheetUp 320ms cubic-bezier(.22,.9,.3,1) both",
        }}
      >
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.line, margin: "0 auto 14px" }} />
        {title && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 18, fontWeight: 500, color: C.text }}>{title}</div>
            <IconButton label="Close" onClick={onClose}><XIcon /></IconButton>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

function TextField({ label, value, onChange, placeholder, type = "text", flash, ...rest }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <div style={{ fontSize: 12, color: C.sub, marginBottom: 6 }}>{label}</div>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%", padding: "11px 12px", borderRadius: 12,
          border: `1px solid ${flash ? C.accent : C.line}`, background: C.card, color: C.text,
          transition: "border-color 240ms ease", outline: "none",
        }}
        {...rest}
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options, flash }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <div style={{ fontSize: 12, color: C.sub, marginBottom: 6 }}>{label}</div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%", padding: "11px 12px", borderRadius: 12,
          border: `1px solid ${flash ? C.accent : C.line}`, background: C.card, color: C.text,
          transition: "border-color 240ms ease", outline: "none", appearance: "none",
        }}
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      className="w-press"
      onClick={onClick}
      style={{
        padding: "7px 14px", borderRadius: 999, border: `1px solid ${active ? "transparent" : C.line}`,
        background: active ? C.invBg : C.card, color: active ? C.invText : C.text,
        fontSize: 13, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
      }}
    >
      {children}
    </button>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      style={{
        position: "fixed", left: "50%", bottom: "calc(96px + env(safe-area-inset-bottom))", zIndex: 80,
        background: C.invBg, color: C.invText, padding: "10px 18px", borderRadius: 999, fontSize: 13, fontWeight: 500,
        boxShadow: "0 8px 24px rgba(0,0,0,0.22)", animation: "wToast 260ms cubic-bezier(.22,.9,.3,1) both",
        transform: "translateX(-50%)",
      }}
    >
      {message}
    </div>
  );
}

function ItemThumb({ photo, size = 56, radius = 12 }) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: radius, background: C.wash, overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: C.faint,
      }}
    >
      {photo ? (
        <img src={photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <ImageIcon size={Math.round(size * 0.34)} />
      )}
    </div>
  );
}

/* ============================================================
   9. ERROR BOUNDARY
   ============================================================ */

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("Worn crashed:", error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", background: "#0E0E11", color: "#F2F2F4", fontFamily: "Inter, system-ui, sans-serif" }}>
          <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>Something went wrong</div>
          <div style={{ fontSize: 13, color: "#A6A8B3", marginBottom: 20, maxWidth: 340 }}>
            {String((this.state.error && this.state.error.message) || this.state.error)}
          </div>
          <button className="w-press" onClick={() => window.location.reload()} style={{ padding: "10px 20px", borderRadius: 999, border: "none", background: "#6BA5FB", color: "#0E0E11", fontWeight: 500, cursor: "pointer" }}>
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================================================
   10. APP
   ============================================================ */

export default function Worn() {
  return (
    <ErrorBoundary>
      <GlobalStyles />
      <WornApp />
    </ErrorBoundary>
  );
}

function WornApp() {
  const [items, setItems] = useState(() => safeGet(LS_KEYS.items, []));
  const [log, setLog] = useState(() => safeGet(LS_KEYS.log, {}));
  const [photos, setPhotos] = useState({});
  const [theme, setTheme] = useState(null);
  const [screen, setScreen] = useState("home");
  const [navOpen, setNavOpen] = useState(false);
  const [sheet, setSheet] = useState({ type: null, payload: null });
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  useEffect(() => {
    loadAllPhotos().then(setPhotos);
    const saved = safeGet(LS_KEYS.theme, null);
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      setTheme(prefersDark ? "dark" : "light");
    }
  }, []);

  useEffect(() => {
    if (!theme) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => { safeSet(LS_KEYS.items, items); }, [items]);
  useEffect(() => { safeSet(LS_KEYS.log, log); }, [log]);

  function showToast(message) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  }

  function toggleTheme() {
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      safeSet(LS_KEYS.theme, next);
      return next;
    });
  }

  function openSheet(type, payload = null) {
    setNavOpen(false);
    setSheet({ type, payload });
  }
  function closeSheet() {
    setSheet({ type: null, payload: null });
  }

  async function handleSaveItem(form, draftPhoto, editingId) {
    let nextItems;
    let id = editingId;
    if (editingId) {
      nextItems = items.map((it) =>
        it.id === editingId
          ? {
              ...it,
              name: form.name.trim() || it.name,
              brand: form.brand.trim() || "Unbranded",
              category: form.category || it.category,
              color: form.color.trim(),
              size: form.size.trim(),
              purchaseDate: form.purchaseDate || "",
              price: form.price ? Number(form.price) : 0,
              season: form.season || "",
              condition: form.condition || "Good",
              notes: form.notes || "",
              favorite: !!form.favorite,
            }
          : it
      );
    } else {
      id = makeId("it");
      const newItem = {
        id,
        name: form.name.trim() || "Untitled",
        brand: form.brand.trim() || "Unbranded",
        category: form.category || CATEGORIES[0],
        color: form.color.trim(),
        size: form.size.trim(),
        purchaseDate: form.purchaseDate || "",
        price: form.price ? Number(form.price) : 0,
        season: form.season || "",
        condition: form.condition || "Good",
        notes: form.notes || "",
        favorite: !!form.favorite,
        wears: 0,
        lastWorn: null,
        createdAt: Date.now(),
      };
      nextItems = [newItem, ...items];
    }
    setItems(nextItems);
    if (draftPhoto) {
      const ok = await savePhoto(id, draftPhoto);
      setPhotos((p) => ({ ...p, [id]: draftPhoto }));
      if (!ok) showToast("Item saved, but the photo couldn't be stored");
    }
    showToast(editingId ? "Item updated" : "Item added");
    closeSheet();
  }

  async function handleDeleteItem(id) {
    const { nextItems, nextLog } = removeItemEverywhere(items, log, id);
    setItems(nextItems);
    setLog(nextLog);
    setPhotos((p) => {
      const next = { ...p };
      delete next[id];
      return next;
    });
    await deletePhoto(id);
    showToast("Item deleted");
    closeSheet();
  }

  function handleSaveOutfit(date, nextIds, note) {
    const { nextItems, nextLog } = applyOutfitChange(items, log, date, nextIds, note);
    setItems(nextItems);
    setLog(nextLog);
    showToast("Outfit logged");
    closeSheet();
  }

  function handleWearToday(itemId) {
    const date = todayISO();
    const currentIds = log[date] ? log[date].items : [];
    if (currentIds.includes(itemId)) return;
    const nextIds = [...currentIds, itemId];
    const { nextItems, nextLog } = applyOutfitChange(items, log, date, nextIds, log[date] ? log[date].note : "");
    setItems(nextItems);
    setLog(nextLog);
    showToast("Logged for today");
  }

  function handleClearEverything() {
    setItems([]);
    setLog({});
    setPhotos({});
    safeSet(LS_KEYS.items, []);
    safeSet(LS_KEYS.log, {});
    (async () => {
      try {
        const db = await openPhotoDB();
        for (let i = 0; i < PHOTO_BUCKETS; i++) await putBucket(db, i, {});
      } catch {
        /* nothing to clean up */
      }
    })();
    showToast("Everything cleared");
    closeSheet();
    setScreen("home");
  }

  if (!theme) return null;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, paddingBottom: 110 }}>
      <Header theme={theme} onToggleTheme={toggleTheme} onProfile={() => setScreen("profile")} active={screen === "profile"} />

      <main style={{ maxWidth: 560, margin: "0 auto", padding: "0 16px" }}>
        {screen === "home" && (
          <HomeScreen items={items} log={log} photos={photos} onOpenItem={(id) => openSheet("itemDetail", { id })} onLogOutfit={() => openSheet("logOutfit", { date: todayISO() })} onAddItem={() => openSheet("itemForm", null)} />
        )}
        {screen === "closet" && <ClosetScreen items={items} photos={photos} onOpenItem={(id) => openSheet("itemDetail", { id })} onAddItem={() => openSheet("itemForm", null)} />}
        {screen === "calendar" && <CalendarScreen items={items} log={log} photos={photos} onOpenItem={(id) => openSheet("itemDetail", { id })} onLogDay={(date) => openSheet("logOutfit", { date })} />}
        {screen === "stats" && <StatsScreen items={items} log={log} theme={theme} onOpenItem={(id) => openSheet("itemDetail", { id })} />}
        {screen === "profile" && <ProfileScreen items={items} log={log} theme={theme} onToggleTheme={toggleTheme} onClear={() => openSheet("clear", null)} />}
      </main>

      <NavBar
        screen={screen}
        setScreen={setScreen}
        navOpen={navOpen}
        setNavOpen={setNavOpen}
        hasItems={items.length > 0}
        onAddItem={() => openSheet("itemForm", null)}
        onLogOutfit={() => openSheet("logOutfit", { date: todayISO() })}
      />

      {sheet.type === "logOutfit" && (
        <LogOutfitSheet
          open
          date={sheet.payload.date}
          items={items}
          photos={photos}
          currentIds={log[sheet.payload.date] ? log[sheet.payload.date].items : []}
          currentNote={log[sheet.payload.date] ? log[sheet.payload.date].note : ""}
          onSave={handleSaveOutfit}
          onClose={closeSheet}
        />
      )}

      {sheet.type === "itemForm" && (
        <ItemFormSheet
          open
          existing={sheet.payload ? items.find((i) => i.id === sheet.payload.id) : null}
          existingPhoto={sheet.payload ? photos[sheet.payload.id] : null}
          onSave={handleSaveItem}
          onDelete={handleDeleteItem}
          onClose={closeSheet}
          showToast={showToast}
        />
      )}

      {sheet.type === "itemDetail" && sheet.payload && items.find((i) => i.id === sheet.payload.id) && (
        <ItemDetailSheet
          open
          item={items.find((i) => i.id === sheet.payload.id)}
          photo={photos[sheet.payload.id]}
          log={log}
          onEdit={() => openSheet("itemForm", { id: sheet.payload.id })}
          onWearToday={() => handleWearToday(sheet.payload.id)}
          onClose={closeSheet}
        />
      )}

      {sheet.type === "clear" && <ClearEverythingSheet open onConfirm={handleClearEverything} onClose={closeSheet} />}

      <Toast message={toast} />
    </div>
  );
}

/* ============================================================
   11. HEADER + NAVIGATION
   ============================================================ */

function Header({ theme, onProfile, active }) {
  return (
    <header
      style={{
        position: "sticky", top: 0, zIndex: 40, background: C.veil, backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)", borderBottom: `1px solid ${C.line}`,
      }}
    >
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 20, fontWeight: 500, letterSpacing: "-0.01em" }}>Worn</div>
        <IconButton label="Profile" onClick={onProfile} style={{ background: active ? C.accentSoft : C.wash, color: active ? C.accent : C.text }}>
          <ProfileIcon size={18} />
        </IconButton>
      </div>
    </header>
  );
}

function NavBar({ screen, setScreen, navOpen, setNavOpen, hasItems, onAddItem, onLogOutfit }) {
  const slot = (key, Icon, label) => (
    <button
      key={key}
      aria-label={label}
      className="w-press"
      onClick={() => { setScreen(key); setNavOpen(false); }}
      style={{
        flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "8px 0",
        background: "none", border: "none", cursor: "pointer", color: screen === key ? C.accent : C.faint, minHeight: 44,
      }}
    >
      <Icon size={20} />
      <span style={{ fontSize: 10, fontWeight: 500 }}>{label}</span>
    </button>
  );

  return (
    <>
      {navOpen && (
        <div onClick={() => setNavOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 45 }} />
      )}
      <div style={{ position: "fixed", left: 0, right: 0, bottom: "calc(78px + env(safe-area-inset-bottom))", zIndex: 46, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, pointerEvents: navOpen ? "auto" : "none" }}>
        {navOpen && (
          <>
            <button
              className="w-press"
              onClick={onLogOutfit}
              disabled={!hasItems}
              style={{
                animation: "wRise 260ms cubic-bezier(.22,.9,.3,1) both", animationDelay: "40ms",
                display: "flex", alignItems: "center", gap: 8, padding: "12px 20px", borderRadius: 999,
                border: "none", background: C.card, color: hasItems ? C.text : C.faint, boxShadow: "0 10px 28px rgba(0,0,0,0.18)",
                fontSize: 14, fontWeight: 500, cursor: hasItems ? "pointer" : "not-allowed",
              }}
            >
              <CalendarIcon size={17} /> Log today's outfit
            </button>
            <button
              className="w-press"
              onClick={onAddItem}
              style={{
                animation: "wRise 260ms cubic-bezier(.22,.9,.3,1) both",
                display: "flex", alignItems: "center", gap: 8, padding: "12px 20px", borderRadius: 999,
                border: "none", background: C.card, color: C.text, boxShadow: "0 10px 28px rgba(0,0,0,0.18)",
                fontSize: 14, fontWeight: 500, cursor: "pointer",
              }}
            >
              <ClosetIcon size={17} /> Add clothing
            </button>
          </>
        )}
      </div>
      <nav
        style={{
          position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 46, background: C.navVeil, backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)", borderTop: `1px solid ${C.line}`, paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div style={{ maxWidth: 560, margin: "0 auto", display: "flex", alignItems: "center", padding: "6px 8px" }}>
          {slot("home", HomeIcon, "Home")}
          {slot("closet", ClosetIcon, "Closet")}
          <button
            aria-label="Add"
            className="w-press"
            onClick={() => setNavOpen((v) => !v)}
            style={{
              flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "8px 0",
              background: "none", border: "none", cursor: "pointer", minHeight: 44,
            }}
          >
            <span
              style={{
                width: 34, height: 34, borderRadius: 999, background: C.accent, color: C.onAccent,
                display: "flex", alignItems: "center", justifyContent: "center",
                transform: navOpen ? "rotate(135deg)" : "rotate(0deg)", transition: "transform 260ms cubic-bezier(.22,.9,.3,1)",
              }}
            >
              <PlusIcon size={18} />
            </span>
          </button>
          {slot("calendar", CalendarIcon, "Calendar")}
          {slot("stats", StatsIcon, "Stats")}
        </div>
      </nav>
    </>
  );
}

/* ============================================================
   12. HOME SCREEN
   ============================================================ */

function HomeScreen({ items, log, photos, onOpenItem, onLogOutfit, onAddItem }) {
  const today = todayISO();
  const todayEntry = log[today];
  const streak = useMemo(() => computeStreak(log), [log]);

  const nudge = useMemo(() => {
    if (!items.length) return null;
    let best = null, bestDays = -1;
    for (const it of items) {
      const days = it.lastWorn ? daysSince(it.lastWorn) : daysSince(isoDate(new Date(it.createdAt)));
      if (days > bestDays) { bestDays = days; best = it; }
    }
    return bestDays >= 30 ? { item: best, days: bestDays } : null;
  }, [items]);

  const mostWorn = useMemo(() => items.filter((i) => i.wears > 0).sort((a, b) => b.wears - a.wears)[0] || null, [items]);
  const leastWorn = useMemo(() => {
    if (!items.length) return null;
    return [...items].sort((a, b) => a.wears - b.wears)[0];
  }, [items]);

  return (
    <div>
      <Panel style={{ padding: "20px 0 8px" }}>
        <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.01em" }}>{greetingForHour()}</div>
        <div style={{ fontSize: 14, color: C.sub, marginTop: 2 }}>{formatDateLong(today)}</div>
      </Panel>

      <Panel delay={40} style={{ marginTop: 16 }}>
        <Eyebrow>Today's outfit</Eyebrow>
        <Card style={{ marginTop: 8 }}>
          {items.length === 0 ? (
            <EmptyRow text="Add your first piece to get started" actionLabel="Add clothing" onAction={onAddItem} />
          ) : todayEntry && todayEntry.items.length ? (
            <div>
              <div style={{ display: "flex", gap: 10, overflowX: "auto" }} className="w-scroll">
                {todayEntry.items.map((id) => {
                  const it = items.find((i) => i.id === id);
                  if (!it) return null;
                  return (
                    <div key={id} onClick={() => onOpenItem(id)} className="w-press" style={{ cursor: "pointer", textAlign: "center", width: 72, flexShrink: 0 }}>
                      <ItemThumb photo={photos[id]} size={64} />
                      <div style={{ fontSize: 11, color: C.sub, marginTop: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.name}</div>
                    </div>
                  );
                })}
              </div>
              {todayEntry.note && <div style={{ fontSize: 13, color: C.sub, marginTop: 10, fontStyle: "italic" }}>"{todayEntry.note}"</div>}
              <button className="w-press" onClick={onLogOutfit} style={ghostBtnStyle}>Edit today's outfit</button>
            </div>
          ) : (
            <EmptyRow text="Nothing logged yet today" actionLabel="Log outfit" onAction={onLogOutfit} />
          )}
        </Card>
      </Panel>

      <Panel delay={80} style={{ marginTop: 14 }}>
        <Card style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 13, color: C.sub }}>Current streak</div>
            <div style={{ fontSize: 22, fontWeight: 500, marginTop: 2 }}>{streak} {streak === 1 ? "day" : "days"}</div>
          </div>
          <div style={{ fontSize: 28 }}>🔥</div>
        </Card>
      </Panel>

      {nudge && (
        <Panel delay={120} style={{ marginTop: 14 }}>
          <Card onClick={() => onOpenItem(nudge.item.id)} style={{ display: "flex", gap: 12, alignItems: "center", background: C.accentSoft, border: "none" }}>
            <ItemThumb photo={photos[nudge.item.id]} size={48} />
            <div>
              <div style={{ fontSize: 13, color: C.text, fontWeight: 500 }}>{nudge.item.name} has waited {nudge.days} days</div>
              <div style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>Maybe today's the day</div>
            </div>
          </Card>
        </Panel>
      )}

      {(mostWorn || leastWorn) && (
        <Panel delay={160} style={{ marginTop: 14, marginBottom: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {mostWorn && (
              <Card onClick={() => onOpenItem(mostWorn.id)}>
                <Eyebrow>Most worn</Eyebrow>
                <div style={{ marginTop: 8, fontSize: 14, fontWeight: 500 }}>{mostWorn.name}</div>
                <div style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{mostWorn.wears} wears</div>
              </Card>
            )}
            {leastWorn && (
              <Card onClick={() => onOpenItem(leastWorn.id)}>
                <Eyebrow>Least worn</Eyebrow>
                <div style={{ marginTop: 8, fontSize: 14, fontWeight: 500 }}>{leastWorn.name}</div>
                <div style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{leastWorn.wears} wears</div>
              </Card>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}

const ghostBtnStyle = {
  marginTop: 12, width: "100%", padding: "9px 0", borderRadius: 10, border: `1px solid ${C.line}`,
  background: "transparent", color: C.text, fontSize: 13, fontWeight: 500, cursor: "pointer",
};

function EmptyRow({ text, actionLabel, onAction }) {
  return (
    <div style={{ textAlign: "center", padding: "8px 0" }}>
      <div style={{ fontSize: 13, color: C.sub, marginBottom: 12 }}>{text}</div>
      <button className="w-press" onClick={onAction} style={{ padding: "9px 18px", borderRadius: 999, border: "none", background: C.accent, color: C.onAccent, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
        {actionLabel}
      </button>
    </div>
  );
}

/* ============================================================
   13. CLOSET SCREEN
   ============================================================ */

function ClosetScreen({ items, photos, onOpenItem, onAddItem }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const it of items) counts[it.category] = (counts[it.category] || 0) + 1;
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (category !== "All" && it.category !== category) return false;
      if (!q) return true;
      return [it.name, it.brand, it.color, it.category].some((f) => (f || "").toLowerCase().includes(q));
    });
  }, [items, query, category]);

  return (
    <div style={{ paddingTop: 16 }}>
      <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 12 }}>Closet</div>
      <div style={{ position: "relative", marginBottom: 12 }}>
        <span style={{ position: "absolute", left: 12, top: 11, color: C.faint }}><SearchIcon size={17} /></span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, brand, color…"
          style={{ width: "100%", padding: "10px 12px 10px 38px", borderRadius: 12, border: `1px solid ${C.line}`, background: C.card, color: C.text, outline: "none" }}
        />
      </div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 14 }} className="w-scroll">
        <Chip active={category === "All"} onClick={() => setCategory("All")}>All · {items.length}</Chip>
        {CATEGORIES.filter((c) => categoryCounts[c]).map((c) => (
          <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{c} · {categoryCounts[c]}</Chip>
        ))}
      </div>

      {items.length === 0 ? (
        <Card style={{ marginTop: 20 }}><EmptyRow text="Your closet is empty" actionLabel="Add clothing" onAction={onAddItem} /></Card>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", color: C.sub, fontSize: 13, padding: "40px 0" }}>No pieces match that search</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, paddingBottom: 20 }}>
          {filtered.map((it, idx) => {
            const cpw = costPerWear(it);
            return (
              <Panel key={it.id} delay={Math.min(idx * 35, 320)}>
                <Card onClick={() => onOpenItem(it.id)} style={{ padding: 10 }}>
                  <div style={{ borderRadius: 12, overflow: "hidden", aspectRatio: "1 / 1", background: C.wash, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8, position: "relative" }}>
                    {photos[it.id] ? <img src={photos[it.id]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <ImageIcon size={28} />}
                    {it.favorite && (
                      <span style={{ position: "absolute", top: 6, right: 6, color: C.danger }}><HeartIcon size={16} filled /></span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.name}</div>
                  <div style={{ fontSize: 11, color: C.sub, marginTop: 2, display: "flex", justifyContent: "space-between" }}>
                    <span>{it.wears} wears</span>
                    <span>{cpw !== null ? `${formatMoney(cpw)}/wear` : "—"}</span>
                  </div>
                </Card>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   14. CALENDAR SCREEN
   ============================================================ */

function CalendarScreen({ items, log, photos, onOpenItem, onLogDay }) {
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [selected, setSelected] = useState(todayISO());

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthLabel = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const today = todayISO();
  const selectedEntry = log[selected];

  return (
    <div style={{ paddingTop: 16, paddingBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ fontSize: 22, fontWeight: 500 }}>{monthLabel}</div>
        <div style={{ display: "flex", gap: 6 }}>
          <IconButton label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))}><ChevronLeftIcon size={18} /></IconButton>
          <IconButton label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))}><ChevronRightIcon size={18} /></IconButton>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 6 }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} style={{ textAlign: "center", fontSize: 10, color: C.faint, fontWeight: 500 }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          const entry = log[iso];
          const photo = entry && entry.items.length ? photos[entry.items[0]] : null;
          const isToday = iso === today;
          const isSelected = iso === selected;
          return (
            <button
              key={i}
              onClick={() => setSelected(iso)}
              className="w-press"
              style={{
                aspectRatio: "1 / 1", borderRadius: 10, border: isToday ? `1.5px solid ${C.accent}` : "1px solid transparent",
                background: photo ? `linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.35)), url(${photo}) center/cover` : isSelected ? C.invBg : C.wash,
                color: photo ? "#fff" : isSelected ? C.invText : C.text,
                display: "flex", alignItems: "flex-end", justifyContent: "flex-start", padding: 4,
                fontSize: 12, fontWeight: 500, cursor: "pointer",
                textShadow: photo ? "0 1px 3px rgba(0,0,0,0.6)" : "none",
              }}
            >
              {d}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 20 }}>
        <Eyebrow>{formatDateLong(selected)}</Eyebrow>
        <Card style={{ marginTop: 8 }}>
          {selectedEntry && selectedEntry.items.length ? (
            <div>
              <div style={{ display: "flex", gap: 10, overflowX: "auto" }} className="w-scroll">
                {selectedEntry.items.map((id) => {
                  const it = items.find((i) => i.id === id);
                  if (!it) return null;
                  return (
                    <div key={id} onClick={() => onOpenItem(id)} className="w-press" style={{ cursor: "pointer", textAlign: "center", width: 72, flexShrink: 0 }}>
                      <ItemThumb photo={photos[id]} size={64} />
                      <div style={{ fontSize: 11, color: C.sub, marginTop: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.name}</div>
                    </div>
                  );
                })}
              </div>
              {selectedEntry.note && <div style={{ fontSize: 13, color: C.sub, marginTop: 10, fontStyle: "italic" }}>"{selectedEntry.note}"</div>}
            </div>
          ) : (
            <EmptyRow text="Nothing logged this day" actionLabel="Log outfit" onAction={() => onLogDay(selected)} />
          )}
        </Card>
      </div>
    </div>
  );
}

/* ============================================================
   15. STATS SCREEN
   ============================================================ */

function StatsScreen({ items, log, theme, onOpenItem }) {
  const totalWears = useMemo(() => items.reduce((s, i) => s + i.wears, 0), [items]);
  const costs = useMemo(() => items.map(costPerWear).filter((c) => c !== null), [items]);
  const avgCost = costs.length ? costs.reduce((a, b) => a + b, 0) / costs.length : null;

  const heatmap = useMemo(() => {
    const days = [];
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    for (let i = 0; i < 17 * 7; i++) {
      const iso = isoDate(cursor);
      const count = log[iso] ? log[iso].items.length : 0;
      days.unshift({ iso, count });
      cursor.setDate(cursor.getDate() - 1);
    }
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
    return weeks;
  }, [log]);

  const withCost = useMemo(() => items.filter((i) => costPerWear(i) !== null), [items]);
  const bestValue = useMemo(() => [...withCost].sort((a, b) => costPerWear(a) - costPerWear(b)).slice(0, 3), [withCost]);
  const costingMost = useMemo(() => [...withCost].sort((a, b) => costPerWear(b) - costPerWear(a)).slice(0, 3), [withCost]);
  const mostWorn = useMemo(() => [...items].sort((a, b) => b.wears - a.wears).slice(0, 5), [items]);
  const forgotten = useMemo(() => {
    return [...items].sort((a, b) => {
      const da = a.lastWorn ? daysSince(a.lastWorn) : Infinity;
      const db = b.lastWorn ? daysSince(b.lastWorn) : Infinity;
      return db - da;
    }).slice(0, 5);
  }, [items]);

  const categoryBreakdown = useMemo(() => {
    const counts = {};
    for (const it of items) counts[it.category] = (counts[it.category] || 0) + 1;
    const total = items.length || 1;
    return Object.entries(counts).map(([cat, n]) => ({ cat, n, pct: n / total })).sort((a, b) => b.n - a.n);
  }, [items]);

  const donutColors = theme === "dark" ? DONUT_COLORS_DARK : DONUT_COLORS_LIGHT;
  const heatShades = theme === "dark"
    ? ["#202127", "#2A3550", "#37477E", "#4759AA", "#6BA5FB"]
    : ["#F1F1F2", "#DCE6FB", "#B7CBF6", "#8CA9EF", "#3B6FE0"];

  function shadeFor(count) {
    if (count <= 0) return heatShades[0];
    if (count === 1) return heatShades[1];
    if (count === 2) return heatShades[2];
    if (count === 3) return heatShades[3];
    return heatShades[4];
  }

  if (items.length === 0) {
    return (
      <div style={{ paddingTop: 16 }}>
        <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 12 }}>Stats</div>
        <Card><EmptyRow text="Add items and log outfits to see your stats" actionLabel="Got it" onAction={() => {}} /></Card>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 16, paddingBottom: 20 }}>
      <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 14 }}>Stats</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        <Card>
          <Eyebrow>Avg cost / wear</Eyebrow>
          <div style={{ fontSize: 22, fontWeight: 500, marginTop: 6 }}>{avgCost !== null ? formatMoney(avgCost) : "—"}</div>
        </Card>
        <Card>
          <Eyebrow>Total wears</Eyebrow>
          <div style={{ fontSize: 22, fontWeight: 500, marginTop: 6 }}>{totalWears}</div>
        </Card>
      </div>

      <Card style={{ marginBottom: 14 }}>
        <Eyebrow>Last 17 weeks</Eyebrow>
        <div style={{ display: "flex", gap: 3, marginTop: 10, overflowX: "auto" }} className="w-scroll">
          {heatmap.map((week, wi) => (
            <div key={wi} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {week.map((day, di) => (
                <div key={di} title={`${day.iso}: ${day.count}`} style={{ width: 10, height: 10, borderRadius: 2, background: shadeFor(day.count) }} />
              ))}
            </div>
          ))}
        </div>
      </Card>

      <StatList title="Best value" rows={bestValue} onOpenItem={onOpenItem} render={(it) => formatMoney(costPerWear(it)) + "/wear"} />
      <StatList title="Costing you most" rows={costingMost} onOpenItem={onOpenItem} render={(it) => formatMoney(costPerWear(it)) + "/wear"} />
      <StatList title="Most worn" rows={mostWorn} onOpenItem={onOpenItem} render={(it) => `${it.wears} wears`} />
      <StatList title="Forgotten" rows={forgotten} onOpenItem={onOpenItem} render={(it) => (it.lastWorn ? `${daysSince(it.lastWorn)} days ago` : "Never worn")} />

      <Card>
        <Eyebrow>Categories</Eyebrow>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 12 }}>
          <Donut data={categoryBreakdown} colors={donutColors} />
          <div style={{ flex: 1 }}>
            {categoryBreakdown.map((c, i) => (
              <div key={c.cat} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, marginBottom: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: 999, background: donutColors[i % donutColors.length] }} />
                <span style={{ color: C.text }}>{c.cat}</span>
                <span style={{ color: C.sub, marginLeft: "auto" }}>{c.n}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

function StatList({ title, rows, onOpenItem, render }) {
  if (!rows.length) return null;
  return (
    <Card style={{ marginBottom: 14 }}>
      <Eyebrow>{title}</Eyebrow>
      <div style={{ marginTop: 10 }}>
        {rows.map((it) => (
          <div key={it.id} onClick={() => onOpenItem(it.id)} className="w-press" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", cursor: "pointer", borderBottom: `1px solid ${C.line}` }}>
            <span style={{ fontSize: 13 }}>{it.name}</span>
            <span style={{ fontSize: 12, color: C.sub }}>{render(it)}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Donut({ data, colors }) {
  const size = 84, r = 32, cx = size / 2, cy = size / 2, circumference = 2 * Math.PI * r;
  let offset = 0;
  if (!data.length) return <div style={{ width: size, height: size, borderRadius: 999, background: C.wash, flexShrink: 0 }} />;
  return (
    <svg width={size} height={size} style={{ flexShrink: 0, transform: "rotate(-90deg)" }}>
      {data.map((d, i) => {
        const len = d.pct * circumference;
        const circle = (
          <circle
            key={d.cat}
            cx={cx} cy={cy} r={r} fill="none" stroke={colors[i % colors.length]} strokeWidth="12"
            strokeDasharray={`${len} ${circumference - len}`} strokeDashoffset={-offset}
          />
        );
        offset += len;
        return circle;
      })}
    </svg>
  );
}

/* ============================================================
   16. PROFILE SCREEN
   ============================================================ */

function ProfileScreen({ items, log, theme, onToggleTheme, onClear }) {
  const totalWears = items.reduce((s, i) => s + i.wears, 0);
  const totalSpent = items.reduce((s, i) => s + (i.price || 0), 0);
  const costs = items.map(costPerWear).filter((c) => c !== null);
  const avgCost = costs.length ? costs.reduce((a, b) => a + b, 0) / costs.length : null;
  const streak = computeStreak(log);

  const uniqueLast7 = useMemo(() => {
    const seen = new Set();
    const cursor = new Date();
    for (let i = 0; i < 7; i++) {
      const iso = isoDate(cursor);
      if (log[iso]) log[iso].items.forEach((id) => seen.add(id));
      cursor.setDate(cursor.getDate() - 1);
    }
    return seen.size;
  }, [log]);

  const badges = [
    { id: "starter", label: "Closet Starter", earned: items.length >= 5 },
    { id: "century", label: "100 Wears", earned: totalWears >= 100 },
    { id: "streak7", label: "Week Streak", earned: streak >= 7 },
    { id: "norepeat", label: "No-Repeat Week", earned: uniqueLast7 >= 7 },
    { id: "value", label: "Value Hunter", earned: items.some((i) => { const c = costPerWear(i); return c !== null && c <= 5; }) },
  ];

  return (
    <div style={{ paddingTop: 16, paddingBottom: 20 }}>
      <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 14 }}>Profile</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        <Card><Eyebrow>Items</Eyebrow><div style={{ fontSize: 20, fontWeight: 500, marginTop: 6 }}>{items.length}</div></Card>
        <Card><Eyebrow>Total wears</Eyebrow><div style={{ fontSize: 20, fontWeight: 500, marginTop: 6 }}>{totalWears}</div></Card>
        <Card><Eyebrow>Total spent</Eyebrow><div style={{ fontSize: 20, fontWeight: 500, marginTop: 6 }}>{formatMoney(totalSpent)}</div></Card>
        <Card><Eyebrow>Avg cost / wear</Eyebrow><div style={{ fontSize: 20, fontWeight: 500, marginTop: 6 }}>{avgCost !== null ? formatMoney(avgCost) : "—"}</div></Card>
      </div>

      <Card style={{ marginBottom: 14 }}>
        <Eyebrow>Badges</Eyebrow>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
          {badges.map((b) => (
            <span
              key={b.id}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 999, fontSize: 12, fontWeight: 500,
                background: b.earned ? C.invBg : "transparent", color: b.earned ? C.invText : C.faint, border: b.earned ? "none" : `1px solid ${C.line}`,
              }}
            >
              {b.earned && <CheckIcon size={12} />}
              {b.label}
            </span>
          ))}
        </div>
      </Card>

      <Card style={{ marginBottom: 14, background: C.accentSoft, border: "none" }}>
        <Eyebrow style={{ color: C.accent }}>Worn Plus</Eyebrow>
        <div style={{ fontSize: 14, fontWeight: 500, marginTop: 6 }}>Unlimited scans, closet export, and outfit insights</div>
        <button disabled style={{ marginTop: 12, padding: "9px 16px", borderRadius: 999, border: "none", background: C.faint, color: C.card, fontSize: 13, fontWeight: 500, cursor: "not-allowed", opacity: 0.7 }}>
          Coming soon
        </button>
      </Card>

      <Card>
        <Eyebrow>Data</Eyebrow>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12, paddingBottom: 12, borderBottom: `1px solid ${C.line}` }}>
          <span style={{ fontSize: 13 }}>Theme</span>
          <button className="w-press" onClick={onToggleTheme} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 999, border: `1px solid ${C.line}`, background: C.card, color: C.text, fontSize: 12, cursor: "pointer" }}>
            {theme === "dark" ? <MoonIcon size={14} /> : <SunIcon size={14} />}
            {theme === "dark" ? "Dark" : "Light"}
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
          <span style={{ fontSize: 13 }}>Clear everything</span>
          <button className="w-press" onClick={onClear} style={{ padding: "7px 12px", borderRadius: 999, border: "none", background: C.danger, color: "#fff", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
            Clear
          </button>
        </div>
      </Card>
    </div>
  );
}

/* ============================================================
   17. SHEET — LOG OUTFIT
   ============================================================ */

function LogOutfitSheet({ open, date, items, photos, currentIds, currentNote, onSave, onClose }) {
  const [selected, setSelected] = useState(currentIds);
  const [note, setNote] = useState(currentNote || "");

  function toggle(id) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  return (
    <Sheet open={open} onClose={onClose} title={formatDateLong(date)}>
      {CATEGORY_GROUPS.map((group) => {
        const groupItems = items.filter((it) => group.categories.includes(it.category));
        if (!groupItems.length) return null;
        return (
          <div key={group.label} style={{ marginBottom: 18 }}>
            <Eyebrow>{group.label}</Eyebrow>
            <div style={{ display: "flex", gap: 10, overflowX: "auto", marginTop: 8, paddingBottom: 4 }} className="w-scroll">
              {groupItems.map((it) => {
                const active = selected.includes(it.id);
                return (
                  <div key={it.id} onClick={() => toggle(it.id)} className="w-press" style={{ cursor: "pointer", textAlign: "center", width: 68, flexShrink: 0 }}>
                    <div style={{ position: "relative" }}>
                      <ItemThumb photo={photos[it.id]} size={64} />
                      {active && (
                        <span style={{ position: "absolute", top: -4, right: -4, width: 20, height: 20, borderRadius: 999, background: C.accent, color: C.onAccent, display: "flex", alignItems: "center", justifyContent: "center", animation: "wPop 260ms cubic-bezier(.34,1.4,.5,1) both" }}>
                          <CheckIcon size={12} />
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: C.sub, marginTop: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.name}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      <label style={{ display: "block", marginBottom: 18 }}>
        <div style={{ fontSize: 12, color: C.sub, marginBottom: 6 }}>Note (optional)</div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="Rained all afternoon…"
          style={{ width: "100%", padding: "11px 12px", borderRadius: 12, border: `1px solid ${C.line}`, background: C.card, color: C.text, outline: "none", resize: "none" }}
        />
      </label>

      <button className="w-press" onClick={() => onSave(date, selected, note)} style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "none", background: C.accent, color: C.onAccent, fontSize: 15, fontWeight: 500, cursor: "pointer" }}>
        Save outfit
      </button>
    </Sheet>
  );
}

/* ============================================================
   18. SHEET — ADD / EDIT ITEM (with scanner)
   ============================================================ */

function ItemFormSheet({ open, existing, existingPhoto, onSave, onDelete, onClose, showToast }) {
  const isEdit = !!existing;
  const [form, setForm] = useState(() => ({
    name: existing?.name || "",
    brand: existing?.brand || "",
    category: existing?.category || "",
    color: existing?.color || "",
    size: existing?.size || "",
    purchaseDate: existing?.purchaseDate || "",
    price: existing?.price ? String(existing.price) : "",
    priceBasis: "",
    season: existing?.season || "",
    condition: existing?.condition || "Good",
    notes: existing?.notes || "",
    favorite: existing?.favorite || false,
  }));
  const [draftPhoto, setDraftPhoto] = useState(existingPhoto || null);
  const [scanning, setScanning] = useState(false);
  const [flash, setFlash] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const libraryRef = useRef(null);
  const cameraRef = useRef(null);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleFile(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      setDraftPhoto(dataUrl);
    } catch (err) {
      showToast(err.message || "Couldn't use that photo");
    }
  }

  async function handleScan() {
    if (!draftPhoto) {
      showToast("Add a photo first");
      return;
    }
    setScanning(true);
    try {
      const result = await scanClothing(draftPhoto);
      if (!result) {
        showToast("Couldn't identify this item — fill it in manually");
      } else {
        const filled = {};
        setForm((prev) => {
          const next = { ...prev };
          if (result.category && !prev.category) { next.category = result.category; filled.category = true; }
          if (result.color && !prev.color) { next.color = result.color; filled.color = true; }
          if (result.brand && !prev.brand) { next.brand = result.brand; filled.brand = true; }
          if (result.name && !prev.name) { next.name = result.name; filled.name = true; }
          if (result.season && !prev.season) { next.season = result.season; filled.season = true; }
          if (result.price != null && !prev.price) { next.price = String(result.price); next.priceBasis = result.priceBasis || "typical"; filled.price = true; }
          return next;
        });
        setFlash(filled);
        setTimeout(() => setFlash({}), 2600);
        if (Object.keys(filled).length === 0) showToast("Scan didn't find anything new to fill in");
      }
    } catch {
      showToast("Scan failed — fill it in manually");
    } finally {
      setScanning(false);
    }
  }

  function handleSave() {
    if (!form.category) {
      showToast("Pick a category");
      return;
    }
    onSave(form, draftPhoto !== existingPhoto ? draftPhoto : null, existing ? existing.id : null);
  }

  return (
    <Sheet open={open} onClose={onClose} title={isEdit ? "Edit item" : "Add clothing"}>
      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <div style={{ width: 96, height: 96, borderRadius: 14, background: C.wash, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {draftPhoto ? <img src={draftPhoto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <ImageIcon size={30} />}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          <button className="w-press" onClick={() => libraryRef.current.click()} style={miniBtnStyle}><ImageIcon size={15} /> Library</button>
          <button className="w-press" onClick={() => cameraRef.current.click()} style={miniBtnStyle}><CameraIcon size={15} /> Camera</button>
          <button className="w-press" onClick={handleScan} disabled={scanning || !draftPhoto} style={{ ...miniBtnStyle, background: C.accentSoft, color: C.accent, opacity: !draftPhoto ? 0.5 : 1 }}>
            {scanning ? "Scanning…" : "Scan"}
          </button>
        </div>
        <input ref={libraryRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={handleFile} style={{ display: "none" }} />
      </div>

      <TextField label="Name" value={form.name} onChange={(v) => set("name", v)} placeholder="Nike Vintage Hoodie" flash={flash.name} />
      <TextField label="Brand" value={form.brand} onChange={(v) => set("brand", v)} placeholder="Unbranded" flash={flash.brand} />
      <SelectField label="Category" value={form.category} onChange={(v) => set("category", v)} options={CATEGORIES} flash={flash.category} />
      <TextField label="Color" value={form.color} onChange={(v) => set("color", v)} placeholder="Black" flash={flash.color} />
      <TextField label="Size" value={form.size} onChange={(v) => set("size", v)} placeholder="M" />
      <TextField label="Purchase date" type="date" value={form.purchaseDate} onChange={(v) => set("purchaseDate", v)} />
      <div>
        <TextField label="Price" type="number" value={form.price} onChange={(v) => set("price", v)} placeholder="65" flash={flash.price} />
        {form.priceBasis && form.priceBasis !== "tag" && (
          <div style={{ fontSize: 11, color: C.warning, marginTop: -10, marginBottom: 14 }}>
            {form.priceBasis === "retail" ? "Found online — may not match what you paid" : "Estimated from category — may not match what you paid"}
          </div>
        )}
      </div>
      <SelectField label="Season" value={form.season} onChange={(v) => set("season", v)} options={SEASONS} flash={flash.season} />
      <SelectField label="Condition" value={form.condition} onChange={(v) => set("condition", v)} options={CONDITIONS} />
      <label style={{ display: "block", marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: C.sub, marginBottom: 6 }}>Notes</div>
        <textarea
          value={form.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
          style={{ width: "100%", padding: "11px 12px", borderRadius: 12, border: `1px solid ${C.line}`, background: C.card, color: C.text, outline: "none", resize: "none" }}
        />
      </label>

      <button className="w-press" onClick={() => set("favorite", !form.favorite)} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, background: "none", border: "none", cursor: "pointer", color: form.favorite ? C.danger : C.sub, padding: 0 }}>
        <HeartIcon filled={form.favorite} /> {form.favorite ? "Favorited" : "Mark as favorite"}
      </button>

      <button className="w-press" onClick={handleSave} style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "none", background: C.accent, color: C.onAccent, fontSize: 15, fontWeight: 500, cursor: "pointer" }}>
        {isEdit ? "Save changes" : "Add to closet"}
      </button>

      {isEdit && (
        <button
          className="w-press"
          onClick={() => (confirmDelete ? onDelete(existing.id) : setConfirmDelete(true))}
          style={{ width: "100%", padding: "13px 0", marginTop: 10, borderRadius: 12, border: `1px solid ${confirmDelete ? C.danger : C.line}`, background: "transparent", color: C.danger, fontSize: 14, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
        >
          <TrashIcon size={15} /> {confirmDelete ? "Tap again to delete" : "Delete item"}
        </button>
      )}
    </Sheet>
  );
}

const miniBtnStyle = {
  display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "8px 10px", borderRadius: 10,
  border: `1px solid ${C.line}`, background: C.card, color: C.text, fontSize: 12, fontWeight: 500, cursor: "pointer",
};

/* ============================================================
   19. SHEET — ITEM DETAIL
   ============================================================ */

function ItemDetailSheet({ open, item, photo, log, onEdit, onWearToday, onClose }) {
  const cpw = costPerWear(item);
  const today = todayISO();
  const alreadyToday = log[today] && log[today].items.includes(item.id);
  const recentDates = useMemo(() => Object.keys(log).filter((k) => log[k].items.includes(item.id)).sort().reverse().slice(0, 5), [log, item.id]);

  return (
    <Sheet open={open} onClose={onClose}>
      <div style={{ display: "flex", gap: 14, marginBottom: 16 }}>
        <ItemThumb photo={photo} size={96} radius={14} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 500 }}>{item.name}</div>
          <div style={{ fontSize: 13, color: C.sub, marginTop: 2 }}>{item.brand} · {item.category}{item.size ? ` · ${item.size}` : ""}</div>
          <button className="w-press" onClick={onEdit} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, padding: "6px 12px", borderRadius: 999, border: `1px solid ${C.line}`, background: "transparent", color: C.text, fontSize: 12, cursor: "pointer" }}>
            <EditIcon size={13} /> Edit
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
        <Card style={{ padding: 10, textAlign: "center" }}>
          <div style={{ fontSize: 16, fontWeight: 500 }}>{item.wears}</div>
          <div style={{ fontSize: 10, color: C.sub, marginTop: 2 }}>Wears</div>
        </Card>
        <Card style={{ padding: 10, textAlign: "center" }}>
          <div style={{ fontSize: 16, fontWeight: 500 }}>{cpw !== null ? formatMoney(cpw) : "—"}</div>
          <div style={{ fontSize: 10, color: C.sub, marginTop: 2 }}>Cost/wear</div>
        </Card>
        <Card style={{ padding: 10, textAlign: "center" }}>
          <div style={{ fontSize: 16, fontWeight: 500 }}>{item.lastWorn ? formatDateShort(item.lastWorn) : "—"}</div>
          <div style={{ fontSize: 10, color: C.sub, marginTop: 2 }}>Last worn</div>
        </Card>
      </div>

      <button
        className="w-press"
        onClick={onWearToday}
        disabled={alreadyToday}
        style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "none", background: alreadyToday ? C.wash : C.accent, color: alreadyToday ? C.faint : C.onAccent, fontSize: 15, fontWeight: 500, cursor: alreadyToday ? "default" : "pointer", marginBottom: 16 }}
      >
        {alreadyToday ? "Worn today" : "Wearing this today"}
      </button>

      <Card style={{ marginBottom: 14 }}>
        <Eyebrow>Details</Eyebrow>
        <div style={{ marginTop: 8 }}>
          <DetailRow label="Color" value={item.color || "—"} />
          <DetailRow label="Season" value={item.season || "—"} />
          <DetailRow label="Condition" value={item.condition || "—"} />
          <DetailRow label="Price" value={item.price ? formatMoney(item.price) : "—"} />
          <DetailRow label="Purchased" value={item.purchaseDate ? formatDateShort(item.purchaseDate) : "—"} last />
        </div>
        {item.notes && <div style={{ fontSize: 13, color: C.sub, marginTop: 10, fontStyle: "italic" }}>{item.notes}</div>}
      </Card>

      {recentDates.length > 0 && (
        <Card>
          <Eyebrow>Recent wears</Eyebrow>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {recentDates.map((d) => (
              <span key={d} style={{ fontSize: 11, padding: "5px 10px", borderRadius: 999, background: C.wash, color: C.sub }}>{formatDateShort(d)}</span>
            ))}
          </div>
        </Card>
      )}
    </Sheet>
  );
}

function DetailRow({ label, value, last }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: last ? "none" : `1px solid ${C.line}`, fontSize: 13 }}>
      <span style={{ color: C.sub }}>{label}</span>
      <span style={{ color: C.text }}>{value}</span>
    </div>
  );
}

/* ============================================================
   20. SHEET — CLEAR EVERYTHING
   ============================================================ */

function ClearEverythingSheet({ open, onConfirm, onClose }) {
  const [confirmed, setConfirmed] = useState(false);
  return (
    <Sheet open={open} onClose={onClose} title="Clear everything">
      <div style={{ fontSize: 13, color: C.sub, marginBottom: 20, lineHeight: 1.5 }}>
        This deletes every item, photo, and logged outfit from this device. It cannot be undone.
      </div>
      <button
        className="w-press"
        onClick={() => (confirmed ? onConfirm() : setConfirmed(true))}
        style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "none", background: C.danger, color: "#fff", fontSize: 15, fontWeight: 500, cursor: "pointer", marginBottom: 10 }}
      >
        {confirmed ? "Tap again to confirm" : "Clear everything"}
      </button>
      <button className="w-press" onClick={onClose} style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: `1px solid ${C.line}`, background: "transparent", color: C.text, fontSize: 14, cursor: "pointer" }}>
        Cancel
      </button>
    </Sheet>
  );
}
