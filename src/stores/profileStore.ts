import { create } from "zustand";
import type { UserProfile } from "../types/models";
import { createEmptyProfile } from "../types/models";
import { userDataProvider } from "../services/storage";
import { useQueueStore } from "./queueStore";

const LAST_ACTIVE_KEY = "vinyl:lastActiveProfileId";

interface ProfileState {
  currentProfile: UserProfile | null;
  profiles: UserProfile[];
  loading: boolean;
  error: string | null;

  loadProfiles: () => Promise<void>;
  switchProfile: (userId: string) => Promise<void>;
  createProfile: (id: string, displayName: string, avatarColor: string) => Promise<void>;
  /** Re-reads the current profile from storage — call after any write
   * made through IndexedDBUserProvider so the UI reflects the latest data. */
  refreshCurrentProfile: () => Promise<void>;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  currentProfile: null,
  profiles: [],
  loading: false,
  error: null,

  loadProfiles: async () => {
    set({ loading: true, error: null });
    try {
      const profiles = await userDataProvider.listProfiles();
      set({ profiles, loading: false });

      // Auto-resume the last active profile on this device, if any.
      const lastActiveId = localStorage.getItem(LAST_ACTIVE_KEY);
      if (lastActiveId && profiles.some((p) => p.id === lastActiveId)) {
        await get().switchProfile(lastActiveId);
      }
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to load profiles.",
        loading: false,
      });
    }
  },

  switchProfile: async (userId: string) => {
    const profile = await userDataProvider.getProfile(userId);
    if (!profile) {
      set({ error: `Profile "${userId}" not found.` });
      return;
    }
    localStorage.setItem(LAST_ACTIVE_KEY, userId);
    set({ currentProfile: profile });
    // Restore this profile's queue state into the live queue store.
    const { songIds, currentIndex, shuffle, repeatMode } = profile.queue;
    useQueueStore.getState().loadFromProfile(songIds, currentIndex, shuffle, repeatMode);
  },

  createProfile: async (id: string, displayName: string, avatarColor: string) => {
    const profile = createEmptyProfile(id, displayName, avatarColor);
    await userDataProvider.createProfile(profile);
    const profiles = await userDataProvider.listProfiles();
    set({ profiles });
  },

  refreshCurrentProfile: async () => {
    const current = get().currentProfile;
    if (!current) return;
    const profile = await userDataProvider.getProfile(current.id);
    if (profile) set({ currentProfile: profile });
  },
}));