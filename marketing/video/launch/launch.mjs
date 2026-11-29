// The Mail Notifier launch clip. One scene drawn at any time t from the cues and the
// fixtures, in any of the three frames (16:9, 1:1, 9:16). The app's UI (menu bar item,
// native notification banner, popover) is rebuilt in HTML from the app's SwiftUI layout
// (Source/Views/MenuBarPopover.swift) and shown flat: Mail Notifier is a simple utility, so
// the motion comes from the interface and the type, not from a camera.
//
// Change the words in cues.mjs, the mail in fixtures.mjs and colors in brand.json. Never edit
// a rendered frame.

import { endCard } from "/_reel/runtime/endcard.mjs";
import { brandText, clamp, ease, escape, fillBrand, frame, grain, lerp, setValue, start, valueAt } from "/_reel/runtime/reel.mjs";

import CUES from "./cues.mjs";
import { ACCOUNTS, ARRIVING, BANNERS, CLOCK } from "./fixtures.mjs";

const { root, w, h, name: format } = frame();
root.dataset.format = format;
const shot = (id) => CUES.shots.find((s) => s.id === id);
const at = CUES.at;

const TOTAL = ACCOUNTS.reduce((n, a) => n + a.unread, 0);
const ARRIVE = at("checks", "arrive");
const LAND = at("checks", "land");
const STEPS = {
  envCount: [[0, 1], [at("close", "two"), 2], [at("close", "three"), 3]],
  menuCount: [[0, TOTAL], [ARRIVE, TOTAL + 1]],
  clock: [[0, CLOCK.before], [ARRIVE, CLOCK.after]],
  checked: [[0, `Last checked ${CLOCK.before}`], [ARRIVE, `Last checked ${CLOCK.after}`]],
  pill: [[0, `${TOTAL} unread`], [ARRIVE, `${TOTAL + 1} unread`]],
  personal: [[0, ACCOUNTS[0].unread], [ARRIVE, ACCOUNTS[0].unread + 1]],
};
/** Popover scale and caption placement per frame shape. */
const LAYOUT = { "16x9": { ui: 1.2, pop: 1.0 }, "1x1": { ui: 1.1, pop: 0.72 }, "9x16": { ui: 1.4, pop: 1.25 } }[format];

// ---- markup -----------------------------------------------------------------------------

const ICON = `<img class="mn-appicon" data-brand-src="logos.appIcon" alt="">`;
const ENVELOPE = `<svg class="mn-env" viewBox="0 0 22 16"><rect x="1" y="1" width="20" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 2.5 11 9.5 20 2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const BIG_ENVELOPE = `<svg class="mn-bigenv" viewBox="0 0 26 18"><rect x="0" y="0" width="26" height="18" rx="2.6" fill="currentColor"/><path d="M1.2 1.4 13 10.4 24.8 1.4" fill="none" stroke="var(--brand-deep)" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const PROVIDER = { gmail: "/launch/assets/gmail.svg", outlook: "/launch/assets/outlook.svg" };

/** A caption as one span per word, so words can sharpen in one after another. */
function words(text) {
  let accent = false;
  return brandText(text)
    .split(" ")
    .map((word) => {
      const opens = word.startsWith("*");
      if (opens) accent = true;
      const clean = word.replace(/\*/g, "");
      const html = `<span class="w${accent ? " a" : ""}">${escape(clean)}</span>`;
      if (word.endsWith("*") || word.endsWith("*.")) accent = false;
      return html;
    })
    .join(" ");
}

const banner = (b, i) => `
  <div class="mn-banner" data-banner="${i}">
    ${ICON}
    <div class="mn-banner-text">
      <div class="mn-banner-top"><b>${escape(b.from)}</b><span>now</span></div>
      <div class="mn-banner-subject">${escape(b.subject)}</div>
      <div class="mn-banner-body">${escape(b.body)}</div>
    </div>
  </div>`;

const row = (r) => `
  <div class="mn-row"><div class="mn-row-top"><b>${escape(r.from)}</b><span>${escape(r.time)}</span></div><div class="mn-row-subject">${escape(r.subject)}</div></div>`;

