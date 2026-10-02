import { SpatialCoordinates } from '@/types/audio';
import { createCleanReverb } from './offlineRenderer';

function safeSetParam(param: AudioParam | undefined | null, value: number, time?: number) {
  if (!param) return;
  try {
    if (typeof time === 'number' && Number.isFinite(time) && param.setValueAtTime) {
      param.setValueAtTime(value, time);
    } else {
      param.value = value;
    }
  } catch {
    try {
      param.value = value;
    } catch {
      // Ignored
    }
  }
}

function safeSetTarget(
  param: AudioParam | undefined | null,
  value: number,
  currentTime: number,
  timeConstant = 0.04
) {
  if (!param) return;
  try {
    if (param.setTargetAtTime && Number.isFinite(currentTime)) {
      param.setTargetAtTime(value, currentTime, timeConstant);
    } else {
      param.value = value;
    }
  } catch {
    try {
      param.value = value;
    } catch {
      // Ignored
    }
  }
}

export class SpatialAudioEngine {
  private ctx: AudioContext | null = null;
  private masterHeadroomGain: GainNode | null = null;
  private pannerNode: PannerNode | null = null;
  private skullFilter: BiquadFilterNode | null = null;
  private elevationFilter: BiquadFilterNode | null = null;
  private convolverNode: ConvolverNode | null = null;
  private dryGainNode: GainNode | null = null;
  private wetGainNode: GainNode | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private beatAnalyser: AnalyserNode | null = null;
  private beatDataArray: Uint8Array<ArrayBuffer> | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;

  public isInitialized = false;

  public init(): AudioContext {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    this.ctx = new AudioContextClass();

    // -6dB Headroom Fix
    this.masterHeadroomGain = this.ctx.createGain();
    this.masterHeadroomGain.gain.value = 0.48;

    // Beat detection analyser (64 FFT size)
    this.beatAnalyser = this.ctx.createAnalyser();
    this.beatAnalyser.fftSize = 64;
    this.beatDataArray = new Uint8Array(new ArrayBuffer(this.beatAnalyser.frequencyBinCount));

    // HRTF Spatial Panner
    this.pannerNode = this.ctx.createPanner();
    this.pannerNode.panningModel = 'HRTF';
    this.pannerNode.distanceModel = 'inverse';
    this.pannerNode.refDistance = 0.9;
    this.pannerNode.rolloffFactor = 1.0;

    // Skull shadow lowpass filter
    this.skullFilter = this.ctx.createBiquadFilter();
    this.skullFilter.type = 'lowpass';
    this.skullFilter.frequency.value = 20000;
    this.skullFilter.Q.value = 0.7;

    // Crown elevation peaking filter
    this.elevationFilter = this.ctx.createBiquadFilter();
    this.elevationFilter.type = 'peaking';
    this.elevationFilter.frequency.value = 7500;
    this.elevationFilter.Q.value = 1.0;
    this.elevationFilter.gain.value = 0;

    // Convolution reverb
    this.convolverNode = this.ctx.createConvolver();
    this.convolverNode.buffer = createCleanReverb(this.ctx, 1.4, 2.2);

    this.dryGainNode = this.ctx.createGain();
    this.wetGainNode = this.ctx.createGain();
    this.dryGainNode.gain.value = 0.85;
    this.wetGainNode.gain.value = 0.24;

    // Soft-knee master limiter
    this.masterLimiter = this.ctx.createDynamicsCompressor();
    const curTime = this.ctx.currentTime || 0;
    safeSetParam(this.masterLimiter.threshold, -2.0, curTime);
    safeSetParam(this.masterLimiter.knee, 6.0, curTime);
    safeSetParam(this.masterLimiter.ratio, 16.0, curTime);
    safeSetParam(this.masterLimiter.attack, 0.003, curTime);
    safeSetParam(this.masterLimiter.release, 0.08, curTime);

    // Audio Graph Wiring
    this.masterHeadroomGain.connect(this.beatAnalyser);
    this.beatAnalyser.connect(this.skullFilter);
    this.skullFilter.connect(this.elevationFilter);
    this.elevationFilter.connect(this.pannerNode);

    this.pannerNode.connect(this.dryGainNode);
    this.dryGainNode.connect(this.masterLimiter);

    this.pannerNode.connect(this.convolverNode);
    this.convolverNode.connect(this.wetGainNode);
    this.wetGainNode.connect(this.masterLimiter);

    this.masterLimiter.connect(this.ctx.destination);

    this.isInitialized = true;
    return this.ctx;
  }

