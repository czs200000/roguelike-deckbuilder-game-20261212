// Card, enemy, relic and potion definitions for Emberfall Reliquary.
// Every name and number here is original to this game.

export const CARD_TYPES = { attack: "Attack", skill: "Skill", power: "Power" };

export const CARDS = {
  ember_strike: { name: "Ember Strike", cost: 1, type: "attack", rarity: "starter", art: "🗡️", hue: 18,
    text: "Deal 6 damage.", upgradedText: "Deal 9 damage.", damage: 6, upDamage: 9 },
  ash_guard: { name: "Ash Guard", cost: 1, type: "skill", rarity: "starter", art: "🛡️", hue: 210,
    text: "Gain 5 Block.", upgradedText: "Gain 8 Block.", block: 5, upBlock: 8 },
  cinder_jab: { name: "Cinder Jab", cost: 0, type: "attack", rarity: "common", art: "🔥", hue: 28,
    text: "Deal 4 damage. Draw 1 card.", upgradedText: "Deal 6 damage. Draw 1 card.", damage: 4, upDamage: 6, draw: 1 },
  twin_fangs: { name: "Twin Fangs", cost: 1, type: "attack", rarity: "common", art: "🐺", hue: 340,
    text: "Deal 4 damage twice.", upgradedText: "Deal 5 damage twice.", damage: 4, upDamage: 5, hits: 2 },
  stone_veil: { name: "Stone Veil", cost: 1, type: "skill", rarity: "common", art: "🪨", hue: 120,
    text: "Gain 7 Block.", upgradedText: "Gain 10 Block.", block: 7, upBlock: 10 },
  kindle: { name: "Kindle", cost: 0, type: "skill", rarity: "common", art: "🕯️", hue: 45,
    text: "Gain 1 Energy. Exhaust.", upgradedText: "Gain 2 Energy. Exhaust.", energy: 1, upEnergy: 2, exhaust: true },
  venom_dart: { name: "Venom Dart", cost: 1, type: "attack", rarity: "common", art: "☠️", hue: 95,
    text: "Deal 3 damage. Apply 3 Poison.", upgradedText: "Deal 4 damage. Apply 5 Poison.",
    damage: 3, upDamage: 4, poison: 3, upPoison: 5 },
  sunder: { name: "Sunder", cost: 2, type: "attack", rarity: "uncommon", art: "🪓", hue: 8,
    text: "Deal 14 damage. Apply 2 Vulnerable.", upgradedText: "Deal 18 damage. Apply 3 Vulnerable.",
    damage: 14, upDamage: 18, vulnerable: 2, upVulnerable: 3 },
  war_chant: { name: "War Chant", cost: 1, type: "power", rarity: "uncommon", art: "📯", hue: 265,
    text: "Gain 2 Strength.", upgradedText: "Gain 3 Strength.", strength: 2, upStrength: 3 },
  ember_wall: { name: "Ember Wall", cost: 2, type: "skill", rarity: "uncommon", art: "🧱", hue: 20,
    text: "Gain 13 Block. Gain 1 Thorns.", upgradedText: "Gain 17 Block. Gain 2 Thorns.",
    block: 13, upBlock: 17, thorns: 1, upThorns: 2 },
  sweeping_arc: { name: "Sweeping Arc", cost: 1, type: "attack", rarity: "uncommon", art: "🌙", hue: 200,
    text: "Deal 7 damage to ALL enemies.", upgradedText: "Deal 10 damage to ALL enemies.",
    damage: 7, upDamage: 10, allEnemies: true },
  second_wind: { name: "Second Wind", cost: 1, type: "skill", rarity: "uncommon", art: "🌬️", hue: 170,
    text: "Heal 5 HP. Draw 2 cards. Exhaust.", upgradedText: "Heal 8 HP. Draw 2 cards. Exhaust.",
    heal: 5, upHeal: 8, draw: 2, exhaust: true },
  hex_sigil: { name: "Hex Sigil", cost: 1, type: "skill", rarity: "common", art: "🔮", hue: 285,
    text: "Apply 2 Weak and 2 Vulnerable.", upgradedText: "Apply 3 Weak and 3 Vulnerable.",
    weak: 2, upWeak: 3, vulnerable: 2, upVulnerable: 3 },
  blood_price: { name: "Blood Price", cost: 0, type: "skill", rarity: "uncommon", art: "🩸", hue: 355,
    text: "Lose 3 HP. Gain 2 Energy. Draw 2 cards.", upgradedText: "Lose 2 HP. Gain 2 Energy. Draw 3 cards.",
    selfDamage: 3, upSelfDamage: 2, energy: 2, draw: 2, upDraw: 3 },
  pyre_blast: { name: "Pyre Blast", cost: 3, type: "attack", rarity: "rare", art: "💥", hue: 15,
    text: "Deal 24 damage to ALL enemies.", upgradedText: "Deal 32 damage to ALL enemies.",
    damage: 24, upDamage: 32, allEnemies: true },
  phoenix_heart: { name: "Phoenix Heart", cost: 2, type: "power", rarity: "rare", art: "🦅", hue: 35,
    text: "At the start of your turn, gain 4 Block and heal 1 HP.",
    upgradedText: "At the start of your turn, gain 6 Block and heal 2 HP.",
    phoenixBlock: 4, upPhoenixBlock: 6, phoenixHeal: 1, upPhoenixHeal: 2 },
  mirror_step: { name: "Mirror Step", cost: 1, type: "skill", rarity: "rare", art: "🪞", hue: 190,
    text: "Gain Block equal to your hand size × 3. Draw 1 card.",
    upgradedText: "Gain Block equal to your hand size × 4. Draw 1 card.",
    mirrorBlock: 3, upMirrorBlock: 4, draw: 1 },
  executioner: { name: "Executioner", cost: 2, type: "attack", rarity: "rare", art: "⚔️", hue: 0,
    text: "Deal 10 damage. Double damage if the enemy is below half HP.",
    upgradedText: "Deal 14 damage. Double damage if the enemy is below half HP.",
    damage: 10, upDamage: 14, execute: true },
  thorn_crown: { name: "Thorn Crown", cost: 1, type: "power", rarity: "uncommon", art: "👑", hue: 80,
    text: "Gain 3 Thorns.", upgradedText: "Gain 5 Thorns.", thorns: 3, upThorns: 5 },
  deep_breath: { name: "Deep Breath", cost: 1, type: "skill", rarity: "common", art: "🍃", hue: 150,
    text: "Draw 3 cards.", upgradedText: "Draw 4 cards.", draw: 3, upDraw: 4 },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");

export const STARTER_DECK = [
  "ember_strike", "ember_strike", "ember_strike", "ember_strike", "ember_strike",
  "ash_guard", "ash_guard", "ash_guard", "ash_guard",
  "cinder_jab", "venom_dart", "stone_veil",
];

export const ENEMIES = {
  soot_imp: { name: "Soot Imp", art: "👺", hp: [24, 30], moves: [
    { kind: "attack", value: 6, label: "Scratch" }, { kind: "attack", value: 8, label: "Lunge" },
    { kind: "buff", value: 2, label: "Stoke" } ] },
  grave_hound: { name: "Grave Hound", art: "🐕", hp: [30, 38], moves: [
    { kind: "attack", value: 7, label: "Bite" }, { kind: "multi", value: 3, hits: 2, label: "Snap Snap" },
    { kind: "debuff", value: 1, label: "Howl" } ] },
  bell_wraith: { name: "Bell Wraith", art: "👻", hp: [34, 42], moves: [
    { kind: "attack", value: 9, label: "Toll" }, { kind: "defend", value: 10, label: "Veil" },
    { kind: "attack", value: 12, label: "Death Knell" } ] },
  rust_knight: { name: "Rust Knight", art: "♞", hp: [46, 56], moves: [
    { kind: "attack", value: 10, label: "Slash" }, { kind: "defend", value: 12, label: "Bulwark" },
    { kind: "attack", value: 14, label: "Overhead" } ] },
  thorn_witch: { name: "Thorn Witch", art: "🧙", hp: [40, 48], moves: [
    { kind: "debuff", value: 2, label: "Curse" }, { kind: "attack", value: 11, label: "Thorn Bolt" },
    { kind: "buff", value: 3, label: "Rootbind" } ] },
  cinder_golem: { name: "Cinder Golem", art: "🗿", hp: [58, 70], moves: [
    { kind: "attack", value: 13, label: "Slam" }, { kind: "defend", value: 15, label: "Harden" },
    { kind: "multi", value: 5, hits: 2, label: "Twin Fists" } ] },
  ashwyrm: { name: "The Ashwyrm", art: "🐉", hp: [118, 128], boss: true, moves: [
    { kind: "attack", value: 15, label: "Ember Breath" }, { kind: "multi", value: 6, hits: 3, label: "Tail Lash" },
    { kind: "buff", value: 3, label: "Ignite" }, { kind: "attack", value: 20, label: "Cataclysm" },
    { kind: "defend", value: 18, label: "Scale Shroud" } ] },
};

export const RELICS = {
  iron_lantern: { name: "Iron Lantern", art: "🏮", text: "Start each combat with 6 Block." },
  war_drum: { name: "War Drum", art: "🥁", text: "Start each combat with 1 Strength." },
  lucky_coin: { name: "Lucky Coin", art: "🪙", text: "Gain 25% more gold from battles." },
  ember_flask: { name: "Ember Flask", art: "🧪", text: "Heal 4 HP after each battle." },
  swift_boots: { name: "Swift Boots", art: "🥾", text: "Draw 1 extra card on turn 1." },
  thorn_charm: { name: "Thorn Charm", art: "🌵", text: "Start each combat with 2 Thorns." },
  phoenix_egg: { name: "Phoenix Egg", art: "🥚", text: "The first time you would die, revive at 20 HP." },
  energy_core: { name: "Energy Core", art: "🔋", text: "Gain 1 extra Energy every turn." },
};

export const POTIONS = {
  fire: { name: "Fire Potion", art: "🧨", text: "Deal 15 damage to a random enemy." },
  block: { name: "Stone Potion", art: "🪨", text: "Gain 12 Block." },
  heal: { name: "Healing Draught", art: "🍶", text: "Heal 12 HP." },
  energy: { name: "Spark Potion", art: "⚡", text: "Gain 2 Energy." },
};

export const NODE_INFO = {
  battle: { art: "⚔️", label: "Battle", blurb: "Fight for gold and a new card" },
  elite: { art: "💀", label: "Elite", blurb: "A harder fight — win a relic" },
  rest: { art: "🏕️", label: "Rest", blurb: "Heal 30% or upgrade a card" },
  shop: { art: "🛒", label: "Shop", blurb: "Buy cards, potions, removal" },
  event: { art: "❓", label: "Mystery", blurb: "A strange choice awaits" },
  boss: { art: "🐉", label: "The Ashwyrm", blurb: "End the run — or be ended" },
};
