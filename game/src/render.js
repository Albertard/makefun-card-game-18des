// Aurora Tides renderer: deep-sea table, aurora ribbons, painted cards.
import { LANES, FAMILIES } from "./cards.js";

export const W = 1280, H = 800;
export const layout = {
  handY: 548, cardW: 154, cardH: 216,
  laneX: [250, 505, 760], laneW: 235, laneY: 148, laneH: 330,
  endBtn: { x: 1046, y: 640, w: 190, h: 64 },
  startBtn: { x: 490, y: 612, w: 300, h: 68 },
};
export function handX(i, n) {
  const total = n * layout.cardW + (n - 1) * 14;
  return (W - total) / 2 - 40 + i * (layout.cardW + 14);
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = "center", weight = "bold", font = "Georgia") {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}, serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, lh, size, color) {
  ctx.font = `${size}px Georgia, serif`; ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const words = s.split(" "); let line = "", yy = y;
  for (const w of words) {
    if (ctx.measureText(line + " " + w).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = w; }
    else line = line ? line + " " + w : w;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function backdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#071a33"); g.addColorStop(.55, "#06283d"); g.addColorStop(1, "#03101f");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // aurora ribbons
  const ribbons = [["rgba(74,222,128,.34)", 70, 46], ["rgba(45,212,191,.28)", 118, 34], ["rgba(192,132,252,.24)", 46, 58]];
  ribbons.forEach(([col, base, amp], k) => {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = base + Math.sin(x / 190 + t / 1400 + k * 1.7) * amp + Math.sin(x / 61 + k) * 9;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let x = W; x >= 0; x -= 16) {
      const y = base + 92 + Math.sin(x / 210 + t / 1400 + k * 1.7) * amp;
      ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  });
  // stars + rising bubbles (deterministic)
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % 300;
    ctx.fillStyle = `rgba(255,255,255,${.25 + (i % 5) * .12})`;
    ctx.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 42; i++) {
    const x = (i * 211 + 40) % W;
    const y = H - ((i * 137 + t / 22) % (H + 40));
    ctx.beginPath(); ctx.arc(x, y, 2 + (i % 4), 0, 7);
    ctx.strokeStyle = "rgba(165,243,252,.35)"; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // moon
  const mg = ctx.createRadialGradient(1148, 74, 6, 1148, 74, 74);
  mg.addColorStop(0, "rgba(254,249,195,.95)"); mg.addColorStop(.42, "rgba(254,249,195,.55)"); mg.addColorStop(1, "rgba(254,249,195,0)");
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(1148, 74, 74, 0, 7); ctx.fill();
  ctx.fillStyle = "#fef9c3"; ctx.beginPath(); ctx.arc(1148, 74, 30, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(202,180,110,.5)";
  [[1138, 64, 6], [1158, 84, 8], [1148, 92, 4]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
}

// Painted creature art: each art key gets a distinct silhouette.
function creature(ctx, art, cx, cy, s, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = "round";
  const eye = (x, y) => { ctx.fillStyle = "#06202e"; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = color; };
  if (art === "jelly") {
    ctx.beginPath(); ctx.arc(0, -6, 30, Math.PI, 0); ctx.quadraticCurveTo(30, 12, 16, 10);
    ctx.quadraticCurveTo(8, 20, 0, 10); ctx.quadraticCurveTo(-8, 20, -16, 10); ctx.quadraticCurveTo(-30, 12, -30, -6); ctx.fill();
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 11, 12); ctx.quadraticCurveTo(i * 11 + 8, 28, i * 11 - 4, 44); ctx.stroke(); }
    eye(-11, -12); eye(11, -12);
  } else if (art === "turtle") {
    ctx.beginPath(); ctx.ellipse(0, 4, 38, 26, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(40, -4, 13, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-24, 26, 16, 8, .7, 0, 7); ctx.ellipse(24, 26, 16, 8, -.7, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(4,32,46,.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 2, 24, 16, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(24, 2); ctx.moveTo(0, -14); ctx.lineTo(0, 18); ctx.stroke();
    eye(44, -8);
  } else if (art === "crab") {
    ctx.beginPath(); ctx.ellipse(0, 8, 34, 22, 0, 0, 7); ctx.fill();
    [[-46, -22], [46, -22]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill();
      ctx.fillStyle = "#0b3548"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (x < 0 ? -18 : 18), y - 12); ctx.lineTo(x + (x < 0 ? -6 : 6), y + 4); ctx.fill(); ctx.fillStyle = color; });
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-30, 16 + i * 7); ctx.lineTo(-52, 30 + i * 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, 16 + i * 7); ctx.lineTo(52, 30 + i * 8); ctx.stroke(); }
    eye(-12, -4); eye(12, -4);
  } else if (art === "owl") {
    ctx.beginPath(); ctx.ellipse(0, 6, 30, 38, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-28, -24); ctx.lineTo(-14, -46); ctx.lineTo(-4, -28); ctx.lineTo(4, -28); ctx.lineTo(14, -46); ctx.lineTo(28, -24); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-34, 10, 12, 26, .35, 0, 7); ctx.ellipse(34, 10, 12, 26, -.35, 0, 7); ctx.fill();
    ctx.fillStyle = "#fef9c3"; ctx.beginPath(); ctx.arc(-12, -12, 10, 0, 7); ctx.arc(12, -12, 10, 0, 7); ctx.fill();
    eye(-12, -12); eye(12, -12);
    ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(0, 10); ctx.fill();
  } else if (art === "whale") {
    ctx.beginPath(); ctx.moveTo(-52, 8); ctx.quadraticCurveTo(-30, -30, 22, -26);
    ctx.quadraticCurveTo(52, -22, 50, 4); ctx.quadraticCurveTo(48, 26, 8, 28);
    ctx.quadraticCurveTo(-34, 28, -52, 8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-50, 6); ctx.lineTo(-72, -18); ctx.lineTo(-64, 8); ctx.lineTo(-74, 26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, 28, 18, 8, .5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3.4;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(28 + i * 9, -28); ctx.quadraticCurveTo(28 + i * 16, -48, 22 + i * 22, -56); ctx.stroke(); }
    eye(34, -4);
  } else if (art === "serpent") {
    ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(-52, 30);
    ctx.bezierCurveTo(-30, -34, 4, 34, 26, -16); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(36, -24, 19, 14, -.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, -38); ctx.lineTo(30, -56); ctx.lineTo(40, -40); ctx.fill();
    ctx.strokeStyle = "#fda4af"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(52, -20); ctx.lineTo(66, -16); ctx.moveTo(66, -16); ctx.lineTo(72, -22); ctx.moveTo(66, -16); ctx.lineTo(73, -11); ctx.stroke();
    eye(40, -28);
  } else if (art === "squid") {
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.quadraticCurveTo(32, -26, 28, 8); ctx.lineTo(-28, 8); ctx.quadraticCurveTo(-32, -26, 0, -52); ctx.fill();
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 8, 8); ctx.quadraticCurveTo(i * 13, 30, i * 7, 50); ctx.stroke(); }
    eye(-12, -8); eye(12, -8);
  } else if (art === "fox") {
    ctx.beginPath(); ctx.ellipse(-4, 14, 38, 22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(58, 4); ctx.lineTo(24, 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, -8); ctx.lineTo(20, -34); ctx.lineTo(34, -12); ctx.moveTo(32, -12); ctx.lineTo(44, -32); ctx.lineTo(46, -6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-38, 8); ctx.quadraticCurveTo(-74, -16, -66, 22); ctx.quadraticCurveTo(-56, 40, -34, 26); ctx.fill();
    ctx.fillStyle = "#fff7ed"; ctx.beginPath(); ctx.arc(-64, 12, 11, 0, 7); ctx.fill();
    eye(34, 2);
  } else if (art === "stag") {
    ctx.beginPath(); ctx.ellipse(-6, 16, 38, 22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, 2); ctx.lineTo(44, -28); ctx.lineTo(58, -18); ctx.lineTo(40, 12); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 4.4;
    [[44, -30, 30, -58], [50, -32, 58, -60]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.moveTo((x1 + x2) / 2, (y1 + y2) / 2); ctx.lineTo((x1 + x2) / 2 - 14, (y1 + y2) / 2 - 12);
      ctx.moveTo((x1 + x2) / 2, (y1 + y2) / 2); ctx.lineTo((x1 + x2) / 2 + 14, (y1 + y2) / 2 - 12); ctx.stroke();
    });
    ctx.lineWidth = 7; [[-28, 34], [18, 34]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 22); ctx.stroke(); });
    eye(48, -22);
  } else if (art === "moth") {
    ctx.beginPath(); ctx.ellipse(-32, -16, 34, 20, -.65, 0, 7); ctx.ellipse(32, -16, 34, 20, .65, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-26, 20, 26, 15, .55, 0, 7); ctx.ellipse(26, 20, 26, 15, -.55, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 2, 11, 36, 0, 0, 7); ctx.fill();
    ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(-4, -32); ctx.quadraticCurveTo(-24, -54, -36, -52);
    ctx.moveTo(4, -32); ctx.quadraticCurveTo(24, -54, 36, -52); ctx.stroke();
    ctx.fillStyle = "rgba(6,32,46,.65)";
    [[-36, -20], [36, -20], [-26, 20], [26, 20]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); });
    eye(-4, -26); eye(4, -26);
  } else if (art === "golem") {
    rr(ctx, -34, -18, 68, 58, 12); ctx.fill();
    rr(ctx, -20, -48, 40, 34, 9); ctx.fill();
    rr(ctx, -56, -12, 20, 52, 9); ctx.fill(); rr(ctx, 36, -12, 20, 52, 9); ctx.fill();
    ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(-9, -32, 4.6, 0, 7); ctx.arc(9, -32, 4.6, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(6,32,46,.6)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-30, 4); ctx.lineTo(-8, 16); ctx.lineTo(8, 2); ctx.lineTo(30, 18); ctx.stroke();
  } else { // fish
    ctx.beginPath(); ctx.moveTo(-46, 0); ctx.quadraticCurveTo(-8, -34, 40, 0); ctx.quadraticCurveTo(-8, 34, -46, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(-66, -24); ctx.lineTo(-62, 0); ctx.lineTo(-66, 24); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(8, -40); ctx.lineTo(18, -16); ctx.closePath(); ctx.fill();
    eye(26, -5);
  }
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const fam = FAMILIES[card.family];
  ctx.save();
  if (opts.lift) y -= opts.lift;
  ctx.shadowColor = opts.selected ? fam.color : "rgba(0,0,0,.55)";
  ctx.shadowBlur = opts.selected ? 26 : 12; ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#123a52"); g.addColorStop(.52, "#0a2740"); g.addColorStop(1, "#06182c");
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = "transparent";
  ctx.lineWidth = opts.selected ? 4 : 2.4; ctx.strokeStyle = opts.dim ? "#475569" : fam.color; ctx.stroke();
  // art window
  const ag = ctx.createLinearGradient(x, y + 34, x, y + h * .58);
  ag.addColorStop(0, fam.color + "55"); ag.addColorStop(1, "#04182c");
  rr(ctx, x + 9, y + 36, w - 18, h * .42, 10); ctx.fillStyle = ag; ctx.fill();
  ctx.save(); rr(ctx, x + 9, y + 36, w - 18, h * .42, 10); ctx.clip();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + h * .58 - 12 - i * 13 + Math.sin((px + i * 30) / 22) * 4;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.strokeStyle = `rgba(165,243,252,${.5 - i * .13})`; ctx.lineWidth = 2; ctx.stroke();
  }
  creature(ctx, card.art, x + w / 2, y + 36 + h * .21, Math.min(w, h) / 185, fam.color);
  ctx.restore();
  // cost pearl
  ctx.beginPath(); ctx.arc(x + 22, y + 22, 17, 0, 7);
  const pg = ctx.createRadialGradient(x + 16, y + 15, 2, x + 22, y + 22, 18);
  pg.addColorStop(0, "#ffffff"); pg.addColorStop(.55, "#a5f3fc"); pg.addColorStop(1, "#0891b2");
  ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = "#ecfeff"; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, String(card.cost), x + 22, y + 23, 19, "#083344");
  text(ctx, fam.glyph, x + w - 20, y + 22, 19, fam.color);
  // name (shrink to fit)
  let ns = Math.max(13, w * .105);
  ctx.font = `bold ${ns}px Georgia, serif`;
  while (ctx.measureText(card.name).width > w - 60 && ns > 10) { ns -= 1; ctx.font = `bold ${ns}px Georgia, serif`; }
  text(ctx, card.name, x + w / 2 + 11, y + 21, ns, "#f8fafc");
  wrap(ctx, card.text, x + w / 2, y + h * .635, w - 20, 16, Math.max(11, w * .082), "#cbd5e1");
  if (!card.spell) {
    // power / health badges
    const by = y + h - 24;
    ctx.beginPath(); ctx.arc(x + 26, by, 18, 0, 7); ctx.fillStyle = "#b45309"; ctx.fill();
    ctx.strokeStyle = "#fcd34d"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, String(card.power + (card.bonus || 0)), x + 26, by + 1, 19, "#fffbeb");
    text(ctx, "POWER", x + 26, by - 27, 8.5, "#fcd34d");
    ctx.beginPath(); ctx.arc(x + w - 26, by, 18, 0, 7); ctx.fillStyle = "#be123c"; ctx.fill();
    ctx.strokeStyle = "#fda4af"; ctx.stroke();
    text(ctx, String(card.hp ?? card.health), x + w - 26, by + 1, 19, "#fff1f2");
    text(ctx, "HEALTH", x + w - 26, by - 27, 8.5, "#fda4af");
    text(ctx, fam.name.toUpperCase(), x + w / 2, by + 1, 11, fam.color);
  } else {
    text(ctx, "✧ SPELL ✧", x + w / 2, y + h - 24, 14, fam.color);
  }
  if (card.frozen) {
    rr(ctx, x, y, w, h, 14); ctx.fillStyle = "rgba(186,230,253,.42)"; ctx.fill();
    text(ctx, "❄ FROZEN", x + w / 2, y + h / 2, 17, "#f0f9ff");
  }
  if (opts.key) {
    rr(ctx, x + w / 2 - 13, y + h - 2, 26, 22, 6); ctx.fillStyle = "#0f172a"; ctx.fill();
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, opts.key, x + w / 2, y + h + 9, 13, "#e2e8f0");
  }
  ctx.restore();
}

