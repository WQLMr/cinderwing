// Procedural WebAudio: motor hum, wind rush, ring chimes that climb with
// the combo, scoop splash, drop hiss, fire crackle, touchdown thump.
// Silent until the first key or click (browser autoplay rules), M mutes.
export class AudioEngine {
  constructor() { this.ctx = null; this.muted = false; this.master = null; }
  wake() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    // Motor: two detuned saws through a lowpass, pitch follows throttle.
    this.motor = this.ctx.createOscillator(); this.motor.type = 'sawtooth';
    this.motor2 = this.ctx.createOscillator(); this.motor2.type = 'triangle';
    this.motorFilter = this.ctx.createBiquadFilter();
    this.motorFilter.type = 'lowpass'; this.motorFilter.frequency.value = 420;
    this.motorGain = this.ctx.createGain(); this.motorGain.gain.value = 0;
    this.motor.connect(this.motorFilter); this.motor2.connect(this.motorFilter);
    this.motorFilter.connect(this.motorGain); this.motorGain.connect(this.master);
    this.motor.start(); this.motor2.start();
    // Wind: filtered noise, gain follows airspeed.
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    this.wind = this.ctx.createBufferSource(); this.wind.buffer = buf; this.wind.loop = true;
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass'; this.windFilter.frequency.value = 700; this.windFilter.Q.value = 0.6;
    this.windGain = this.ctx.createGain(); this.windGain.gain.value = 0;
    this.wind.connect(this.windFilter); this.windFilter.connect(this.windGain);
    this.windGain.connect(this.master); this.wind.start();
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
  flight(speed, throttle, flying) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const rpm = flying ? 55 + throttle * 85 : 0;
    this.motor.frequency.setTargetAtTime(rpm, t, 0.1);
    this.motor2.frequency.setTargetAtTime(rpm * 1.5 + 2, t, 0.1);
    this.motorGain.gain.setTargetAtTime(flying ? 0.035 + throttle * 0.05 : 0, t, 0.15);
    this.windGain.gain.setTargetAtTime(flying ? Math.min(0.14, speed / 900) : 0, t, 0.2);
    this.windFilter.frequency.setTargetAtTime(400 + speed * 3.2, t, 0.2);
  }
  tone(freq, dur = 0.18, type = 'sine', gain = 0.16, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur = 0.4, freq = 900, gain = 0.2, type = 'lowpass') {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t); s.stop(t + dur + 0.02);
  }
  ring(combo) { // chime climbs a pentatonic ladder with the chain
    const scale = [523, 587, 659, 784, 880, 1046, 1174, 1318, 1568];
    const f = scale[Math.min(scale.length - 1, combo - 1)] || 523;
    this.tone(f, 0.35, 'sine', 0.18); this.tone(f * 2, 0.22, 'sine', 0.07);
  }
  scoop() { this.noise(0.55, 1400, 0.16, 'bandpass'); }
  drop() { this.noise(0.8, 2400, 0.14, 'highpass'); this.tone(300, 0.5, 'sine', 0.05, -180); }
  steam() { this.noise(1.1, 3200, 0.12, 'highpass'); }
  thump(hard) { this.noise(0.25, 160, hard ? 0.35 : 0.18); this.tone(70, 0.3, 'sine', 0.2, -30); }
  alarm() { this.tone(880, 0.14, 'square', 0.05); }
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, 'triangle', 0.16), i * 130)); }
}
