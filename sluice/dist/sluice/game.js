'use strict';

/* ============================================================
   SLUICE — a small 3D incremental game
   One paper cup. One reservoir. One terrible plan.
   ============================================================ */

const DAM_MAX = 10_240_000;       // litres
const BASE_PRICE = 1;             // $ per litre before filters
const SAVE_KEY = 'sluice.save.v1';
const OFFLINE_CAP_SEC = 8 * 60 * 60;

/* ---------------- definitions ---------------- */

const CONTAINERS = [
  { id: 'cup',       name: 'Paper Cup',       cap: 1,      cost: 0, desc: 'Holds water. Suspiciously little of it.', quip: 'It is technically a container.' },
  { id: 'bottle',    name: 'Plastic Bottle',  cap: 3,      cost: 5, desc: 'The cap is already lost.', quip: 'Hydration, but worse.' },
  { id: 'can',       name: 'Watering Can',    cap: 10,     cost: 30, desc: 'Comes with a spout. Fancy.', quip: 'The garden remains imaginary.' },
  { id: 'bucket',    name: 'Big Bucket',      cap: 30,     cost: 180, desc: 'Mop not included.', quip: 'Your arms have filed a complaint.' },
  { id: 'barrel',    name: 'Rain Barrel',     cap: 80,     cost: 1_200, desc: '100% recycled rain.', quip: 'Now we are getting somewhere.' },
  { id: 'tote',      name: 'IBC Tote',        cap: 200,    cost: 9_000, desc: 'Industrial. Slightly haunted.', quip: 'It smells like a chemical you cannot pronounce.' },
  { id: 'truck',     name: 'Tanker Truck',    cap: 500,    cost: 70_000, desc: 'The cup has been avenged.', quip: 'License plate: DRAIN-1.' },
  { id: 'barge',     name: 'River Barge',     cap: 1_500,  cost: 600_000, desc: 'Now we are draining.', quip: 'The dam is starting to look nervous.' },
];

const STORAGES = [
  { id: 'rusty',     name: 'Rusty Bucket',    cap: 5,        cost: 0, desc: 'Leaks a little. Builds character.', quip: '' },
  { id: 'jerry',     name: 'Jerrycan Rack',   cap: 30,       cost: 20, desc: 'Six cans and a dream.', quip: 'The floor is now a puddle.' },
  { id: 'rainbarrel',name: 'Rain Barrel',     cap: 200,      cost: 120, desc: 'A barrel, but for rain.', quip: 'It came with a free mosquito.' },
  { id: 'smalltank', name: 'Small Tank',      cap: 1_500,    cost: 900, desc: 'A bathtub with ambition.', quip: 'Do not ask where it came from.' },
  { id: 'steeltank', name: 'Steel Tank',      cap: 10_000,   cost: 6_000, desc: 'Industrial-grade holding.', quip: 'It clangs ominously at night.' },
  { id: 'cistern',   name: 'Concrete Cistern',cap: 80_000,   cost: 40_000, desc: 'Buried. Mysterious. Damp.', quip: 'The previous owner left a note. It says "sorry".' },
  { id: 'reservoir', name: 'Holding Reservoir',cap: 600_000, cost: 300_000, desc: 'A lake you own now.', quip: 'Local ducks have questions.' },
  { id: 'silo',      name: 'Giant Silo',      cap: 4_000_000,cost: 2_000_000, desc: 'Visible from space. Probably.', quip: 'You can hear the water sloshing from here.' },
];

const PUMPS = [
  { id: 'hand',       name: 'Hand Pump',      cost: 12,        growth: 1.16, rate: 1,       watt: 0, desc: 'You, but mechanical.' },
  { id: 'electric',   name: 'Electric Pump',  cost: 180,       growth: 1.16, rate: 12,      watt: 6, desc: 'Runs on hope and 6 watts.' },
  { id: 'industrial', name: 'Industrial Pump',cost: 2_000,     growth: 1.17, rate: 90,      watt: 35, desc: 'Loud. Effective. Neighbors hate it.' },
  { id: 'turbine',    name: 'Turbine Pump',   cost: 25_000,    growth: 1.18, rate: 700,     watt: 200, desc: 'Spins the water into submission.' },
  { id: 'siphon',     name: 'Siphon Array',   cost: 300_000,   growth: 1.19, rate: 6_000,   watt: 1_100, desc: 'Physics is doing the heavy lifting.' },
  { id: 'mega',       name: 'Mega Siphon',    cost: 3_000_000, growth: 1.20, rate: 50_000,  watt: 8_000, desc: 'The dam asks for a lawyer.' },
];

const POWERS = [
  { id: 'solar',   name: 'Solar Panel',      cost: 120,     growth: 1.18, out: 12, desc: 'Works great at night. Not really.' },
  { id: 'wind',    name: 'Wind Turbine',     cost: 800,     growth: 1.19, out: 60, desc: 'Rubs the birds the wrong way.' },
  { id: 'diesel',  name: 'Diesel Generator', cost: 4_000,   growth: 1.20, out: 350, desc: 'Vroom. Also a smell.' },
  { id: 'hydro',   name: 'Hydro Turbine',    cost: 30_000,  growth: 1.21, out: 2_500, desc: 'Powered by the water you are draining.' },
  { id: 'nuclear', name: 'Nuclear Cell',     cost: 300_000, growth: 1.22, out: 25_000, desc: 'Tiny. Glowy. Probably fine.' },
];

const FILTERS = [
  { id: 'cloth',  name: 'Cloth Filter',       cost: 80,       mult: 1.5, desc: 'Catches the visible regrets.', quip: 'The water is now "rustic".' },
  { id: 'sand',   name: 'Sand Filter',        cost: 700,      mult: 1.4, desc: 'Gravel, but motivated.', quip: 'Sand: nature’s tiny bouncer.' },
  { id: 'carbon', name: 'Carbon Filter',      cost: 5_000,    mult: 1.5, desc: 'Black magic. Literally carbon.', quip: 'Tastes like nothing. Premium nothing.' },
  { id: 'ro',     name: 'Reverse Osmosis',    cost: 45_000,   mult: 1.6, desc: 'Water so pure it is rude.', quip: 'You can finally legally call it "water".' },
  { id: 'uv',     name: 'UV Sterilizer',      cost: 400_000,  mult: 1.5, desc: 'Purple light, cleaner profit.', quip: 'The bacteria have moved out.' },
  { id: 'lab',    name: 'Lab-Grade Polisher', cost: 3_000_000,mult: 1.7, desc: 'Sells to billionaires in tiny bottles.', quip: 'Label: "Artisanal Dam Reserve".' },
];

