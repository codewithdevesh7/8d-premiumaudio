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
import {
  trackAudioUpload,
  trackDemoSelect,
  trackPresetSelect,
  trackPlayback,
  trackAudioExport,
  trackParamAdjustment,
} from '@/lib/analytics/gtag';

import { WaterRippleCanvas } from '@/components/Background/WaterRippleCanvas';
import { AmbientGlow } from '@/components/Background/AmbientGlow';
import { GlassNavbar } from '@/components/Navigation/GlassNavbar';
import { FileUploader, DemoTrack } from '@/components/Ingestion/FileUploader';
import { PlayerDeck } from '@/components/Player/PlayerDeck';
import { ProgressBar } from '@/components/Player/ProgressBar';
import { CategoryFilter } from '@/components/Presets/CategoryFilter';
import { PresetGrid } from '@/components/Presets/PresetGrid';
import { CranialCanvas3D } from '@/components/Cranial/CranialCanvas3D';
import { EssentialKnobs } from '@/components/Controls/EssentialKnobs';
import { OperationalGuide } from '@/components/Guide/OperationalGuide';
import { AdSlot } from '@/components/Ads/AdSlot';
import { DownloadModal } from '@/components/Modals/DownloadModal';
import { UpdatesModal } from '@/components/Modals/UpdatesModal';
import { FeedbackModal } from '@/components/Modals/FeedbackModal';
import { Footer } from '@/components/Footer/Footer';

export default function HomePage() {
  // Audio Engine Instance Singleton
  const engineRef = useRef<SpatialAudioEngine | null>(null);

  // Audio Ingestion State
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [rawFileBlob, setRawFileBlob] = useState<Blob | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [trackTitle, setTrackTitle] = useState('No Audio Loaded');
  const [trackStatus, setTrackStatus] = useState('Standby // Ready for 8D Spatialization');
  const [statusLine, setStatusLine] = useState(
    'Drop an audio file or select a studio demo track to activate the 8D engine'
  );
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);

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

  // Sync ref to latest state for 60fps loop
  const paramsRef = useRef(params);
  const positionRef = useRef(position);
  const activePresetRef = useRef(activePreset);
  const isPlayingRef = useRef(isPlaying);
  const audioBufferRef = useRef(audioBuffer);

  useEffect(() => {
    paramsRef.current = params;
    positionRef.current = position;
    activePresetRef.current = activePreset;
    isPlayingRef.current = isPlaying;
    audioBufferRef.current = audioBuffer;
  }, [params, position, activePreset, isPlaying, audioBuffer]);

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
      trackPlayback('pause');
      stopAudio();
    } else {
      trackPlayback('play');
      if (pauseTimeRef.current >= audioBuffer.duration) {
        pauseTimeRef.current = 0;
      }
      startAudio(pauseTimeRef.current);
    }
  }, [audioBuffer, isPlaying, startAudio, stopAudio]);

  // Skip Backwards (-10s)
  const handleSkipBack = useCallback(() => {
    if (!audioBuffer) return;
    trackPlayback('skip_back');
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
    trackPlayback('skip_forward');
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
      trackPlayback('seek');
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
      const title = file.name.replace(/\.[^/.]+$/, '');
      setTrackTitle(title);
      setTrackStatus('Local Audio Master // Zero-Distortion Decoded');
      setStatusLine('Decoding audio buffer with anti-clipping headroom...');

      trackAudioUpload(file.name, file.size, file.type || 'audio/unknown');

      const engine = getEngine();
      const arrBuffer = await file.arrayBuffer();
      const decoded = await engine.decodeAudio(arrBuffer);

      setAudioBuffer(decoded);
      setDuration(decoded.duration);
      setCurrentTime(0);
      pauseTimeRef.current = 0;

      setStatusLine(
        `Ready! "${title}" (${Math.round(decoded.duration)}s) • Choose an 8D preset or start playback`
      );
    } catch (err) {
      console.error('Audio decode error:', err);
      setStatusLine('Error decoding audio file. Please try standard MP3/WAV/FLAC audio.');
    }
  };

  // Studio Demo Track Selection Handler
  const handleSelectDemoTrack = async (demo: DemoTrack) => {
    try {
      stopAudio();
      setIsLoadingDemo(true);
      setStatusLine(`Loading studio sample: "${demo.title}"...`);
      setTrackTitle(demo.title);
      setTrackStatus(`${demo.author} // Buffering audio stream...`);

      trackDemoSelect(demo.title);

      const response = await fetch(demo.url);
      if (!response.ok) throw new Error(`Could not fetch demo track (${response.status})`);

      const blob = await response.blob();
      setRawFileBlob(blob);
      setFileName(`${demo.title}.mp3`);
      setFileSize(blob.size);

      const engine = getEngine();
      const arrBuffer = await blob.arrayBuffer();
      const decoded = await engine.decodeAudio(arrBuffer);

      setAudioBuffer(decoded);
      setDuration(decoded.duration);
      setCurrentTime(0);
      pauseTimeRef.current = 0;
      setTrackTitle(demo.title);
      setTrackStatus(`${demo.author} // 8D Psychoacoustic Spatial Matrix Ready`);
      setStatusLine(
        `Ready! "${demo.title}" (${Math.round(decoded.duration)}s) • Click Play or select an 8D preset`
      );
    } catch (err) {
      console.error('Demo loading error:', err);
      setStatusLine('Failed to load demo track. Please select another track or drop a local file.');
    } finally {
      setIsLoadingDemo(false);
    }
  };

  // Preset Selection
  const handleSelectPreset = useCallback((preset: Preset) => {
    setActivePreset(preset);
    trackPresetSelect(preset.id, preset.cat);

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
  }, [getEngine]);

  // Knobs change handler
  const handleParamChange = useCallback((key: keyof AudioEngineParams, value: number) => {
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
    trackParamAdjustment(key, value);
  }, [getEngine]);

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

  // Main Animation / Physics & Real-time Spatial Update Loop (60 FPS)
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
        clockRef.current += (curParams.speed + currentBeat * 0.08) * 0.05;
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

      // 3. Update Web Audio Panner and Skull Filters
      engine.updateSpatialPosition(
        positionRef.current,
        curParams.muffle
      );

      // 4. Update Time Scrubber & Auto-Loop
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
      `Rendering offline 8D spatial master [Format: ${format.toUpperCase()}]...`
    );

    trackAudioExport(format, activePreset.id, trackTitle);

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

      setStatusLine(`Encoding audio stream into ${format.toUpperCase()}...`);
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
      const baseName = sanitizeFilename(trackTitle || '8d_master');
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
        `Download Complete! ${sizeMB} MB • Pure Studio 8D Master (${fileExt.toUpperCase()})`
      );
    } catch (err: unknown) {
      console.error('Export error:', err);
      setIsExporting(false);
      setExportProgress(0);
      const msg = err instanceof Error ? err.message : 'Unknown export error';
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

        {/* Top Header Leaderboard Ad Slot */}
        <AdSlot placement="top-banner" />

        {/* Audio Ingestion & Instant Demo Hub */}
        <FileUploader
          onFileSelected={handleFileSelected}
          onSelectDemoTrack={handleSelectDemoTrack}
          fileName={fileName}
          fileSize={fileSize}
          isLoadingDemo={isLoadingDemo}
        />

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

        {/* In-Content Native Ad Placement */}
        <AdSlot placement="in-content" />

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

        {/* Bottom Banner Ad Placement */}
        <AdSlot placement="footer-banner" />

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
