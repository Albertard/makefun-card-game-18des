// Aurora Tides engine: three lanes, a rotating High Tide, lane clashes.
// Pure logic (no canvas) so it can be unit-tested in Node.
import { CARDS, deckRecipe } from "./cards.js";

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function shuffle(a, rand) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
let uid = 1;
function inst(card) { return { ...card, uid: uid++, hp: card.health, bonus: 0, frozen: false }; }

export class Duel {
  constructor(seed = 7) {
    this.rand = rng(seed);
    this.seed = seed;
    this.round = 1;
    this.tide = 0;                       // lane index enjoying High Tide (+2)
    this.phase = "player";               // player | ai | clash | over
    this.winner = null;
    this.log = "High Tide rises over the Coral Reef. Play a card, then choose its lane.";
    this.hero = { hp: 30, shield: 4, pearls: 3, maxPearls: 3 };
    this.foe  = { hp: 30, shield: 0, pearls: 3, maxPearls: 3 };
    this.deck = shuffle(deckRecipe(), this.rand);
    this.foeDeck = shuffle(deckRecipe(), this.rand);
    this.hand = []; this.foeHand = [];
    this.lanes = [[], [], []];           // player creatures per lane
    this.foeLanes = [[], [], []];
    this.discard = [];
    this.stats = { played: 0, clashesWon: 0, damageDealt: 0 };
    for (let i = 0; i < 5; i++) this.draw();
    for (let i = 0; i < 5; i++) this.foeDraw();
  }
  draw() { if (this.deck.length && this.hand.length < 7) this.hand.push(inst(this.deck.pop())); }
  foeDraw() { if (this.foeDeck.length && this.foeHand.length < 7) this.foeHand.push(inst(this.foeDeck.pop())); }

  lanePower(side, lane) {
    const rows = side === "hero" ? this.lanes[lane] : this.foeLanes[lane];
    let p = rows.reduce((s, c) => s + (c.frozen ? 0 : c.power + c.bonus), 0);
    if (side === "hero" && rows.length && this.tide === lane) p += 2;   // High Tide aids the Tidecaller
    return p;
  }
  canPlay(card) { return this.phase === "player" && card.cost <= this.hero.pearls; }

  play(cardUid, lane) {
    const i = this.hand.findIndex((c) => c.uid === cardUid);
    if (i < 0 || this.phase !== "player") return false;
    const card = this.hand[i];
    if (card.cost > this.hero.pearls) { this.log = `Not enough pearls for ${card.name} (cost ${card.cost}).`; return false; }
    if (!card.spell && this.lanes[lane].length >= 3) { this.log = "That lane is full (3 creatures). Choose another lane."; return false; }
    this.hand.splice(i, 1);
    this.hero.pearls -= card.cost;
    this.stats.played++;
    this.applyFx(card, lane, "hero");
    if (!card.spell) this.lanes[lane].push(card);
    else this.discard.push(card);
    if (this.foe.hp <= 0) this.finish("hero");
    return true;
  }

  applyFx(card, lane, side) {
    const me = side === "hero" ? this.hero : this.foe;
    const them = side === "hero" ? this.foe : this.hero;
    const myLanes = side === "hero" ? this.lanes : this.foeLanes;
    const theirLanes = side === "hero" ? this.foeLanes : this.lanes;
    const who = side === "hero" ? "You play" : "Nivara plays";
    this.log = `${who} ${card.name}.`;
    switch (card.fx) {
      case "draw": side === "hero" ? this.draw() : this.foeDraw(); this.log += " Draw a card."; break;
      case "heal": me.hp = Math.min(30, me.hp + 3); this.log += " Heal 3."; break;
      case "bolt": this.damage(them, 1); this.log += " 1 damage to the enemy hero."; break;
      case "surge": me.pearls = Math.min(9, me.pearls + 1); this.log += " Gain 1 pearl."; break;
      case "ward": me.shield += 3; this.log += " Gain 3 shield."; break;
      case "rally": myLanes[lane].forEach((c) => c.bonus += 1); this.log += " Allies in this lane rally (+1)."; break;
      case "freeze": {
        const foes = theirLanes[lane].filter((c) => !c.frozen);
        if (foes.length) { foes.sort((a, b) => b.power - a.power)[0].frozen = true; this.log += " The strongest foe there is frozen."; }
        break;
      }
      case "song": if (side === "hero") { this.draw(); this.draw(); } else { this.foeDraw(); this.foeDraw(); }
        me.hp = Math.min(30, me.hp + 2); this.log += " Draw 2, heal 2."; break;
    }
  }

