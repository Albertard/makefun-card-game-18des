// Aurora Tides — original card catalogue.
// cost = tide pearls, power = lane strength, health = hits survived in clashes.
export const LANES = [
  { name: "CORAL REEF", short: "Reef", color: "#2dd4bf", dark: "#07332f", icon: "❋" },
  { name: "THE ABYSS", short: "Abyss", color: "#a78bfa", dark: "#241047", icon: "◆" },
  { name: "AURORA SPIRE", short: "Spire", color: "#7CFC9A", dark: "#0b3520", icon: "✦" },
];

export const FAMILIES = {
  tide:   { name: "Tide",   color: "#38bdf8", glyph: "≈" },
  reef:   { name: "Reef",   color: "#2dd4bf", glyph: "❋" },
  abyss:  { name: "Abyss",  color: "#c084fc", glyph: "◆" },
  aurora: { name: "Aurora", color: "#a3e635", glyph: "✦" },
};

// fx: draw | heal | bolt | surge | rally | freeze | ward | none
export const CARDS = [
  { id:"kelp",    name:"Kelp Sprite",      family:"reef",   art:"jelly",   cost:1, power:2, health:2, fx:"draw",   text:"When played: draw a card." },
  { id:"minnow",  name:"Glass Minnow",     family:"tide",   art:"fish",    cost:1, power:3, health:1, fx:"none",   text:"Fast, bright, fragile." },
  { id:"crab",    name:"Lantern Crab",     family:"reef",   art:"crab",    cost:2, power:2, health:4, fx:"ward",   text:"Ward: your hero gains 3 shield." },
  { id:"moth",    name:"Aurora Moth",      family:"aurora", art:"moth",    cost:2, power:3, health:2, fx:"surge",  text:"When played: gain 1 pearl." },
  { id:"eel",     name:"Voltage Eel",      family:"abyss",  art:"serpent", cost:2, power:4, health:2, fx:"bolt",   text:"When played: deal 1 to Nivara." },
  { id:"turtle",  name:"Moon Turtle",      family:"tide",   art:"turtle",  cost:3, power:3, health:6, fx:"heal",   text:"When played: heal your hero 3." },
  { id:"owl",     name:"Spire Owl",        family:"aurora", art:"owl",     cost:3, power:4, health:3, fx:"draw",   text:"When played: draw a card." },
  { id:"fox",     name:"Ember Fox",        family:"aurora", art:"fox",     cost:3, power:5, health:2, fx:"none",   text:"It hunts where the sky burns green." },
  { id:"squid",   name:"Ink Squid",        family:"abyss",  art:"squid",   cost:3, power:3, health:4, fx:"freeze", text:"Freeze the strongest foe in its lane." },
  { id:"stag",    name:"Reef Stag",        family:"reef",   art:"stag",    cost:4, power:5, health:5, fx:"rally",  text:"Rally: allies in its lane get +1 power." },
  { id:"serpent", name:"Tide Serpent",     family:"tide",   art:"serpent", cost:4, power:6, health:4, fx:"none",   text:"The current made visible." },
  { id:"golem",   name:"Basalt Golem",     family:"abyss",  art:"golem",   cost:4, power:4, health:8, fx:"ward",   text:"Ward: your hero gains 3 shield." },
  { id:"whale",   name:"Star Whale",       family:"aurora", art:"whale",   cost:5, power:7, health:7, fx:"heal",   text:"When played: heal your hero 3." },
  { id:"kraken",  name:"Pale Kraken",      family:"abyss",  art:"squid",   cost:5, power:8, health:5, fx:"bolt",   text:"When played: deal 1 to Nivara." },
  { id:"phoenix", name:"Tide Phoenix",     family:"tide",   art:"moth",    cost:5, power:6, health:5, fx:"rally",  text:"Rally: allies in its lane get +1 power." },
  { id:"guardian",name:"Aurora Guardian",  family:"aurora", art:"owl",     cost:6, power:8, health:8, fx:"ward",   text:"Ward: your hero gains 3 shield." },
  { id:"leviathan",name:"Ninth Leviathan", family:"abyss",  art:"whale",   cost:6, power:10,health:6, fx:"none",   text:"Count the waves. The ninth is his." },
  { id:"song",    name:"Siren's Refrain",  family:"tide",   art:"jelly",   cost:2, power:0, health:0, fx:"song",   text:"Spell: draw 2 cards, heal 2.", spell:true },
];

export function deckRecipe() {
  // 24 cards: cheap openers doubled, finishers single — a real curve, not a pile.
  const ids = ["kelp","kelp","minnow","minnow","crab","crab","moth","moth","eel","eel",
    "turtle","owl","fox","squid","song","stag","serpent","golem","whale","kraken",
    "phoenix","guardian","leviathan","turtle"];
  return ids.map((id) => ({ ...CARDS.find((c) => c.id === id) }));
}