const BOTTLERS = [
  { id: 'machine', name: 'Bottling Machine', cost: 1_500,      rate: 15, desc: 'Caps, fills, and forgets you exist.', quip: 'It works while you stare at it.' },
  { id: 'line',    name: 'Packing Line',     cost: 15_000,     rate: 250, desc: 'Cardboard and efficiency.', quip: 'The boxes are endless. So is the water.' },
  { id: 'kiosk',   name: 'Auto Kiosk',       cost: 120_000,    rate: 3_000, desc: 'Sells water to people who could use a tap.', quip: 'Now open 24/7. No bathroom.' },
  { id: 'plant',   name: 'Bottling Plant',   cost: 1_000_000,  rate: 40_000, desc: 'A building that turns lake into money.', quip: 'You are the reason for the phrase "bottled water".' },
  { id: 'global',  name: 'Global Distribution',cost: 8_000_000,rate: 500_000, desc: 'The dam drains itself out of embarrassment.', quip: 'We are no longer asking to be stopped.' },
];

const MILESTONES = [
  [0.05, '5% drained. The ducks are getting nervous.'],
  [0.10, '10% drained. You are officially "making progress".'],
  [0.25, 'A quarter gone. The local fish have filed a complaint.'],
  [0.50, 'Halfway. You can see a shopping cart down there.'],
  [0.75, '75%. The bottom is starting to look like a choice.'],
  [0.90, 'Almost there. Something is glinting at the bottom.'],
  [0.99, '99%. Whatever it is, it is wearing a tiny hat.'],
];

/* ---------------- state ---------------- */

function freshState() {
  return {
    v: 1,
    money: 0,
    damWater: DAM_MAX,
    buffer: 0,
    containerIdx: 0,
    storageIdx: 0,
    filterIdx: -1,
    bottlerIdx: -1,
    pumps: {},
    powers: {},
    damNo: 1,
    permaMult: 1,
    totalDrained: 0,
    totalEarned: 0,
    runDrained: 0,
    runEarned: 0,
    runStart: Date.now(),
    scoops: 0,
    sells: 0,
    damsDone: 0,
    bestRunMs: null,
    lastRunMs: null,
    milestones: {},
    muted: false,
    seenHint: false,
    tutorialDone: false,
    won: false,
    lastSeen: Date.now(),
    rain: { active: false, until: 0, nextAt: Date.now() + 90_000 },
  };
}

let state = freshState();

/* ---------------- helpers ---------------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
const byId = (arr, id) => arr.find((x) => x.id === id);

/* Custom line icons keyed by equipment id (emoji are not used anywhere). */
const ICON_FOR = {
  cup: 'cup', bottle: 'bottle', can: 'can', bucket: 'bucket', barrel: 'barrel',
  tote: 'tote', truck: 'truck', barge: 'barge',
  rusty: 'bucket', jerry: 'can', rainbarrel: 'barrel', smalltank: 'tank',
  steeltank: 'tank', cistern: 'cistern', reservoir: 'basin', silo: 'silo',
  hand: 'hand', electric: 'electric', industrial: 'gear', turbine: 'turbine',
  siphon: 'siphon', mega: 'mega',
  solar: 'sun', wind: 'wind', diesel: 'generator', hydro: 'hydro', nuclear: 'nuclear',
  cloth: 'cloth', sand: 'sand', carbon: 'carbon', ro: 'membrane', uv: 'uv', lab: 'lab',
  machine: 'bottle', line: 'box', kiosk: 'kiosk', plant: 'factory', global: 'globe',
};
function defIcon(id) {
  return (window.svgIcon ? window.svgIcon(ICON_FOR[id] || 'gear') : '');
}

