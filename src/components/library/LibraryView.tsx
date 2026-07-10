import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, Music2 } from "lucide-react";
import { useLibraryStore } from "../../stores/libraryStore";
import { usePlayerStore } from "../../stores/playerStore";
import { useProfileStore } from "../../stores/profileStore";
import { audioEngine } from "../../services/AudioEngine";
import { userDataProvider } from "../../services/storage";
import type { Song } from "../../types/models";
import { SearchBar } from "./SearchBar";
import { AddToPlaylistMenu } from "../playlists/AddToPlaylistMenu";

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function SongRow({ song }: { song: Song }) {
  const currentSongId = usePlayerStore((s) => s.currentSongId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const refreshCurrentProfile = useProfileStore((s) => s.refreshCurrentProfile);

  const isCurrent = currentSongId === song.id;
  const isFavorite = currentProfile?.favorites.includes(song.id) ?? false;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentProfile) return;
    await userDataProvider.toggleFavorite(currentProfile.id, song.id);
    await refreshCurrentProfile();
  };

  return (
    <li
      onClick={() => void audioEngine.loadAndPlay(song.id)}
      className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer active:bg-zinc-800/60 ${
        isCurrent ? "bg-amber-400/10" : ""
      }`}
    >
      <div className="w-11 h-11 rounded bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
        {song.coverUrl ? (
          <img
            src={song.coverUrl}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <Music2 size={18} className="text-zinc-500" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm truncate ${
            isCurrent ? "text-amber-400" : "text-zinc-100"
          }`}
        >
          {song.title}
        </p>
        <p className="text-xs text-zinc-400 truncate">
          {song.artist} · {song.album}
        </p>
      </div>

      {isCurrent && isPlaying && (
        <span className="text-[10px] text-amber-400 font-mono shrink-0">
          ▶ playing
        </span>
      )}

      <AddToPlaylistMenu songId={song.id} />

      <button
        onClick={handleToggleFavorite}
        aria-label="Toggle favorite"
        className={
          isFavorite
            ? "text-amber-400 shrink-0 p-1"
            : "text-zinc-600 shrink-0 p-1"
        }
      >
        <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
      </button>

      <span className="text-xs text-zinc-500 font-mono w-10 text-right shrink-0">
        {formatDuration(song.durationSec)}
      </span>
    </li>
  );
}

export function LibraryView({ autoFocusSearch }: { autoFocusSearch?: boolean }) {
  const songs = useLibraryStore((s) => s.songs);
  const loading = useLibraryStore((s) => s.loading);
  const error = useLibraryStore((s) => s.error);
  const loadCatalog = useLibraryStore((s) => s.loadCatalog);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    if (autoFocusSearch) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [autoFocusSearch]);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return songs;
    return songs.filter(
      (song) =>
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.album.toLowerCase().includes(q)
    );
  }, [songs, query]);

  if (loading) return <p className="p-4 text-zinc-400">Loading library…</p>;
  if (error) return <p className="p-4 text-red-400">{error}</p>;

  return (
    <div className="p-4 pb-4">
      <h1 className="text-xl font-bold text-zinc-100 mb-4">All Songs</h1>
      <SearchBar
        value={query}
        onChange={setQuery}
        inputRef={inputRef}
      />
      {filteredSongs.length === 0 ? (
        <p className="text-sm text-zinc-500 py-8 text-center">
          No songs match "{query}".
        </p>
      ) : (
        <ul className="space-y-1">
          {filteredSongs.map((song) => (
            <SongRow key={song.id} song={song} />
          ))}
        </ul>
      )}
    </div>
  );
}
