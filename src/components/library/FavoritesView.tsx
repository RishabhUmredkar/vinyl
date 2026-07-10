import { Music2, Heart } from "lucide-react";
import { useProfileStore } from "../../stores/profileStore";
import { useLibraryStore } from "../../stores/libraryStore";
import { usePlayerStore } from "../../stores/playerStore";
import { useUIStore } from "../../stores/uiStore";
import { audioEngine } from "../../services/AudioEngine";
import type { Song } from "../../types/models";

function FavoriteRow({ song }: { song: Song }) {
  const currentSongId = usePlayerStore((s) => s.currentSongId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isCurrent = currentSongId === song.id;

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
        <p className="text-xs text-zinc-400 truncate">{song.artist}</p>
      </div>
      {isCurrent && isPlaying && (
        <span className="text-[10px] text-amber-400 font-mono shrink-0">
          ▶ playing
        </span>
      )}
      <Heart size={16} className="text-amber-400 shrink-0" fill="currentColor" />
    </li>
  );
}

export function FavoritesView() {
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const getSongById = useLibraryStore((s) => s.getSongById);
  const setView = useUIStore((s) => s.setView);

  const favorites = (currentProfile?.favorites ?? [])
    .map((id) => getSongById(id))
    .filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <div className="p-4 pb-4">
      <div className="flex items-center gap-1 mb-4">
        <button
          onClick={() => setView({ type: "songs" })}
          className="w-10 h-10 flex items-center justify-center -ml-2 text-zinc-400"
          aria-label="Back"
        >
          ←
        </button>
        <h1 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
          <Heart size={20} className="text-amber-400" fill="currentColor" />
          Favorites
        </h1>
      </div>

      {favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-zinc-500 gap-3">
          <Heart size={32} />
          <p className="text-sm">No favorites yet</p>
          <p className="text-xs text-zinc-600">
            Tap the heart on any song to add it here
          </p>
        </div>
      ) : (
        <ul className="space-y-1">
          {favorites.map((song) => (
            <FavoriteRow key={song.id} song={song} />
          ))}
        </ul>
      )}
    </div>
  );
}