// Lane creature token: big art, short name, power/health — readable at 70px.
function drawMini(ctx, card, x, y, w, h) {
  const fam = FAMILIES[card.family];
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#143d59"); g.addColorStop(1, "#071a2e");
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = "transparent";
  ctx.lineWidth = 2; ctx.strokeStyle = fam.color; ctx.stroke();
  ctx.save(); rr(ctx, x + 4, y + 16, w - 8, 44, 7); ctx.clip();
  ctx.fillStyle = fam.color + "33"; ctx.fillRect(x + 4, y + 16, w - 8, 44);
  creature(ctx, card.art, x + w / 2, y + 38, .42, fam.color);
  ctx.restore();
  let ns = 10.5; ctx.font = `bold ${ns}px Georgia, serif`;
  while (ctx.measureText(card.name).width > w - 6 && ns > 7.5) { ns -= .5; ctx.font = `bold ${ns}px Georgia, serif`; }
  text(ctx, card.name, x + w / 2, y + 9, ns, "#f8fafc");
  ctx.beginPath(); ctx.arc(x + 15, y + h - 15, 13, 0, 7); ctx.fillStyle = "#b45309"; ctx.fill();
  ctx.strokeStyle = "#fcd34d"; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, String(card.power + (card.bonus || 0)), x + 15, y + h - 14, 14, "#fffbeb");
  ctx.beginPath(); ctx.arc(x + w - 15, y + h - 15, 13, 0, 7); ctx.fillStyle = "#be123c"; ctx.fill();
  ctx.strokeStyle = "#fda4af"; ctx.stroke();
  text(ctx, String(card.hp ?? card.health), x + w - 15, y + h - 14, 14, "#fff1f2");
  text(ctx, fam.glyph, x + w / 2, y + h - 15, 13, fam.color);
  if (card.frozen) {
    rr(ctx, x, y, w, h, 10); ctx.fillStyle = "rgba(186,230,253,.45)"; ctx.fill();
    text(ctx, "❄", x + w / 2, y + 38, 26, "#f0f9ff");
  }
  ctx.restore();
}

