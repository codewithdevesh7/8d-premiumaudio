'use client';

import React from 'react';
import { AudioEngineParams } from '@/types/audio';

interface EssentialKnobsProps {
  params: AudioEngineParams;
  onChangeParam: (key: keyof AudioEngineParams, value: number) => void;
}

export const EssentialKnobs = React.memo(function EssentialKnobs({
  params,
  onChangeParam,
}: EssentialKnobsProps) {
  return (
    <div className="glass essential-controls transition-all duration-300">
      <div className="param-group group transition-all duration-200 p-2 rounded-xl hover:bg-red-950/20">
        <label className="param-label cursor-pointer" htmlFor="param-speed">
          <span className="group-hover:text-zinc-200 transition-colors">
            Orbit Velocity (Speed)
          </span>
          <span
            className="metric group-hover:scale-105 group-hover:text-red-300 transition-all duration-200"
            id="val-speed"
          >
            {params.speed.toFixed(2)}x
          </span>
        </label>
        <input
          type="range"
          id="param-speed"
          min="0.02"
          max="0.4"
          step="0.005"
          value={params.speed}
          className="transition-all duration-150"
          onChange={(e) => onChangeParam('speed', parseFloat(e.target.value))}
        />
      </div>

      <div className="param-group group transition-all duration-200 p-2 rounded-xl hover:bg-red-950/20">
        <label className="param-label cursor-pointer" htmlFor="param-radius">
          <span className="group-hover:text-zinc-200 transition-colors">
            Orbit Radius (Distance)
          </span>
          <span
            className="metric group-hover:scale-105 group-hover:text-red-300 transition-all duration-200"
            id="val-radius"
          >
            {params.radius.toFixed(1)}m
          </span>
        </label>
        <input
          type="range"
          id="param-radius"
          min="1.0"
          max="4.5"
          step="0.1"
          value={params.radius}
          className="transition-all duration-150"
          onChange={(e) => onChangeParam('radius', parseFloat(e.target.value))}
        />
      </div>

      <div className="param-group group transition-all duration-200 p-2 rounded-xl hover:bg-red-950/20">
        <label className="param-label cursor-pointer" htmlFor="param-reverb">
          <span className="group-hover:text-zinc-200 transition-colors">
            Acoustic Room (Reverb)
          </span>
          <span
            className="metric group-hover:scale-105 group-hover:text-red-300 transition-all duration-200"
            id="val-reverb"
          >
            {Math.round(params.reverb * 100)}%
          </span>
        </label>
        <input
          type="range"
          id="param-reverb"
          min="0"
          max="0.6"
          step="0.01"
          value={params.reverb}
          className="transition-all duration-150"
          onChange={(e) => onChangeParam('reverb', parseFloat(e.target.value))}
        />
      </div>

      <div className="param-group group transition-all duration-200 p-2 rounded-xl hover:bg-red-950/20">
        <label className="param-label cursor-pointer" htmlFor="param-muffle">
          <span className="group-hover:text-zinc-200 transition-colors">
            Head Shadow Damping
          </span>
          <span
            className="metric group-hover:scale-105 group-hover:text-red-300 transition-all duration-200"
            id="val-muffle"
          >
            {Math.round(params.muffle * 100)}%
          </span>
        </label>
        <input
          type="range"
          id="param-muffle"
          min="0"
          max="1"
          step="0.05"
          value={params.muffle}
          className="transition-all duration-150"
          onChange={(e) => onChangeParam('muffle', parseFloat(e.target.value))}
        />
      </div>

      <div className="param-group group transition-all duration-200 p-2 rounded-xl hover:bg-red-950/20">
        <label className="param-label cursor-pointer" htmlFor="param-playback">
          <span className="group-hover:text-zinc-200 transition-colors">
            Playback Speed (Slowed)
          </span>
          <span
            className="metric group-hover:scale-105 group-hover:text-red-300 transition-all duration-200"
            id="val-playback"
          >
            {params.playbackRate.toFixed(2)}x
          </span>
        </label>
        <input
          type="range"
          id="param-playback"
          min="0.75"
          max="1.25"
          step="0.01"
          value={params.playbackRate}
          className="transition-all duration-150"
          onChange={(e) =>
            onChangeParam('playbackRate', parseFloat(e.target.value))
          }
        />
      </div>

      <div className="param-group group transition-all duration-200 p-2 rounded-xl hover:bg-red-950/20">
        <label className="param-label cursor-pointer" htmlFor="param-elev">
          <span className="group-hover:text-zinc-200 transition-colors">
            Crown Elevation (Height)
          </span>
          <span
            className="metric group-hover:scale-105 group-hover:text-red-300 transition-all duration-200"
            id="val-elev"
          >
            {params.elevation.toFixed(1)}m
          </span>
        </label>
        <input
          type="range"
          id="param-elev"
          min="-2.5"
          max="2.5"
          step="0.1"
          value={params.elevation}
          className="transition-all duration-150"
          onChange={(e) =>
            onChangeParam('elevation', parseFloat(e.target.value))
          }
        />
      </div>
    </div>
  );
});
