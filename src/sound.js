// All sound is synthesised. Nothing plays until the visitor asks for it.
export function createSound() {
  let ctx = null, master = null, engineGain = null, engineOsc = null, on = false;
  let jetGain = null, rainGain = null, noiseBuf = null, radioAt = 0, beepAt = 0;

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

    noiseBuf = buf;
    // a jet spooling up on the runway: a whine and a roar, both from the same noise
    const roar = ctx.createBufferSource(); roar.buffer = buf; roar.loop = true; roar.playbackRate.value = 1.7;
    const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 900; band.Q.value = 0.6;
    const whine = ctx.createOscillator(); whine.type = 'triangle'; whine.frequency.value = 2400;
    const whineGain = ctx.createGain(); whineGain.gain.value = 0.05;
    jetGain = ctx.createGain(); jetGain.gain.value = 0;
    roar.connect(band).connect(jetGain); whine.connect(whineGain).connect(jetGain); jetGain.connect(master);
    roar.start(); whine.start();
    // rain on the apron
    const hiss = ctx.createBufferSource(); hiss.buffer = buf; hiss.loop = true; hiss.playbackRate.value = 3.1;
    const high = ctx.createBiquadFilter(); high.type = 'highpass'; high.frequency.value = 1800;
    rainGain = ctx.createGain(); rainGain.gain.value = 0;
    hiss.connect(high).connect(rainGain).connect(master); hiss.start();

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
    // the aircraft on runway 09, 0 idle to 1 full power; and the weather
    ambience({ thrust = 0, rain = false } = {}) {
      if (!on || !jetGain) return;
      jetGain.gain.setTargetAtTime(Math.max(0, thrust - 0.15) * 0.5, ctx.currentTime, 0.4);
      rainGain.gain.setTargetAtTime(rain ? 0.32 : 0, ctx.currentTime, 0.8);
      // now and then the tower on the radio: a squelch and a burst of muffled talk, no words
      if (ctx.currentTime > radioAt) {
        if (radioAt) this.radio();
        radioAt = ctx.currentTime + 22 + Math.random() * 30;
      }
    },
    radio() {
      if (!on) return;
      const t0 = ctx.currentTime, len = 1.1 + Math.random() * 0.9;
      const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = 2.4;
      const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 1300; band.Q.value = 3;
      const g = ctx.createGain(); g.gain.value = 0;
      // syllables: the level jumps about like speech through a cheap speaker
      for (let k = 0; k < len; k += 0.09) g.gain.setValueAtTime(Math.random() < 0.25 ? 0.01 : 0.05 + Math.random() * 0.07, t0 + 0.08 + k);
      g.gain.setValueAtTime(0, t0 + 0.08 + len);
      src.connect(band).connect(g).connect(master); src.start(t0); src.stop(t0 + len + 0.2);
      for (const at of [0, len + 0.08]) tone(1800, t0 + at, 0.06, 0.04);
    },
    // the reversing warning on the tug
    reversing(back) {
      if (!on || !back || ctx.currentTime < beepAt) return;
      beepAt = ctx.currentTime + 0.55;
      tone(1050, ctx.currentTime, 0.22, 0.06);
    },
    motor(speed) {
      if (!on || !engineGain) return;
      engineGain.gain.setTargetAtTime(speed === null ? 0 : 0.07 + speed * 0.1, ctx.currentTime, 0.1);
      if (speed !== null) engineOsc.frequency.setTargetAtTime(42 + speed * 70, ctx.currentTime, 0.1);
    },
  };
}
