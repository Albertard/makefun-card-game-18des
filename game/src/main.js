// Aurora Tides — boot, input, screenshot staging, autopilot.
import { Duel } from "./engine.js";
import { CARDS } from "./cards.js";
import { drawTitle, drawBoard, drawEnd, drawOverlay, layout, handX, W, H } from "./render.js";
import { sfx } from "./sound.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
const shot = params.get("shot");

let screen = "title";           // title | play | end
let overlay = null;             // help | pause | null
let duel = new Duel(seed);
const ui = { selected: null, hoverCard: null, hoverLane: -1 };
const titleCards = ["whale", "stag", "kraken"].map((id) => ({ ...CARDS.find((c) => c.id === id), hp: CARDS.find((c) => c.id === id).health }));
const endCards = ["guardian", "phoenix", "leviathan"].map((id) => ({ ...CARDS.find((c) => c.id === id), hp: CARDS.find((c) => c.id === id).health }));

function newDuel() { duel = new Duel(seed + Math.floor(Math.random() * 100000)); ui.selected = null; screen = "play"; }

// Stage a rich mid-game table for screenshots / demos: both hands, all lanes contested.
function stagePlay() {
  duel = new Duel(seed);
  const give = (id) => ({ ...CARDS.find((c) => c.id === id), uid: Math.random() * 1e9 | 0, hp: CARDS.find((c) => c.id === id).health, bonus: 0, frozen: false });
  duel.round = 5; duel.tide = 1;
  duel.hero = { hp: 23, shield: 3, pearls: 5, maxPearls: 5 };
  duel.foe = { hp: 19, shield: 0, pearls: 5, maxPearls: 5 };
  duel.lanes = [[give("turtle"), give("minnow")], [give("stag"), give("kelp")], [give("owl")]];
  duel.foeLanes = [[give("squid")], [give("serpent"), give("eel")], [give("fox"), give("crab")]];
  duel.foeLanes[2][0].frozen = true;
  duel.hand = [give("whale"), give("moth"), give("song"), give("kraken"), give("crab")];
  duel.foeHand = [give("kelp"), give("owl"), give("fox"), give("golem")];
  duel.stats = { played: 9, clashesWon: 6, damageDealt: 14 };
  duel.log = "Clash — lane 1: you win 7–3, Nivara takes 4; lane 3 tied. High Tide moves to the Abyss.";
  ui.selected = duel.hand[0].uid;
  screen = "play";
}
function stageEnd(won) {
  stagePlay(); ui.selected = null;
  duel.round = 9; duel.stats = { played: 17, clashesWon: won ? 13 : 6, damageDealt: won ? 31 : 16 };
  duel.hero.hp = won ? 14 : 0; duel.foe.hp = won ? 0 : 11;
  duel.finish(won ? "hero" : "foe");
  screen = "end";
}
if (shot === "play") stagePlay();
else if (shot === "end") stageEnd(true);
else if (shot === "loss") stageEnd(false);
else if (shot === "start") screen = "title";
window.__shotReady = true;

