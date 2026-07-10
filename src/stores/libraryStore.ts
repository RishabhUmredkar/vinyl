import { create } from "zustand";
import type { Song } from "../types/models";
import { catalogProvider } from "../services/storage";

interface LibraryState {
  songs: Song[];
  loading: boolean;
  error: string | null;
  loadCatalog: () => Promise<void>;
  getSongById: (id: string) => Song | undefined;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  songs: [],
  loading: false,
  error: null,

  loadCatalog: async () => {
    set({ loading: true, error: null });
    try {
      const songs = await catalogProvider.listSongs();
      set({ songs, loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to load catalog.",
        loading: false,
      });
    }
  },

  getSongById: (id: string) => get().songs.find((s) => s.id === id),
}));