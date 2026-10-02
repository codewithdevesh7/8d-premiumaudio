export function encodeAudioBufferToWav(
  abuffer: AudioBuffer,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      const nCh = abuffer.numberOfChannels;
      const rate = abuffer.sampleRate;
      const len = abuffer.length;
      const blockAlign = nCh * 2;
      const dataByteLen = len * blockAlign;
      const buf = new ArrayBuffer(44 + dataByteLen);
      const view = new DataView(buf);

      function writeStr(offset: number, str: string) {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      }

      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + dataByteLen, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true); // PCM format
      view.setUint16(22, nCh, true);
      view.setUint32(24, rate, true);
      view.setUint32(28, rate * blockAlign, true);
      view.setUint16(32, blockAlign, true);
      view.setUint16(34, 16, true); // 16-bit
      writeStr(36, 'data');
      view.setUint32(40, dataByteLen, true);

      const ch0 = abuffer.getChannelData(0);
      const ch1 = nCh > 1 ? abuffer.getChannelData(1) : ch0;

      let offset = 44;
      let i = 0;
      const chunkSize = 65536;

      function processChunk() {
        const end = Math.min(i + chunkSize, len);
        for (; i < end; i++) {
          const s0 = Math.max(-1, Math.min(1, ch0[i]));
          view.setInt16(offset, s0 < 0 ? s0 * 0x8000 : s0 * 0x7fff, true);
          offset += 2;

          if (nCh > 1) {
            const s1 = Math.max(-1, Math.min(1, ch1[i]));
            view.setInt16(offset, s1 < 0 ? s1 * 0x8000 : s1 * 0x7fff, true);
            offset += 2;
          }
        }

        if (onProgress) {
          onProgress(i / len);
        }

        if (i < len) {
          setTimeout(processChunk, 0);
        } else {
          resolve(new Blob([buf], { type: 'audio/wav' }));
        }
      }

      processChunk();
    } catch (err) {
      reject(err);
    }
  });
}
