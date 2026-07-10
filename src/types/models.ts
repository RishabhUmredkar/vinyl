// ─────────────────────────────────────────────────────────────
// Catalog types — sourced from GitHub (playlist.json), read-only
// ─────────────────────────────────────────────────────────────

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  durationSec: number;
  fileUrl: string;
  coverUrl: string | null;
  dateAdded: string; // ISO date
  lyrics: string | null;
}

export interface Catalog {
  version: number;
  updatedAt: string;
  songs: Song[];
}

// ─────────────────────────────────────────────────────────────
// User data types — stored locally (IndexedDB), read/write
// ─────────────────────────────────────────────────────────────

export type Theme = "dark" | "light";
export type RepeatMode = "off" | "one" | "all";

export interface UserPreferences {
  theme: Theme;
  volume: number; // 0–1
  playbackRate: number; // 1.0 default
  crossfadeSec: number; // 0 = off, future-ready
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string | null;
  songIds: string[]; // order = play order
  createdAt: string;
  updatedAt: string;
}

export interface QueueState {
  songIds: string[];
  currentIndex: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
}

export interface PlayHistoryEntry {
  songId: string;
  playedAt: string; // ISO datetime
}

export interface LastPlayed {
  songId: string | null;
  positionSec: number;
}

export interface UserProfile {
  id: string; // e.g. "adi"
  displayName: string;
  avatarColor: string; // hex, used by the profile switcher UI
  preferences: UserPreferences;
  playlists: Playlist[];
  favorites: string[]; // song ids
  recentlyPlayed: PlayHistoryEntry[]; // capped, most-recent-first
  playCounts: Record<string, number>; // songId -> count
  queue: QueueState;
  lastPlayed: LastPlayed;
}

// Convenience factory so every new profile starts in a valid, consistent shape
export function createEmptyProfile(id: string, displayName: string, avatarColor: string): UserProfile {
  return {
    id,
    displayName,
    avatarColor,
    preferences: {
      theme: "dark",
      volume: 0.8,
      playbackRate: 1,
      crossfadeSec: 0,
    },
    playlists: [],
    favorites: [],
    recentlyPlayed: [],
    playCounts: {},
    queue: {
      songIds: [],
      currentIndex: -1,
      shuffle: false,
      repeatMode: "off",
    },
    lastPlayed: {
      songId: null,
      positionSec: 0,
    },
  };
}