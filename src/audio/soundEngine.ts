/**
 * Web Audio API Dreamy Music-Box & SFX Synthesizer
 * Self-contained procedural audio so music and sound effects always work
 * cleanly offline and on GitHub Pages without external audio asset failures.
 */

class DreamySoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicEnabled = false;
  private sfxEnabled = true;
  private noteIndex = 0;

  // Gentle dreamy waltz/lullaby melody notes (Hz)
  private readonly melody: number[] = [
    523.25, 659.25, 783.99, 1046.5, 987.77, 783.99,
    698.46, 880.0, 1046.5, 880.0, 783.99, 659.25,
    587.33, 698.46, 880.0, 987.77, 783.99, 659.25,
    523.25, 659.25, 783.99, 659.25, 523.25, 392.0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.musicTimer !== null) return;

    this.musicEnabled = true;
    const playStep = () => {
      if (!this.musicEnabled || !this.ctx) return;
      const freq = this.melody[this.noteIndex % this.melody.length];
      this.playMusicBoxTone(freq, 0.055, 1.35);
      // Add warm bass pad every 6 notes
      if (this.noteIndex % 6 === 0) {
        this.playMusicBoxTone(freq / 2, 0.035, 2.4, 'triangle');
      }
      this.noteIndex++;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 520);
  }

  public stopMusic(): void {
    this.musicEnabled = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMusicBoxTone(
    freq: number,
    volume: number,
    duration: number,
    type: OscillatorType = 'sine'
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio scheduling errors in restricted contexts
    }
  }

  public playClick(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playMusicBoxTone(880, 0.06, 0.14, 'sine');
  }

  public playKeypadTap(digit?: string): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const base = 580 + ((digit?.charCodeAt(0) ?? 48) % 12) * 32;
    this.playMusicBoxTone(base, 0.07, 0.16, 'triangle');
  }

  public playError(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playMusicBoxTone(320, 0.08, 0.22, 'triangle');
    window.setTimeout(() => this.playMusicBoxTone(250, 0.08, 0.28, 'triangle'), 120);
  }

  public playSparkle(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.06, 0.45, 'sine'), idx * 55);
    });
  }

  public playUnlockFanfare(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.09, 0.7, 'sine'), idx * 75);
    });
  }

  public playFireworkPop(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [1046.5, 1318.5, 1567.98].forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.05, 0.35, 'sine'), idx * 45);
    });
  }

  public playCakeCutCelebration(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0].forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.085, 0.9, 'sine'), idx * 70);
    });
  }
}

export const soundEngine = new DreamySoundEngine();