  damage(target, amount) {
    const blocked = Math.min(target.shield, amount);
    target.shield -= blocked;
    target.hp -= (amount - blocked);
    if (target === this.foe) this.stats.damageDealt += amount - blocked;
  }

  // Nivara: defend lanes she is losing, press lanes she can win, keep curve.
  aiTurn() {
    this.phase = "ai";
    let guard = 0;
    while (guard++ < 8) {
      const affordable = this.foeHand.filter((c) => c.cost <= this.foe.pearls)
        .sort((a, b) => (b.power + b.health) - (a.power + a.health));
      if (!affordable.length) break;
      const card = affordable[0];
      let bestLane = 0, bestScore = -1e9;
      for (let lane = 0; lane < 3; lane++) {
        if (!card.spell && this.foeLanes[lane].length >= 3) continue;
        const mine = this.lanePower("foe", lane), theirs = this.lanePower("hero", lane);
        let score = 0;
        if (mine <= theirs) score += 10 - (theirs - mine);       // contest losing lanes
        if (mine + card.power > theirs) score += 6;              // flip the lane
        if (this.tide === lane) score += 3;
        score -= this.foeLanes[lane].length * 2;
        if (score > bestScore) { bestScore = score; bestLane = lane; }
      }
      this.foeHand.splice(this.foeHand.indexOf(card), 1);
      this.foe.pearls -= card.cost;
      this.applyFx(card, bestLane, "foe");
      if (!card.spell) this.foeLanes[bestLane].push(card);
      if (this.hero.hp <= 0) { this.finish("foe"); return; }
    }
  }

  clash() {
    this.phase = "clash";
    const notes = [];
    for (let lane = 0; lane < 3; lane++) {
      const mine = this.lanePower("hero", lane), theirs = this.lanePower("foe", lane);
      if (!mine && !theirs) continue;
      if (mine > theirs) {
        const dmg = Math.min(6, mine - theirs);
        this.damage(this.foe, dmg); this.stats.clashesWon++;
        this.foeLanes[lane].forEach((c) => c.hp -= 1);
        notes.push(`lane ${lane + 1}: you win ${mine}–${theirs}, Nivara takes ${dmg}`);
      } else if (theirs > mine) {
        const dmg = Math.min(6, theirs - mine);
        this.damage(this.hero, dmg);
        this.lanes[lane].forEach((c) => c.hp -= 1);
        notes.push(`lane ${lane + 1}: Nivara wins ${theirs}–${mine}, you take ${dmg}`);
      } else {
        this.lanes[lane].forEach((c) => c.hp -= 1);
        this.foeLanes[lane].forEach((c) => c.hp -= 1);
        notes.push(`lane ${lane + 1}: tied ${mine}–${theirs}, creatures battered`);
      }
    }
    for (let lane = 0; lane < 3; lane++) {
      this.lanes[lane] = this.lanes[lane].filter((c) => c.hp > 0);
      this.foeLanes[lane] = this.foeLanes[lane].filter((c) => c.hp > 0);
      [...this.lanes[lane], ...this.foeLanes[lane]].forEach((c) => c.frozen = false);
    }
    this.log = notes.length ? "Clash — " + notes.join("; ") + "." : "Clash — empty lanes, no damage.";
    if (this.foe.hp <= 0) return this.finish("hero");
    if (this.hero.hp <= 0) return this.finish("foe");
    // next round
    this.round++;
    this.tide = (this.round - 1) % 3;
    this.hero.maxPearls = Math.min(6, this.hero.maxPearls + 1); this.hero.pearls = this.hero.maxPearls;
    this.foe.maxPearls = Math.min(6, this.foe.maxPearls + 1); this.foe.pearls = this.foe.maxPearls;
    this.draw(); this.draw(); this.foeDraw(); this.foeDraw();
    if (this.round > 14) return this.finish(this.hero.hp >= this.foe.hp ? "hero" : "foe");
    this.phase = "player";
  }

  endTurn() {
    if (this.phase !== "player") return;
    this.aiTurn();
    if (this.phase !== "over") this.clash();
  }
  finish(winner) { this.winner = winner; this.phase = "over"; }
  score() { return Math.max(0, this.hero.hp) * 100 + this.stats.clashesWon * 40 + Math.max(0, 15 - this.round) * 25; }
}
export { CARDS };