const SUFFIXES = [
  [1e15, 'Qa'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K'],
];

function fmt(n, sig = 2) {
  if (!Number.isFinite(n)) return '∞';
  const neg = n < 0;
  n = Math.abs(n);
  let out;
  if (n < 1000) {
    if (n >= 100) out = Math.round(n).toString();
    else if (n >= 10) out = (Math.round(n * 10) / 10).toString();
    else out = (Math.round(n * 100) / 100).toString();
  } else {
    out = null;
    for (const [v, suf] of SUFFIXES) {
      if (n >= v) {
        const x = n / v;
        out = String(x >= 100 ? Math.round(x) : x >= 10 ? x.toFixed(1) : x.toFixed(sig))
          .replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1') + suf;
        break;
      }
    }
    if (!out) out = Math.round(n).toString();
  }
  return (neg ? '-' : '') + out;
}

function money(n) {
  if (n >= 1000) return '$' + fmt(n);
  const v = Math.round(n * 100) / 100;
  return '$' + (Number.isInteger(v) ? v.toString() : v.toFixed(2));
}

function volume(n) { return fmt(n) + ' L'; }
function rate(n) { return fmt(n) + ' L/s'; }

function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${sec}s`;
  return `${sec}s`;
}

/* ---------------- derived stats ---------------- */

function container() { return CONTAINERS[state.containerIdx] || CONTAINERS[0]; }
function storage() { return STORAGES[state.storageIdx] || STORAGES[0]; }

function pricePerLiter() {
  let p = BASE_PRICE * (state.permaMult || 1);
  for (let i = 0; i <= state.filterIdx; i++) p *= FILTERS[i].mult;
  return p;
}

function pumpBaseRate() {
  let r = 0;
  for (const p of PUMPS) r += (state.pumps[p.id] || 0) * p.rate;
  return r;
}

function powerStats() {
  let out = 0, use = 0;
  for (const p of POWERS) out += (state.powers[p.id] || 0) * p.out;
  for (const p of PUMPS) use += (state.pumps[p.id] || 0) * p.watt;
  const factor = use <= 0 ? 1 : (out <= 0 ? 0 : Math.min(1, out / use));
  return { out, use, factor };
}

function pumpRate() { return pumpBaseRate() * powerStats().factor; }

function autoSellRate() {
  let r = 0;
  for (let i = 0; i <= state.bottlerIdx; i++) r += BOTTLERS[i].rate;
  return r;
}

function nextIndex(type) {
  if (type === 'container') return state.containerIdx + 1;
  if (type === 'storage') return state.storageIdx + 1;
  if (type === 'filter') return state.filterIdx + 1;
  if (type === 'bottler') return state.bottlerIdx + 1;
  return -1;
}

function seqList(type) {
  return type === 'container' ? CONTAINERS
    : type === 'storage' ? STORAGES
    : type === 'filter' ? FILTERS
    : BOTTLERS;
}

function costOf(type, idOrIdx) {
  if (type === 'pump') {
    const d = byId(PUMPS, idOrIdx);
    return Math.ceil(d.cost * Math.pow(d.growth, state.pumps[idOrIdx] || 0));
  }
  if (type === 'power') {
    const d = byId(POWERS, idOrIdx);
    return Math.ceil(d.cost * Math.pow(d.growth, state.powers[idOrIdx] || 0));
  }
  const list = seqList(type);
  if (!list) return Infinity;
  const def = list[Number(idOrIdx)];
  return def ? def.cost : Infinity;
}

function isBuyable(type, idOrIdx) {
  if (type === 'pump' || type === 'power') return true;
  const idx = Number(idOrIdx);
  return idx === nextIndex(type);
}

/* ---------------- DOM refs ---------------- */

let el = {};
let scene3d = null;
function cacheEls() {
  el = {
    hudMoney: $('#hudMoney'),
    hudDam: $('#hudDam'),
    hudPrice: $('#hudPrice'),
    hudPower: $('#hudPower'),
    moneyChip: $('.chip.money'),
    scene: $('#scene'),
    sceneCanvas: $('#scene3d'),
    sceneFallback: $('#sceneFallback'),
    weatherTag: $('#weatherTag'),
    fx: $('#fxLayer'),
    sceneTag: $('#sceneTag'),
    damPct: $('#damPct'),
    damBar: $('#damBar'),
    damLitres: $('#damLitres'),
    damFlow: $('#damFlow'),
    scoopBtn: $('#scoopBtn'),
    scoopSub: $('#scoopSub'),
    sellBtn: $('#sellBtn'),
    sellSub: $('#sellSub'),
    bufferFill: $('#bufferFill'),
    bufferLabel: $('#bufferLabel'),
    hint: $('#hint'),
    log: $('#log'),
    panels: $('#panels'),
    tabs: $('#tabs'),
    powerMini: $('#powerMini'),
    lifetime: $('#lifetime'),
    shopTip: $('#shopTip'),
    soundBtn: $('#soundBtn'),
    resetBtn: $('#resetBtn'),
    tutorialBtn: $('#tutorialBtn'),
    tutorial: $('#tutorial'),
    tutKicker: $('#tutKicker'),
    tutTitle: $('#tutTitle'),
    tutBody: $('#tutBody'),
    tutDots: $('#tutDots'),
    tutBack: $('#tutBack'),
    tutNext: $('#tutNext'),
    tutSkip: $('#tutSkip'),
    winModal: $('#winModal'),
    winText: $('#winText'),
    winStats: $('#winStats'),
    nextDamBtn: $('#nextDamBtn'),
    stareBtn: $('#stareBtn'),
    nextMult: $('#nextMult'),
    hintClose: $('#hintClose'),
  };
}

/* ---------------- audio ---------------- */

let audioCtx = null;
let noiseBuffer = null;

function ensureAudio() {
  if (audioCtx) return audioCtx;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  audioCtx = new Ctx();
  return audioCtx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const ac = audioCtx;
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function waterNoise(dur = 0.16, vol = 0.05) {
  const ac = audioCtx;
  if (!ac) return;
  if (!noiseBuffer) {
    noiseBuffer = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  filter.Q.value = 0.8;
  const g = ac.createGain();
  const t = ac.currentTime;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
  src.stop(t + dur);
}

function sound(kind) {
  if (state.muted) return;
  try {
    const ac = ensureAudio();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    switch (kind) {
      case 'scoop': waterNoise(0.12, 0.035); tone(560, 0.09, 'sine', 0.03, 0, 240); break;
      case 'sell': tone(880, 0.08, 'triangle', 0.05); tone(1320, 0.12, 'triangle', 0.045, 0.07); break;
      case 'buy': tone(420, 0.06, 'square', 0.035); tone(680, 0.09, 'square', 0.03, 0.06); break;
      case 'nope': tone(150, 0.09, 'sawtooth', 0.03, 0, 110); break;
      case 'win':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.05, i * 0.12));
        break;
      default: break;
    }
  } catch (e) { /* audio is a nice-to-have */ }
}

/* ---------------- log & fx ---------------- */

function log(html, kind = 'info') {
  if (!el.log) return;
  const item = document.createElement('div');
  item.className = 'log-item ' + kind;
  const dot = document.createElement('span');
  dot.className = 'log-dot';
  const body = document.createElement('span');
  body.innerHTML = html;
  item.append(dot, body);
  el.log.prepend(item);
  while (el.log.children.length > 7) el.log.lastElementChild.remove();
}

function popText(text, cls, xPct, yPct) {
  if (!el.fx) return;
  const p = document.createElement('div');
  p.className = 'pop ' + (cls || '');
  p.textContent = text;
  p.style.left = xPct + '%';
  p.style.top = yPct + '%';
  el.fx.appendChild(p);
  setTimeout(() => p.remove(), 1000);
}

function waterSurfacePct() {
  const ratio = clamp(state.damWater / DAM_MAX, 0, 1);
  return 84 - ratio * 59;
}

function fxScoop(amount) {
  const x = rand(18, 78);
  popText('+' + volume(amount), 'water', x, waterSurfacePct() - rand(2, 8));
  if (scene3d) scene3d.splash();
  sound('scoop');
}

function fxSell(gain, amount) {
  popText(money(gain), 'cash', 50, 42);
  popText(volume(amount), 'water', 50, 50);
  if (el.moneyChip) {
    el.moneyChip.classList.remove('pulse');
    void el.moneyChip.offsetWidth;
    el.moneyChip.classList.add('pulse');
  }
}

function flash(btn) {
  if (!btn) return;
  btn.classList.remove('flash');
  void btn.offsetWidth;
  btn.classList.add('flash');
}

/* ---------------- economy actions ---------------- */

function gainMoney(amount) {
  if (!(amount > 0)) return;
  state.money += amount;
  state.totalEarned += amount;
  state.runEarned += amount;
}

function drainWater(amount) {
  if (!(amount > 0)) return;
  state.damWater = Math.max(0, state.damWater - amount);
  state.totalDrained += amount;
  state.runDrained += amount;
}

function scoop() {
  if (state.won) return;
  const room = Math.max(0, storage().cap - state.buffer);
  const amount = Math.min(container().cap, room, state.damWater);
  if (amount <= 0.0001) {
    if (room <= 0.0001) log('Your storage is full. Press <b>Sell water</b> first.', 'warn');
    else if (state.damWater <= 0.0001) log('The dam is empty. There is nothing left to scoop.', 'warn');
    sound('nope');
    return;
  }
  state.buffer += amount;
  drainWater(amount);
  state.scoops++;
  fxScoop(amount);
  flash(el.scoopBtn);
  sound('scoop');
  updateHUD();
  updateScene();
  checkMilestones();
  maybeWin();
}

function sellAll() {
  if (state.buffer <= 0.0001) {
    sound('nope');
    return;
  }
  const amount = state.buffer;
  const gain = amount * pricePerLiter();
  state.buffer = 0;
  state.sells++;
  gainMoney(gain);
  fxSell(gain, amount);
  flash(el.sellBtn);
  sound('sell');
  if (!state.seenHint) {
    state.seenHint = true;
    if (el.hint) el.hint.classList.add('hidden');
  }
  updateHUD();
}

function buy(type, idOrIdx) {
  if (!isBuyable(type, idOrIdx)) return;
  const cost = costOf(type, idOrIdx);
  const btn = el.panels && el.panels.querySelector(`[data-buy="${type}"][data-id="${idOrIdx}"]`);
  if (!(state.money >= cost)) {
    if (btn) {
      btn.classList.remove('shake');
      void btn.offsetWidth;
      btn.classList.add('shake');
    }
    sound('nope');
    return;
  }

  state.money -= cost;
  let def;
  if (type === 'pump') {
    state.pumps[idOrIdx] = (state.pumps[idOrIdx] || 0) + 1;
    def = byId(PUMPS, idOrIdx);
  } else if (type === 'power') {
    state.powers[idOrIdx] = (state.powers[idOrIdx] || 0) + 1;
    def = byId(POWERS, idOrIdx);
  } else if (type === 'container') {
    state.containerIdx = Number(idOrIdx);
    def = CONTAINERS[state.containerIdx];
  } else if (type === 'storage') {
    state.storageIdx = Number(idOrIdx);
    def = STORAGES[state.storageIdx];
    state.buffer = Math.min(state.buffer, def.cap);
  } else if (type === 'filter') {
    state.filterIdx = Number(idOrIdx);
    def = FILTERS[state.filterIdx];
  } else if (type === 'bottler') {
    state.bottlerIdx = Number(idOrIdx);
    def = BOTTLERS[state.bottlerIdx];
  }

  sound('buy');
  if (def) log(`Bought <b>${def.name}</b>. ${def.quip || ''}`, 'buy');
  renderShop();
  updateHUD();
  updateScene();
  updateAffordability();
  save();
  checkMilestones();
}

/* ---------------- rain ---------------- */

let rainVisualOn = false;
function setRainVisual(on) {
  if (el.weatherTag) el.weatherTag.textContent = on ? 'RAIN' : 'CLEAR';
  if (on === rainVisualOn) return;
  rainVisualOn = on;
  if (el.scene) el.scene.classList.toggle('raining', on);
  if (scene3d) scene3d.setRaining(on);
}

function updateRain(dt) {
  const now = Date.now();
  if (!state.rain) state.rain = { active: false, until: 0, nextAt: now + 90_000 };

  if (state.rain.active) {
    if (now >= state.rain.until) {
      state.rain.active = false;
      state.rain.nextAt = now + rand(70_000, 150_000);
      if (state.damWater > 0) {
        log('The rain stops. The dam is a little fuller. Great.', 'info');
      }
    } else if (state.damWater > 0) {
      const add = Math.min(DAM_MAX - state.damWater, DAM_MAX * 0.00002 * dt);
      state.damWater += add;
    }
  } else if (!state.won && state.damWater > 0 && now >= state.rain.nextAt) {
    state.rain.active = true;
    state.rain.until = now + rand(18_000, 32_000);
    log('Rain. Falling into the dam. Because of course it is.', 'warn');
  }
  setRainVisual(state.rain.active);
}

/* ---------------- milestones & win ---------------- */

function checkMilestones() {
  const pct = 1 - state.damWater / DAM_MAX;
  for (const [threshold, msg] of MILESTONES) {
    if (pct >= threshold && !state.milestones[threshold]) {
      state.milestones[threshold] = true;
      log(msg, 'milestone');
    }
  }
}

function maybeWin() {
  if (!state.won && state.damWater <= 0.5) {
    state.damWater = 0;
    endTutorial(true);
    drainComplete();
  }
}

function drainComplete() {
  if (state.won) return;
  state.won = true;
  state.damWater = 0;
  state.damsDone = (state.damsDone || 0) + 1;
  const runMs = Date.now() - (state.runStart || Date.now());
  state.lastRunMs = runMs;
  if (!state.bestRunMs || runMs < state.bestRunMs) state.bestRunMs = runMs;
  setRainVisual(false);
  sound('win');
  log('The dam is empty. You found a rubber duck, three shopping carts, and a faint smell of regret.', 'milestone');
  showWin(runMs);
  updateHUD();
  updateScene();
  save();
}

function showWin(runMs) {
  if (!el.winModal) return;
  el.winText.textContent = 'You found a rubber duck, three shopping carts, and a faint smell of regret.';
  el.winStats.innerHTML = `
    <div class="win-stat"><span>This dam</span><b>#${state.damNo}</b></div>
    <div class="win-stat"><span>Time</span><b>${fmtTime(runMs)}</b></div>
    <div class="win-stat"><span>Earned</span><b>${money(state.runEarned)}</b></div>
    <div class="win-stat"><span>Drained</span><b>${volume(state.runDrained)}</b></div>`;
  el.nextMult.textContent = '+' + Math.round((state.permaMult + 0.5 - 1) * 100) + '%';
  el.winModal.classList.add('show');
  el.winModal.setAttribute('aria-hidden', 'false');
}

function hideWin() {
  if (!el.winModal) return;
  el.winModal.classList.remove('show');
  el.winModal.setAttribute('aria-hidden', 'true');
}

function nextDam() {
  const carry = {
    totalDrained: state.totalDrained,
    totalEarned: state.totalEarned,
    damsDone: state.damsDone,
    damNo: state.damNo + 1,
    bestRunMs: state.bestRunMs,
    muted: state.muted,
    seenHint: true,
    tutorialDone: true,
  };
  state = freshState();
  Object.assign(state, carry);
  state.permaMult = 1 + (state.damNo - 1) * 0.5;
  state.runStart = Date.now();
  rainVisualOn = false;
  if (el.scene) el.scene.classList.remove('raining');
  hideWin();
  renderShop();
  updateHUD();
  updateScene();
  updateAffordability();
  log(`Dam #${state.damNo}. Water now sells for ${money(pricePerLiter())}/L. The duck is back. It brought friends.`, 'milestone');
  save();
}