function heroPlate(ctx, x, y, name, title, hp, shield, color, flip) {
  rr(ctx, x, y, 232, 104, 16); ctx.fillStyle = "rgba(4,24,42,.88)"; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 46, y + 46, 32, 0, 7);
  const g = ctx.createRadialGradient(x + 36, y + 34, 4, x + 46, y + 46, 34);
  g.addColorStop(0, "#e0f2fe"); g.addColorStop(1, color); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x + 46, y + 46, 31, 0, 7); ctx.clip();
  creature(ctx, flip ? "owl" : "turtle", x + 46, y + 50, .55, flip ? "#7c3aed" : "#0f766e");
  ctx.restore();
  text(ctx, name, x + 88, y + 26, 20, "#f8fafc", "left");
  text(ctx, title, x + 88, y + 48, 12.5, "#94a3b8", "left", "normal", "Georgia");
  // hp bar
  rr(ctx, x + 88, y + 62, 128, 16, 8); ctx.fillStyle = "#1e293b"; ctx.fill();
  rr(ctx, x + 88, y + 62, Math.max(0, 128 * hp / 30), 16, 8);
  ctx.fillStyle = hp > 12 ? "#22c55e" : hp > 6 ? "#eab308" : "#ef4444"; ctx.fill();
  text(ctx, `♥ ${Math.max(0, hp)} / 30${shield ? `   🛡 ${shield}` : ""}`, x + 88, y + 92, 14.5, "#e2e8f0", "left");
}

