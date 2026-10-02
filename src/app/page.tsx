'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PRESETS } from '@/constants/presets';
import {
  Preset,
  PresetCategory,
  SpatialCoordinates,
  AudioEngineParams,
  ExportFormat,
} from '@/types/audio';
import { SpatialAudioEngine } from '@/lib/audio/AudioEngine';
import { renderSpatialAudioOffline } from '@/lib/audio/offlineRenderer';
import { encodeAudioBufferToMp3 } from '@/lib/audio/mp3Encoder';
import { encodeAudioBufferToWav } from '@/lib/audio/wavEncoder';
import { sanitizeFilename } from '@/lib/utils/formatters';

import { WaterRippleCanvas } from '@/components/Background/WaterRippleCanvas';
import { AmbientGlow } from '@/components/Background/AmbientGlow';
import { GlassNavbar } from '@/components/Navigation/GlassNavbar';
import { SourceToggle, SourceMode } from '@/components/Ingestion/SourceToggle';
import { FileUploader } from '@/components/Ingestion/FileUploader';
import { YouTubeInput } from '@/components/Ingestion/YouTubeInput';
import { PlayerDeck } from '@/components/Player/PlayerDeck';
import { ProgressBar } from '@/components/Player/ProgressBar';
import { CategoryFilter } from '@/components/Presets/CategoryFilter';
import { PresetGrid } from '@/components/Presets/PresetGrid';
import { CranialCanvas3D } from '@/components/Cranial/CranialCanvas3D';
import { EssentialKnobs } from '@/components/Controls/EssentialKnobs';
import { OperationalGuide } from '@/components/Guide/OperationalGuide';
import { DownloadModal } from '@/components/Modals/DownloadModal';
import { UpdatesModal } from '@/components/Modals/UpdatesModal';
import { FeedbackModal } from '@/components/Modals/FeedbackModal';
import { Footer } from '@/components/Footer/Footer';