function resetGame() {
  if (!window.confirm('Erase ALL progress, including lifetime earnings and dam count?')) return;
  state = freshState();
  rainVisualOn = false;
  if (el.scene) el.scene.classList.remove('raining');
  hideWin();
  if (el.hint) el.hint.classList.remove('hidden');
  renderShop();
  updateHUD();
  updateScene();
  updateAffordability();
  log('Fresh start. One paper cup. One dam. Same terrible plan.', 'info');
  save();
  setTimeout(startTutorial, 250);
}

/* ---------------- persistence ---------------- */

function save() {
  try {
    state.lastSeen = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) { /* private mode etc. */ }
}

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return false;
    state = Object.assign(freshState(), data);
    state.containerIdx = clamp(Math.round(state.containerIdx || 0), 0, CONTAINERS.length - 1);
    state.storageIdx = clamp(Math.round(state.storageIdx || 0), 0, STORAGES.length - 1);
    state.filterIdx = clamp(Math.round(state.filterIdx ?? -1), -1, FILTERS.length - 1);
    state.bottlerIdx = clamp(Math.round(state.bottlerIdx ?? -1), -1, BOTTLERS.length - 1);
    state.damWater = clamp(Number(state.damWater) || 0, 0, DAM_MAX);
    state.buffer = clamp(Number(state.buffer) || 0, 0, storage().cap);
    state.money = Math.max(0, Number(state.money) || 0);
    state.pumps = state.pumps && typeof state.pumps === 'object' ? state.pumps : {};
    state.powers = state.powers && typeof state.powers === 'object' ? state.powers : {};
    state.milestones = state.milestones && typeof state.milestones === 'object' ? state.milestones : {};
    state.permaMult = Math.max(1, Number(state.permaMult) || 1);
    if (!state.rain) state.rain = { active: false, until: 0, nextAt: Date.now() + 90_000 };
    return true;
  } catch (e) {
    return false;
  }
}