const card = (a) => `
  <div class="mn-card${a.open ? " open" : ""}">
    <div class="mn-card-head">
      <div class="mn-badge"><img src="${PROVIDER[a.provider]}" alt=""></div>
      <div class="mn-card-email">${escape(a.email)}</div>
      ${a.unread || a.id === "personal" ? `<div class="mn-chip${a.id === "personal" ? " v-personal" : ""}">${a.unread}</div>` : ""}
      <svg class="mn-chev" viewBox="0 0 10 10"><path d="M3 1.5 7 5 3 8.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>
    </div>
    ${a.open ? `<div class="mn-rows"><div class="mn-arrive">${row(ARRIVING)}</div>${a.rows.map(row).join("")}</div>` : ""}
  </div>`;

const tool = (d) => `<div class="mn-tool"><svg viewBox="0 0 20 20">${d}</svg></div>`;

root.innerHTML = `
  <div class="mn-bg"><i class="mn-blob b1"></i><i class="mn-blob b2"></i></div>
  <div class="mn-mark">${ICON}<b data-brand="name"></b></div>
  <div class="mn-menubar">
    <b>Finder</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span>
    <div class="mn-menubar-right">
      <div class="mn-item">${ENVELOPE}<span class="mn-count v-menuCount"></span></div>
      <span class="mn-day">${CLOCK.day}</span><span class="v-clock"></span>
    </div>
  </div>
  ${CUES.shots.filter((s) => s.caption).map((s) => `<div class="mn-cap${s.long ? " long" : ""}" data-shot="${s.id}">${words(s.caption)}</div>`).join("")}
  <div class="mn-ui">
    <div class="mn-stack">
      <div class="mn-ghost" data-ghost="1"></div><div class="mn-ghost" data-ghost="0"></div>
      ${BANNERS.map(banner).join("")}
    </div>
  </div>
  <div class="mn-envwrap"><i class="mn-ring"></i>${BIG_ENVELOPE}<span class="mn-envcount v-envCount"></span></div>
  <div class="mn-popover">
    <div class="mn-pop-head">
      ${ICON}
      <div class="mn-pop-title"><b data-brand="name"></b><span class="v-checked"></span></div>
      <div class="mn-pill">${ENVELOPE}<span class="v-pill"></span></div>
    </div>
    <div class="mn-cards">${ACCOUNTS.map(card).join("")}</div>
    <div class="mn-bottom">
      ${tool('<path d="M16 10a6 6 0 1 1-2-4.5M16 3v3h-3" fill="none" stroke="currentColor" stroke-width="1.8"/>')}
      ${tool('<rect x="3" y="4" width="14" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 8h14" stroke="currentColor" stroke-width="1.8"/>')}
      ${tool('<circle cx="10" cy="10" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2.5"/>')}
      <div style="flex:1"></div>
      ${tool('<path d="M10 3v7M6 5.5a6 6 0 1 0 8 0" fill="none" stroke="currentColor" stroke-width="1.8"/>')}
    </div>
  </div>`;
fillBrand(root);

// Provider marks pop in after their names in the second caption.
for (const [name, key] of [["Gmail", "gmail"], ["Outlook.", "outlook"]]) {
  const word = [...root.querySelectorAll('[data-shot="providers"] .w')].find((el) => el.textContent === name);
  // Word and mark in one unbreakable box, so the mark never wraps onto a line of its own.
  const box = document.createElement("span");
  box.className = "mn-nowrap";
  word.replaceWith(box);
  box.append(word);
  box.insertAdjacentHTML("beforeend", `<img class="mn-inline" data-provider="${key}" src="${PROVIDER[key]}" alt="">`);
}

const $ = (sel) => root.querySelector(sel);
const $$ = (sel) => [...root.querySelectorAll(sel)];
const card4 = endCard(root, { line: "lines.cta", duration: shot("end").end - shot("end").start });
const grainAt = grain(root);

// Fixed geometry, measured on the first frame (after fonts load, before anything moves): the
// menu bar item the envelope flies into, and the envelope's resting place.
const ui = $(".mn-ui");
const popover = $(".mn-popover");
let geo = null;
function measure() {
  const item = $(".mn-item").getBoundingClientRect();
  // Right under the item, but never past the frame's left edge.
  popover.style.right = `${Math.round(Math.min(w - item.right - 6, w - 40 - 760 * LAYOUT.pop))}px`;
  return {
    icon: $(".mn-item .mn-env").getBoundingClientRect(),
    wrap: $(".mn-envwrap").getBoundingClientRect(),
    rest: $(".mn-envwrap .mn-bigenv").getBoundingClientRect(),
  };
}

// ---- motion -------------------------------------------------------------------------------

