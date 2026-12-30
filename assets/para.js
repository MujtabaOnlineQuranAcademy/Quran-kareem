(function(){
'use strict';
const Q = window.QK, PAGES = Q.pages;
const IMGS = PAGES.map(pg => "pages/" + pg.img + ".jpg");
const SURAH = window.QK_SURAHS.map(s => s[0]);
const KEY = "quran-cfg";
const I = window.QK_I18N, T = I.t;
const ud = n => I.num(n);
const $ = id => document.getElementById(id);
const pgLabel = p => PAGES[p].cover ? T("cover") : T("page_n", { n:ud(PAGES[p].page) });

/* ---------- رنگوں کی فہرستیں: [نام, اندرونی رنگ, نمونہ/کنارہ] ---------- */
const AYAH_C = [
  ["ہر آیت کا اپنا رنگ", null, null],
  ["پیلا",   "rgba(255,210,24,.62)", "#ffd600"], ["سبز",    "rgba(85,185,95,.60)", "#4caf50"],
  ["سرخ",    "rgba(244,80,75,.58)", "#f44336"], ["نیلا",   "rgba(80,145,248,.58)", "#4285f4"],
  ["نارنجی", "rgba(255,155,20,.60)", "#ff9800"], ["جامنی",  "rgba(165,70,195,.58)", "#9c27b0"],
  ["بغیر رنگ (صرف کنارہ)", "rgba(0,0,0,0)", ""]
];
const RING_C = [
  ["خودکار", null], ["سرخ", "#c62828"], ["سیاہ", "#111111"], ["نیلا", "#1565c0"], ["سبز", "#2e7d32"], ["سفید", "#ffffff"]
];
const CUR_C = [
  ["پیلا",   "rgba(255,210,32,.63)", "#a16207", "#facc15"], ["سبز", "rgba(85,185,95,.62)", "#1b5e20", "#4caf50"],
  ["نیلا",   "rgba(80,145,248,.60)", "#0d47a1", "#4285f4"], ["نارنجی", "rgba(255,155,20,.62)", "#a85b00", "#ff9800"],
  ["گلابی",  "rgba(240,120,175,.62)", "#880e4f", "#ec407a"]
];
const BAD_C = [
  ["سرخ",    "rgba(240,85,80,.64)", "#991b1b", "#ef4444"], ["جامنی", "rgba(160,80,225,.62)", "#4c1d95", "#9333ea"],
  ["نارنجی", "rgba(249,125,30,.64)", "#9a3412", "#f97316"], ["سیاہ",  "rgba(30,30,30,.48)",    "#000000", "#222222"]
];
const CFG = { ayah:0, ring:0, cur:0, bad:0, alpha:52 };
try { const c = JSON.parse(localStorage.getItem(KEY) || "null");
  if (c) { ["ayah","ring","cur","bad","alpha"].forEach(k => { if (typeof c[k] === "number") CFG[k] = c[k]; });
           if (!AYAH_C[CFG.ayah]) CFG.ayah = 0; if (!RING_C[CFG.ring]) CFG.ring = 0; if (!CUR_C[CFG.cur]) CFG.cur = 0; if (!BAD_C[CFG.bad]) CFG.bad = 0; } } catch(e) {}
const saveCfg = () => { try { localStorage.setItem(KEY, JSON.stringify(CFG)); } catch(e) {} };

/* ---------- حالت ---------- */
let G = 4;
let tokens = [], words = [], ayahs = [];
const S = { mode:"idle", ayah:null, pos:null, lock:null, from:null, flash:null, auto:null };

/* ---------- ٹوکن بنانا ---------- */
function tokenize(){
  tokens = []; words = []; ayahs = [];
  let surah = Q.init[0] - 1, num = Q.init[1];
  const mk = () => ({ id:ayahs.length, surah, num, hue:0, toks:[], words:[] });
  let cur = mk(); ayahs.push(cur);
  const newSurah = (s) => {
    surah = s; num = 1;
    if (!cur.toks.length) { cur.surah = surah; cur.num = num; }
    else { cur = mk(); ayahs.push(cur); }
  };
  PAGES.forEach((pg, p) => {
    if (pg.force) newSurah(pg.force[0] - 1);
    let prevH = false;
    pg.rows.forEach((row, r) => {
      if (row.header) { if (!row.tail && !prevH) newSurah(surah + 1); prevH = true; return; }
      prevH = false;
      const items = [];
      const m = [];
      row.runs.forEach(ru => {
        if (m.length && ru[0] - m[m.length-1][1] - 1 < G) m[m.length-1][1] = ru[1];
        else m.push([ru[0], ru[1]]);
      });
      m.forEach(([a,b]) => items.push({ x0:a, x1:b, type:"w" }));
      row.markers.forEach(([cx,w]) => items.push({ x0:cx - w/2 - 2, x1:cx + w/2 + 2, type:"e" }));
      items.sort((a,b) => b.x1 - a.x1);
      items.forEach(it => {
        const t = { id:tokens.length, p, r, x0:it.x0, x1:it.x1, y0:row.y0, y1:row.y1, type:it.type, a:cur.id, wi:-1 };
        tokens.push(t); cur.toks.push(t.id);
        if (t.type === "w") { t.wi = cur.words.length; t.gi = words.length; cur.words.push(t.id); words.push(t.id); }
        else { num++; cur = mk(); ayahs.push(cur); }
      });
    });
  });
  if (!cur.toks.length) ayahs.pop();
  ayahs.forEach((a,i) => { a.hue = (i * 137.508) % 360; a.sat = 70; a.light = (i % 2) ? 68 : 76; });
}

/* ---------- ڈرائنگ ---------- */
const NS = "http://www.w3.org/2000/svg";
function el(name, attrs, parent){
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const col = (a, l, al) => `hsla(${a.hue.toFixed(0)},${a.sat}%,${l ?? a.light}%,${al ?? 1})`;

function segments(ayah){
  const map = new Map();
  ayah.toks.forEach(id => {
    const t = tokens[id], k = t.p + ":" + t.r;
    const s = map.get(k) || { p:t.p, r:t.r, x0:1e9, x1:-1e9, y0:t.y0, y1:t.y1 };
    s.x0 = Math.min(s.x0, t.x0); s.x1 = Math.max(s.x1, t.x1);
    map.set(k, s);
  });
  return [...map.values()];
}

function buildPages(){
  const wrap = $("wrap"); wrap.innerHTML = "";
  PAGES.forEach((pg, p) => {
    const blk = document.createElement("section"); blk.className = "pgb"; blk.id = "pgb" + p;
    const bar = document.createElement("div"); bar.className = "plinks";
    bar.innerHTML = '<a href="https://moqacademy.pk/" target="_blank" rel="noopener">https://moqacademy.pk</a>' +
      '<span class="pno" data-p="' + p + '">' + pgLabel(p) + '</span>' +
      '<a href="https://onlinequranstudy.com/" target="_blank" rel="noopener">https://onlinequranstudy.com/</a>';
    blk.appendChild(bar);
    const d = document.createElement("div"); d.className = "pg"; d.id = "pg" + p;
    d.style.aspectRatio = pg.W + "/" + pg.H;
    const img = document.createElement("img"); img.src = IMGS[p]; img.alt = pgLabel(p);
    img.loading = p < 2 ? "eager" : "lazy"; img.decoding = "async"; img.width = pg.W; img.height = pg.H; d.appendChild(img);
    const svg = el("svg", { viewBox:`0 0 ${pg.W} ${pg.H}`, preserveAspectRatio:"none" }, d);
    el("g", { class:"blend base" }, svg);
    el("g", { class:"blend hl" }, svg);
    el("g", { class:"hits" }, svg);
    blk.appendChild(d); wrap.appendChild(blk);
  });
  drawBase(); drawHits();
}

function drawBase(){
  const on = $("tint").checked, al = CFG.alpha / 100;
  PAGES.forEach((pg, p) => {
    const g = document.querySelector(`#pg${p} .base`); g.innerHTML = "";
    if (!on) return;
    ayahs.forEach(a => segments(a).filter(s => s.p === p).forEach(s => {
      el("rect", { x:s.x0-3, y:s.y0, width:s.x1-s.x0+6, height:s.y1-s.y0, rx:4, fill:col(a, a.light, al) }, g);
    }));
    pg.rows.forEach((row, r) => {
      if (row.header) return;
      const ts = tokens.filter(t => t.p === p && t.r === r);
      if (!ts.length) return;
      const first = ts[0], last = ts[ts.length-1], h = row.y1 - row.y0;
      el("rect", { x:pg.W-13, y:row.y0+2, width:11, height:h-4, rx:4, fill:col(ayahs[first.a], 52, .95) }, g);
      el("rect", { x:2,       y:row.y0+2, width:11, height:h-4, rx:4, fill:col(ayahs[last.a], 52, .95) }, g);
    });
  });
}

function drawHits(){
  PAGES.forEach((pg, p) => {
    const g = document.querySelector(`#pg${p} .hits`); g.innerHTML = "";
    tokens.filter(t => t.p === p).forEach(t => {
      el("rect", { class:"hit", x:t.x0-1, y:t.y0, width:t.x1-t.x0+2, height:t.y1-t.y0, "data-t":t.id }, g);
    });
  });
}

function drawHighlight(){
  document.querySelectorAll(".hl").forEach(g => g.innerHTML = "");
  const gOf = p => document.querySelector(`#pg${p} .hl`);
  const word = (t, fill, stroke, cls) =>
    el("rect", { x:t.x0-2, y:t.y0, width:t.x1-t.x0+4, height:t.y1-t.y0, rx:4, fill, stroke, "stroke-width":2.5, class:cls||"" }, gOf(t.p));
  const cur = CUR_C[CFG.cur], bad = BAD_C[CFG.bad];
  if (S.mode === "ayah" && S.ayah !== null) {
    const a = ayahs[S.ayah], F = AYAH_C[CFG.ayah], R = RING_C[CFG.ring];
    const fill = F[1] === null ? col(a, 66, 0.62) : F[1];
    const stroke = R[1] === null ? col(a, 30, 1) : R[1];
    segments(a).forEach(s => el("rect", { x:s.x0-4, y:s.y0, width:s.x1-s.x0+8, height:s.y1-s.y0, rx:4, fill, stroke, "stroke-width":2.8 }, gOf(s.p)));
  }
  if (S.mode === "mistake" && S.lock !== null) word(tokens[S.lock], bad[1], bad[2], "pulse");
  if (S.mode === "track" && S.pos !== null) {
    const a = ayahs[tokens[words[S.pos]].a];
    a.words.forEach(id => { const t = tokens[id]; if (t.gi < S.pos)
      el("rect", { x:t.x0, y:t.y1-9, width:t.x1-t.x0, height:4, rx:2, fill:"rgba(34,197,94,.95)" }, gOf(t.p)); });
    const t = tokens[words[S.pos]];
    if (S.lock !== null) word(t, bad[1], bad[2], "pulse"); else word(t, cur[1], cur[2]);
  }
  if (S.flash !== null) word(tokens[S.flash], "rgba(45,200,105,.62)", "#166534");
}

/* ---------- حالت کی پٹی ---------- */
function toast(msg){ const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.h); toast.h = setTimeout(() => t