function applyOffline() {
  const last = Number(state.lastSeen) || Date.now();
  const sec = Math.min(Math.max(0, (Date.now() - last) / 1000), OFFLINE_CAP_SEC);
  if (sec < 30) return;

  const price = pricePerLiter();
  const pRate = pumpRate();
  const sRate = autoSellRate();
  let drained = 0;
  let gained = 0;

  if (sRate > 0 && pRate > 0) {
    drained = Math.min(state.damWater, Math.min(pRate, sRate) * sec);
    gained = drained * price;
    state.damWater -= drained;
    state.buffer = 0;
  } else if (pRate > 0) {
    const room = Math.max(0, storage().cap - state.buffer);
    drained = Math.min(state.damWater, pRate * sec, room);
    state.damWater -= drained;
    state.buffer += drained;
  }

  if (drained > 0) {
    state.totalDrained += drained;
    state.runDrained += drained;
    gainMoney(gained);
    log(
      `You were away for ${fmtTime(sec * 1000)}. The pumps drained <b>${volume(drained)}</b>${gained > 0 ? ` and earned <b>${money(gained)}</b>` : ''}.`,
      'offline'
    );
    checkMilestones();
    maybeWin();
  }
}

/* ---------------- simulation ---------------- */

let lastTick = 0;

function simulate(dt) {
  if (!state.won && state.damWater > 0) {
    const pRate = pumpRate();
    if (pRate > 0) {
      const room = Math.max(0, storage().cap - state.buffer);
      const got = Math.min(pRate * dt, room, state.damWater);
      if (got > 0) {
        state.buffer += got;
        state.damWater -= got;
        state.totalDrained += got;
        state.runDrained += got;
      }
    }
  }

  const sRate = autoSellRate();
  if (sRate > 0 && state.buffer > 0) {
    const sold = Math.min(sRate * dt, state.buffer);
    state.buffer -= sold;
    gainMoney(sold * pricePerLiter());
  }

  updateRain(dt);
  checkMilestones();
  maybeWin();
  tutorialTick();
}

/* ---------------- HUD & scene ---------------- */

