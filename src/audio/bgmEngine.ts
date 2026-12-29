import type { ActiveSessionMeta, ActiveView, SkinId } from '../core/types';
import {
  BGM_TRACKS,
  BGM_TRACK_ORDER,
  type AmbienceKind,
  type BgmTrackId,
  type BgmTrackSpec,
  type LeadVoice,
} from './bgmTracks';

export { BGM_TRACKS, BGM_TRACK_ORDER, type BgmTrackId, type BgmTrackSpec };

export interface BgmPolicy {
  skin: SkinId;
  bgmEnabled: boolean;
  bgmVolume: number;
  track: BgmTrackId;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function canPlayBgm(policy: Pick<BgmPolicy, 'skin' | 'bgmEnabled' | 'bgmVolume'>): boolean {
  return policy.skin === 'game' && policy.bgmEnabled && policy.bgmVolume > 0.001;
}

export function resolveBgmTrack(
  activeView: ActiveView,
  activeSession: Pick<ActiveSessionMeta, 'source' | 'stageId'> | null,
  dialogueOpen: boolean
): BgmTrackId {
  if (dialogueOpen) return 'dialogue';
  if (activeView === 'map' || activeView === 'decoy' || activeView === 'checklist') return 'map';
  if (activeView === 'stats') return 'stats';
  if (activeView === 'archive' || activeView === 'title') return 'desk';
  if (
    activeView === 'typing' &&
    activeSession?.source === 'main' &&
    activeSession.stageId !== undefined
  ) {
    const clamped = Math.max(0, Math.min(6, Math.round(activeSession.stageId)));
    return `stage${clamped}` as BgmTrackId;
  }
  return 'desk';
}

class BgmEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private reverbGain: GainNode | null = null;
  private shortNoiseBuf: AudioBuffer | null = null;
  private longNoiseBuf: AudioBuffer | null = null;

  private ambientSrc: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientLfo: OscillatorNode | null = null;
  private ambientKind: AmbienceKind = 'none';

  private policy: BgmPolicy = {
    skin: 'stealth',
    bgmEnabled: true,
    bgmVolume: 0.4,
    track: 'map',
  };

  private schedulerTimer: number | null = null;
  private currentTrackId: BgmTrackId | null = null;
  private stepIndex = 0;
  private nextStepTime = 0;
  private activeNodes = new Set<AudioScheduledSourceNode>();
  private unlockBound = false;
  private duckFactor = 1;
  private duckTimer: number | null = null;

