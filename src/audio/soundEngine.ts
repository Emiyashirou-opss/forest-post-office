import type { SkinId } from '../core/types';

export interface SoundPolicy {
  skin: SkinId;
  soundEnabled: boolean;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private activeOscs = new Set<OscillatorNode>();
  private policy: SoundPolicy = { skin: 'stealth', soundEnabled: true };

  setPolicy(policy: SoundPolicy): void {
    const wasAudible = this.canPlay();
    this.policy = policy;
    if (wasAudible && !this.canPlay()) {
      this.muteNow();
    }
  }

  private canPlay(): boolean {
    return this.policy.skin === 'game' && this.policy.soundEnabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.canPlay()) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, durationMs: number, type: OscillatorType, gainVal: number, delayMs = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delayMs / 1000;
    const end = now + durationMs / 1000;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(gain);
    gain.connect(ctx.destination);

    this.activeOscs.add(osc);
    osc.onended = () => {
      this.activeOscs.delete(osc);
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(now);
    osc.stop(end + 0.01);
  }

  muteNow(): void {
    for (const osc of this.activeOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // oscillator already stopped
      }
    }
    this.activeOscs.clear();
  }

  playKeyOk(): void {
    if (!this.canPlay()) return;
    this.tone(540 + Math.random() * 55, 38, 'triangle', 0.045);
  }

  playKeyErr(): void {
    if (!this.canPlay()) return;
    this.tone(185, 95, 'sine', 0.06);
  }

  playStampClear(): void {
    if (!this.canPlay()) return;
    this.tone(392, 90, 'triangle', 0.07, 0);
    this.tone(523.25, 110, 'triangle', 0.07, 85);
    this.tone(659.25, 180, 'triangle', 0.075, 175);
  }

  playThreeStars(): void {
    if (!this.canPlay()) return;
    this.tone(523.25, 100, 'triangle', 0.08, 0);
    this.tone(659.25, 100, 'triangle', 0.08, 90);
    this.tone(783.99, 120, 'triangle', 0.08, 180);
    this.tone(1046.5, 280, 'sine', 0.085, 285);
  }

  playDialogueBlip(pitchHz = 420): void {
    if (!this.canPlay()) return;
    const jitter = (Math.random() - 0.5) * 32;
    this.tone(Math.max(180, pitchHz + jitter), 28, 'triangle', 0.024);
  }
}

export const soundEngine = new SoundEngine();
