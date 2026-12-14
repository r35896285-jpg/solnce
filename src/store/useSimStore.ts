import { create } from 'zustand';
import type { ScaleMode } from '@/types/body';

/** Скорость симуляции — сутки симуляции в секунду реального времени. */
export const SPEED_PRESETS = [
  { label: 'Реальное время', daysPerSec: 1 / 86_400 },
  { label: '1 ч/с', daysPerSec: 1 / 24 },
  { label: '1 сут/с', daysPerSec: 1 },
  { label: '10 сут/с', daysPerSec: 10 },
  { label: '30 сут/с', daysPerSec: 30 },
  { label: '1 год/с', daysPerSec: 365.25 },
] as const;

interface SimState {
  playing: boolean;
  speedIndex: number;
  scaleMode: ScaleMode;
  showOrbits: boolean;
  showLabels: boolean;
  selectedId: string | null;
  focusReady: boolean;
  autoRotate: boolean;
  toggleAutoRotate: () => void;
  quality: "low" | "high";
  setQuality: (v: "low" | "high") => void;
  setFocusReady: (v:boolean) => void;
  setPlaying: (v: boolean) => void;
  setSpeedIndex: (i: number) => void;
  setScaleMode: (m: ScaleMode) => void;
  toggleOrbits: () => void;
  toggleLabels: () => void;
  select: (id: string | null) => void;
}

export const useSimStore = create<SimState>((set) => ({
  playing: true,
  speedIndex: 0,
  scaleMode: 'overview',
  showOrbits: true,
  showLabels: true,
  selectedId: null,
  focusReady: false,
  autoRotate: false,
  toggleAutoRotate: () => set(s=>({autoRotate:!s.autoRotate})),
  quality: "high",
  setQuality: (quality) => set({quality}),
  setFocusReady: (focusReady) => set({focusReady}),
  setPlaying: (playing) => set({ playing }),
  setSpeedIndex: (speedIndex) => set({ speedIndex }),
  setScaleMode: (scaleMode) => set({ scaleMode }),
  toggleOrbits: () => set((s) => ({ showOrbits: !s.showOrbits })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  select: (selectedId) => set((s) => s.selectedId===selectedId?s:{ selectedId, focusReady:false }),
}));
