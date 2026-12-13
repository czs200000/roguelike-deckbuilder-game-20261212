// Run state, map generation and combat rules for Emberfall Reliquary.
import { CARDS, ENEMIES, POTIONS, RELICS, REWARD_POOL, STARTER_DECK } from "./data.js";

let uid = 1;
export function makeRng(seed) {
  let s = (seed >>> 0) || 123456789;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const randInt = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const makeCard = (id, upgraded = false) => ({ uid: uid++, id, upgraded });
export const cardDef = (card) => CARDS[card.id];
export function cardText(card) { const d = cardDef(card); return card.upgraded ? d.upgradedText : d.text; }
export function cardValue(card, key) {
  const d = cardDef(card);
  const upKey = "up" + key[0].toUpperCase() + key.slice(1);
  return card.upgraded && d[upKey] !== undefined ? d[upKey] : d[key];
}

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, screen: "title", floor: 0, hp: 78, maxHp: 78, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], potions: ["fire"], map: buildMap(rng), currentNode: null,
    combat: null, reward: null, shop: null, event: null, log: [], stats: { kills: 0, cardsPlayed: 0, damageDealt: 0 },
    phoenixUsed: false, message: "",
  };
  return run;
}

// A branching map: 8 rows of rooms, then the boss. Each node links forward.
export function buildMap(rng) {
  const rows = [];
  const kindsByRow = [
    ["battle", "battle", "battle"],
    ["battle", "event", "battle", "shop"],
    ["battle", "elite", "rest", "battle"],
    ["event", "battle", "shop", "battle"],
    ["elite", "rest", "battle", "event"],
    ["battle", "shop", "elite", "rest"],
    ["rest", "battle", "event", "battle"],
    ["rest", "rest", "rest"],
  ];
  kindsByRow.forEach((kinds, r) => {
    rows.push(kinds.map((kind, c) => ({
      id: `n${r}-${c}`, row: r, col: c, kind, done: false, links: [],
      x: (c + 0.5) / kinds.length, y: r / 8,
    })));
  });
  rows.push([{ id: "boss", row: 8, col: 0, kind: "boss", done: false, links: [], x: 0.5, y: 1 }]);
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const next = rows[r + 1];
      const sorted = [...next].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.links = sorted.slice(0, r === rows.length - 2 ? 1 : randInt(rng, 1, 2)).map((n) => n.id);
    }
    // guarantee every next-row node is reachable from somewhere
    for (const n of rows[r + 1]) {
      if (!rows[r].some((p) => p.links.includes(n.id))) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x))[0];
        nearest.links.push(n.id);
      }
    }
  }
  return rows;
}
export const allNodes = (run) => run.map.flat();
export const nodeById = (run, id) => allNodes(run).find((n) => n.id === id);
export function availableNodes(run) {
  if (!run.currentNode) return run.map[0];
  const cur = nodeById(run, run.currentNode);
  return cur.links.map((id) => nodeById(run, id)).filter((n) => !n.done);
}

const NORMAL_FIGHTS = [["soot_imp"], ["soot_imp", "soot_imp"], ["grave_hound"], ["bell_wraith"],
  ["grave_hound", "soot_imp"], ["rust_knight"], ["thorn_witch"], ["bell_wraith", "grave_hound"]];
const ELITE_FIGHTS = [["cinder_golem"], ["rust_knight", "thorn_witch"], ["cinder_golem", "soot_imp"]];

