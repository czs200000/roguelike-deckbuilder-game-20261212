// Rendering: every screen of Emberfall Reliquary as legible DOM —
// cards you can read at a glance, intents above every enemy, a map
// that shows the road to the boss.
import { CARDS, NODE_INFO, POTIONS, RELICS } from "./data.js";
import { availableNodes, canPlay, cardDef, cardText, intentText, nodeById } from "./engine.js";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(card, opts = {}) {
  const d = cardDef(card);
  const cls = ["card", d.type, d.rarity, opts.playable ? "playable" : "", opts.dim ? "dim" : "",
    opts.selected ? "selected" : "", opts.small ? "small" : ""].join(" ");
  const attrs = opts.action ? `data-action="${opts.action}" data-uid="${card.uid}"` : "";
  return `<button class="${cls}" style="--hue:${d.hue}" ${attrs} title="${esc(d.name)} — ${esc(cardText(card))}">
    <span class="cost">${d.cost}</span>
    <span class="card-name">${esc(d.name)}${card.upgraded ? "+" : ""}</span>
    <span class="card-art">${d.art}</span>
    <span class="card-type">${d.type} · ${d.rarity}</span>
    <span class="card-text">${esc(cardText(card))}</span>
  </button>`;
}

function topBar(run) {
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].art}</span>`).join("");
  const potions = run.potions.map((id, i) =>
    `<button class="potion" data-action="potion" data-index="${i}" title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}">${POTIONS[id].art}</button>`).join("");
  return `<header id="topbar">
    <span class="brand">🔥 Emberfall Reliquary</span>
    <span class="stat hp">❤️ ${run.hp}/${run.maxHp}</span>
    <span class="stat gold">🪙 ${run.gold}</span>
    <span class="stat">🗺️ Floor ${Math.min(run.floor + 1, 9)}/9</span>
    <span class="stat">🃏 Deck ${run.deck.length}</span>
    <span class="relics">${relics}</span>
    <span class="potions">${potions}</span>
    <button class="mini" data-action="deck">View Deck</button>
    <button class="mini" data-action="map-peek">Map</button>
    <button class="mini" data-action="mute">${run.muted ? "🔇" : "🔊"}</button>
  </header>`;
}

function floaters(run, target) {
  if (!run.combat) return "";
  const now = Date.now();
  return run.combat.floaters.filter((f) => f.target === target && now - f.born < 1400)
    .map((f, i) => `<span class="floater ${f.cls}" style="left:${38 + i * 14}%">${esc(f.text)}</span>`).join("");
}

function enemyHtml(run, enemy) {
  const hpPct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
  const statuses = [
    enemy.block ? `🛡️${enemy.block}` : "", enemy.strength ? `💪${enemy.strength}` : "",
    enemy.poison ? `☠️${enemy.poison}` : "", enemy.weak ? `⬇️Weak ${enemy.weak}` : "",
    enemy.vulnerable ? `💔Vuln ${enemy.vulnerable}` : "",
  ].filter(Boolean).join(" ");
  const targetable = run.combat.selectedUid ? "targetable" : "";
  return `<div class="enemy ${enemy.dead ? "dead" : ""} ${targetable}" data-action="enemy" data-uid="${enemy.uid}">
    <div class="intent" title="What this enemy will do next turn">${enemy.dead ? "💨 ash" : esc(intentText(enemy))}</div>
    <div class="enemy-art">${enemy.art}</div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    <div class="hpbar"><div class="hpfill" style="width:${hpPct}%"></div><span>${Math.max(0, enemy.hp)}/${enemy.maxHp}</span></div>
    <div class="statuses">${statuses}</div>
    ${floaters(run, enemy.uid)}
  </div>`;
}

export function combatHtml(run) {
  const c = run.combat;
  const hand = c.hand.map((card, i) => cardHtml(card, {
    action: "card", playable: canPlay(run, card), dim: !canPlay(run, card),
    selected: c.selectedUid === card.uid,
  }).replace('class="card', `data-key="${i + 1}" class="card`)).join("");
  const playerStatuses = [
    c.block ? `🛡️ Block ${c.block}` : "", c.strength ? `💪 Str ${c.strength}` : "",
    c.thorns ? `🌵 Thorns ${c.thorns}` : "", c.weak ? `⬇️ Weak ${c.weak}` : "",
    c.vulnerable ? `💔 Vuln ${c.vulnerable}` : "",
  ].filter(Boolean).join(" · ");
  return `${topBar(run)}
  <main id="combat">
    <section id="enemies">${c.enemies.map((e) => enemyHtml(run, e)).join("")}</section>
    <section id="hero" class="${Date.now() - c.shake < 350 ? "shake" : ""}">
      <div class="hero-art">🧝</div>
      <div class="hero-info">
        <div class="hero-name">Wren, Relic-Hunter · Turn ${c.turn}</div>
        <div class="hpbar big"><div class="hpfill hero-fill" style="width:${(run.hp / run.maxHp) * 100}%"></div>
        <span>❤️ ${run.hp}/${run.maxHp}</span></div>
        <div class="statuses">${playerStatuses || "No statuses"}</div>
      </div>
      <div id="energy" title="Energy: spend it on cards, refills each turn">⚡ ${c.energy}/${c.maxEnergy}</div>
      ${floaters(run, "player")}
    </section>
    <section id="log">${run.log.map((l) => `<div>${esc(l)}</div>`).join("")}</section>
    <section id="hand-row">
      <div class="pile" title="Cards left to draw">🂠<br>Draw<br><b>${c.drawPile.length}</b></div>
      <div id="hand">${hand || '<div class="empty-hand">Hand empty — end your turn (E)</div>'}</div>
      <div class="pile" title="Played cards">♻️<br>Discard<br><b>${c.discardPile.length}</b></div>
      <button id="end-turn" data-action="end-turn">End Turn ▶<br><small>key E</small></button>
    </section>
    <p class="hint">${c.selectedUid ? "🎯 Now click an enemy to strike it (Esc cancels)" :
      "Click a card to play it · keys 1–9 play cards · E ends the turn · intents show each enemy's next move"}</p>
  </main>`;
}

