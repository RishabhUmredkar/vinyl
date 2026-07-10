import { create } from "zustand";
import type { RepeatMode } from "../types/models";
import { userDataProvider } from "../services/storage";
import { useProfileStore } from "./profileStore";

interface QueueState {
  songIds: string[];
  currentIndex: number;
  shuffle: boolean;
  repeatMode: RepeatMode;

  /** Loads the queue from the given profile (call on profile switch). */
  loadFromProfile: (songIds: string[], currentIndex: number, shuffle: boolean, repeatMode: RepeatMode) => void;

  setQueue: (songIds: string[], startIndex?: number) => Promise<void>;
  addToQueue: (songId: string) => Promise<void>;
  playNext: (songId: string) => Promise<void>; // insert right after current
  removeFromQueue: (songId: string) => Promise<void>;
  reorderQueue: (orderedSongIds: string[]) => Promise<void>;
  clearQueue: () => Promise<void>;
  goToIndex: (index: number) => Promise<void>;
  advance: () => Promise<string | null>; // returns next songId or null
  goBack: () => Promise<string | null>;
  toggleShuffle: () => Promise<void>;
  cycleRepeatMode: () => Promise<void>;
}

async function persist(state: Pick<QueueState, "songIds" | "currentIndex" | "shuffle" | "repeatMode">) {
  const profile = useProfileStore.getState().currentProfile;
  if (!profile) return;
  await userDataProvider.saveQueue(profile.id, {
    songIds: state.songIds,
    currentIndex: state.currentIndex,
    shuffle: state.shuffle,
    repeatMode: state.repeatMode,
  });
}

export const useQueueStore = create<QueueState>((set, get) => ({
  songIds: [],
  currentIndex: -1,
  shuffle: false,
  repeatMode: "off",

  loadFromProfile: (songIds, currentIndex, shuffle, repeatMode) => {
    set({ songIds, currentIndex, shuffle, repeatMode });
  },

  setQueue: async (songIds, startIndex = 0) => {
    set({ songIds, currentIndex: startIndex });
    await persist(get());
  },

  addToQueue: async (songId) => {
    const songIds = [...get().songIds, songId];
    set({ songIds });
    await persist(get());
  },

  playNext: async (songId) => {
    const { songIds, currentIndex } = get();
    const insertAt = currentIndex + 1;
    const updated = [...songIds.slice(0, insertAt), songId, ...songIds.slice(insertAt)];
    set({ songIds: updated });
    await persist(get());
  },

  removeFromQueue: async (songId) => {
    const { songIds, currentIndex } = get();
    const removeIndex = songIds.indexOf(songId);
    if (removeIndex === -1) return;
    const updated = songIds.filter((id) => id !== songId);
    const newIndex = removeIndex < currentIndex ? currentIndex - 1 : currentIndex;
    set({ songIds: updated, currentIndex: Math.min(newIndex, updated.length - 1) });
    await persist(get());
  },

  reorderQueue: async (orderedSongIds) => {
    const currentId = get().songIds[get().currentIndex];
    const newIndex = orderedSongIds.indexOf(currentId);
    set({ songIds: orderedSongIds, currentIndex: newIndex });
    await persist(get());
  },

  clearQueue: async () => {
    set({ songIds: [], currentIndex: -1 });
    await persist(get());
  },

  goToIndex: async (index) => {
    const { songIds } = get();
    if (index < 0 || index >= songIds.length) return;
    set({ currentIndex: index });
    await persist(get());
  },

  advance: async () => {
    const { songIds, currentIndex, shuffle, repeatMode } = get();
    if (songIds.length === 0) return null;

    if (repeatMode === "one") {
      await persist(get());
      return songIds[currentIndex] ?? null;
    }

    let nextIndex: number;
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * songIds.length);
    } else {
      nextIndex = currentIndex + 1;
      if (nextIndex >= songIds.length) {
        if (repeatMode === "all") {
          nextIndex = 0;
        } else {
          return null; // end of queue
        }
      }
    }
    set({ currentIndex: nextIndex });
    await persist(get());
    return songIds[nextIndex] ?? null;
  },

  goBack: async () => {
    const { songIds, currentIndex } = get();
    const prevIndex = Math.max(0, currentIndex - 1);
    set({ currentIndex: prevIndex });
    await persist(get());
    return songIds[prevIndex] ?? null;
  },

  toggleShuffle: async () => {
    set({ shuffle: !get().shuffle });
    await persist(get());
  },

  cycleRepeatMode: async () => {
    const order: RepeatMode[] = ["off", "all", "one"];
    const next = order[(order.indexOf(get().repeatMode) + 1) % order.length];
    set({ repeatMode: next });
    await persist(get());
  },
}));