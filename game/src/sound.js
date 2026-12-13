// Tiny WebAudio sound effects — synthesized, no audio files needed.
let ctx = null;
export function beep(kind, muted) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = {
      card: [520, 0.07, "triangle"], hit: [160, 0.12, "sawtooth"], block: [300, 0.09, "square"],
      heal: [660, 0.16, "sine"], gold: [990, 0.12, "sine"], turn: [420, 0.08, "triangle"],
      win: [784, 0.35, "sine"], lose: [110, 0.45, "sawtooth"], select: [740, 0.05, "sine"],
    };
    const [freq, dur, type] = notes[kind] || notes.card;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}