export function startCombat(run, kind) {
  const rng = run.rng;
  const ids = kind === "boss" ? ["ashwyrm"] : kind === "elite" ? pick(rng, ELITE_FIGHTS) : pick(rng, NORMAL_FIGHTS);
  const scale = 1 + run.floor * 0.03;
  const enemies = ids.map((id) => {
    const def = ENEMIES[id];
    const hp = Math.round(randInt(rng, def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
    return { uid: uid++, id, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
      strength: 0, poison: 0, weak: 0, vulnerable: 0, intent: null, moveIndex: randInt(rng, 0, def.moves.length - 1) };
  });
  const combat = {
    kind, enemies, turn: 1, energy: 3, maxEnergy: 3, block: 0, strength: 0, thorns: 0,
    phoenixBlock: 0, phoenixHeal: 0, weak: 0, vulnerable: 0,
    drawPile: shuffle(rng, run.deck), hand: [], discardPile: [], exhaustPile: [],
    selectedUid: null, over: false, floaters: [], shake: 0,
  };
  if (run.relics.includes("energy_core")) { combat.maxEnergy += 1; combat.energy += 1; }
  if (run.relics.includes("iron_lantern")) combat.block += 6;
  if (run.relics.includes("war_drum")) combat.strength += 1;
  if (run.relics.includes("thorn_charm")) combat.thorns += 2;
  run.combat = combat;
  enemies.forEach((e) => rollIntent(run, e));
  drawCards(run, 5 + (run.relics.includes("swift_boots") ? 1 : 0));
  run.screen = "combat";
  log(run, kind === "boss" ? "The Ashwyrm rises from the reliquary ashes!" : `${enemies.map((e) => e.name).join(" and ")} block${enemies.length > 1 ? "" : "s"} your path!`);
  return combat;
}

export function rollIntent(run, enemy) {
  const moves = ENEMIES[enemy.id].moves;
  enemy.intent = moves[enemy.moveIndex % moves.length];
  enemy.moveIndex += 1;
}
export function intentText(enemy) {
  const m = enemy.intent; if (!m) return "";
  if (m.kind === "attack") return `⚔️ ${m.label} ${Math.max(0, m.value + enemy.strength)}`;
  if (m.kind === "multi") return `⚔️ ${m.label} ${Math.max(0, m.value + enemy.strength)}×${m.hits}`;
  if (m.kind === "defend") return `🛡️ ${m.label} ${m.value}`;
  if (m.kind === "buff") return `⬆️ ${m.label} +${m.value} Str`;
  return `⬇️ ${m.label} — Weak/Vuln ${m.value}`;
}

export function log(run, text) { run.log.unshift(text); run.log = run.log.slice(0, 6); }
export function floater(run, target, text, cls) {
  run.combat?.floaters.push({ id: uid++, target, text, cls, born: Date.now() });
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffle(run.rng, c.discardPile); c.discardPile = [];
      log(run, "Discard pile shuffled into the draw pile.");
    }
    c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(run, enemy, raw) {
  const c = run.combat;
  let dmg = raw + c.strength;
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked; dmg -= blocked;
  enemy.hp -= dmg; run.stats.damageDealt += dmg;
  floater(run, enemy.uid, blocked && !dmg ? "Blocked" : `-${dmg}`, "hurt");
  if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; run.stats.kills += 1; log(run, `${enemy.name} crumbles to ash!`); }
}
function damagePlayer(run, raw, source) {
  const c = run.combat;
  let dmg = raw;
  if (c.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked;
  run.hp -= dmg; c.shake = Date.now();
  floater(run, "player", blocked && !dmg ? "Blocked" : `-${dmg}`, "phurt");
  if (source && c.thorns > 0 && dmg >= 0 && !source.dead) {
    source.hp -= c.thorns; floater(run, source.uid, `🌵-${c.thorns}`, "hurt");
    if (source.hp <= 0 && !source.dead) { source.dead = true; run.stats.kills += 1; }
  }
  checkPlayerDeath(run);
}
export function checkPlayerDeath(run) {
  if (run.hp > 0) return false;
  if (run.relics.includes("phoenix_egg") && !run.phoenixUsed) {
    run.phoenixUsed = true; run.hp = 20;
    log(run, "🥚 The Phoenix Egg cracks — you rise at 20 HP!");
    floater(run, "player", "REVIVED!", "heal");
    return false;
  }
  run.hp = 0; run.screen = "defeat";
  if (run.combat) run.combat.over = true;
  return true;
}
export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  if (run.hp > before) floater(run, "player", `+${run.hp - before} HP`, "heal");
}

export function canPlay(run, card) { return run.combat && !run.combat.over && cardDef(card).cost <= run.combat.energy; }
export function needsTarget(card) {
  const d = cardDef(card);
  return (d.damage !== undefined && !d.allEnemies) || d.poison !== undefined || d.weak !== undefined;
}

export function playCard(run, cardUid, targetUid) {
  const c = run.combat; if (!c || c.over) return false;
  const idx = c.hand.findIndex((x) => x.uid === cardUid);
  if (idx < 0) return false;
  const card = c.hand[idx], d = cardDef(card);
  if (d.cost > c.energy) { log(run, "Not enough Energy!"); return false; }
  const alive = c.enemies.filter((e) => !e.dead);
  let target = alive.find((e) => e.uid === targetUid) || alive[0];
  if (needsTarget(card) && !target) return false;
  c.energy -= d.cost;
  c.hand.splice(idx, 1);
  run.stats.cardsPlayed += 1;
  const v = (key) => cardValue(card, key);
  if (d.damage !== undefined) {
    const targets = d.allEnemies ? alive : [target];
    for (const t of targets) {
      let dmg = v("damage");
      if (d.execute && t.hp < t.maxHp / 2) dmg *= 2;
      for (let h = 0; h < (d.hits || 1); h++) if (!t.dead) damageEnemy(run, t, dmg);
    }
  }
  if (target && !target.dead) {
    if (d.poison) { target.poison += v("poison"); floater(run, target.uid, `☠️${v("poison")}`, "poison"); }
    if (d.weak) target.weak += v("weak");
    if (d.vulnerable) target.vulnerable += v("vulnerable");
  }
  if (d.block) { c.block += v("block"); floater(run, "player", `🛡️+${v("block")}`, "block"); }
  if (d.mirrorBlock) { const b = v("mirrorBlock") * (c.hand.length + 1); c.block += b; floater(run, "player", `🛡️+${b}`, "block"); }
  if (d.strength) { c.strength += v("strength"); floater(run, "player", `💪+${v("strength")}`, "buff"); }
  if (d.thorns) { c.thorns += v("thorns"); floater(run, "player", `🌵+${v("thorns")}`, "buff"); }
  if (d.phoenixBlock) { c.phoenixBlock += v("phoenixBlock"); c.phoenixHeal += v("phoenixHeal"); }
  if (d.energy) c.energy += v("energy");
  if (d.heal) heal(run, v("heal"));
  if (d.selfDamage) { run.hp -= v("selfDamage"); floater(run, "player", `-${v("selfDamage")}`, "phurt"); }
  if (d.draw) drawCards(run, v("draw"));
  log(run, `You play ${d.name}${card.upgraded ? "+" : ""}.`);
  if (d.exhaust || d.type === "power") c.exhaustPile.push(card); else c.discardPile.push(card);
  c.selectedUid = null;
  if (checkPlayerDeath(run)) return true;
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat; if (!c || c.over) return;
  c.discardPile.push(...c.hand); c.hand = []; c.selectedUid = null;
  for (const enemy of c.enemies.filter((e) => !e.dead)) {
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison; floater(run, enemy.uid, `☠️-${enemy.poison}`, "poison");
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { enemy.dead = true; run.stats.kills += 1; log(run, `${enemy.name} succumbs to poison!`); continue; }
    }
    enemy.block = 0;
    const m = enemy.intent;
    if (m.kind === "attack" || m.kind === "multi") {
      let dmg = m.value + enemy.strength;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < (m.hits || 1); h++) { damagePlayer(run, Math.max(0, dmg), enemy); if (run.screen === "defeat") return; }
      log(run, `${enemy.name} uses ${m.label}.`);
    } else if (m.kind === "defend") { enemy.block += m.value; log(run, `${enemy.name} gains ${m.value} Block.`); }
    else if (m.kind === "buff") { enemy.strength += m.value; log(run, `${enemy.name} gains ${m.value} Strength.`); }
    else { c.weak += m.value; c.vulnerable += m.value; log(run, `${enemy.name} curses you: Weak + Vulnerable ${m.value}.`); }
    enemy.weak = Math.max(0, enemy.weak - 1);
    enemy.vulnerable = Math.max(0, enemy.vulnerable - 1);
    rollIntent(run, enemy);
  }
  if (checkCombatEnd(run)) return;
  c.turn += 1; c.block = 0; c.energy = c.maxEnergy;
  c.weak = Math.max(0, c.weak - 1); c.vulnerable = Math.max(0, c.vulnerable - 1);
  if (c.phoenixBlock) { c.block += c.phoenixBlock; heal(run, c.phoenixHeal); }
  drawCards(run, 5);
  log(run, `— Turn ${c.turn}: your move. —`);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.enemies.some((e) => !e.dead)) return false;
  c.over = true;
  if (c.kind === "boss") { run.screen = "victory"; return true; }
  const rng = run.rng;
  let gold = c.kind === "elite" ? randInt(rng, 45, 65) : randInt(rng, 18, 32);
  if (run.relics.includes("lucky_coin")) gold = Math.round(gold * 1.25);
  run.gold += gold;
  if (run.relics.includes("ember_flask")) heal(run, 4);
  const choices = shuffle(rng, REWARD_POOL).slice(0, 3).map((id) => makeCard(id));
  let relic = null;
  if (c.kind === "elite") {
    const unowned = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
    if (unowned.length) { relic = pick(rng, unowned); run.relics.push(relic); }
  }
  const potion = rng() < 0.4 ? pick(rng, Object.keys(POTIONS)) : null;
  run.reward = { gold, choices, relic, potion, taken: false };
  run.screen = "reward";
  return true;
}