export function mapHtml(run, peek = false) {
  const avail = new Set(availableNodes(run).map((n) => n.id));
  const W = 880, H = 640;
  const pos = (n) => ({ x: 70 + n.x * (W - 140), y: H - 42 - n.y * (H - 92) });
  let lines = "", nodes = "";
  for (const row of run.map) for (const n of row) {
    const p = pos(n);
    for (const link of n.links) {
      const q = pos(nodeById(run, link));
      const hot = run.currentNode === n.id && avail.has(link);
      lines += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="map-line ${hot ? "hot" : ""}"/>`;
    }
  }
  for (const row of run.map) for (const n of row) {
    const p = pos(n), info = NODE_INFO[n.kind];
    const state = n.id === run.currentNode ? "here" : avail.has(n.id) && !peek ? "available" : n.done ? "done" : "locked";
    nodes += `<g class="map-node ${state} ${n.kind}" ${state === "available" ? `data-action="node" data-id="${n.id}"` : ""}>
      <circle cx="${p.x}" cy="${p.y}" r="${n.kind === "boss" ? 32 : 23}"/>
      <text x="${p.x}" y="${p.y + 2}" class="node-art">${info.art}</text>
      <text x="${p.x}" y="${p.y + (n.kind === "boss" ? 48 : 37)}" class="node-label">${info.label}</text>
      <title>${info.label}: ${info.blurb}</title></g>`;
  }
  return `${topBar(run)}
  <main id="map-screen">
    <h1>🗺️ The Reliquary Road</h1>
    <p class="sub">${peek ? "Your road so far — the Ashwyrm waits at the top." :
      "Choose your next room. ⚔️ battle · 💀 elite (relic) · 🏕️ rest · 🛒 shop · ❓ mystery · 🐉 boss"}</p>
    <svg id="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of rooms leading to the boss">${lines}${nodes}</svg>
    ${peek ? '<button class="big-btn" data-action="close-overlay">Back</button>' : ""}
  </main>`;
}

export function rewardHtml(run) {
  const r = run.reward;
  return `${topBar(run)}<main class="panel-screen">
    <h1>🏆 Victory!</h1>
    <p class="sub">You gain <b>🪙 ${r.gold} gold</b>${r.relic ? ` and the relic <b>${RELICS[r.relic].art} ${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ""}.</p>
    ${r.potion ? `<p class="sub">A potion rolls to your feet: ${POTIONS[r.potion].art} ${esc(POTIONS[r.potion].name)}
      <button class="mini" data-action="take-potion">Take it</button></p>` : ""}
    <h2>Choose a card for your deck</h2>
    <div class="choice-row">${r.choices.map((card) => cardHtml(card, { action: "reward-card" })).join("")}</div>
    <button class="big-btn ghost" data-action="skip-reward">Skip — keep the deck lean</button>
  </main>`;
}

export function restHtml(run) {
  const healAmt = Math.floor(run.maxHp * 0.3);
  const upgradable = run.deck.filter((c) => !c.upgraded);
  return `${topBar(run)}<main class="panel-screen">
    <h1>🏕️ A Quiet Campfire</h1>
    <p class="sub">Embers, a bedroll, and a whetstone. Choose one:</p>
    <div class="choice-row">
      <button class="option-card" data-action="rest-heal"><span class="opt-art">❤️</span>
        <b>Rest</b><span>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)})</span></button>
      <button class="option-card" data-action="rest-upgrade-menu"><span class="opt-art">🔨</span>
        <b>Smith</b><span>Upgrade one card forever (${upgradable.length} upgradable)</span></button>
    </div>
    ${run.restMode === "upgrade" ? `<h2>Pick a card to upgrade</h2>
      <div class="deck-grid">${upgradable.map((card) => cardHtml(card, { action: "rest-upgrade", small: true })).join("")}</div>` : ""}
  </main>`;
}

export function shopHtml(run) {
  const s = run.shop;
  return `${topBar(run)}<main class="panel-screen">
    <h1>🛒 The Ash-Peddler's Stall</h1>
    <p class="sub">"Cards, draughts, and I can take that embarrassing card off your hands." You have 🪙 ${run.gold}.</p>
    <div class="choice-row">${s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml(item.card, { small: true })}
      <button class="mini buy" data-action="buy-card" data-index="${i}" ${item.sold || run.gold < item.price ? "disabled" : ""}>
        ${item.sold ? "Sold" : `Buy 🪙 ${item.price}`}</button></div>`).join("")}</div>
    <div class="choice-row">${s.potions.map((item, i) => `<button class="option-card" data-action="buy-potion" data-index="${i}"
      ${item.sold || run.gold < item.price ? "disabled" : ""}><span class="opt-art">${POTIONS[item.id].art}</span>
      <b>${esc(POTIONS[item.id].name)}</b><span>${esc(POTIONS[item.id].text)}</span>
      <span>${item.sold ? "Sold" : `🪙 ${item.price}`}</span></button>`).join("")}
      <button class="option-card" data-action="shop-remove-menu" ${s.removed || run.gold < s.removalPrice ? "disabled" : ""}>
        <span class="opt-art">🗑️</span><b>Card Removal</b><span>Remove one card from your deck</span>
        <span>${s.removed ? "Done" : `🪙 ${s.removalPrice}`}</span></button>
    </div>
    ${run.shopMode === "remove" ? `<h2>Pick a card to remove</h2>
      <div class="deck-grid">${run.deck.map((card) => cardHtml(card, { action: "shop-remove", small: true })).join("")}</div>` : ""}
    <button class="big-btn" data-action="leave">Leave the stall ▶</button>
  </main>`;
}

export function eventHtml(run) {
  const e = run.event;
  return `${topBar(run)}<main class="panel-screen">
    <h1>${e.art} ${esc(e.title)}</h1>
    <p class="sub event-text">${esc(e.text)}</p>
    <div class="choice-row">${e.options.map((o, i) => `<button class="option-card" data-action="event-option" data-index="${i}">
      <b>${esc(o.label)}</b><span>${esc(o.detail)}</span></button>`).join("")}</div>
  </main>`;
}

export function titleHtml(run) {
  const sample = ["pyre_blast", "war_chant", "venom_dart"].map((id) =>
    cardHtml({ uid: id, id, upgraded: false }, {})).join("");
  return `<main id="title-screen">
    <div class="title-flames">🔥 🐉 🔥</div>
    <h1>Emberfall Reliquary</h1>
    <p class="tagline">A roguelike deckbuilder. Climb 9 floors of ash and relics,
      build a deck that sings, read every enemy's intent — and face the Ashwyrm.</p>
    <div class="choice-row title-cards">${sample}</div>
    <button class="big-btn pulse" data-action="start">▶ Begin the Run</button>
    <p class="sub">🃏 Draft cards after every battle · 💀 Elites drop relics · 🏕️ Rest or upgrade ·
      🛒 Spend gold wisely · ⚡ 3 Energy a turn, 5 cards a hand<br>
      Mouse: click cards and rooms · Keyboard: 1–9 play, E end turn, Esc cancel</p>
  </main>`;
}

export function endHtml(run, won) {
  return `${topBar(run)}<main class="panel-screen">
    <div class="title-flames">${won ? "🏆🐉💨" : "💀"}</div>
    <h1>${won ? "The Ashwyrm Falls!" : "The Ash Claims You"}</h1>
    <p class="sub">${won ? "The reliquary is quiet at last. Wren pockets the Emberheart and walks into the dawn."
      : `Your run ends on floor ${run.floor}. The deck scatters — but every run teaches the next.`}</p>
    <div class="stats-grid">
      <div><b>${run.floor}/9</b><span>Floor reached</span></div>
      <div><b>${run.deck.length}</b><span>Cards in deck</span></div>
      <div><b>${run.stats.kills}</b><span>Enemies slain</span></div>
      <div><b>${run.stats.cardsPlayed}</b><span>Cards played</span></div>
      <div><b>${run.stats.damageDealt}</b><span>Damage dealt</span></div>
      <div><b>${run.relics.length}</b><span>Relics held</span></div>
    </div>
    <div class="deck-grid">${run.deck.map((card) => cardHtml(card, { small: true })).join("")}</div>
    <button class="big-btn pulse" data-action="restart">↻ New Run</button>
  </main>`;
}

export function deckOverlayHtml(run) {
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div id="overlay"><div class="overlay-box">
    <h2>🃏 Your Deck (${run.deck.length} cards)</h2>
    <div class="deck-grid">${sorted.map((card) => cardHtml(card, { small: true })).join("")}</div>
    <button class="big-btn" data-action="close-overlay">Close</button>
  </div></div>`;
}