  private bindAutoplayUnlock(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const unlock = () => {
      if (!canPlayBgm(this.policy)) return;
      this.ensureGraph();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.syncPlayback();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private ensureGraph(): AudioContext | null {
    if (!canPlayBgm(this.policy)) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = BGM_TRACKS[this.policy.track].filterHz;
      filter.Q.value = 0.7;

      const master = ctx.createGain();
      master.gain.value = 0.0001;

      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.28;
      const fb = ctx.createGain();
      fb.gain.value = 0.26;
      const echoLp = ctx.createBiquadFilter();
      echoLp.type = 'lowpass';
      echoLp.frequency.value = 1150;
      const reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.25;

      filter.connect(master);
      filter.connect(reverbSend);
      reverbSend.connect(delay);
      delay.connect(echoLp);
      echoLp.connect(fb);
      fb.connect(delay);
      echoLp.connect(master);
      master.connect(ctx.destination);

      // Short percussive noise burst (shaker / clock tick)
      const shortLen = Math.floor(ctx.sampleRate * 0.08);
      const shortBuf = ctx.createBuffer(1, shortLen, ctx.sampleRate);
      const sd = shortBuf.getChannelData(0);
      for (let i = 0; i < shortLen; i++) {
        sd[i] = (Math.random() * 2 - 1) * (1 - i / shortLen);
      }

      // 3-second soft pink-ish noise loop for breeze / waves / brook / campfire
      const longLen = Math.floor(ctx.sampleRate * 3);
      const longBuf = ctx.createBuffer(1, longLen, ctx.sampleRate);
      const ld = longBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      for (let i = 0; i < longLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.96 * b0 + white * 0.04;
        b1 = 0.85 * b1 + white * 0.15;
        ld[i] = (b0 + b1) * 0.8;
      }

      this.ctx = ctx;
      this.filterNode = filter;
      this.masterGain = master;
      this.delayNode = delay;
      this.reverbGain = reverbSend;
      this.shortNoiseBuf = shortBuf;
      this.longNoiseBuf = longBuf;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setPolicy(next: BgmPolicy): void {
    this.policy = next;
    this.bindAutoplayUnlock();
    if (!canPlayBgm(next)) {
      this.muteNow();
      return;
    }
    this.syncPlayback();
  }

  duckBriefly(durationMs = 1500): void {
    if (!this.ctx || !this.masterGain || !canPlayBgm(this.policy)) return;
    this.duckFactor = 0.28;
    this.rampMaster(0.08);
    if (this.duckTimer !== null) window.clearTimeout(this.duckTimer);
    this.duckTimer = window.setTimeout(() => {
      this.duckFactor = 1;
      this.rampMaster(0.45);
      this.duckTimer = null;
    }, durationMs);
  }

  private rampMaster(seconds: number): void {
    if (!this.ctx || !this.masterGain) return;
    const target = Math.max(0.0001, this.policy.bgmVolume * 0.55 * this.duckFactor);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, Math.max(0.02, seconds / 3));
  }

  private stopAmbience(): void {
    try {
      this.ambientSrc?.stop();
      this.ambientSrc?.disconnect();
    } catch {
      // ignore
    }
    try {
      this.ambientLfo?.stop();
      this.ambientLfo?.disconnect();
    } catch {
      // ignore
    }
    try {
      this.ambientFilter?.disconnect();
      this.ambientGain?.disconnect();
    } catch {
      // ignore
    }
    this.ambientSrc = null;
    this.ambientLfo = null;
    this.ambientFilter = null;
    this.ambientGain = null;
    this.ambientKind = 'none';
  }

  private syncAmbience(kind: AmbienceKind): void {
    if (this.ambientKind === kind) return;
    this.stopAmbience();
    if (
      kind === 'none' ||
      kind === 'clockwork' || // clockwork uses rhythmic scheduled tick
      !this.ctx ||
      !this.masterGain ||
      !this.longNoiseBuf
    ) {
      this.ambientKind = kind;
      return;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = this.longNoiseBuf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    let lfo: OscillatorNode | null = null;

    if (kind === 'breeze') {
      filter.type = 'bandpass';
      filter.frequency.value = 540;
      filter.Q.value = 0.8;
      gain.gain.value = 0.04;
      lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.16;
      lfoGain.gain.value = 210;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
    } else if (kind === 'waves') {
      filter.type = 'lowpass';
      filter.frequency.value = 390;
      gain.gain.value = 0.07;
      lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
    } else if (kind === 'brook') {
      filter.type = 'bandpass';
      filter.frequency.value = 1050;
      filter.Q.value = 0.65;
      gain.gain.value = 0.036;
    } else if (kind === 'campfire') {
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      gain.gain.value = 0.048;
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.ambientSrc = src;
    this.ambientFilter = filter;
    this.ambientGain = gain;
    this.ambientLfo = lfo;
    this.ambientKind = kind;
  }

  muteNow(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.duckTimer !== null) {
      window.clearTimeout(this.duckTimer);
      this.duckTimer = null;
    }
    this.duckFactor = 1;
    this.stopAmbience();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.0001, now);
    }
    for (const node of this.activeNodes) {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // already stopped
      }
    }
    this.activeNodes.clear();
    this.currentTrackId = null;
  }

  private syncPlayback(): void {
    if (!canPlayBgm(this.policy)) {
      this.muteNow();
      return;
    }
    const ctx = this.ensureGraph();
    if (!ctx || !this.filterNode || !this.reverbGain || !this.delayNode) return;

    const spec = BGM_TRACKS[this.policy.track];
    const now = ctx.currentTime;
    this.filterNode.frequency.setTargetAtTime(spec.filterHz, now, 0.22);
    this.reverbGain.gain.setTargetAtTime(spec.reverbSend, now, 0.22);
    this.delayNode.delayTime.setTargetAtTime(spec.delaySec, now, 0.2);
    this.syncAmbience(spec.ambience);

    if (this.currentTrackId !== spec.id) {
      this.currentTrackId = spec.id;
      this.stepIndex = 0;
      this.nextStepTime = now + 0.08;
    }

    this.rampMaster(0.26);

    if (this.schedulerTimer === null) {
      this.schedulerTimer = window.setInterval(() => this.schedulerTick(), 60);
    }
  }

  private trackNode(node: AudioScheduledSourceNode, cleanupNodes: AudioNode[]): void {
    this.activeNodes.add(node);
    node.onended = () => {
      this.activeNodes.delete(node);
      for (const n of cleanupNodes) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };
  }

