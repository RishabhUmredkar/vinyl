import { useRef, useState } from "react";
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  ListMusic,
  Heart,
  Music2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePlayerStore } from "../../stores/playerStore";
import { useQueueStore } from "../../stores/queueStore";
import { useLibraryStore } from "../../stores/libraryStore";
import { useProfileStore } from "../../stores/profileStore";
import { useUIStore } from "../../stores/uiStore";
import { audioEngine } from "../../services/AudioEngine";
import { userDataProvider } from "../../services/storage";
import { Visualizer } from "./Visualizer";

function formatTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

function ProgressSlider() {
  const currentTimeSec = usePlayerStore((s) => s.currentTimeSec);
  const durationSec = usePlayerStore((s) => s.durationSec);
  const [dragging, setDragging] = useState(false);
  const [draft, setDraft] = useState(0);
  const ref = useRef<HTMLInputElement>(null);

  const value = dragging ? draft : currentTimeSec;

  return (
    <div className="px-6 py-3">
      <input
        ref={ref}
        type="range"
        min={0}
        max={durationSec || 0}
        value={value}
        onMouseDown={() => {
          setDragging(true);
          setDraft(currentTimeSec);
        }}
        onTouchStart={() => {
          setDragging(true);
          setDraft(currentTimeSec);
        }}
        onChange={(e) => setDraft(Number(e.target.value))}
        onMouseUp={() => {
          audioEngine.seek(draft);
          setDragging(false);
        }}
        onTouchEnd={() => {
          audioEngine.seek(draft);
          setDragging(false);
        }}
        className="w-full h-1.5 rounded-full accent-white cursor-pointer"
      />
      <div className="flex justify-between mt-1.5">
        <span className="text-[11px] font-mono text-zinc-400">
          {formatTime(value)}
        </span>
        <span className="text-[11px] font-mono text-zinc-400">
          -{formatTime(durationSec - value)}
        </span>
      </div>
    </div>
  );
}

export function NowPlayingView() {
  const currentSongId = usePlayerStore((s) => s.currentSongId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const volume = usePlayerStore((s) => s.volume);

  const shuffle = useQueueStore((s) => s.shuffle);
  const repeatMode = useQueueStore((s) => s.repeatMode);

  const song = useLibraryStore((s) =>
    currentSongId ? s.getSongById(currentSongId) : undefined
  );

  const currentProfile = useProfileStore((s) => s.currentProfile);
  const refreshCurrentProfile = useProfileStore((s) => s.refreshCurrentProfile);
  const isFavorite =
    currentProfile && currentSongId
      ? currentProfile.favorites.includes(currentSongId)
      : false;

  const setNowPlayingOpen = useUIStore((s) => s.setNowPlayingOpen);
  const setQueueOpen = useUIStore((s) => s.setQueueOpen);

  const RepeatIcon = repeatMode === "one" ? Repeat1 : Repeat;

  const handleToggleFavorite = async () => {
    if (!currentProfile || !currentSongId) return;
    await userDataProvider.toggleFavorite(currentProfile.id, currentSongId);
    await refreshCurrentProfile();
  };

  return (
    <AnimatePresence>
      <motion.div
        key="now-playing"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="fixed inset-0 z-50 flex flex-col overflow-hidden safe-top safe-bottom"
      >
        {/* Blurred album-art gradient background */}
        <div className="absolute inset-0 -z-10">
          {song?.coverUrl ? (
            <>
              <img
                src={song.coverUrl}
                alt=""
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-3xl opacity-40"
              />
              <div className="absolute inset-0 bg-zinc-950/70" />
            </>
          ) : (
            <div className="absolute inset-0 bg-zinc-950" />
          )}
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => setNowPlayingOpen(false)}
            aria-label="Close"
            className="w-10 h-10 flex items-center justify-center -ml-2 text-zinc-300"
          >
            <ChevronDown size={28} />
          </button>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Now playing
          </p>
          <div className="w-10" />
        </div>

        {/* Album art with shadow */}
        <div className="flex-1 flex items-center justify-center px-8 py-4">
          <motion.div
            key={currentSongId}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            className="w-full max-w-[320px] aspect-square rounded-2xl bg-zinc-800 flex items-center justify-center overflow-hidden shadow-2xl shadow-black/60"
          >
            {song?.coverUrl ? (
              <img
                src={song.coverUrl}
                alt={song.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Music2 size={64} className="text-zinc-600" />
            )}
          </motion.div>
        </div>

        {/* Visualizer */}
        <div className="px-8 -mt-2 mb-1">
          <Visualizer />
        </div>

        {/* Title / artist + favorite */}
        <div className="px-6 pb-2">
          <div className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-white truncate">
                {song?.title ?? "—"}
              </h2>
              <p className="text-sm text-zinc-400 truncate">
                {song?.artist ?? ""}
              </p>
            </div>
            <button
              onClick={() => void handleToggleFavorite()}
              aria-label="Toggle favorite"
              className={`shrink-0 p-2 ${
                isFavorite ? "text-amber-400" : "text-zinc-500"
              }`}
            >
              <Heart
                size={22}
                fill={isFavorite ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <ProgressSlider />

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 px-6 pb-2">
          <button
            onClick={() => void useQueueStore.getState().toggleShuffle()}
            className={shuffle ? "text-amber-400 p-2" : "text-zinc-400 p-2"}
            aria-label="Shuffle"
          >
            <Shuffle size={20} />
          </button>
          <button
            onClick={() => void audioEngine.skipPrevious()}
            className="text-white p-2"
            aria-label="Previous"
          >
            <SkipBack size={24} fill="currentColor" />
          </button>
          <button
            onClick={() => void audioEngine.togglePlayPause()}
            className="w-14 h-14 rounded-full bg-white flex items-center justify-center active:scale-95 transition-transform"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause size={26} fill="#09090b" className="text-zinc-950" />
            ) : (
              <Play
                size={26}
                fill="#09090b"
                className="text-zinc-950 ml-1"
              />
            )}
          </button>
          <button
            onClick={() => void audioEngine.skipNext()}
            className="text-white p-2"
            aria-label="Next"
          >
            <SkipForward size={24} fill="currentColor" />
          </button>
          <button
            onClick={() => void useQueueStore.getState().cycleRepeatMode()}
            className={
              repeatMode !== "off" ? "text-amber-400 p-2" : "text-zinc-400 p-2"
            }
            aria-label="Repeat"
          >
            <RepeatIcon size={20} />
          </button>
        </div>

        {/* Volume + queue */}
        <div className="flex items-center gap-3 px-6 pb-4">
          <Volume2 size={16} className="text-zinc-400 shrink-0" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => audioEngine.setVolume(Number(e.target.value))}
            className="flex-1 h-1 rounded-full accent-white cursor-pointer"
          />
          <button
            onClick={() => {
              setNowPlayingOpen(false);
              setQueueOpen(true);
            }}
            aria-label="Open queue"
            className="text-zinc-400 active:text-zinc-200 p-1 shrink-0"
          >
            <ListMusic size={18} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
