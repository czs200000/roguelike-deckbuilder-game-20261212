// Emberfall Reliquary — wiring: input, screen flow, screenshot scenes.
import {
  checkPlayerDeath, enterNode, endTurn, heal, log, makeCard, needsTarget,
  newRun, nodeById, playCard, startCombat, usePotion,
} from "./engine.js";
import { POTIONS } from "./data.js";
import { beep } from "./sound.js";
import {
  combatHtml, deckOverlayHtml, endHtml, eventHtml, mapHtml, restHtml,
  rewardHtml, shopHtml, titleHtml,
} from "./ui.js";

const app = document.getElementById("app");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || Math.floor(Math.random() * 1e9);
let run = newRun(seed);
let overlay = null; // "deck" | "map" | null

function render() {
  let html = "";
  if (run.screen === "title") html = titleHtml(run);
  else if (run.screen === "map") html = mapHtml(run);
  else if (run.screen === "combat") html = combatHtml(run);
  else if (run.screen === "reward") html = rewardHtml(run);
  else if (run.screen === "rest") html = restHtml(run);
  else if (run.screen === "shop") html = shopHtml(run);
  else if (run.screen === "event") html = eventHtml(run);
  else if (run.screen === "victory") html = endHtml(run, true);
  else if (run.screen === "defeat") html = endHtml(run, false);
  if (overlay === "deck") html += deckOverlayHtml(run);
  if (overlay === "map") html = mapHtml(run, true);
  app.innerHTML = html;
  status.textContent = run.log[0] || run.screen;
}

function toMap() {
  run.combat = null; run.reward = null; run.shop = null; run.event = null;
  run.restMode = null; run.shopMode = null; run.screen = "map";
}

function tryPlayCard(uid) {
  const c = run.combat; if (!c) return;
  const card = c.hand.find((x) => x.uid === uid); if (!card) return;
  const alive = c.enemies.filter((e) => !e.dead);
  if (needsTarget(card) && alive.length > 1 && c.selectedUid !== uid) {
    c.selectedUid = uid; beep("select", run.muted); render(); return;
  }
  const before = run.hp;
  if (playCard(run, uid, alive[0]?.uid)) beep(run.hp < before ? "hit" : "card", run.muted);
  render();
}

app.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "start") { run.screen = "map"; beep("win", run.muted); }
  else if (action === "restart") { run = newRun(Math.floor(Math.random() * 1e9)); overlay = null; run.screen = "map"; }
  else if (action === "mute") run.muted = !run.muted;
  else if (action === "deck") overlay = "deck";
  else if (action === "map-peek") overlay = "map";
  else if (action === "close-overlay") overlay = null;
  else if (action === "node") { enterNode(run, nodeById(run, el.dataset.id)); beep("turn", run.muted); }
  else if (action === "card") { tryPlayCard(Number(el.dataset.uid)); return; }
  else if (action === "enemy") {
    const c = run.combat;
    if (c?.selectedUid) { playCard(run, c.selectedUid, Number(el.dataset.uid)); beep("hit", run.muted); }
  }
  else if (action === "end-turn") { endTurn(run); beep("turn", run.muted); }
  else if (action === "potion") { usePotion(run, Number(el.dataset.index)); beep("heal", run.muted); }
  else if (action === "reward-card") {
    const card = run.reward.choices.find((x) => x.uid === Number(el.dataset.uid));
    if (card) { run.deck.push(card); log(run, `Added ${card.id} to your deck.`); }
    beep("gold", run.muted); toMap();
  }
  else if (action === "skip-reward") toMap();
  else if (action === "take-potion") {
    if (run.potions.length < 3) run.potions.push(run.reward.potion);
    run.reward.potion = null; beep("heal", run.muted);
  }
  else if (action === "rest-heal") { heal(run, Math.floor(run.maxHp * 0.3)); beep("heal", run.muted); toMap(); }
  else if (action === "rest-upgrade-menu") run.restMode = "upgrade";
  else if (action === "rest-upgrade") {
    const card = run.deck.find((x) => x.uid === Number(el.dataset.uid));
    if (card) card.upgraded = true;
    beep("gold", run.muted); toMap();
  }
  else if (action === "buy-card") {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true; run.deck.push(item.card); beep("gold", run.muted);
    }
  }
  else if (action === "buy-potion") {
    const item = run.shop.potions[Number(el.dataset.index)];
    if (item && !item.sold && run.gold >= item.price && run.potions.length < 3) {
      run.gold -= item.price; item.sold = true; run.potions.push(item.id); beep("gold", run.muted);
    }
  }
  else if (action === "shop-remove-menu") run.shopMode = "remove";
  else if (action === "shop-remove") {
    if (!run.shop.removed && run.gold >= run.shop.removalPrice) {
      run.gold -= run.shop.removalPrice; run.shop.removed = true;
      run.deck = run.deck.filter((x) => x.uid !== Number(el.dataset.uid));
      run.shopMode = null; beep("gold", run.muted);
    }
  }
  else if (action === "leave") toMap();
  else if (action === "event-option") {
    run.event.options[Number(el.dataset.index)].apply(run);
    beep("select", run.muted);
    if (!checkPlayerDeath(run)) toMap();
  }
  render();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (overlay) overlay = null;
    else if (run.combat) run.combat.selectedUid = null;
    render(); return;
  }
  if (run.screen === "title" && (event.key === "Enter" || event.key === " ")) {
    run.screen = "map"; render(); return;
  }
  if (run.screen !== "combat" || overlay) return;
  if (event.key.toLowerCase() === "e") { endTurn(run); beep("turn", run.muted); render(); return; }
  const n = Number(event.key);
  if (n >= 1 && n <= 9) {
    const card = run.combat.hand[n - 1];
    if (card) tryPlayCard(card.uid);
  }
});

