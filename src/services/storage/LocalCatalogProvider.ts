import type { Song, Catalog } from "../../types/models";
import type { CatalogProvider } from "./StorageProvider";

/**
 * Reads the song catalog from playlist.json inside this project's own
 * public/ folder, and resolves song file URLs relative to it too.
 * Everything — code, songs, and the catalog — ships together in one
 * deploy. No external repo, no CORS concerns.
 */
export class LocalCatalogProvider implements CatalogProvider {
  private cache: Song[] | null = null;

  async listSongs(): Promise<Song[]> {
    if (this.cache) return this.cache;

    // import.meta.env.BASE_URL matches whatever "base" is set to in
    // vite.config.ts (e.g. "/vinyl/" in production, "/" in dev), so this
    // works correctly both locally and once deployed to GitHub Pages.
    const url = `${import.meta.env.BASE_URL}playlist.json`;

    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(
        `Failed to load playlist.json (${res.status}). Make sure it exists at public/playlist.json.`
      );
    }

    const data = (await res.json()) as Catalog;

    if (!Array.isArray(data.songs)) {
      throw new Error("playlist.json is malformed: expected a 'songs' array.");
    }

    this.cache = data.songs;
    return this.cache;
  }

  getStreamUrl(song: Song): string {
    // song.fileUrl is a relative path like "songs/Believer.mp3" — resolve
    // it against the app's base URL so it works in both dev and prod.
    return `${import.meta.env.BASE_URL}${song.fileUrl}`;
  }

  invalidateCache(): void {
    this.cache = null;
  }
}