  public async decodeAudio(arrayBuffer: ArrayBuffer): Promise<AudioBuffer> {
    const ctx = this.init();
    return await ctx.decodeAudioData(arrayBuffer);
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public playBuffer(
    buffer: AudioBuffer,
    offset: number,
    playbackRate: number,
    onEnded?: () => void
  ): AudioBufferSourceNode {
    this.resume();
    this.stopBuffer();

    if (!this.ctx || !this.masterHeadroomGain) {
      this.init();
    }

    const source = this.ctx!.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = playbackRate;
    source.connect(this.masterHeadroomGain!);

    const safeOffset = Math.max(0, Math.min(offset, buffer.duration));
    source.start(0, safeOffset);

    if (onEnded) {
      source.onended = () => {
        if (this.sourceNode === source) {
          onEnded();
        }
      };
    }

    this.sourceNode = source;
    return source;
  }

  public stopBuffer() {
    if (this.sourceNode) {
      try {
        this.sourceNode.stop();
        this.sourceNode.disconnect();
      } catch {
        // Node already stopped
      }
      this.sourceNode = null;
    }
  }

  public setPlaybackRate(rate: number) {
    if (this.sourceNode && this.ctx) {
      safeSetTarget(this.sourceNode.playbackRate, rate, this.ctx.currentTime, 0.04);
    }
  }

  public setReverb(amount: number) {
    if (this.wetGainNode && this.ctx) {
      safeSetTarget(this.wetGainNode.gain, amount, this.ctx.currentTime, 0.04);
    }
  }

  public updateSpatialPosition(pos: SpatialCoordinates, muffleIntensity: number) {
    if (!this.ctx || !this.pannerNode || !this.skullFilter || !this.elevationFilter) return;

    const curTime = this.ctx.currentTime || 0;
    const x = Number.isFinite(pos.x) ? pos.x : 0;
    const y = Number.isFinite(pos.y) ? pos.y : 0;
    const z = Number.isFinite(pos.z) ? pos.z : 2;

    if (this.pannerNode.positionX) {
      safeSetTarget(this.pannerNode.positionX, x, curTime, 0.04);
      safeSetTarget(this.pannerNode.positionY, y, curTime, 0.04);
      safeSetTarget(this.pannerNode.positionZ, z, curTime, 0.04);
    } else {
      try {
        this.pannerNode.setPosition(x, y, z);
      } catch {}
    }

    if (z < 0) {
      const factor = Math.min(Math.abs(z) / 3.0, 1.0);
      const cutoff = 20000 - factor * 17500 * muffleIntensity;
      safeSetTarget(this.skullFilter.frequency, cutoff, curTime, 0.04);
    } else {
      safeSetTarget(this.skullFilter.frequency, 20000, curTime, 0.04);
    }

    safeSetTarget(this.elevationFilter.gain, y * 2.8, curTime, 0.04);
  }

  public getBeatIntensity(): number {
    if (!this.beatAnalyser || !this.beatDataArray) return 0;
    this.beatAnalyser.getByteFrequencyData(this.beatDataArray);
    const subBassEnergy =
      (this.beatDataArray[0] + this.beatDataArray[1] + this.beatDataArray[2]) / 3;
    if (subBassEnergy > 165) {
      return (subBassEnergy - 165) / 90;
    }
    return 0;
  }

  public getCurrentTime(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }
}
