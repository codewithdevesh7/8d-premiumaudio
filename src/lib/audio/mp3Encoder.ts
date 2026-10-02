import { Mp3Encoder } from '@breezystack/lamejs';
import { encodeAudioBufferToWav } from './wavEncoder';

export function encodeAudioBufferToMp3(
  renderedBuffer: AudioBuffer,
  bitrate = 128,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      if (typeof Mp3Encoder !== 'function') {
        console.warn('Mp3Encoder constructor unavailable, exporting lossless WAV');
        return encodeAudioBufferToWav(renderedBuffer, onProgress)
          .then(resolve)
          .catch(reject);
      }

      const channels = renderedBuffer.numberOfChannels;
      const sampleRate = Math.min(48000, Math.max(8000, renderedBuffer.sampleRate || 44100));
      const mp3encoder = new Mp3Encoder(channels, sampleRate, bitrate);
      const mp3Data: BlobPart[] = [];

      const ch0 = renderedBuffer.getChannelData(0);
      const ch1 = channels > 1 ? renderedBuffer.getChannelData(1) : ch0;
      const len = renderedBuffer.length;

      const sampleBlockSize = 1152;
      let i = 0;

      function processChunk() {
        const end = Math.min(i + sampleBlockSize * 10, len);
        for (; i < end; i += sampleBlockSize) {
          const blockSize = Math.min(sampleBlockSize, len - i);
          const left = new Int16Array(blockSize);
          const right = new Int16Array(blockSize);

          for (let j = 0; j < blockSize; j++) {
            const s0 = Math.max(-1, Math.min(1, ch0[i + j]));
            left[j] = s0 < 0 ? s0 * 0x8000 : s0 * 0x7fff;

            const s1 = Math.max(-1, Math.min(1, ch1[i + j]));
            right[j] = s1 < 0 ? s1 * 0x8000 : s1 * 0x7fff;
          }

          const mp3buf =
            channels === 2
              ? mp3encoder.encodeBuffer(left, right)
              : mp3encoder.encodeBuffer(left);

          if (mp3buf && mp3buf.length > 0) {
            mp3Data.push(
              new Uint8Array(mp3buf.buffer, mp3buf.byteOffset, mp3buf.byteLength) as unknown as BlobPart
            );
          }
        }

        if (onProgress) {
          onProgress(i / len);
        }

        if (i < len) {
          setTimeout(processChunk, 0);
        } else {
          try {
            const mp3buf = mp3encoder.flush();
            if (mp3buf && mp3buf.length > 0) {
              mp3Data.push(
                new Uint8Array(mp3buf.buffer, mp3buf.byteOffset, mp3buf.byteLength) as unknown as BlobPart
              );
            }
            resolve(new Blob(mp3Data, { type: 'audio/mp3' }));
          } catch (flushErr) {
            console.warn('MP3 flush error, returning collected chunks:', flushErr);
            resolve(new Blob(mp3Data, { type: 'audio/mp3' }));
          }
        }
      }

      processChunk();
    } catch (err) {
      console.error('MP3 encoding encountered an error, exporting lossless WAV:', err);
      encodeAudioBufferToWav(renderedBuffer, onProgress)
        .then(resolve)
        .catch(reject);
    }
  });
}
