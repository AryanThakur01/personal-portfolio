/**
 * Lightweight zero-asset Web Audio API terminal synthesizer.
 * Defaults to disabled; respects the user's sfx preference and browser autoplay rules.
 */

class TerminalSfx {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private unlocked = false;

  setEnabled(value: boolean) {
    this.enabled = value;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    return this.ctx;
  }

  /** Call from a user gesture handler to unlock suspended Web Audio contexts */
  unlock() {
    this.unlocked = true;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private getContext(): AudioContext | null {
    const ctx = this.ensureContext();
    if (!ctx) return null;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
      // Avoid queuing stale oscillator events before first user gesture
      if (!this.unlocked) return null;
    }

    return ctx;
  }

  /** Crisp mechanical key switch click (~18ms) */
  keyClick() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.018);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.022);
  }

  /** Clean two-tone telemetry blip for UI navigation / node selection */
  navTick() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.042);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Classic BIOS / POST completion beep */
  bootBeep() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(960, now);

    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Low double-buzz for Fix Myself / terminal error */
  errorBeep() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.setValueAtTime(155, now + 0.07);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  private createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      // Sharp exponential decay envelope baked in for crisp transients
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / sampleCount, 2.2);
    }
    return buffer;
  }

  private playCrackShard(
    ctx: AudioContext,
    startTime: number,
    dur: number,
    freq: number,
    q: number,
    peakGain: number,
  ) {
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(startTime);
  }

  /** Layered physical glass/screen crack + digital short-circuit tail */
  glitchStatic() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Initial impact thud + sharp high-frequency snap
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(260, now);
    thump.frequency.exponentialRampToValueAtTime(58, now + 0.045);
    thumpGain.gain.setValueAtTime(0.09, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.055);

    this.playCrackShard(ctx, now, 0.032, 3200, 1.1, 0.14);

    // 2. Staggered brittle fracture cracks spreading across the screen
    const fractures: [number, number, number, number, number][] = [
      [0.032, 0.024, 4600, 4.2, 0.095],
      [0.078, 0.022, 2900, 5.0, 0.08],
      [0.132, 0.028, 5400, 4.8, 0.075],
      [0.205, 0.02, 3500, 5.5, 0.055],
    ];
    for (const [offset, dur, freq, q, peak] of fractures) {
      this.playCrackShard(ctx, now + offset, dur, freq, q, peak);
    }

    // 3. Subtle glassy shard overtones
    [2950, 4180].forEach((freq, i) => {
      const t = now + 0.035 + i * 0.05;
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(freq, t);
      ping.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.04);
      pingGain.gain.setValueAtTime(0.018, t);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      ping.connect(pingGain);
      pingGain.connect(ctx.destination);
      ping.start(t);
      ping.stop(t + 0.05);
    });

    // 4. Short-circuit sputter tail
    const tailNoise = ctx.createBufferSource();
    tailNoise.buffer = this.createNoiseBuffer(ctx, 0.3);
    const tailFilter = ctx.createBiquadFilter();
    tailFilter.type = 'bandpass';
    tailFilter.frequency.setValueAtTime(1200, now + 0.04);
    tailFilter.frequency.exponentialRampToValueAtTime(180, now + 0.34);
    tailFilter.Q.value = 2.0;

    const tailGain = ctx.createGain();
    tailGain.gain.setValueAtTime(0.04, now + 0.04);
    tailGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    tailNoise.connect(tailFilter);
    tailFilter.connect(tailGain);
    tailGain.connect(ctx.destination);
    tailNoise.start(now + 0.04);
  }
}

export const sfx = new TerminalSfx();