function updateHUD() {
  if (!el.hudMoney) return;
  const price = pricePerLiter();
  const ps = powerStats();

  el.hudMoney.textContent = money(state.money);
  el.hudDam.textContent = (Math.max(0, state.damWater / DAM_MAX) * 100).toFixed(1) + '%';
  el.hudPrice.textContent = '$' + price.toFixed(2) + '/L';
  el.hudPower.textContent = `${fmt(ps.out)} / ${fmt(ps.use)} W`;
  el.hudPower.classList.toggle('bad', ps.use > ps.out);

  const room = Math.max(0, storage().cap - state.buffer);
  const scoopAmt = Math.min(container().cap, room, state.damWater);
  el.scoopSub.textContent = scoopAmt > 0.0001 ? '+ ' + volume(scoopAmt) : (room <= 0.0001 ? 'tank full' : 'reservoir empty');
  el.sellSub.textContent = state.buffer > 0.0001 ? money(state.buffer * price) : 'nothing to sell';

  el.bufferFill.style.width = clamp((state.buffer / storage().cap) * 100, 0, 100) + '%';
  el.bufferLabel.textContent = `${volume(state.buffer)} / ${volume(storage().cap)}`;

  const pRate = pumpRate();
  const sRate = autoSellRate();
  const bits = [];
  if (pRate > 0) bits.push('pumping ' + rate(pRate));
  if (sRate > 0) bits.push('selling ' + rate(sRate));
  el.damFlow.textContent = bits.length ? bits.join(' · ') : 'no flow';

  el.powerMini.textContent = `Draw: ${fmt(ps.use)} / ${fmt(ps.out)} W` + (ps.factor < 1 ? ` (${Math.round(ps.factor * 100)}%)` : '');
  el.powerMini.classList.toggle('bad', ps.use > ps.out);
  el.lifetime.textContent = `Ledger: ${money(state.totalEarned)} · ${state.damsDone || 0} reservoir${(state.damsDone || 0) === 1 ? '' : 's'} drained` + (state.bestRunMs ? ` · best ${fmtTime(state.bestRunMs)}` : '');
  el.soundBtn.innerHTML = window.svgIcon ? window.svgIcon(state.muted ? 'muted' : 'sound') : '';
}

function updateScene() {
  if (!el.scene) return;
  const ratio = clamp(state.damWater / DAM_MAX, 0, 1);
  if (scene3d) scene3d.setWaterRatio(ratio);

  const pct = (1 - ratio) * 100;
  el.damPct.textContent = pct.toFixed(1) + '%';
  el.damBar.style.width = pct + '%';
  el.damLitres.textContent = `${volume(state.damWater)} left · ${volume(DAM_MAX - state.damWater)} drained`;
  el.sceneTag.textContent = `RESERVOIR · ${fmt(state.damWater / 1000)} m³`;
}

/* ---------------- tutorial ---------------- */

const TUT_STEPS = [
  {
    title: 'A reservoir, a cup, a plan',
    body: 'You have a paper cup and <b>10,240,000 L</b> of water to move. Sell it, buy better equipment, and empty the basin. That is the entire plan. It gets out of hand.',
    next: 'Start',
  },
  {
    title: 'Fill the cup',
    body: 'Click the reservoir scene or press <b>Scoop</b>. Each scoop moves one cup of water into your holding tank. <span class="tut-keys">Space = scoop</span>',
    targets: ['#scene', '#scoopBtn'],
    auto: 'scoop',
  },
  {
    title: 'Turn water into money',
    body: 'Press <b>Sell water</b>. The holding tank empties and the cash lands in your funds. Water sells for <b>$1 per litre</b> right now. <span class="tut-keys">S = sell</span>',
    targets: ['#sellBtn', '.buffer-strip'],
    auto: 'sell',
  },
  {
    title: 'Buy a bigger cup',
    body: 'Spend <b>$5</b> on the <b>Plastic Bottle</b> in the upgrade schedule. Bigger scoops mean fewer clicks. The tabs up here are the other equipment departments.',
    targets: ['#panel-gear .card.next', '#tabs'],
    auto: 'container',
    next: 'Next',
  },
  {
    title: 'The long game',
    body: 'Keep scooping and selling. Spend the funds on storage, pumps, power, filtration, and bottling lines. Tabs show a dot when an upgrade is affordable.<span class="tut-keys">Space = scoop · S = sell · ? = reopen this guide</span>',
    next: 'Finish',
  },
];

let tutActive = false;
let tutStep = 0;
let tutBase = {};
let tutTimer = null;

function tutorialSnapshot() {
  return {
    scoops: state.scoops || 0,
    sells: state.sells || 0,
    containerIdx: state.containerIdx || 0,
  };
}

function clearTutorialHighlight() {
  $$('.tut-highlight').forEach((n) => n.classList.remove('tut-highlight'));
}

