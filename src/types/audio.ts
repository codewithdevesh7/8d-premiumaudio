export type PresetCategory = 'ALL' | 'MAGIC' | 'PARTY' | 'SAD' | 'JOY' | 'CHILL' | 'ASTRAL' | 'ASMR';

export interface SpatialCoordinates {
  x: number;
  y: number;
  z: number;
}

export interface Preset {
  id: string;
  cat: PresetCategory;
  name: string;
  desc: string;
  speed: number;
  reverb: number;
  muffle: number;
  radius: number;
  calc: (
    time: number,
    radius: number,
    currentPos: SpatialCoordinates,
    beatIntensity: number
  ) => SpatialCoordinates;
}

export type ExportFormat = 'mp3-128' | 'mp3-320' | 'wav';

export interface AudioEngineParams {
  speed: number;
  radius: number;
  reverb: number;
  muffle: number;
  playbackRate: number;
  elevation: number;
}

export interface CategoryInfo {
  id: PresetCategory;
  name: string;
  count: number;
  icon: string;
}