export default function HomePage() {
  // Audio Engine Instance
  const engineRef = useRef<SpatialAudioEngine | null>(null);

  // Audio & Ingestion State
  const [sourceMode, setSourceMode] = useState<SourceMode>('file');
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [rawFileBlob, setRawFileBlob] = useState<Blob | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [trackTitle, setTrackTitle] = useState('No Audio Loaded');
  const [trackStatus, setTrackStatus] = useState('Standby // Ready for conversion');
  const [statusLine, setStatusLine] = useState(
    'Upload audio or paste YouTube URL to activate engine'
  );
  const [isFetchingYt, setIsFetchingYt] = useState(false);

  // Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const pauseTimeRef = useRef(0);
  const startTimestampRef = useRef(0);

  // Presets & Categories
  const [activePreset, setActivePreset] = useState<Preset>(PRESETS[0]);
  const [activeCategory, setActiveCategory] = useState<PresetCategory>('ALL');

  // Spatial Parameters
  const [params, setParams] = useState<AudioEngineParams>({
    speed: PRESETS[0].speed,
    radius: PRESETS[0].radius,
    reverb: PRESETS[0].reverb,
    muffle: PRESETS[0].muffle,
    playbackRate: 1.0,
    elevation: 0.0,
  });

  const [position, setPosition] = useState<SpatialCoordinates>({
    x: 0,
    y: 0,
    z: 2.4,
  });

  const [beatIntensity, setBeatIntensity] = useState(0);
  const clockRef = useRef(0);

  // Export & Progress State
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Modals
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [isUpdatesModalOpen, setIsUpdatesModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);

  // Initialize engine singleton
  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new SpatialAudioEngine();
    }
    return engineRef.current;
  }, []);

  // Sync ref to latest state for loop
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const positionRef = useRef(position);
  positionRef.current = position;

  const activePresetRef = useRef(activePreset);
  activePresetRef.current = activePreset;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const audioBufferRef = useRef(audioBuffer);
  audioBufferRef.current = audioBuffer;

  // Handle Playback Stop
  const stopAudio = useCallback(() => {
    const engine = getEngine();
    if (isPlayingRef.current && audioBufferRef.current) {
      const elapsed =
        (engine.getCurrentTime() - startTimestampRef.current) *
        paramsRef.current.playbackRate;
      pauseTimeRef.current = Math.min(
        pauseTimeRef.current + elapsed,
        audioBufferRef.current.duration
      );
      engine.stopBuffer();
    }
    setIsPlaying(false);
  }, [getEngine]);

  // Handle Playback Start
  const startAudio = useCallback(
    (offset = 0) => {
      const engine = getEngine();
      if (!audioBufferRef.current) return;

      const safeOffset = Math.max(
        0,
        Math.min(offset, audioBufferRef.current.duration)
      );

      engine.playBuffer(
        audioBufferRef.current,
        safeOffset,
        paramsRef.current.playbackRate,
        () => {
          setIsPlaying(false);
          pauseTimeRef.current = 0;
          setCurrentTime(0);
        }
      );

      startTimestampRef.current = engine.getCurrentTime();
      pauseTimeRef.current = safeOffset;
      setIsPlaying(true);
    },
    [getEngine]
  );

  // Play / Pause Toggle
  const handlePlayPause = useCallback(() => {
    if (!audioBuffer) return;
    if (isPlaying) {
      stopAudio();
    } else {
      if (pauseTimeRef.current >= audioBuffer.duration) {
        pauseTimeRef.current = 0;
      }
      startAudio(pauseTimeRef.current);
    }
  }, [audioBuffer, isPlaying, startAudio, stopAudio]);

  // Skip Backwards (-10s)
  const handleSkipBack = useCallback(() => {
    if (!audioBuffer) return;
    const engine = getEngine();
    const current = isPlaying
      ? pauseTimeRef.current +
        (engine.getCurrentTime() - startTimestampRef.current) *
          paramsRef.current.playbackRate
      : pauseTimeRef.current;
    const newTime = Math.max(0, current - 10);
    pauseTimeRef.current = newTime;
    setCurrentTime(newTime);
    if (isPlaying) {
      startAudio(newTime);
    }
  }, [audioBuffer, isPlaying, getEngine, startAudio]);

  // Skip Forwards (+10s)
  const handleSkipForward = useCallback(() => {
    if (!audioBuffer) return;
    const engine = getEngine();
    const current = isPlaying
      ? pauseTimeRef.current +
        (engine.getCurrentTime() - startTimestampRef.current) *
          paramsRef.current.playbackRate
      : pauseTimeRef.current;
    const newTime = Math.min(audioBuffer.duration, current + 10);
    pauseTimeRef.current = newTime;
    setCurrentTime(newTime);
    if (isPlaying) {
      startAudio(newTime);
    }
  }, [audioBuffer, isPlaying, getEngine, startAudio]);

  // Seek Slider
  const handleSeek = useCallback(
    (targetTime: number) => {
      if (!audioBuffer) return;
      pauseTimeRef.current = targetTime;
      setCurrentTime(targetTime);
      if (isPlaying) {
        startAudio(targetTime);
      }
    },
    [audioBuffer, isPlaying, startAudio]
  );

  // File Upload Handler
  const handleFileSelected = async (file: File) => {
    try {
      stopAudio();
      setRawFileBlob(file);
      setFileName(file.name);
      setFileSize(file.size);
      setTrackTitle(file.name.replace(/\.[^/.]+$/, ''));
      setTrackStatus('Local File Decoded // Ready');
      setStatusLine('Decoding audio with anti-clipping headroom...');

      const engine = getEngine();
      const arrBuffer = await file.arrayBuffer();
      const decoded = await engine.decodeAudio(arrBuffer);

      setAudioBuffer(decoded);
      setDuration(decoded.duration);
      setCurrentTime(0);
      pauseTimeRef.current = 0;

      setStatusLine(
        `Ready! Duration: ${Math.round(decoded.duration)}s • Headroom protected`
      );
    } catch (err) {
      console.error('Decode error:', err);
      setStatusLine('Error decoding audio file. Please try another audio track.');
    }
  };

  // YouTube & Demo Track Fetch Handler
  const handleFetchYouTube = async (url: string) => {
    try {
      stopAudio();
      setIsFetchingYt(true);

      // Check if it's a bundled demo track
      if (url.startsWith('/audio/') || url.startsWith('/')) {
        let sampleName = 'Demo Audio Track';
        let sampleAuthor = '8D Studio Demo';

        if (url.includes('techno')) {
          sampleName = '⚡ Techno Bass Odyssey';
          sampleAuthor = 'Electro Lab';
        } else if (url.includes('ambient')) {
          sampleName = '🌌 Ambient Chill Universe';
          sampleAuthor = 'Cosmic Audio';
        } else if (url.includes('electronic')) {
          sampleName = '🔥 Electro Wave Beats';
          sampleAuthor = 'Synth Wave';
        }

        setStatusLine(`Loading "${sampleName}"...`);
        setTrackTitle(sampleName);
        setTrackStatus(`Demo Track // Buffering audio...`);

        const response = await fetch(url);
        if (!response.ok) throw new Error('Could not load sample track');

        const blob = await response.blob();
        setRawFileBlob(blob);
        setFileName(`${sampleName}.mp3`);
        setFileSize(blob.size);

        const engine = getEngine();
        const arrBuffer = await blob.arrayBuffer();
        const decoded = await engine.decodeAudio(arrBuffer);

        setAudioBuffer(decoded);
        setDuration(decoded.duration);
        setCurrentTime(0);
        pauseTimeRef.current = 0;
        setTrackTitle(sampleName);
        setTrackStatus(`${sampleAuthor} // Ready for 8D Spatialization`);
        setStatusLine(
          `Ready! "${sampleName}" (${Math.round(decoded.duration)}s) • Choose an 8D Preset or Start Playback`
        );
        return;
      }

      setStatusLine('Connecting to YouTube & extracting audio stream...');

      // 1. Fetch metadata in parallel
      let resolvedTitle = 'YouTube Audio Stream';
      let resolvedAuthor = 'YouTube Channel';

      try {
        const infoRes = await fetch(`/api/youtube/info?url=${encodeURIComponent(url)}`);
        if (infoRes.ok) {
          const infoData = await infoRes.json();
          if (infoData.title) resolvedTitle = infoData.title;
          if (infoData.author) resolvedAuthor = infoData.author;
        }
      } catch {
        // Fallback to generic title
      }

      setTrackTitle(resolvedTitle);
      setTrackStatus(`Streaming from ${resolvedAuthor} // Buffering audio...`);
      setStatusLine(`Loading audio stream for "${resolvedTitle}"...`);

      // 2. Fetch audio stream via Next.js API route
      const response = await fetch(`/api/stream?url=${encodeURIComponent(url)}`);

      if (!response.ok) {
        let errMsg = 'YouTube audio extraction failed on serverless';
        try {
          const errJson = await response.json();
          if (errJson.error) errMsg = errJson.error;
          if (errJson.details) errMsg += ` (${errJson.details})`;
        } catch {}
        throw new Error(errMsg);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('json') || contentType.includes('html')) {
        throw new Error('Received non-audio response from streaming server');
      }

      const contentLengthHeader = response.headers.get('content-length');
      const totalExpectedBytes = contentLengthHeader ? parseInt(contentLengthHeader, 10) : 0;

      // Progressive stream buffer with real-time UI indicator
      setStatusLine('Streaming audio chunks from YouTube CDN...');
      const chunks: BlobPart[] = [];
      let receivedBytes = 0;

      if (response.body) {
        const reader = response.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value as unknown as BlobPart);
            receivedBytes += value.length;
            const mbRead = (receivedBytes / (1024 * 1024)).toFixed(1);
            if (totalExpectedBytes > 0) {
              const mbTotal = (totalExpectedBytes / (1024 * 1024)).toFixed(1);
              setStatusLine(`Buffering audio stream: ${mbRead}MB / ${mbTotal}MB...`);
            } else {
              setStatusLine(`Buffering audio stream: ${mbRead}MB loaded...`);
            }
          }
        }
      }

      const blob = new Blob(chunks, { type: contentType || 'audio/mp4' });

      if (blob.size < 5000) {
        throw new Error('Downloaded stream is incomplete or empty');
      }

      const ext = contentType.includes('webm') || contentType.includes('opus') ? 'webm' : 'mp4';
      setRawFileBlob(blob);
      setFileName(`${resolvedTitle}.${ext}`);
      setFileSize(blob.size);

      setStatusLine('Synthesizing 8D spatial audio matrix...');
      const engine = getEngine();
      const arrBuffer = await blob.arrayBuffer();
      const decoded = await engine.decodeAudio(arrBuffer);

      setAudioBuffer(decoded);
      setDuration(decoded.duration);
      setCurrentTime(0);
      pauseTimeRef.current = 0;
      setTrackTitle(resolvedTitle);
      setTrackStatus(`${resolvedAuthor} // Distortion-Free 8D Ready`);
      setStatusLine(
        `Ready! "${resolvedTitle}" (${Math.round(decoded.duration)}s) • Choose an 8D Preset or Start Playback`
      );
    } catch (err: unknown) {
      console.error('YouTube fetch error:', err);
      const msg = err instanceof Error ? err.message : 'Stream could not be loaded';
      setStatusLine(`Stream Error: ${msg}. Try a sample track or upload a local file.`);
      setTrackStatus('Stream Error // Ready for retry');
    } finally {
      setIsFetchingYt(false);
    }
  };

  // Preset Selection
  const handleSelectPreset = (preset: Preset) => {
    setActivePreset(preset);
    if (preset.id !== 'm5') {
      const newParams = {
        ...paramsRef.current,
        speed: preset.speed,
        reverb: preset.reverb,
        muffle: preset.muffle,
        radius: preset.radius,
      };
      setParams(newParams);
      const engine = getEngine();
      engine.setReverb(preset.reverb);
    }
  };

  // Knobs change handler
  const handleParamChange = (key: keyof AudioEngineParams, value: number) => {
    setParams((prev) => {
      const updated = { ...prev, [key]: value };
      const engine = getEngine();

      if (key === 'reverb') {
        engine.setReverb(value);
      } else if (key === 'playbackRate') {
        engine.setPlaybackRate(value);
      } else if (key === 'elevation') {
        setPosition((p) => ({ ...p, y: value }));
      }
      return updated;
    });
  };

  // Position change from Cranial Canvas (dragging node)
  const handlePositionChange = useCallback(
    (newPos: SpatialCoordinates) => {
      setPosition(newPos);
      if (activePresetRef.current.id !== 'm5') {
        const customPreset = PRESETS.find((p) => p.id === 'm5') || PRESETS[0];
        setActivePreset(customPreset);
      }
    },
    []
  );

  // Main Animation / Physics & Real-time Update Loop
  useEffect(() => {
    let animFrame: number;

    const loop = () => {
      const engine = getEngine();
      const curPreset = activePresetRef.current;
      const curParams = paramsRef.current;
      const playing = isPlayingRef.current;
      const buffer = audioBufferRef.current;

      // 1. Calculate Beat Intensity from Sub-Bass Analyser
      let currentBeat = 0;
      if (playing) {
        currentBeat = engine.getBeatIntensity();
      }
      setBeatIntensity(currentBeat);

      // 2. Physics & Trajectory Math
      if (curPreset.id !== 'm5') {
        clockRef.current +=
          (curParams.speed + currentBeat * 0.08) * 0.05;
        const coords = curPreset.calc(
          clockRef.current,
          curParams.radius,
          positionRef.current,
          currentBeat
        );
        setPosition({
          x: coords.x,
          y: coords.y,
          z: coords.z,
        });
      }

      // 3. Update Web Audio Panner and Filters
      engine.updateSpatialPosition(
        positionRef.current,
        curParams.muffle
      );

      // 4. Update Time Scrubber
      if (playing && buffer) {
        const elapsed =
          (engine.getCurrentTime() - startTimestampRef.current) *
          curParams.playbackRate;
        const cur = Math.min(
          pauseTimeRef.current + elapsed,
          buffer.duration
        );
        setCurrentTime(cur);

        if (cur >= buffer.duration) {
          stopAudio();
          pauseTimeRef.current = 0;
          setCurrentTime(0);
        }
      }

      animFrame = requestAnimationFrame(loop);
    };

    animFrame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animFrame);
    };
  }, [getEngine, stopAudio]);

  // Export 8D Master (MP3 / WAV)
  const handleExport8D = async (format: ExportFormat) => {
    if (!audioBuffer) return;

    stopAudio();
    setIsExporting(true);
    setExportProgress(10);
    setStatusLine(
      `Rendering clean 8D spatial track [Format: ${format.toUpperCase()}]...`
    );

    try {
      const rendered = await renderSpatialAudioOffline({
        audioBuffer,
        playbackRate: params.playbackRate,
        speed: params.speed,
        radius: params.radius,
        reverb: params.reverb,
        muffle: params.muffle,
        preset: activePreset,
        currentPos: position,
        onProgress: (pct) => setExportProgress(Math.round(pct * 100)),
      });

      setStatusLine(`Encoding into ${format.toUpperCase()}...`);
      setExportProgress(70);

      let finalBlob: Blob;
      let fileExt = 'mp3';

      if (format === 'mp3-128') {
        finalBlob = await encodeAudioBufferToMp3(rendered, 128, (pct) => {
          setExportProgress(70 + Math.round(pct * 30));
        });
        fileExt = 'mp3';
      } else if (format === 'mp3-320') {
        finalBlob = await encodeAudioBufferToMp3(rendered, 320, (pct) => {
          setExportProgress(70 + Math.round(pct * 30));
        });
        fileExt = 'mp3';
      } else {
        finalBlob = await encodeAudioBufferToWav(rendered, (pct) => {
          setExportProgress(70 + Math.round(pct * 30));
        });
        fileExt = 'wav';
      }

      const url = URL.createObjectURL(finalBlob);
      const a = document.createElement('a');
      const baseName = sanitizeFilename(trackTitle || '8d_song');
      a.style.display = 'none';
      a.href = url;
      a.download = `${baseName}_8D_${activePreset.id}_codewithdevesh.${fileExt}`;
      document.body.appendChild(a);
      a.click();

      setTimeout(() => {
        try {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } catch {}
      }, 6000);

      setIsExporting(false);
      setExportProgress(0);
      const sizeMB = (finalBlob.size / (1024 * 1024)).toFixed(1);
      setStatusLine(
        `Download Complete! ${sizeMB} MB • Zero Distortion (${fileExt.toUpperCase()})`
      );
    } catch (err: unknown) {
      console.error('Export error:', err);
      setIsExporting(false);
      setExportProgress(0);
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setStatusLine(`Export Error: ${msg}. Please try another format.`);
    }
  };

  // Original Source Download
  const handleDownloadOriginal = () => {
    if (!rawFileBlob) {
      alert('No source audio buffer available!');
      return;
    }
    const url = URL.createObjectURL(rawFileBlob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `original_source_codewithdevesh.mp3`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch {}
    }, 6000);
    setStatusLine('Original Unmodified Audio Downloaded!');
  };

  return (
    <>
      {/* Background Interactive Fluid Canvas & Ambient Glow */}
      <WaterRippleCanvas />
      <AmbientGlow />

      <main className="app-shell">
        {/* Navigation Bar */}
        <GlassNavbar
          onOpenUpdates={() => setIsUpdatesModalOpen(true)}
          onOpenFeedback={() => setIsFeedbackModalOpen(true)}
        />

        {/* Source Mode Toggle */}
        <SourceToggle mode={sourceMode} onModeChange={setSourceMode} />

        {/* Audio Ingestion Panels */}
        {sourceMode === 'file' ? (
          <FileUploader
            onFileSelected={handleFileSelected}
            fileName={fileName}
            fileSize={fileSize}
          />
        ) : (
          <YouTubeInput
            onFetchStream={handleFetchYouTube}
            isLoading={isFetchingYt}
          />
        )}

        {/* Media Player Deck */}
        <PlayerDeck
          trackTitle={trackTitle}
          trackStatus={trackStatus}
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          isReady={!!audioBuffer && !isExporting}
          onPlayPause={handlePlayPause}
          onSkipBack={handleSkipBack}
          onSkipForward={handleSkipForward}
          onSeek={handleSeek}
          onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
        />

        {/* Progress Bar and Status Line */}
        <ProgressBar
          progress={exportProgress}
          visible={isExporting}
          statusLine={statusLine}
        />

        {/* 40 Presets Matrix */}
        <div className="glass preset-card-matrix" id="section-presets">
          <div className="section-title">
            <svg
              fill="none"
              stroke="var(--red)"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            40 Psychoacoustic &amp; Beat-Reactive Spatial Presets
          </div>

          <CategoryFilter
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />

          <PresetGrid
            activePreset={activePreset}
            activeCategory={activeCategory}
            onSelectPreset={handleSelectPreset}
          />
        </div>

        {/* Interactive 3D Cranial Space */}
        <CranialCanvas3D
          position={position}
          beatIntensity={beatIntensity}
          onPositionChange={handlePositionChange}
        />

        {/* Essential 8D Knobs */}
        <EssentialKnobs params={params} onChangeParam={handleParamChange} />

        {/* Operational User Guide */}
        <OperationalGuide />

        {/* Footer */}
        <Footer />
      </main>

      {/* Modals */}
      <DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        onExport={(format) => {
          setIsDownloadModalOpen(false);
          handleExport8D(format);
        }}
        onDownloadOriginal={() => {
          setIsDownloadModalOpen(false);
          handleDownloadOriginal();
        }}
      />

      <UpdatesModal
        isOpen={isUpdatesModalOpen}
        onClose={() => setIsUpdatesModalOpen(false)}
      />

      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
      />
    </>
  );
}
