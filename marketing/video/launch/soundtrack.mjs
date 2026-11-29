// The launch clip's music: calm and unhurried, like a massage studio. No drums. A low drone,
// soft sine pads that swell in slowly, a singing bowl at the opening, at the envelope and at
// the logo, quiet pentatonic chimes on each moment in cues.mjs, and a soft breath of air where
// something moves across the frame. Everything sits in a long reverb. reel sets the loudness.

const TAU = Math.PI * 2;

export default function soundtrack({ cues, duration, dsp }) {
  const { Buffer2, Biquad, SR, midi, noiseSource, reverb } = dsp;
  const n = (s) => Math.max(1, Math.round(s * SR));

  /** Soft chord: detuned sines and a quiet octave, a slow swell in and out. */
  function swell(notes, dur, vel, attack = 2.2, release = 2.5) {
    const l = new Float32Array(n(dur + release));
    const r = new Float32Array(l.length);
    const voices = notes.flatMap((m, k) => [-4, 4].map((c) => ({ f: midi(m) * Math.pow(2, c / 1200), pan: c / 6, ph: k * 0.9 })));
    for (let i = 0; i < l.length; i++) {
      const t = i / SR;
      const env = Math.sin((Math.min(1, t / attack) * Math.PI) / 2) ** 2 * (t < dur ? 1 : Math.exp(-(t - dur) / (release / 3)));
      let sl = 0;
      let sr = 0;
      for (const v of voices) {
        const s = Math.sin(TAU * v.f * t + v.ph) + 0.18 * Math.sin(TAU * v.f * 2 * t + v.ph);
        sl += s * (1 - v.pan * 0.4);
        sr += s * (1 + v.pan * 0.4);
      }
      l[i] = (sl / voices.length) * env * vel;
      r[i] = (sr / voices.length) * env * vel;
    }
    return [l, r];
  }

  /** A singing bowl: inharmonic partials that ring for seconds, with a slow beat between pairs. */
  function bowl(freq, vel) {
    const out = new Float32Array(n(7));
    const partials = [[1, 1, 6], [2.76, 0.45, 3.5], [5.4, 0.2, 1.8], [8.93, 0.08, 0.9]];
    for (let i = 0; i < out.length; i++) {
      const t = i / SR;
      let s = 0;
      for (const [ratio, amp, decay] of partials) {
        const f = freq * ratio;
        s += amp * Math.exp(-t / decay) * (Math.sin(TAU * f * t) + Math.sin(TAU * (f + 0.6) * t)) * 0.5;
      }
      out[i] = s * Math.min(1, t / 0.012) * vel;
    }
    return out;
  }

  /** A quiet chime: a sine with a soft attack and a faint fifth above. */
  function chime(m, vel) {
    const f = midi(m);
    const out = new Float32Array(n(3));
    for (let i = 0; i < out.length; i++) {
      const t = i / SR;
      out[i] = (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 3 * t) * Math.exp(-t / 0.3)) * Math.exp(-t / 1.1) * Math.min(1, t / 0.006) * vel;
    }
    return out;
  }

  /** A breath of air: low-passed noise that rises and falls over `dur` seconds. */
  function breath(dur, vel, seed) {
    const out = new Float32Array(n(dur));
    const noise = noiseSource(seed);
    const lp = new Biquad("lowpass", 900, 0.5);
    const hp = new Biquad("highpass", 180, 0.5);
    for (let i = 0; i < out.length; i++) {
      const p = i / out.length;
      out[i] = hp.step(lp.step(noise())) * Math.sin(Math.PI * p) ** 2 * vel;
    }
    return out;
  }

  const pads = new Buffer2(duration);
  const bells = new Buffer2(duration);
  const air = new Buffer2(duration);

  // A low D drone the whole way through, breathing slowly.
  const drone = new Float32Array(n(duration));
  for (let i = 0; i < drone.length; i++) {
    const t = i / SR;
    drone[i] = (Math.sin(TAU * midi(38) * t) * 0.6 + Math.sin(TAU * midi(45) * t) * 0.3) * (0.75 + 0.25 * Math.sin(TAU * 0.11 * t)) * Math.min(1, t / 2.5);
  }
  pads.add(drone, 0, 0.32);

  // Four slow chords, D, B minor, G, A, then home to D under the logo.
  const logo = cues.hits.find((h) => h.kind === "logo").t;
  const CHORDS = [[62, 66, 69, 76], [59, 62, 66, 73], [55, 62, 66, 71], [57, 61, 64, 69]];
  const span = logo / CHORDS.length;
  CHORDS.forEach((c, i) => pads.addStereo(...swell(c, span + 0.6, 0.5), i * span - (i ? 0.6 : 0)));
  pads.addStereo(...swell([50, 62, 66, 69, 74], duration - logo, 0.55, 1.2, 2), logo);

  // Pentatonic chimes on the moments, stepping upward through the clip.
  const SCALE = [74, 76, 78, 81, 83, 86, 88];
  let step = 0;
  for (const hit of cues.hits) {
    const t = hit.t;
    if (["banner", "pop", "tap", "open", "arrive", "tick"].includes(hit.kind)) {
      const note = hit.note ?? SCALE[step++ % SCALE.length];
      const vel = hit.kind === "tap" ? 0.22 : hit.kind === "arrive" ? 0.45 : 0.35;
      bells.add(chime(note, vel), t, 1, ((step % 3) - 1) * 0.3);
      if (hit.kind === "arrive") bells.add(chime(note + 7, 0.25), t + 0.18, 1, 0.3);
    }
    if (hit.kind === "whoosh") air.add(breath(1.1, 0.5, Math.round(t * 10)), t - 0.5, 1);
    if (hit.kind === "line") air.add(breath(1.4, 0.25, Math.round(t * 7)), t - 0.7, 1, -0.2);
  }
  bells.add(bowl(midi(62), 0.5), 0.05, 1, -0.15);
  bells.add(bowl(midi(57), 0.35), cues.at("close", "envelope"), 1, 0.15);
  bells.add(bowl(midi(50), 0.6), logo, 1);

  const mix = new Buffer2(duration);
  mix.mix(pads, 1);
  mix.mix(reverb(pads, { room: 0.88, damp: 0.6 }), 0.35);
  mix.mix(bells, 0.9);
  mix.mix(reverb(bells, { room: 0.92, damp: 0.45 }), 0.7);
  mix.mix(air, 0.6);
  mix.mix(reverb(air, { room: 0.9, damp: 0.5 }), 0.4);
  // Ease in over the first second and let the last chord fade over two.
  for (let i = 0; i < mix.length; i++) {
    const t = i / SR;
    const g = Math.min(1, t / 1.0, Math.max(0, (duration - t) / 2.0));
    mix.l[i] *= g;
    mix.r[i] *= g;
  }
  return mix;
}
