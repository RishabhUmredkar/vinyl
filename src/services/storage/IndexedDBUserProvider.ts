import { openDB, type IDBPDatabase } from "idb";
import type {
  UserProfile,
  Playlist,
  QueueState,
  UserPreferences,
} from "../../types/models";
import type { UserDataProvider } from "./StorageProvider";

const DB_NAME = "vinyl-db";
const DB_VERSION = 1;
const STORE_NAME = "profiles";
const MAX_HISTORY = 100; // cap recentlyPlayed so it doesn't grow forever

/**
 * Stores all user-specific data (playlists, favorites, queue, history,
 * preferences) in the browser via IndexedDB. Data lives on this device
 * only — see the architecture doc for what that tradeoff means.
 *
 * Every profile is stored as one full UserProfile record, keyed by id.
 */
export class IndexedDBUserProvider implements UserDataProvider {
  private dbPromise: Promise<IDBPDatabase>;

  constructor() {
    this.dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      },
    });
  }

  private async getDb() {
    return this.dbPromise;
  }

  // ── Profiles ─────────────────────────────────────────────

  async getProfile(userId: string): Promise<UserProfile | null> {
    const db = await this.getDb();
    const profile = await db.get(STORE_NAME, userId);
    return profile ?? null;
  }

  async createProfile(profile: UserProfile): Promise<void> {
    const db = await this.getDb();
    const existing = await db.get(STORE_NAME, profile.id);
    if (existing) {
      throw new Error(`Profile "${profile.id}" already exists.`);
    }
    await db.put(STORE_NAME, profile);
  }

  async listProfiles(): Promise<UserProfile[]> {
    const db = await this.getDb();
    return db.getAll(STORE_NAME);
  }

  // ── Internal helper: read-modify-write on one profile ──────

  private async updateProfile(
    userId: string,
    mutate: (profile: UserProfile) => void
  ): Promise<void> {
    const db = await this.getDb();
    const profile = await db.get(STORE_NAME, userId);
    if (!profile) {
      throw new Error(`Profile "${userId}" not found.`);
    }
    mutate(profile);
    await db.put(STORE_NAME, profile);
  }

  // ── Playlists ────────────────────────────────────────────

  async savePlaylist(userId: string, playlist: Playlist): Promise<void> {
    await this.updateProfile(userId, (profile) => {
      const index = profile.playlists.findIndex((p) => p.id === playlist.id);
      const updated = { ...playlist, updatedAt: new Date().toISOString() };
      if (index === -1) {
        profile.playlists.push(updated);
      } else {
        profile.playlists[index] = updated;
      }
    });
  }

  async deletePlaylist(userId: string, playlistId: string): Promise<void> {
    await this.updateProfile(userId, (profile) => {
      profile.playlists = profile.playlists.filter((p) => p.id !== playlistId);
    });
  }

  // ── Queue ────────────────────────────────────────────────

  async saveQueue(userId: string, queue: QueueState): Promise<void> {
    await this.updateProfile(userId, (profile) => {
      profile.queue = queue;
    });
  }

  // ── Favorites ────────────────────────────────────────────

  async toggleFavorite(userId: string, songId: string): Promise<void> {
    await this.updateProfile(userId, (profile) => {
      const idx = profile.favorites.indexOf(songId);
      if (idx === -1) {
        profile.favorites.push(songId);
      } else {
        profile.favorites.splice(idx, 1);
      }
    });
  }

  // ── History / play counts ───────────────────────────────

  async logPlay(userId: string, songId: string): Promise<void> {
    await this.updateProfile(userId, (profile) => {
      profile.playCounts[songId] = (profile.playCounts[songId] ?? 0) + 1;

      profile.recentlyPlayed.unshift({
        songId,
        playedAt: new Date().toISOString(),
      });
      if (profile.recentlyPlayed.length > MAX_HISTORY) {
        profile.recentlyPlayed = profile.recentlyPlayed.slice(0, MAX_HISTORY);
      }
    });
  }

  async saveLastPlayed(
    userId: string,
    songId: string,
    positionSec: number
  ): Promise<void> {
    await this.updateProfile(userId, (profile) => {
      profile.lastPlayed = { songId, positionSec };
    });
  }

  // ── Preferences ──────────────────────────────────────────

  async savePreferences(
    userId: string,
    prefs: UserPreferences
  ): Promise<void> {
    await this.updateProfile(userId, (profile) => {
      profile.preferences = prefs;
    });
  }
}