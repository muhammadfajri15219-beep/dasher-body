// Studio-recorded native speaker audio playback + procedural Web Audio SFX.
// Zero reliance on browser window.speechSynthesis so voices never degrade to robotic OS TTS on Vercel.

class NativeAudioManager {
  private ctx: AudioContext | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private loadingCache = new Map<string, Promise<AudioBuffer | null>>();
  private activeSource: AudioBufferSourceNode | null = null;
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private muted = false;
  private songTimer: number | null = null;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (next) {
      this.stopVoice();
      this.stopSong();
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public stopVoice(): void {
    if (this.activeSource) {
      try {
        this.activeSource.stop();
      } catch {
        // already stopped
      }
      this.activeSource = null;
    }
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.pause();
      this.activeHtmlAudio.currentTime = 0;
      this.activeHtmlAudio = null;
    }
  }

  private audioUrl(clipId: string): string {
    const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return `${normalizedBase}audio/${clipId}.mp3`;
  }

  private async loadBuffer(clipId: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(clipId);
    if (cached) return cached;

    const existing = this.loadingCache.get(clipId);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const res = await fetch(this.audioUrl(clipId));
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const ctx = this.getContext();
        if (!ctx) return null;
        const decoded = await ctx.decodeAudioData(arr);
        this.bufferCache.set(clipId, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loadingCache.delete(clipId);
      }
    })();

    this.loadingCache.set(clipId, promise);
    return promise;
  }

  public preload(clipIds: string[]): void {
    for (const id of clipIds) {
      void this.loadBuffer(id);
    }
  }

  public async playClip(clipId: string, onEnd?: () => void): Promise<void> {
    if (this.muted) {
      onEnd?.();
      return;
    }

    this.stopVoice();

    const ctx = this.getContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // fall through to HTMLAudioElement if locked
        }
      }
      const buf = await this.loadBuffer(clipId);
      if (buf && !this.muted && ctx.state === 'running') {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const gain = ctx.createGain();
        gain.gain.value = 1.0;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.onended = () => {
          if (this.activeSource === src) {
            this.activeSource = null;
          }
          onEnd?.();
        };
        this.activeSource = src;
        src.start(0);
        return;
      }
    }

    // Fallback to direct HTMLAudioElement playing the exact same static MP3 file (never robotic TTS)
    try {
      const audio = new Audio(this.audioUrl(clipId));
      this.activeHtmlAudio = audio;
      audio.onended = () => {
        if (this.activeHtmlAudio === audio) {
          this.activeHtmlAudio = null;
        }
        onEnd?.();
      };
      audio.onerror = () => onEnd?.();
      await audio.play();
    } catch {
      onEnd?.();
    }
  }

  public playSfx(type: 'correct' | 'wrong' | 'pull' | 'whistle' | 'victory' | 'click'): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'click') {
      this.tone(ctx, 620, now, 0.05, 'triangle', 0.12);
      return;
    }

    if (type === 'correct') {
      this.tone(ctx, 523.25, now, 0.11, 'triangle', 0.2);
      this.tone(ctx, 659.25, now + 0.08, 0.12, 'triangle', 0.22);
      this.tone(ctx, 783.99, now + 0.16, 0.22, 'sine', 0.24);
      return;
    }

    if (type === 'wrong') {
      this.tone(ctx, 260, now, 0.16, 'sawtooth', 0.12);
      this.tone(ctx, 200, now + 0.14, 0.24, 'sawtooth', 0.12);
      return;
    }

    if (type === 'pull') {
      // Heavy hemp rope tug thud + rising whoosh
      this.tone(ctx, 130, now, 0.12, 'sine', 0.28, 70);
      this.tone(ctx, 320, now + 0.03, 0.14, 'triangle', 0.16, 520);
      return;
    }

    if (type === 'whistle') {
      this.tone(ctx, 2450, now, 0.18, 'sine', 0.14, 2680);
      this.tone(ctx, 2680, now + 0.2, 0.28, 'sine', 0.14, 2500);
      return;
    }

    if (type === 'victory') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        this.tone(ctx, freq, now + idx * 0.11, idx === 3 ? 0.45 : 0.14, 'triangle', 0.22);
      });
    }
  }

  public stopSong(): void {
    if (this.songTimer !== null) {
      window.clearTimeout(this.songTimer);
      this.songTimer = null;
    }
  }

  public playClassroomSong(kind: 'hello' | 'goodbye', onStep?: (beatIdx: number) => void, onComplete?: () => void): void {
    this.stopSong();
    if (this.muted) {
      onComplete?.();
      return;
    }
    const ctx = this.getContext();
    if (!ctx) {
      onComplete?.();
      return;
    }

    // Cheerful C-major classroom marimba melody
    const helloNotes = [523.25, 523.25, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25, 523.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25];
    const goodbyeNotes = [783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25];
    const notes = kind === 'hello' ? helloNotes : goodbyeNotes;

    let step = 0;
    const playNext = () => {
      if (this.muted || step >= notes.length) {
        this.songTimer = null;
        onComplete?.();
        return;
      }
      onStep?.(step);
      this.tone(ctx, notes[step], ctx.currentTime, 0.34, 'triangle', 0.22);
      step++;
      this.songTimer = window.setTimeout(playNext, 360);
    };
    playNext();
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}

export const audioManager = new NativeAudioManager();