function renderTutorialStep() {
  if (!tutActive || !el.tutorial) return;
  const step = TUT_STEPS[tutStep];
  if (!step) return endTutorial(true);

  clearTutorialHighlight();
  el.tutKicker.textContent = `Tutorial · ${tutStep + 1} of ${TUT_STEPS.length}`;
  el.tutTitle.textContent = step.title;
  el.tutBody.innerHTML = step.body;
  el.tutNext.textContent = step.next || 'Next';
  el.tutBack.disabled = tutStep === 0;

  el.tutDots.innerHTML = TUT_STEPS.map((_, i) => `<i class="${i === tutStep ? 'on' : ''}"></i>`).join('');

  if (step.auto === 'container') switchTab('gear');

  const targets = (step.targets || []).map((sel) => $(sel)).filter(Boolean).slice(0, 2);
  targets.forEach((node) => node.classList.add('tut-highlight'));
  if (targets.length) {
    try {
      targets[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) { /* older browsers */ }
  }
}

function startTutorial() {
  if (!el.tutorial) return;
  tutActive = true;
  tutStep = 0;
  tutBase = tutorialSnapshot();
  document.body.classList.add('tutorial-active');
  el.tutorial.hidden = false;
  renderTutorialStep();
}

function endTutorial(markDone) {
  tutActive = false;
  clearTimeout(tutTimer);
  tutTimer = null;
  clearTutorialHighlight();
  if (el.tutorial) el.tutorial.hidden = true;
  document.body.classList.remove('tutorial-active');
  if (markDone) {
    state.tutorialDone = true;
    save();
  }
  if (el.hint && !state.seenHint) el.hint.classList.remove('hidden');
}

function nextTutorial() {
  if (!tutActive) return;
  if (tutStep >= TUT_STEPS.length - 1) {
    endTutorial(true);
    return;
  }
  tutStep++;
  tutBase = tutorialSnapshot();
  renderTutorialStep();
}

function prevTutorial() {
  if (!tutActive || tutStep === 0) return;
  tutStep--;
  tutBase = tutorialSnapshot();
  renderTutorialStep();
}

function tutorialTick() {
  if (!tutActive) return;
  const step = TUT_STEPS[tutStep];
  if (!step || !step.auto) return;
  let done = false;
  if (step.auto === 'scoop') done = (state.scoops || 0) > tutBase.scoops;
  else if (step.auto === 'sell') done = (state.sells || 0) > tutBase.sells;
  else if (step.auto === 'container') done = (state.containerIdx || 0) > tutBase.containerIdx;
  if (!done) return;
  if (tutTimer) return;
  tutTimer = setTimeout(() => {
    tutTimer = null;
    if (tutActive) nextTutorial();
  }, 550);
}

/* ---------------- shop rendering ---------------- */

function secHead(title, note = '') {
  return `<div class="sec-head"><h3>${title}</h3>${note ? `<span>${note}</span>` : ''}</div>`;
}

function seqCard(type, def, idx) {
  const cur = type === 'container' ? state.containerIdx
    : type === 'storage' ? state.storageIdx
    : type === 'filter' ? state.filterIdx
    : state.bottlerIdx;
  const owned = idx <= cur;
  const isNext = idx === cur + 1;
  const locked = idx > cur + 1;

  let stat = '';
  if (type === 'container') stat = `${volume(def.cap)} per scoop`;
  else if (type === 'storage') stat = `Holds ${volume(def.cap)}`;
  else if (type === 'filter') stat = `×${def.mult.toFixed(1)} sale price`;
  else if (type === 'bottler') stat = `Auto-sells ${rate(def.rate)}`;

  let action;
  if (owned) action = '<span class="card-check">' + (window.svgIcon ? window.svgIcon('check') : 'OK') + '</span>';
  else if (locked) action = '<span class="card-lock">' + (window.svgIcon ? window.svgIcon('lock') : '—') + '</span>';
  else action = `<button class="buy-btn" data-buy="${type}" data-id="${idx}" data-cost="${def.cost}">${money(def.cost)}</button>`;

  return `
    <div class="card ${owned ? 'owned' : ''} ${isNext ? 'next' : ''} ${locked ? 'locked' : ''}">
      <div class="ic">${defIcon(def.id)}</div>
      <div class="body">
        <div class="title">${def.name}${owned ? ' <span class="count">owned</span>' : ''}</div>
        <div class="desc">${def.desc}</div>
        <div class="stat">${stat}</div>
      </div>
      ${action}
    </div>`;
}

function pumpCard(def) {
  const n = state.pumps[def.id] || 0;
  const cost = costOf('pump', def.id);
  const total = n * def.rate;
  return `
    <div class="card">
      <div class="ic">${defIcon(def.id)}</div>
      <div class="body">
        <div class="title">${def.name}${n ? ` <span class="count">×${n}</span>` : ''}</div>
        <div class="desc">${def.desc}</div>
        <div class="stat">+${fmt(def.rate)} L/s · ${fmt(def.watt)} W each${n ? ` · ${fmt(total)} L/s total` : ''}</div>
      </div>
      <button class="buy-btn" data-buy="pump" data-id="${def.id}" data-cost="${cost}">${money(cost)}</button>
    </div>`;
}

function powerCard(def) {
  const n = state.powers[def.id] || 0;
  const cost = costOf('power', def.id);
  return `
    <div class="card">
      <div class="ic">${defIcon(def.id)}</div>
      <div class="body">
        <div class="title">${def.name}${n ? ` <span class="count">×${n}</span>` : ''}</div>
        <div class="desc">${def.desc}</div>
        <div class="stat">+${fmt(def.out)} W each${n ? ` · ${fmt(n * def.out)} W total` : ''}</div>
      </div>
      <button class="buy-btn" data-buy="power" data-id="${def.id}" data-cost="${cost}">${money(cost)}</button>
    </div>`;
}

function renderShop() {
  if (!el.panels) return;
  const scrollTop = el.panels.scrollTop;
  const ps = powerStats();

  /* --- Kit --- */
  let html = secHead('Scoop capacity', 'now ' + volume(container().cap));
  html += CONTAINERS.map((d, i) => seqCard('container', d, i)).join('');
  html += secHead('Storage', 'now ' + volume(storage().cap));
  html += STORAGES.map((d, i) => seqCard('storage', d, i)).join('');
  $('#panel-gear').innerHTML = html;

  /* --- Pumps --- */
  html = '';
  if (ps.factor < 1 && ps.use > 0) {
    html += `<div class="power-card"><div class="row"><span>Power deficit</span><b>${Math.round(ps.factor * 100)}% speed</b></div>
      <div class="meter"><i style="width:100%"></i></div>
      <div class="power-note bad">Pumps are starving. Buy power sources or they will keep whispering about it.</div></div>`;
  }
  html += secHead('Pumps', 'now ' + rate(pumpRate()));
  html += PUMPS.map(pumpCard).join('');
  $('#panel-pumps').innerHTML = html;

  /* --- Power --- */
  const loadPct = ps.out > 0 ? clamp((ps.use / ps.out) * 100, 0, 100) : (ps.use > 0 ? 100 : 0);
  html = `<div class="power-card">
      <div class="row"><span>Produced</span><b>${fmt(ps.out)} W</b></div>
      <div class="row"><span>Consumed</span><b>${fmt(ps.use)} W</b></div>
      <div class="meter"><i style="width:${loadPct}%"></i></div>
      <div class="power-note ${ps.use > ps.out ? 'bad' : ''}">${
        ps.use > ps.out
          ? `Pumps are running at <b>${Math.round(ps.factor * 100)}%</b> speed. Add generation.`
          : 'All pumps fully powered. The lights flicker occasionally, but they do that.'
      }</div>
    </div>`;
  html += secHead('Generators', 'grid ' + fmt(ps.out) + ' W');
  html += POWERS.map(powerCard).join('');
  $('#panel-power').innerHTML = html;

  /* --- Filters --- */
  const filtMult = state.filterIdx >= 0
    ? FILTERS.slice(0, state.filterIdx + 1).reduce((a, f) => a * f.mult, state.permaMult)
    : state.permaMult;
  html = secHead('Water filters', 'price ×' + filtMult.toFixed(2));
  html += FILTERS.map((d, i) => seqCard('filter', d, i)).join('');
  $('#panel-filters').innerHTML = html;

  /* --- Automation --- */
  html = secHead('Bottling & auto-sell', 'now ' + rate(autoSellRate()));
  html += `<div class="power-card"><div class="power-note">Pumps fill your storage. Bottling lines sell it for you. Without one, you have to press <b>Sell water</b> yourself. Like an animal.</div></div>`;
  html += BOTTLERS.map((d, i) => seqCard('bottler', d, i)).join('');
  $('#panel-auto').innerHTML = html;

  el.panels.scrollTop = scrollTop;
  updateShopTip();
}

function updateShopTip() {
  if (!el.shopTip) return;
  const ps = powerStats();
  let tip;
  if (state.won) tip = 'Dam complete. Click the reservoir to reopen the summary and start the next one.';
  else if (ps.use > ps.out) tip = 'Power deficit: pumps are running slower. Buy a generator.';
  else if (state.buffer >= storage().cap * 0.98 && autoSellRate() <= 0) tip = 'Storage full. Sell manually or buy a bottling machine.';
  else if (pumpBaseRate() > 0 && autoSellRate() <= 0) tip = 'Pumps are filling storage, but nobody is selling. Check Auto-sell.';
  else if (state.buffer > storage().cap * 0.7) tip = 'Storage almost full. Sell before the pumps stall.';
  else if (state.containerIdx === 0) tip = 'Tip: bigger containers mean fewer clicks per litre.';
  else tip = 'Tip: filters raise the price per litre. Automation buys you time.';
  el.shopTip.textContent = tip;
}

function updateAffordability() {
  if (!el.panels) return;
  $$('.buy-btn', el.panels).forEach((btn) => {
    const cost = Number(btn.dataset.cost) || Infinity;
    btn.classList.toggle('cant', state.money < cost);
  });
  if (el.tabs) {
    $$('.tab', el.tabs).forEach((tab) => {
      const panel = document.getElementById('panel-' + tab.dataset.tab);
      const dot = tab.querySelector('.dot');
      if (panel && dot) dot.classList.toggle('show', !!panel.querySelector('.buy-btn:not(.cant)'));
    });
  }
}

/* ---------------- events ---------------- */

function switchTab(name) {
  $$('.tab', el.tabs).forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
  $$('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + name));
  if (el.panels) el.panels.scrollTop = 0;
}

function bindEvents() {
  el.scoopBtn.addEventListener('click', scoop);
  el.sellBtn.addEventListener('click', sellAll);
  el.scene.addEventListener('click', () => {
    if (state.won) showWin(state.lastRunMs || (Date.now() - (state.runStart || Date.now())));
    else scoop();
  });

  el.tabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (tab) switchTab(tab.dataset.tab);
  });

  el.panels.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-buy]');
    if (!btn) return;
    buy(btn.dataset.buy, btn.dataset.id);
  });

  el.soundBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    updateHUD();
    save();
  });

  el.resetBtn.addEventListener('click', resetGame);

  if (el.tutorialBtn) {
    el.tutorialBtn.addEventListener('click', () => {
      if (tutActive) endTutorial(true);
      else startTutorial();
    });
  }
  if (el.tutNext) el.tutNext.addEventListener('click', nextTutorial);
  if (el.tutBack) el.tutBack.addEventListener('click', prevTutorial);
  if (el.tutSkip) el.tutSkip.addEventListener('click', () => endTutorial(true));

  if (el.hintClose) {
    el.hintClose.addEventListener('click', () => {
      el.hint.classList.add('hidden');
      state.seenHint = true;
      save();
    });
  }

  el.nextDamBtn.addEventListener('click', nextDam);
  el.stareBtn.addEventListener('click', () => {
    hideWin();
    log('You stare at the muddy bottom. The duck stares back. Click the reservoir when you are ready to start the next dam.', 'info');
    updateHUD();
  });

  document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.key === 'Escape' && tutActive) {
      e.preventDefault();
      endTutorial(true);
      return;
    }
    if (el.winModal && el.winModal.classList.contains('show')) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.code === 'Space') {
      e.preventDefault();
      scoop();
    } else if (e.key === 's' || e.key === 'S') {
      sellAll();
    }
  });

  window.addEventListener('beforeunload', save);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save();
    } else {
      applyOffline();
      lastTick = performance.now();
      updateHUD();
      updateScene();
      updateAffordability();
      updateShopTip();
    }
  });
}

