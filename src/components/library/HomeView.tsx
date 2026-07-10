import { useEffect } from "react";
import {
  Music2,
  Heart,
  Clock,
  ArrowRight,
  Play,
} from "lucide-react";
import { useProfileStore } from "../../stores/profileStore";
import { useLibraryStore } from "../../stores/libraryStore";
import { usePlayerStore } from "../../stores/playerStore";
import { useUIStore } from "../../stores/uiStore";
import { audioEngine } from "../../services/AudioEngine";
import { useQueueStore } from "../../stores/queueStore";
import type { Song } from "../../types/models";

function QuickPlayRow({ song, index }: { song: Song; index: number }) {
  const currentSongId = usePlayerStore((s) => s.currentSongId);
  const isCurrent = currentSongId === song.id;

  return (
    <li
      onClick={() => void audioEngine.loadAndPlay(song.id)}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer active:bg-zinc-800/60 ${
        isCurrent ? "bg-amber-400/10" : ""
      }`}
    >
      <span className="text-xs text-zinc-600 font-mono w-4 text-right shrink-0">
        {index + 1}
      </span>
      <div className="w-10 h-10 rounded bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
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
    </li>
  );
}

function SectionHeader({
  title,
  icon: Icon,
  onSeeAll,
}: {
  title: string;
  icon: typeof Heart;
  onSeeAll?: () => void;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
        <Icon size={18} className="text-amber-400" />
        {title}
      </h2>
      {onSeeAll && (
        <button
          onClick={onSeeAll}
          className="text-xs text-zinc-400 flex items-center gap-1 active:text-zinc-200"
        >
          See all
          <ArrowRight size={12} />
        </button>
      )}
    </div>
  );
}

export function HomeView() {
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const songs = useLibraryStore((s) => s.songs);
  const getSongById = useLibraryStore((s) => s.getSongById);
  const loadCatalog = useLibraryStore((s) => s.loadCatalog);
  const setView = useUIStore((s) => s.setView);
  const setQueue = useQueueStore((s) => s.setQueue);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const recentlyPlayed = (currentProfile?.recentlyPlayed ?? [])
    .slice(0, 5)
    .map((entry) => getSongById(entry.songId))
    .filter((s): s is NonNullable<typeof s> => !!s);

  const favorites = (currentProfile?.favorites ?? [])
    .slice(0, 5)
    .map((id) => getSongById(id))
    .filter((s): s is NonNullable<typeof s> => !!s);

  const topSongs = [...songs]
    .sort((a, b) => {
      const countA = currentProfile?.playCounts[a.id] ?? 0;
      const countB = currentProfile?.playCounts[b.id] ?? 0;
      return countB - countA;
    })
    .slice(0, 5);

  const handlePlayAll = async () => {
    if (songs.length === 0) return;
    const ids = songs.map((s) => s.id);
    await setQueue(ids, 0);
    await audioEngine.loadAndPlay(ids[0]);
  };

  return (
    <div className="p-4 pb-4 space-y-6">
      {/* Hero */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-100 mb-1">
          Good {getGreeting()}
        </h1>
        <p className="text-sm text-zinc-400">
          {songs.length} song{songs.length === 1 ? "" : "s"} in your library
        </p>
      </div>

      {/* Quick play all */}
      <button
        onClick={() => void handlePlayAll()}
        disabled={songs.length === 0}
        className="w-full flex items-center gap-3 bg-amber-400/10 active:bg-amber-400/20 disabled:opacity-40 rounded-xl px-4 py-3 text-left"
      >
        <div className="w-10 h-10 rounded-lg bg-amber-400 flex items-center justify-center shrink-0">
          <Play size={18} fill="#09090b" className="text-zinc-950 ml-0.5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-amber-400">Play all</p>
          <p className="text-xs text-zinc-500">Shuffle your entire library</p>
        </div>
      </button>

      {/* Recently played */}
      {recentlyPlayed.length > 0 && (
        <section>
          <SectionHeader title="Recently played" icon={Clock} />
          <ul className="space-y-1">
            {recentlyPlayed.map((song, i) => (
              <QuickPlayRow key={song.id} song={song} index={i} />
            ))}
          </ul>
        </section>
      )}

      {/* Favorites */}
      {favorites.length > 0 && (
        <section>
          <SectionHeader
            title="Your favorites"
            icon={Heart}
            onSeeAll={() => setView({ type: "favorites" })}
          />
          <ul className="space-y-1">
            {favorites.map((song, i) => (
              <QuickPlayRow key={song.id} song={song} index={i} />
            ))}
          </ul>
        </section>
      )}

      {/* Top played */}
      {topSongs.length > 0 && topSongs.some((s) => (currentProfile?.playCounts[s.id] ?? 0) > 0) && (
        <section>
          <SectionHeader title="Most played" icon={Music2} />
          <ul className="space-y-1">
            {topSongs
              .filter((s) => (currentProfile?.playCounts[s.id] ?? 0) > 0)
              .slice(0, 5)
              .map((song, i) => (
                <QuickPlayRow key={song.id} song={song} index={i} />
              ))}
          </ul>
        </section>
      )}

      {/* All songs */}
      <section>
        <SectionHeader
          title="All songs"
          icon={Music2}
          onSeeAll={() => useUIStore.getState().setActiveTab("search")}
        />
        {songs.length === 0 ? (
          <p className="text-sm text-zinc-500 py-8 text-center">
            No songs in your library
          </p>
        ) : (
          <ul className="space-y-1">
            {songs.slice(0, 2).map((song, i) => (
              <QuickPlayRow key={song.id} song={song} index={i} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}
