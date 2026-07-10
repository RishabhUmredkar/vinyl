import { Play, Pause, Music2 } from "lucide-react";
import { usePlayerStore } from "../../stores/playerStore";
import { useLibraryStore } from "../../stores/libraryStore";
import { useUIStore } from "../../stores/uiStore";
import { audioEngine } from "../../services/AudioEngine";

export function MiniPlayer() {
  const currentSongId = usePlayerStore((s) => s.currentSongId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const setNowPlayingOpen = useUIStore((s) => s.setNowPlayingOpen);
  const song = useLibraryStore((s) =>
    currentSongId ? s.getSongById(currentSongId) : undefined
  );

  if (!song) return null;

  return (
    <button
      onClick={() => setNowPlayingOpen(true)}
      className="flex items-center gap-3 w-full px-3 py-2 bg-zinc-900 border-t border-zinc-800 text-left"
    >
      {/* Album art */}
      <div className="w-10 h-10 rounded-md bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
        {song.coverUrl ? (
          <img
            src={song.coverUrl}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <Music2 size={16} className="text-zinc-500" />
        )}
      </div>

      {/* Title / artist */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-zinc-100 truncate">
          {song.title}
        </p>
        <p className="text-xs text-zinc-400 truncate">{song.artist}</p>
      </div>

      {/* Play / pause — stop propagation so tapping doesn't also open Now Playing */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          void audioEngine.togglePlayPause();
        }}
        aria-label={isPlaying ? "Pause" : "Play"}
        className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0"
      >
        {isPlaying ? (
          <Pause size={20} fill="currentColor" />
        ) : (
          <Play size={20} fill="currentColor" className="ml-0.5" />
        )}
      </button>
    </button>
  );
}