export function usePotion(run, index) {
  const c = run.combat; if (!c || c.over) return;
  const id = run.potions[index]; if (!id) return;
  run.potions.splice(index, 1);
  const alive = c.enemies.filter((e) => !e.dead);
  if (id === "fire" && alive.length) damageEnemy(run, pick(run.rng, alive), 15);
  if (id === "block") c.block += 12;
  if (id === "heal") heal(run, 12);
  if (id === "energy") c.energy += 2;
  log(run, `You use ${POTIONS[id].name}.`);
  checkCombatEnd(run);
}

export function enterNode(run, node) {
  run.currentNode = node.id; node.done = true; run.floor = node.row + 1;
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") startCombat(run, node.kind);
  else if (node.kind === "rest") run.screen = "rest";
  else if (node.kind === "shop") { run.shop = makeShop(run); run.screen = "shop"; }
  else { run.event = makeEvent(run); run.screen = "event"; }
}
export function makeShop(run) {
  const rng = run.rng;
  return {
    cards: shuffle(rng, REWARD_POOL).slice(0, 4).map((id) => ({ card: makeCard(id), price: randInt(rng, 45, 95), sold: false })),
    potions: shuffle(rng, Object.keys(POTIONS)).slice(0, 2).map((id) => ({ id, price: randInt(rng, 30, 50), sold: false })),
    removalPrice: 75, removed: false,
  };
}
export function makeEvent(run) {
  const events = [
    { title: "The Singing Well", art: "⛲", text: "A well hums a tune you almost remember. Its water glitters with coins — and something older.",
      options: [
        { label: "Drink deeply", detail: "Heal 18 HP", apply: (r) => heal(r, 18) },
        { label: "Fish for coins", detail: "Gain 60 gold, lose 6 HP", apply: (r) => { r.gold += 60; r.hp -= 6; } },
        { label: "Walk away", detail: "Nothing happens", apply: () => {} } ] },
    { title: "A Fallen Relic-Hunter", art: "🎒", text: "Her pack is heavy, her map half-burned. She would not mind. Probably.",
      options: [
        { label: "Take a relic", detail: "Gain a random relic, lose 8 HP", apply: (r) => {
            const un = Object.keys(RELICS).filter((id) => !r.relics.includes(id));
            if (un.length) r.relics.push(pick(r.rng, un)); r.hp -= 8; } },
        { label: "Take her purse", detail: "Gain 45 gold", apply: (r) => { r.gold += 45; } },
        { label: "Bury her properly", detail: "Heal 10 HP, gain a potion", apply: (r) => { heal(r, 10); r.potions.push(pick(r.rng, Object.keys(POTIONS))); } } ] },
    { title: "The Ember Shrine", art: "🔥", text: "Offer a memory to the flame and it will sharpen what remains of you.",
      options: [
        { label: "Offer blood", detail: "Lose 10 HP, upgrade 2 random cards", apply: (r) => {
            r.hp -= 10; shuffle(r.rng, r.deck.filter((c) => !c.upgraded)).slice(0, 2).forEach((c) => { c.upgraded = true; }); } },
        { label: "Offer gold", detail: "Pay 50 gold, gain 8 Max HP", apply: (r) => { if (r.gold >= 50) { r.gold -= 50; r.maxHp += 8; r.hp += 8; } } },
        { label: "Leave the flame", detail: "Nothing happens", apply: () => {} } ] },
  ];
  return pick(run.rng, events);
}