export function drawTitle(ctx, t, sampleCards) {
  backdrop(ctx, t);
  text(ctx, "✦  A U R O R A   T I D E S  ✦", W / 2, 92, 64, "#ecfeff");
  text(ctx, "a three-lane card duel beneath the northern lights", W / 2, 140, 23, "#a5f3fc", "center", "italic");
  sampleCards.forEach((c, i) => {
    ctx.save(); ctx.translate(330 + i * 310, 392); ctx.rotate((i - 1) * .07);
    drawCard(ctx, c, -92, -128, 184, 256, {});
    ctx.restore();
  });
  rr(ctx, 300, 518, 680, 82, 14); ctx.fillStyle = "rgba(3,20,36,.82)"; ctx.fill();
  ctx.strokeStyle = "rgba(103,232,249,.55)"; ctx.lineWidth = 1.6; ctx.stroke();
  wrap(ctx, "Play creatures into the Reef, the Abyss and the Aurora Spire. Each round the High Tide empowers your side of one lane (+2). Win a lane's clash to strike Nivara, Keeper of the Frozen Tide — first hero to 0 life falls.",
    W / 2, 540, 640, 21, 16.5, "#e2e8f0");
  const b = layout.startBtn;
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  g.addColorStop(0, "#14b8a6"); g.addColorStop(1, "#0369a1"); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "#99f6e4"; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, "▶  START DUEL", W / 2, b.y + b.h / 2 + 1, 27, "#ffffff");
  text(ctx, "Click a card, then a lane  ·  keys 1–7 select, Q/W/E lanes, Enter ends turn  ·  H help  ·  P pause", W / 2, 724, 15.5, "#94a3b8", "center", "normal");
  text(ctx, "24-card decks · 18 original cards · rotating tide · lane clashes · shield, freeze, rally & surge", W / 2, 752, 14.5, "#67e8f9", "center", "italic");
}

