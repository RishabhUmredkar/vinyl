import type { Song, Playlist, UserProfile, QueueState, UserPreferences } from "../../types/models";

/**
 * Reads the shared song catalog. Read-only by design — the catalog is
 * owned by whatever holds the actual audio files (GitHub today, maybe
 * S3/R2/Firebase later). No user-specific data belongs here.
 */
export interface CatalogProvider {
  listSongs(): Promise<Song[]>;
  getStreamUrl(song: Song): string;
}

/**
 * Reads and writes everything specific to one local profile: playlists,
 * favorites, queue, history, preferences. Implemented today by
 * IndexedDBUserProvider. A future FirestoreUserProvider would implement
 * this exact same interface — nothing above this layer would need to change.
 */
export interface UserDataProvider {
  getProfile(userId: string): Promise<UserProfile | null>;
  createProfile(profile: UserProfile): Promise<void>;
  listProfiles(): Promise<UserProfile[]>;

  savePlaylist(userId: string, playlist: Playlist): Promise<void>;
  deletePlaylist(userId: string, playlistId: string): Promise<void>;

  saveQueue(userId: string, queue: QueueState): Promise<void>;

  toggleFavorite(userId: string, songId: string): Promise<void>;

  logPlay(userId: string, songId: string): Promise<void>;

  saveLastPlayed(userId: string, songId: string, positionSec: number): Promise<void>;

  savePreferences(userId: string, prefs: UserPreferences): Promise<void>;
}