/* ---------------- boot ---------------- */

function init() {
  cacheEls();

  if (window.ReservoirScene3D && el.sceneCanvas) {
    try {
      scene3d = new window.ReservoirScene3D(el.sceneCanvas);
    } catch (err) {
      console.warn('3D reservoir failed to start:', err);
      scene3d = null;
    }
  }
  if (!scene3d && el.sceneFallback) el.sceneFallback.hidden = false;

  bindEvents();

  const loaded = load();
  if (loaded) {
    if (el.hint) el.hint.classList.toggle('hidden', !!state.seenHint);
    setRainVisual(!!(state.rain && state.rain.active));
    applyOffline();
    if (state.won) showWin(state.lastRunMs || (Date.now() - (state.runStart || Date.now())));
    log(`Welcome back. Dam #${state.damNo} · ${volume(state.damWater)} left.`, 'info');
  } else {
    state = freshState();
    log('You own a paper cup and a dam holding <b>10,240,000 L</b> of water. Each litre sells for $1. Get to work.', 'milestone');
  }

  renderShop();
  updateHUD();
  updateScene();
  updateAffordability();

  if (!state.tutorialDone && !state.won) {
    setTimeout(startTutorial, 700);
  }

  lastTick = performance.now();
  setInterval(() => {
    const now = performance.now();
    const dt = Math.min(1, Math.max(0, (now - lastTick) / 1000));
    lastTick = now;
    simulate(dt);
    updateHUD();
    updateScene();
    updateAffordability();
    updateShopTip();
  }, 100);

  setInterval(save, 5000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}