// Autopilot: greedily plays a full duel (used to prove the game completes).
function autopilotStep() {
  if (screen === "title") { newDuel(); return; }
  if (screen !== "play" || duel.phase !== "player") return;
  let guard = 0;
  while (guard++ < 10) {
    const card = duel.hand.filter((c) => duel.canPlay(c)).sort((a, b) => b.cost - a.cost)[0];
    if (!card) break;
    let lane = 0, best = -1e9;
    for (let l = 0; l < 3; l++) {
      const score = duel.lanePower("foe", l) - duel.lanePower("hero", l) + (duel.tide === l ? 2 : 0) - duel.lanes[l].length;
      if (score > best) { best = score; lane = l; }
    }
    if (!duel.play(card.uid, lane)) break;
  }
  duel.endTurn();
  if (duel.phase === "over") screen = "end";
}
if (params.get("autoplay") === "1") {
  const iv = setInterval(() => { autopilotStep(); if (screen === "end") clearInterval(iv); }, 450);
}

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function laneAt(x, y) {
  for (let i = 0; i < 3; i++) {
    if (x >= layout.laneX[i] && x <= layout.laneX[i] + layout.laneW && y >= layout.laneY && y <= layout.laneY + layout.laneH) return i;
  }
  return -1;
}
function cardAt(x, y) {
  for (let i = duel.hand.length - 1; i >= 0; i--) {
    const cx = handX(i, duel.hand.length);
    if (x >= cx && x <= cx + layout.cardW && y >= layout.handY - 30 && y <= layout.handY + layout.cardH) return duel.hand[i];
  }
  return null;
}
function tryPlay(lane) {
  if (ui.selected == null) return;
  const card = duel.hand.find((c) => c.uid === ui.selected);
  if (!card) { ui.selected = null; return; }
  if (duel.play(card.uid, lane)) { sfx.play(); ui.selected = null; if (duel.phase === "over") { screen = "end"; sfx.win(); } }
  else sfx.denied();
}
function endTurn() {
  const hpBefore = duel.hero.hp;
  duel.endTurn(); ui.selected = null; sfx.clash();
  if (duel.hero.hp < hpBefore) setTimeout(() => sfx.hurt(), 180);
  if (duel.phase === "over") { screen = "end"; duel.winner === "hero" ? sfx.win() : sfx.lose(); }
}

canvas.addEventListener("pointermove", (e) => {
  const { x, y } = toGame(e);
  ui.hoverLane = laneAt(x, y);
  const c = screen === "play" ? cardAt(x, y) : null;
  ui.hoverCard = c ? c.uid : null;
});
canvas.addEventListener("pointerdown", (e) => {
  const { x, y } = toGame(e);
  if (overlay) { overlay = null; return; }
  if (screen === "title") {
    const b = layout.startBtn;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { sfx.play(); newDuel(); }
    return;
  }
  if (screen === "end") {
    const b = layout.startBtn;
    if (x >= b.x && x <= b.x + b.w && y >= 646 && y <= 646 + b.h) { sfx.play(); newDuel(); }
    return;
  }
  const b = layout.endBtn;
  if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { endTurn(); return; }
  const lane = laneAt(x, y);
  if (lane >= 0 && ui.selected != null) { tryPlay(lane); return; }
  const card = cardAt(x, y);
  if (card) {
    if (!duel.canPlay(card)) { duel.log = `Not enough pearls for ${card.name} (cost ${card.cost}, you have ${duel.hero.pearls}).`; sfx.denied(); return; }
    if (card.spell) { ui.selected = card.uid; tryPlay(0); return; }
    ui.selected = ui.selected === card.uid ? null : card.uid;
    sfx.select();
  }
});

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "h") { overlay = overlay === "help" ? null : "help"; return; }
  if (k === "p") { overlay = overlay === "pause" ? null : "pause"; return; }
  if (overlay) { overlay = null; return; }
  if (screen === "title" || screen === "end") {
    if (k === " " || k === "enter") { e.preventDefault(); newDuel(); }
    return;
  }
  if (k === "escape") { ui.selected = null; return; }
  if (k === "enter") { endTurn(); return; }
  const laneKeys = { q: 0, w: 1, e: 2 };
  if (k in laneKeys && ui.selected != null) { tryPlay(laneKeys[k]); return; }
  const n = Number(k);
  if (n >= 1 && n <= duel.hand.length) {
    const card = duel.hand[n - 1];
    if (!duel.canPlay(card)) { sfx.denied(); return; }
    if (card.spell) { ui.selected = card.uid; tryPlay(0); return; }
    ui.selected = card.uid; sfx.select();
  }
});

function frame(t) {
  if (screen === "title") drawTitle(ctx, t, titleCards);
  else if (screen === "end") drawEnd(ctx, duel, t, endCards);
  else drawBoard(ctx, duel, ui, t);
  if (overlay) drawOverlay(ctx, overlay);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