/** Opacity, blur and rise for something that sharpens in `since` seconds after it starts. */
function sharpen(el, since, { rise = 18, dur = 0.55, blur = 10 } = {}) {
  const p = ease.outQuint(clamp(since / dur));
  el.style.opacity = since < 0 ? "0" : p.toFixed(4);
  el.style.filter = p >= 1 ? "none" : `blur(${(blur * (1 - p)).toFixed(3)}px)`;
  el.style.transform = `translateY(${(rise * (1 - p)).toFixed(2)}px)`;
}

/** A spring overshoot that settles: 0 at rest, about 0.12 at its peak. */
const bounce = (since) => (since < 0 ? 0 : Math.exp(-since * 6) * Math.sin(since * 14) * 0.12);

function captions(t) {
  for (const el of $$(".mn-cap")) {
    const s = shot(el.dataset.shot);
    const outAt = s.start + (s.events?.captionOut ?? s.end - s.start - 0.22);
    const out = clamp((t - outAt) / 0.22);
    el.style.display = t >= s.start && t < s.end ? "block" : "none";
    if (el.style.display === "none") continue;
    el.style.opacity = (1 - out).toFixed(4);
    el.style.filter = out > 0 ? `blur(${(8 * out).toFixed(3)}px)` : "none";
    el.querySelectorAll(".w").forEach((word, i) => sharpen(word, t - s.start - 0.08 - i * 0.045, { rise: 26, dur: 0.5 }));
    for (const img of el.querySelectorAll(".mn-inline")) {
      const since = t - at("providers", img.dataset.provider);
      img.style.opacity = since < 0 ? "0" : clamp(since / 0.12).toFixed(4);
      img.style.transform = `scale(${since < 0 ? 0.4 : (ease.outQuint(clamp(since / 0.3)) * 0.6 + 0.4 + bounce(since) * 2).toFixed(4)})`;
    }
  }
}

const BANNER_AT = [at("notify", "banner"), at("providers", "banner"), at("unlimited", "banner")];
const EXIT = at("close", "exit");
const STACK = [at("unlimited", "stack1"), at("unlimited", "stack2")];

function banners(t) {
  const gone = ease.inOutCubic(clamp((t - EXIT) / 0.45));
  $(".mn-stack").style.display = gone >= 1 ? "none" : "block";
  for (const el of $$("[data-banner]")) {
    const i = Number(el.dataset.banner);
    const since = t - BANNER_AT[i];
    const slide = ease.outQuint(clamp(since / 0.55));
    el.style.opacity = since < 0 ? "0" : (clamp(since / 0.15) * (1 - gone)).toFixed(4);
    el.style.transform = `translateX(${((1 - slide) * 520 + gone * 900 + i * 40 * gone).toFixed(2)}px)`;
    // The icon taps once when its banner lands, like a real notification arriving.
    el.querySelector(".mn-appicon").style.transform = `scale(${(1 + bounce(since - 0.25) * 1.6).toFixed(4)})`;
  }
  // Two more notifications pile up under the third: there is no limit.
  for (const el of $$("[data-ghost]")) {
    const k = Number(el.dataset.ghost);
    const since = t - STACK[k];
    const p = ease.outQuint(clamp(since / 0.45));
    el.style.opacity = since < 0 ? "0" : ((0.75 - 0.25 * k) * (1 - gone)).toFixed(4);
    el.style.transform = `translate(${(gone * 900).toFixed(2)}px, ${(p * (16 + 16 * k)).toFixed(2)}px) scale(${(1 - 0.05 * (k + 1)).toFixed(3)})`;
  }
}

