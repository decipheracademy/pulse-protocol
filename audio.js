// ============ PULSE PROTOCOL — PROCEDURAL AUDIO ============
// All sound generated via Web Audio API. No external audio files needed.

const Audio2 = (() => {
  let ctx = null;
  let muted = false;
  let musicEl = null;

  function ensureCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function ensureMusicEl() {
    if (!musicEl) {
      musicEl = new Audio("assets/audio/bgmusic.mp3");
      musicEl.loop = true;
      musicEl.volume = 0.35;
    }
    return musicEl;
  }

  function tone(freq, dur, type = "sine", vol = 0.18, delay = 0, glideTo = null) {
    if (muted) return;
    const c = ensureCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    if (glideTo) osc.frequency.linearRampToValueAtTime(glideTo, c.currentTime + delay + dur);
    gain.gain.setValueAtTime(0, c.currentTime + delay);
    gain.gain.linearRampToValueAtTime(vol, c.currentTime + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + dur + 0.05);
  }

  return {
    toggleMute() {
      muted = !muted;
      const btn = document.getElementById("muteBtn");
      if (btn) btn.textContent = muted ? "🔇 SOUND OFF" : "🔊 SOUND ON";
      const m = ensureMusicEl();
      if (muted) m.pause(); else m.play().catch(()=>{});
      if (!muted) this.tap();
    },
    isMuted() { return muted; },
    startMusic() {
      if (muted) return;
      const m = ensureMusicEl();
      m.play().catch(() => { /* browser blocked autoplay until a user gesture; this call itself is one */ });
    },
    stopMusic() {
      if (musicEl) musicEl.pause();
    },
    tap() { tone(720, 0.06, "sine", 0.1); },
    correct(comboLevel = 0) {
      const base = 520 + Math.min(comboLevel, 10) * 22;
      tone(base, 0.12, "triangle", 0.16);
      tone(base * 1.5, 0.1, "triangle", 0.08, 0.05);
    },
    wrong() {
      tone(180, 0.18, "sawtooth", 0.14, 0, 110);
    },
    comboMilestone() {
      tone(660, 0.09, "square", 0.12);
      tone(880, 0.09, "square", 0.12, 0.08);
      tone(1100, 0.14, "square", 0.14, 0.16);
    },
    countdownBeep(isGo = false) {
      if (isGo) { tone(880, 0.22, "triangle", 0.2); tone(1320, 0.18, "triangle", 0.14, 0.05); }
      else tone(440, 0.14, "triangle", 0.16);
    },
    zoneComplete() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, "triangle", 0.15, i * 0.09));
    },
    zoneTimeout() {
      tone(300, 0.3, "sine", 0.14, 0, 180);
    },
    achievement() {
      [660, 880, 1046, 1318].forEach((f, i) => tone(f, 0.12, "square", 0.1, i * 0.06));
    },
    missionComplete() {
      [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, "triangle", 0.16, i * 0.11));
    },
    lowTimeHeartbeat() {
      tone(90, 0.08, "sine", 0.12);
      tone(90, 0.08, "sine", 0.12, 0.14);
    },
    whoosh() {
      if (muted) return;
      const c = ensureCtx();
      const bufferSize = c.sampleRate * 0.25;
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      const src = c.createBufferSource();
      src.buffer = buffer;
      const filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(600, c.currentTime);
      filter.frequency.linearRampToValueAtTime(2200, c.currentTime + 0.25);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.12, c.currentTime);
      gain.gain.linearRampToValueAtTime(0, c.currentTime + 0.25);
      src.connect(filter).connect(gain).connect(c.destination);
      src.start();
    }
  };
})();
