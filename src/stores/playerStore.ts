import { create } from "zustand";

interface PlayerState {
  currentSongId: string | null;
  isPlaying: boolean;
  currentTimeSec: number;
  durationSec: number;
  volume: number;
  playbackRate: number;

  setCurrentSong: (songId: string | null) => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (sec: number) => void;
  setDuration: (sec: number) => void;
  setVolume: (v: number) => void;
  setPlaybackRate: (rate: number) => void;
}

// Note: this store only holds *state* — it doesn't touch the actual
// <audio> element. Step 5 (AudioEngine) will read/write this store as
// the bridge between real playback and the UI.
export const usePlayerStore = create<PlayerState>((set) => ({
  currentSongId: null,
  isPlaying: false,
  currentTimeSec: 0,
  durationSec: 0,
  volume: 0.8,
  playbackRate: 1,

  setCurrentSong: (songId) => set({ currentSongId: songId }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (sec) => set({ currentTimeSec: sec }),
  setDuration: (sec) => set({ durationSec: sec }),
  setVolume: (v) => set({ volume: v }),
  setPlaybackRate: (rate) => set({ playbackRate: rate }),
}));