// Screenshot scenes (?shot=...): real game states, staged deterministically
// so the maker's screenshots show combat, the map, rewards and the boss.
function stageShot(name) {
  run = newRun(20261213);
  run.relics = ["iron_lantern", "war_drum"];
  run.potions = ["fire", "heal"];
  if (name === "map") {
    run.screen = "map"; run.floor = 2;
    run.map[0][1].done = true; run.map[1][1].done = true;
    run.currentNode = run.map[1][1].id; run.gold = 164; run.hp = 58;
    run.deck.push(makeCard("sunder"), makeCard("war_chant", true), makeCard("sweeping_arc"));
  } else if (name === "reward") {
    run.floor = 3; run.hp = 51; run.gold = 187;
    run.deck.push(makeCard("twin_fangs"), makeCard("ember_wall"));
    run.reward = { gold: 27, relic: "swift_boots", potion: "energy",
      choices: [makeCard("pyre_blast"), makeCard("mirror_step"), makeCard("executioner", false)] };
    run.screen = "reward";
  } else if (name === "boss") {
    run.floor = 8; run.hp = 64; run.maxHp = 80; run.gold = 231;
    run.relics.push("energy_core", "thorn_charm");
    run.deck.push(makeCard("sunder", true), makeCard("pyre_blast"), makeCard("phoenix_heart"),
      makeCard("deep_breath"), makeCard("hex_sigil"));
    startCombat(run, "boss");
    run.combat.hand = [makeCard("pyre_blast"), makeCard("sunder", true), makeCard("ember_wall"),
      makeCard("cinder_jab"), makeCard("war_chant")];
    run.combat.block = 9; run.combat.strength = 2;
    log(run, "The Ashwyrm spreads wings of cinder — read its intent!");
  } else { // combat (cover)
    run.floor = 2; run.hp = 63; run.gold = 142;
    run.deck.push(makeCard("twin_fangs"), makeCard("sweeping_arc"), makeCard("kindle"));
    startCombat(run, "battle");
    run.combat.enemies = run.combat.enemies.slice(0, 1);
    const knight = run.combat.enemies[0];
    Object.assign(knight, { id: "rust_knight", name: "Rust Knight", art: "♞", hp: 41, maxHp: 52, block: 6, vulnerable: 2 });
    knight.intent = { kind: "attack", value: 14, label: "Overhead" };
    const witch = { uid: 999001, id: "thorn_witch", name: "Thorn Witch", art: "🧙", hp: 33, maxHp: 44,
      block: 0, strength: 1, poison: 3, weak: 0, vulnerable: 0,
      intent: { kind: "debuff", value: 2, label: "Curse" }, moveIndex: 1 };
    run.combat.enemies.push(witch);
    run.combat.hand = [makeCard("sunder"), makeCard("ember_strike"), makeCard("ash_guard"),
      makeCard("venom_dart"), makeCard("kindle")];
    run.combat.block = 5; run.combat.turn = 3; run.log = [];
    log(run, "Rust Knight winds up Overhead 14 — block, or finish it first?");
    log(run, "You play Venom Dart. Thorn Witch is poisoned ☠️3.");
  }
  render();
}

const shot = params.get("shot");
if (shot) stageShot(shot); else render();
// Keep damage floaters and the shake animation expiring on screen.
setInterval(() => { if (run.screen === "combat" && run.combat?.floaters.length) render(); }, 1500);
export { POTIONS };
