// All sound is synthesised. Nothing plays until the visitor asks for it.
export function createSound() {
  let ctx = null, master = null, engineGain = null, engineOsc = null, on = false;

  function init() {
    ctx = new AudioContext();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    // wind over an open apron: looped noise through a slow moving filter
    const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = 0.07; depth.gain.value = 190; lfo.connect(depth).connect(filter.frequency);
    const g = ctx.createGain(); g.gain.value = 0.35;
    noise.connect(filter).connect(g).connect(master); noise.start(); lfo.start();

    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 45;
    const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 260;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    engineOsc.connect(soft).connect(engineGain).connect(master); engineOsc.start();
  }

  function tone(freq, at, len, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.02); g.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(g).connect(master); o.start(at); o.stop(at + len + 0.05);
  }

  return {
    toggle() {
      if (!ctx) init();
      on = !on;
      ctx.resume();
      master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.2);
      if (on) this.chime();
      return on;
    },
    // the two note cabin chime
    chime() {
      if (!on) return;
      tone(659.25, ctx.currentTime, 0.9, 0.16);
      tone(523.25, ctx.currentTime + 0.28, 1.2, 0.16);
    },
    // a short double toot
    horn() {
      if (!on) return;
      for (const [at, len] of [[0, 0.16], [0.22, 0.3]]) {
        const t0 = ctx.currentTime + at;
        for (const f of [392, 494]) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'square'; o.frequency.value = f;
          g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.015); g.gain.setValueAtTime(0.05, t0 + len - 0.03); g.gain.linearRampToValueAtTime(0, t0 + len);
          o.connect(g).connect(master); o.start(t0); o.stop(t0 + len + 0.02);
        }
      }
    },
    motor(speed) {
      if (!on || !engineGain) return;
      engineGain.gain.setTargetAtTime(speed === null ? 0 : 0.07 + speed * 0.1, ctx.currentTime, 0.1);
      if (speed !== null) engineOsc.frequency.setTargetAtTime(42 + speed * 70, ctx.currentTime, 0.1);
    },
  };
}