function envelope(t) {
  const wrap = $(".mn-envwrap");
  const since = t - at("close", "envelope");
  const fly = ease.inOutCubic(clamp((t - at("close", "fly")) / 0.55));
  wrap.style.display = since < 0 || fly >= 1 ? "none" : "flex";
  if (wrap.style.display === "none") return;
  setValue($$(".v-envCount"), valueAt(STEPS.envCount, t));
  const pop = (ease.outQuint(clamp(since / 0.35)) * 0.4 + 0.6 + bounce(since) * 1.5) * LAYOUT.ui;
  // Fly from the resting spot into the menu bar item, shrinking to its icon's size.
  const { icon, wrap: envWrap, rest: envRest } = geo;
  const cx = envRest.left + envRest.width / 2;
  const cy = envRest.top + envRest.height / 2;
  const tx = (icon.left + icon.width / 2 - cx) * fly;
  const ty = (icon.top + icon.height / 2 - cy) * fly;
  const scale = lerp(pop, icon.width / envRest.width, fly);
  wrap.style.opacity = since < 0 ? "0" : clamp(since / 0.12).toFixed(4);
  wrap.style.transformOrigin = `${(cx - envWrap.left).toFixed(2)}px ${(cy - envWrap.top).toFixed(2)}px`;
  wrap.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(4)})`;
  $(".mn-envcount").style.opacity = (1 - clamp(fly * 3)).toFixed(4);
  // A ring goes out from the envelope on every new message.
  const tick = [at("close", "envelope"), at("close", "two"), at("close", "three")].filter((x) => t >= x).pop();
  const r = clamp((t - tick) / 0.7);
  const ring = $(".mn-ring");
  ring.style.opacity = (0.6 * (1 - r) * (1 - fly)).toFixed(4);
  ring.style.transform = `scale(${(0.8 + 0.9 * ease.outQuint(r)).toFixed(4)})`;
}

function menubar(t) {
  const since = t - at("close", "menubar");
  const p = ease.outQuint(clamp(since / 0.45));
  const bar = $(".mn-menubar");
  const show = since >= 0 && t < shot("end").start;
  bar.style.display = show ? "flex" : "none";
  bar.style.transform = `translateY(${(-60 * (1 - p)).toFixed(2)}px)`;
  $(".mn-mark").style.opacity = show ? (1 - p).toFixed(4) : "1";
  // The item lights up when the envelope lands in it, and again when mail arrives.
  const flash = Math.max(0, 1 - Math.abs(t - LAND - 0.1) / 0.35, 1 - Math.abs(t - ARRIVE - 0.1) / 0.35);
  $(".mn-item").style.background = `color-mix(in srgb, var(--brand-on-deep) ${(18 + 22 * flash).toFixed(2)}%, transparent)`;
}

function popoverAt(t) {
  const since = t - at("checks", "open");
  const show = since >= 0 && t < shot("end").start;
  popover.style.display = show ? "block" : "none";
  if (!show) return;
  const p = ease.outQuint(clamp(since / 0.3));
  popover.style.opacity = p.toFixed(4);
  popover.style.transform = `translateY(${(-10 * (1 - p)).toFixed(2)}px) scale(${(LAYOUT.pop * (0.96 + 0.04 * p)).toFixed(4)})`;
  const a = t - ARRIVE;
  const arrive = $(".mn-arrive");
  arrive.style.height = `${(78 * ease.inOutCubic(clamp(a / 0.42))).toFixed(2)}px`;
  arrive.style.opacity = a < 0 ? "0" : ease.outQuint(clamp(a / 0.36)).toFixed(4);
  const glow = a < 0 ? 0 : a < 0.15 ? a / 0.15 : 1 - ease.inOutCubic(clamp((a - 0.5) / 1.1));
  arrive.firstElementChild.style.background = `color-mix(in srgb, var(--ui-primary) ${(14 * glow).toFixed(2)}%, transparent)`;
}

/** The background glow drifts slowly the whole time, so no frame is ever static. */
function background(t) {
  $(".b1").style.transform = `translate(${(160 * Math.sin(t * 0.23)).toFixed(2)}px, ${(90 * Math.cos(t * 0.19)).toFixed(2)}px)`;
  $(".b2").style.transform = `translate(${(-140 * Math.cos(t * 0.17)).toFixed(2)}px, ${(110 * Math.sin(t * 0.21)).toFixed(2)}px)`;
}

function frameAt(t) {
  geo ??= measure();
  for (const [key, steps] of Object.entries(STEPS)) if (key !== "envCount") setValue($$(`.v-${key}`), valueAt(steps, t));
  background(t);
  captions(t);
  banners(t);
  envelope(t);
  menubar(t);
  popoverAt(t);
  // A slow push on the interface keeps held shots alive, so every cut lands on motion.
  const s = CUES.shots.find((x) => t >= x.start && t < x.end) ?? shot("end");
  ui.style.transform = `scale(${(LAYOUT.ui * (1 + 0.03 * clamp((t - s.start) / (s.end - s.start)))).toFixed(5)})`;
  card4(t - shot("end").start);
  grainAt(t);
}

start({ duration: CUES.duration, frameAt });