  private scheduleTone(
    freq: number,
    startTime: number,
    durSec: number,
    type: OscillatorType,
    peakGain: number,
    attackSec = 0.012,
    detuneCents = 0
  ): void {
    if (!this.ctx || !this.filterNode) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (detuneCents) osc.detune.setValueAtTime(detuneCents, startTime);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + attackSec);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(attackSec + 0.04, durSec));

    osc.connect(g);
    g.connect(this.filterNode);
    this.trackNode(osc, [osc, g]);
    osc.start(startTime);
    osc.stop(startTime + durSec + 0.03);
  }

  private scheduleLead(voice: LeadVoice, freq: number, t: number, durSec: number, vel: number): void {
    switch (voice) {
      case 'marimba':
        this.scheduleTone(freq, t, Math.max(0.18, durSec * 0.9), 'triangle', 0.13 * vel, 0.009);
        this.scheduleTone(freq, t, Math.max(0.12, durSec * 0.65), 'sine', 0.06 * vel, 0.008);
        break;
      case 'musicbox':
        this.scheduleTone(freq, t, Math.max(0.32, durSec * 0.95), 'sine', 0.13 * vel, 0.012);
        this.scheduleTone(freq * 2, t, Math.max(0.14, durSec * 0.4), 'triangle', 0.025 * vel, 0.006);
        break;
      case 'flute':
        this.scheduleTone(freq, t, Math.max(0.28, durSec * 0.96), 'sine', 0.11 * vel, 0.07);
        this.scheduleTone(freq, t, Math.max(0.26, durSec * 0.9), 'triangle', 0.03 * vel, 0.09, 4);
        break;
      case 'pluck':
        this.scheduleTone(freq, t, Math.max(0.18, durSec * 0.72), 'triangle', 0.12 * vel, 0.006);
        this.scheduleTone(freq * 2, t, 0.08, 'sine', 0.026 * vel, 0.004);
        break;
      case 'bell':
        this.scheduleTone(freq, t, Math.max(0.45, durSec * 1.1), 'sine', 0.12 * vel, 0.015);
        this.scheduleTone(freq * 3, t, Math.max(0.18, durSec * 0.35), 'sine', 0.016 * vel, 0.008);
        break;
    }
  }

  private scheduleNoiseHit(
    startTime: number,
    freqHz: number,
    q: number,
    durSec: number,
    peakGain: number
  ): void {
    if (!this.ctx || !this.filterNode || !this.shortNoiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.shortNoiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freqHz;
    bp.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.filterNode);
    this.trackNode(src, [src, bp, g]);
    src.start(startTime);
  }

  private schedulerTick(): void {
    if (!this.ctx || !canPlayBgm(this.policy) || !this.currentTrackId) return;
    if (this.ctx.state !== 'running') return;

    const spec = BGM_TRACKS[this.currentTrackId];
    const stepSec = 60 / spec.bpm / 2;
    const lookAhead = 0.2;

    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      const s = this.stepIndex % spec.totalSteps;
      const bar = Math.floor(s / 8);
      const beatInBar = s % 8;
      const t = this.nextStepTime;

      const chord = spec.chords[bar];
      const bassMidi = spec.bass[bar];

      if (spec.padSwell) {
        if (beatInBar === 0) {
          this.scheduleTone(midiToFreq(bassMidi), t, stepSec * 7.8, 'sine', 0.14, 0.08);
          for (const m of chord) {
            this.scheduleTone(midiToFreq(m), t, stepSec * 7.9, 'sine', 0.044, 0.28, -3);
            this.scheduleTone(midiToFreq(m), t, stepSec * 7.9, 'triangle', 0.02, 0.34, 3);
          }
        }
        if (beatInBar === 4) {
          this.scheduleTone(midiToFreq(chord[2] + 12), t, stepSec * 2.4, 'sine', 0.032, 0.02);
        }
      } else {
        if (beatInBar === 0 || beatInBar === 4) {
          const bNote = beatInBar === 0 ? bassMidi : bassMidi + 7;
          this.scheduleTone(midiToFreq(bNote), t, stepSec * 3.1, 'sine', 0.15, 0.015);
        }
        const arpIdx = beatInBar % chord.length;
        this.scheduleTone(midiToFreq(chord[arpIdx]), t, stepSec * 1.9, 'triangle', 0.052, 0.01);
        if (spec.shaker && beatInBar % 2 === 1) {
          this.scheduleNoiseHit(t, 3400, 1.6, 0.065, 0.026);
        }
      }

      if (spec.ambience === 'clockwork' && beatInBar % 2 === 0) {
        this.scheduleNoiseHit(t, beatInBar % 4 === 0 ? 1950 : 1520, 4.5, 0.032, 0.022);
      } else if (spec.ambience === 'campfire' && Math.random() < 0.14) {
        this.scheduleNoiseHit(t + Math.random() * 0.12, 2400 + Math.random() * 1400, 2.2, 0.028, 0.016);
      }

      for (const ev of spec.melody) {
        if (ev.step === s) {
          this.scheduleLead(
            spec.leadVoice,
            midiToFreq(ev.midi),
            t,
            stepSec * ev.durSteps,
            ev.vel ?? 0.8
          );
        }
      }

      this.stepIndex = (this.stepIndex + 1) % spec.totalSteps;
      this.nextStepTime += stepSec;
    }
  }
}

export const bgmEngine = new BgmEngine();