export function drawBoard(ctx, duel, ui, t) {
  backdrop(ctx, t);
  // foe plate + hand backs
  heroPlate(ctx, 18, 18, "NIVARA", "Keeper of the Frozen Tide", duel.foe.hp, duel.foe.shield, "#a78bfa", true);
  duel.foeHand.forEach((c, i) => {
    const x = 500 + i * 58, y = 22;
    rr(ctx, x, y, 50, 72, 8);
    const g = ctx.createLinearGradient(x, y, x, y + 72);
    g.addColorStop(0, "#312e81"); g.addColorStop(1, "#0c1a3a"); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "#a78bfa"; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, "✦", x + 25, y + 30, 22, "#c4b5fd");
    text(ctx, "≈", x + 25, y + 54, 18, "#67e8f9");
  });
  text(ctx, `Nivara's hand · deck ${duel.foeDeck.length}`, 500 + duel.foeHand.length * 29, 112, 13, "#c4b5fd", "center", "normal");
  // round / tide banner
  rr(ctx, 1018, 18, 244, 104, 16); ctx.fillStyle = "rgba(4,24,42,.88)"; ctx.fill();
  ctx.strokeStyle = LANES[duel.tide].color; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, `ROUND ${duel.round}`, 1140, 42, 20, "#f8fafc");
  text(ctx, `🌊 HIGH TIDE: ${LANES[duel.tide].name}`, 1140, 70, 15.5, LANES[duel.tide].color);
  text(ctx, "+2 to YOUR power there", 1140, 94, 13, "#94a3b8", "center", "normal", "Georgia");

  // lanes
  LANES.forEach((lane, li) => {
    const x = layout.laneX[li], y = layout.laneY, w = layout.laneW, h = layout.laneH;
    const active = ui.selected != null;
    rr(ctx, x, y, w, h, 18);
    ctx.fillStyle = lane.dark + "d9"; ctx.fill();
    ctx.lineWidth = duel.tide === li ? 4 : active ? 3 : 1.8;
    ctx.strokeStyle = active && ui.hoverLane === li ? "#ffffff" : lane.color;
    ctx.stroke();
    text(ctx, `${lane.icon} ${lane.name} ${lane.icon}`, x + w / 2, y + 24, 16.5, lane.color);
    if (duel.tide === li) text(ctx, "🌊 HIGH TIDE: your +2", x + w / 2, y + 46, 12.5, "#fef9c3");
    // foe creatures (top half), player creatures (bottom half)
    const drawRow = (cards, top) => {
      cards.forEach((c, i) => {
        const cw = 70, ch = 96;
        const cx = x + w / 2 + (i - (cards.length - 1) / 2) * (cw + 7) - cw / 2;
        drawMini(ctx, c, cx, top, cw, ch);
      });
      if (!cards.length) text(ctx, "· empty ·", x + w / 2, top + 47, 13, "rgba(148,163,184,.75)", "center", "italic");
    };
    drawRow(duel.foeLanes[li], y + 58);
    // clash divider with powers
    const mine = duel.lanePower("hero", li), theirs = duel.lanePower("foe", li);
    ctx.strokeStyle = "rgba(226,232,240,.35)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 14, y + 166); ctx.lineTo(x + w - 14, y + 166); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w / 2, y + 166, 25, 0, 7);
    ctx.fillStyle = mine > theirs ? "#14532d" : theirs > mine ? "#4c0519" : "#1e293b"; ctx.fill();
    ctx.strokeStyle = mine > theirs ? "#4ade80" : theirs > mine ? "#fb7185" : "#64748b"; ctx.lineWidth = 2.2; ctx.stroke();
    text(ctx, `${theirs} ⚔ ${mine}`, x + w / 2, y + 167, 15, "#f8fafc");
    drawRow(duel.lanes[li], y + 198);
    text(ctx, active ? "▼ click to play here ▼" : "", x + w / 2, y + h - 14, 12.5, "#fef9c3");
  });

  // left rail: your hero + pearls
  heroPlate(ctx, 18, 150, "YOU", "Tidecaller of the Aurora", duel.hero.hp, duel.hero.shield, "#2dd4bf", false);
  rr(ctx, 18, 272, 232, 118, 16); ctx.fillStyle = "rgba(4,24,42,.88)"; ctx.fill();
  ctx.strokeStyle = "#155e75"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "TIDE PEARLS", 134, 296, 14, "#67e8f9");
  for (let i = 0; i < duel.hero.maxPearls; i++) {
    ctx.beginPath(); ctx.arc(52 + i * 34, 330, 13, 0, 7);
    ctx.fillStyle = i < duel.hero.pearls ? "#a5f3fc" : "#164e63"; ctx.fill();
    ctx.strokeStyle = "#ecfeff"; ctx.lineWidth = 1.4; ctx.stroke();
  }
  text(ctx, `${duel.hero.pearls} / ${duel.hero.maxPearls} pearls · deck ${duel.deck.length}`, 134, 364, 13.5, "#cbd5e1", "center", "normal");
  rr(ctx, 18, 404, 232, 74, 14); ctx.fillStyle = "rgba(4,24,42,.8)"; ctx.fill();
  ctx.strokeStyle = "#155e75"; ctx.stroke();
  wrap(ctx, ui.selected != null ? "Now click a lane (or press Q / W / E). Esc cancels." :
    "Click a glowing card below, then choose its lane. End Turn to clash all three lanes.",
    134, 432, 208, 19, 13.5, "#a5f3fc");

  // log strip
  rr(ctx, 250, 492, 745, 42, 12); ctx.fillStyle = "rgba(2,12,24,.88)"; ctx.fill();
  ctx.strokeStyle = "rgba(103,232,249,.4)"; ctx.lineWidth = 1.4; ctx.stroke();
  let ls = 15; ctx.font = `italic ${ls}px Georgia, serif`;
  while (ctx.measureText(duel.log).width > 715 && ls > 10.5) { ls -= .5; ctx.font = `italic ${ls}px Georgia, serif`; }
  text(ctx, duel.log, 622, 514, ls, "#e0f2fe", "center", "italic");

  // player hand
  duel.hand.forEach((card, i) => {
    const x = handX(i, duel.hand.length);
    const playable = duel.canPlay(card);
    drawCard(ctx, card, x, layout.handY, layout.cardW, layout.cardH, {
      selected: ui.selected === card.uid,
      lift: ui.selected === card.uid ? 26 : ui.hoverCard === card.uid ? 12 : 0,
      dim: !playable, key: String(i + 1),
    });
  });
  if (!duel.hand.length) text(ctx, "No cards in hand — end your turn to draw.", 600, 650, 18, "#94a3b8", "center", "italic");

  // end turn
  const b = layout.endBtn;
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  g.addColorStop(0, "#b45309"); g.addColorStop(1, "#92400e"); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "#fcd34d"; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, "⚔ END TURN", b.x + b.w / 2, b.y + 24, 20, "#fffbeb");
  text(ctx, "Nivara plays, lanes clash", b.x + b.w / 2, b.y + 47, 12, "#fde68a", "center", "normal");
  text(ctx, `Score ${duel.score()} · clashes won ${duel.stats.clashesWon}`, 1140, 736, 13.5, "#94a3b8", "center", "normal");
}

