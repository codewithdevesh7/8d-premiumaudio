import { Preset, SpatialCoordinates } from '@/types/audio';

export function createCleanReverb(
  ctx: BaseAudioContext,
  duration = 1.4,
  decay = 2.2
): AudioBuffer {
  const rate = ctx.sampleRate || 44100;
  const len = Math.floor(rate * duration);
  const impulse = ctx.createBuffer(2, len, rate);
  const L = impulse.getChannelData(0);
  const R = impulse.getChannelData(1);

  for (let i = 0; i < len; i++) {
    const env = Math.exp(-i / (rate * (duration / decay)));
    L[i] = (Math.random() * 2 - 1) * env;
    R[i] = (Math.random() * 2 - 1) * env;
  }
  return impulse;
}

export interface OfflineRenderOptions {
  audioBuffer: AudioBuffer;
  playbackRate: number;
  speed: number;
  radius: number;
  reverb: number;
  muffle: number;
  preset: Preset;
  currentPos: SpatialCoordinates;
  onProgress?: (pct: number) => void;
}

function safeSetOfflineParam(param: AudioParam | undefined | null, value: number, time = 0) {
  if (!param) return;
  try {
    if (param.setValueAtTime && Number.isFinite(time)) {
      param.setValueAtTime(value, time);
    } else {
      param.value = value;
    }
  } catch {
    try {
      param.value = value;
    } catch {}
  }
}

export async function renderSpatialAudioOffline({
  audioBuffer,
  playbackRate,
  speed,
  radius,
  reverb,
  muffle,
  preset,
  currentPos,
  onProgress,
}: OfflineRenderOptions): Promise<AudioBuffer> {
  const safePlaybackRate = Math.max(0.1, playbackRate || 1.0);
  const duration = Math.max(0.1, audioBuffer.duration / safePlaybackRate);
  
  // Standard MP3 supported sample rate (44100 or 48000)
  const sampleRate = Math.min(48000, Math.max(8000, audioBuffer.sampleRate || 44100));
  
  const offlineCtx = new OfflineAudioContext(
    2,
    Math.ceil(sampleRate * duration),
    sampleRate
  );

  const offSource = offlineCtx.createBufferSource();
  offSource.buffer = audioBuffer;
  offSource.playbackRate.value = safePlaybackRate;

  const offHeadroom = offlineCtx.createGain();
  offHeadroom.gain.value = 0.48; // Digital headroom protection (-6dB)

  const offSkull = offlineCtx.createBiquadFilter();
  offSkull.type = 'lowpass';
  offSkull.Q.value = 0.7;
  safeSetOfflineParam(offSkull.frequency, 20000, 0);

  const offElev = offlineCtx.createBiquadFilter();
  offElev.type = 'peaking';
  offElev.frequency.value = 7500;
  offElev.Q.value = 1.0;
  safeSetOfflineParam(offElev.gain, 0, 0);

  const offPanner = offlineCtx.createPanner();
  offPanner.panningModel = 'HRTF';
  offPanner.distanceModel = 'inverse';
  offPanner.refDistance = 0.9;
  offPanner.rolloffFactor = 1.0;

  const offConvolver = offlineCtx.createConvolver();
  offConvolver.buffer = createCleanReverb(offlineCtx, 1.4, 2.2);

  const offDry = offlineCtx.createGain();
  const offWet = offlineCtx.createGain();
  offDry.gain.value = 0.85;
  offWet.gain.value = Number.isFinite(reverb) ? reverb : 0.24;

  const offLimiter = offlineCtx.createDynamicsCompressor();
  safeSetOfflineParam(offLimiter.threshold, -2.0, 0);
  safeSetOfflineParam(offLimiter.knee, 6.0, 0);
  safeSetOfflineParam(offLimiter.ratio, 16.0, 0);
  safeSetOfflineParam(offLimiter.attack, 0.003, 0);
  safeSetOfflineParam(offLimiter.release, 0.08, 0);

  // Graph wiring
  offSource.connect(offHeadroom);
  offHeadroom.connect(offSkull);
  offSkull.connect(offElev);
  offElev.connect(offPanner);

  offPanner.connect(offDry);
  offDry.connect(offLimiter);

  offPanner.connect(offConvolver);
  offConvolver.connect(offWet);
  offWet.connect(offLimiter);

  offLimiter.connect(offlineCtx.destination);

  // Spatial trajectory calculation (60 steps per second)
  const totalSteps = Math.max(10, Math.floor(duration * 60));

  for (let i = 0; i <= totalSteps; i++) {
    const time = (i / totalSteps) * duration;
    const cTime = time * 60 * (speed * 0.05);
    const coords = preset?.calc
      ? preset.calc(cTime, radius, currentPos, 0)
      : { x: 0, y: 0, z: 2.4 };

    const x = Number.isFinite(coords.x) ? coords.x : 0;
    const y = Number.isFinite(coords.y) ? coords.y : 0;
    const z = Number.isFinite(coords.z) ? coords.z : 2.4;

    if (offPanner.positionX) {
      safeSetOfflineParam(offPanner.positionX, x, time);
      safeSetOfflineParam(offPanner.positionY, y, time);
      safeSetOfflineParam(offPanner.positionZ, z, time);
    } else {
      try {
        offPanner.setPosition(x, y, z);
      } catch {}
    }

    if (z < 0) {
      const factor = Math.min(Math.abs(z) / 3.0, 1.0);
      const cutoff = 20000 - factor * 17500 * (Number.isFinite(muffle) ? muffle : 0.85);
      safeSetOfflineParam(offSkull.frequency, cutoff, time);
    } else {
      safeSetOfflineParam(offSkull.frequency, 20000, time);
    }

    safeSetOfflineParam(offElev.gain, y * 2.8, time);
  }

  if (onProgress) onProgress(0.45);
  offSource.start(0);

  const rendered = await offlineCtx.startRendering();
  if (onProgress) onProgress(0.7);

  return rendered;
}
