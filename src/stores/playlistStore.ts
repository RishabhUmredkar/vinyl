import { create } from "zustand";
import type { Playlist } from "../types/models";
import { userDataProvider } from "../services/storage";
import { useProfileStore } from "./profileStore";

function newId(): string {
  return crypto.randomUUID();
}

interface PlaylistState {
  creating: boolean;
  error: string | null;

  createPlaylist: (name: string, description?: string) => Promise<string | null>;
  renamePlaylist: (playlistId: string, newName: string) => Promise<void>;
  deletePlaylist: (playlistId: string) => Promise<void>;
  addSongToPlaylist: (playlistId: string, songId: string) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, songId: string) => Promise<void>;
  reorderPlaylistSongs: (playlistId: string, orderedSongIds: string[]) => Promise<void>;
  setPlaylistCover: (playlistId: string, coverUrl: string | null) => Promise<void>;
}

/** Helper: get the current user id, or throw a clear error if nobody's logged in. */
function requireCurrentUserId(): string {
  const profile = useProfileStore.getState().currentProfile;
  if (!profile) throw new Error("No active profile — switch to a profile first.");
  return profile.id;
}

/** Helper: find a playlist by id on the current profile, or throw. */
function requirePlaylist(playlistId: string): Playlist {
  const profile = useProfileStore.getState().currentProfile;
  const playlist = profile?.playlists.find((p) => p.id === playlistId);
  if (!playlist) throw new Error(`Playlist "${playlistId}" not found.`);
  return playlist;
}

export const usePlaylistStore = create<PlaylistState>((set) => ({
  creating: false,
  error: null,

createPlaylist: async (name: string, description = "") => {
  set({ creating: true, error: null });
  try {
    const userId = requireCurrentUserId();
    const now = new Date().toISOString();
    const playlist: Playlist = {
      id: newId(),
      name,
      description,
      coverUrl: null,
      songIds: [],
      createdAt: now,
      updatedAt: now,
    };
    await userDataProvider.savePlaylist(userId, playlist);
    await useProfileStore.getState().refreshCurrentProfile();
    set({ creating: false });
    return playlist.id;
  } catch (err) {
    set({ error: err instanceof Error ? err.message : "Failed to create playlist.", creating: false });
    return null;
  }
},
  renamePlaylist: async (playlistId: string, newName: string) => {
    const userId = requireCurrentUserId();
    const playlist = requirePlaylist(playlistId);
    await userDataProvider.savePlaylist(userId, { ...playlist, name: newName });
    await useProfileStore.getState().refreshCurrentProfile();
  },

  deletePlaylist: async (playlistId: string) => {
    const userId = requireCurrentUserId();
    await userDataProvider.deletePlaylist(userId, playlistId);
    await useProfileStore.getState().refreshCurrentProfile();
  },

  addSongToPlaylist: async (playlistId: string, songId: string) => {
    const userId = requireCurrentUserId();
    const playlist = requirePlaylist(playlistId);
    if (playlist.songIds.includes(songId)) return; // no duplicates
    await userDataProvider.savePlaylist(userId, {
      ...playlist,
      songIds: [...playlist.songIds, songId],
    });
    await useProfileStore.getState().refreshCurrentProfile();
  },

  removeSongFromPlaylist: async (playlistId: string, songId: string) => {
    const userId = requireCurrentUserId();
    const playlist = requirePlaylist(playlistId);
    await userDataProvider.savePlaylist(userId, {
      ...playlist,
      songIds: playlist.songIds.filter((id) => id !== songId),
    });
    await useProfileStore.getState().refreshCurrentProfile();
  },

  reorderPlaylistSongs: async (playlistId: string, orderedSongIds: string[]) => {
    const userId = requireCurrentUserId();
    const playlist = requirePlaylist(playlistId);
    await userDataProvider.savePlaylist(userId, { ...playlist, songIds: orderedSongIds });
    await useProfileStore.getState().refreshCurrentProfile();
  },

  setPlaylistCover: async (playlistId: string, coverUrl: string | null) => {
    const userId = requireCurrentUserId();
    const playlist = requirePlaylist(playlistId);
    await userDataProvider.savePlaylist(userId, { ...playlist, coverUrl });
    await useProfileStore.getState().refreshCurrentProfile();
  },
}));