export function drawEnd(ctx, duel, t, sampleCards) {
  backdrop(ctx, t);
  const won = duel.winner === "hero";
  text(ctx, won ? "✦ VICTORY! ✦" : "☾ DEFEAT ☾", W / 2, 130, 72, won ? "#fde68a" : "#fda4af");
  text(ctx, won ? "The aurora crowns you Tidecaller — Nivara's frozen tide breaks and melts."
                : "The frozen tide closes over the lanes. Nivara keeps her winter throne.",
    W / 2, 188, 21, "#e2e8f0", "center", "italic");
  sampleCards.forEach((c, i) => {
    ctx.save(); ctx.translate(430 + i * 210, 372); ctx.rotate((i - 1) * .06);
    drawCard(ctx, c, -72, -100, 144, 200, {});
    ctx.restore();
  });
  rr(ctx, 390, 500, 500, 118, 16); ctx.fillStyle = "rgba(3,20,36,.88)"; ctx.fill();
  ctx.strokeStyle = won ? "#f59e0b" : "#be123c"; ctx.lineWidth = 2.2; ctx.stroke();
  text(ctx, `FINAL SCORE  ${duel.score()}`, W / 2, 534, 30, "#f8fafc");
  text(ctx, `Rounds ${duel.round} · cards played ${duel.stats.played} · clashes won ${duel.stats.clashesWon} · damage to Nivara ${duel.stats.damageDealt}`,
    W / 2, 574, 15.5, "#cbd5e1", "center", "normal");
  text(ctx, `Your life ${Math.max(0, duel.hero.hp)} / 30   ·   Nivara's life ${Math.max(0, duel.foe.hp)} / 30`, W / 2, 600, 15.5, "#a5f3fc", "center", "normal");
  const b = layout.startBtn;
  rr(ctx, b.x, 646, b.w, b.h, 16);
  const g = ctx.createLinearGradient(b.x, 646, b.x, 646 + b.h);
  g.addColorStop(0, "#14b8a6"); g.addColorStop(1, "#0369a1"); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "#99f6e4"; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, "↻  PLAY AGAIN", W / 2, 646 + b.h / 2 + 1, 26, "#ffffff");
}

export function drawOverlay(ctx, kind) {
  ctx.fillStyle = "rgba(2,10,20,.78)"; ctx.fillRect(0, 0, W, H);
  rr(ctx, 290, 120, 700, 560, 20); ctx.fillStyle = "#071c30"; ctx.fill();
  ctx.strokeStyle = "#2dd4bf"; ctx.lineWidth = 2.4; ctx.stroke();
  if (kind === "pause") {
    text(ctx, "❚❚ PAUSED", W / 2, 300, 48, "#ecfeff");
    text(ctx, "Press P or click to resume the duel.", W / 2, 372, 20, "#a5f3fc", "center", "normal");
    return;
  }
  text(ctx, "HOW TO PLAY", W / 2, 168, 38, "#ecfeff");
  const lines = [
    "• You and Nivara start at 30 life with 24-card decks and 5-card hands.",
    "• Pearls pay card costs (the gem, top-left). Pearls grow by 1 each round, to 6.",
    "• Click a card (or press 1–7), then click a lane (or Q / W / E) to play it there.",
    "  Each lane holds at most 3 of your creatures. Spells need no lane.",
    "• END TURN (Enter): Nivara plays, then all three lanes clash.",
    "  Higher total POWER wins the lane and deals the difference (max 6) to the",
    "  enemy hero. Losing creatures take 1 damage; ties batter both sides.",
    "• 🌊 High Tide rotates Reef → Abyss → Spire, giving YOUR side of that lane +2 power.",
    "• Shield absorbs hero damage. Frozen creatures add 0 power for one clash.",
    "• Draw 2 each round (hand cap 7). After round 14, the healthier hero wins.",
    "",
    "Press H or click to close.",
  ];
  lines.forEach((l, i) => text(ctx, l, 340, 226 + i * 34, 17.5, "#e2e8f0", "left", "normal"));
}
