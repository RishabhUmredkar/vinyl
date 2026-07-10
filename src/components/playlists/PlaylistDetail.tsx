import { useState } from "react";
import { Play, ChevronLeft, GripVertical, Music2 } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useProfileStore } from "../../stores/profileStore";
import { usePlaylistStore } from "../../stores/playlistStore";
import { useLibraryStore } from "../../stores/libraryStore";
import { usePlayerStore } from "../../stores/playerStore";
import { useUIStore } from "../../stores/uiStore";
import { useQueueStore } from "../../stores/queueStore";
import { audioEngine } from "../../services/AudioEngine";
import { userDataProvider } from "../../services/storage";
import type { Song } from "../../types/models";
import { KebabMenuInline, type KebabAction, PlaylistPicker } from "../shared/KebabMenu";
import { ConfirmDialog } from "../shared/ConfirmDialog";
import { InputDialog } from "../shared/InputDialog";
import { CoverPicker } from "../shared/CoverPicker";
import { getPlaylistCoverStyle } from "../shared/coverPresets";

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function formatTotalDuration(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} min`;
}

function SortableSongRow({
  song,
  playlistId,
  onPlay,
}: {
  song: Song;
  playlistId: string;
  onPlay: () => void;
}) {
  const currentSongId = usePlayerStore((s) => s.currentSongId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const refreshCurrentProfile = useProfileStore((s) => s.refreshCurrentProfile);
  const removeSongFromPlaylist = usePlaylistStore((s) => s.removeSongFromPlaylist);
  const addSongToPlaylist = usePlaylistStore((s) => s.addSongToPlaylist);
  const addToQueue = useQueueStore((s) => s.addToQueue);
  const isCurrent = currentSongId === song.id;
  const isFavorite = currentProfile?.favorites.includes(song.id) ?? false;

  const [showPlaylistPicker, setShowPlaylistPicker] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: song.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const actions: KebabAction[] = [
    {
      label: isFavorite ? "Remove from favorites" : "Add to favorites",
      onClick: async () => {
        if (!currentProfile) return;
        await userDataProvider.toggleFavorite(currentProfile.id, song.id);
        await refreshCurrentProfile();
      },
    },
    {
      label: "Add to queue",
      onClick: () => {
        void addToQueue(song.id);
      },
    },
    {
      label: "Add to another playlist",
      onClick: () => setShowPlaylistPicker(true),
    },
    {
      label: "Remove from playlist",
      variant: "danger",
      onClick: () => {
        void removeSongFromPlaylist(playlistId, song.id);
      },
    },
  ];

  return (
    <>
      <li
        ref={setNodeRef}
        style={style}
        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg active:bg-zinc-800/60 ${
          isCurrent ? "bg-amber-400/10" : ""
        }`}
      >
        <button
          className="text-zinc-600 touch-none cursor-grab active:cursor-grabbing shrink-0"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </button>

        <button onClick={onPlay} className="flex-1 min-w-0 text-left">
          <p
            className={`text-sm truncate ${
              isCurrent ? "text-amber-400" : "text-zinc-100"
            }`}
          >
            {song.title}
          </p>
          <p className="text-xs text-zinc-400 truncate">{song.artist}</p>
        </button>

        {isCurrent && isPlaying && (
          <span className="text-[10px] text-amber-400 font-mono shrink-0">
            ▶
          </span>
        )}

        <span className="text-xs text-zinc-500 font-mono shrink-0">
          {formatDuration(song.durationSec)}
        </span>

        <KebabMenuInline actions={actions} />
      </li>

      {showPlaylistPicker && currentProfile && (
        <PlaylistPicker
          playlists={currentProfile.playlists}
          currentPlaylistId={playlistId}
          onSelect={(pid) => {
            void addSongToPlaylist(pid, song.id);
          }}
          onClose={() => setShowPlaylistPicker(false)}
        />
      )}
    </>
  );
}

export function PlaylistDetail({ playlistId }: { playlistId: string }) {
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const getSongById = useLibraryStore((s) => s.getSongById);
  const renamePlaylist = usePlaylistStore((s) => s.renamePlaylist);
  const deletePlaylist = usePlaylistStore((s) => s.deletePlaylist);
  const reorderPlaylistSongs = usePlaylistStore((s) => s.reorderPlaylistSongs);
  const setPlaylistCover = usePlaylistStore((s) => s.setPlaylistCover);
  const setQueue = useQueueStore((s) => s.setQueue);
  const setView = useUIStore((s) => s.setView);

  const [query, setQuery] = useState("");
  const [showRename, setShowRename] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCoverPicker, setShowCoverPicker] = useState(false);

  const playlist = currentProfile?.playlists.find((p) => p.id === playlistId);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  if (!playlist)
    return <p className="p-4 text-zinc-500">Playlist not found.</p>;

  const songCount = playlist.songIds.length;
  const totalDuration = playlist.songIds.reduce((acc, id) => {
    const s = getSongById(id);
    return acc + (s?.durationSec ?? 0);
  }, 0);

  const filteredSongs = playlist.songIds
    .map((id) => getSongById(id))
    .filter((s): s is NonNullable<typeof s> => {
      if (!s) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q);
    });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = playlist.songIds.indexOf(active.id as string);
    const newIndex = playlist.songIds.indexOf(over.id as string);
    void reorderPlaylistSongs(
      playlist.id,
      arrayMove(playlist.songIds, oldIndex, newIndex)
    );
  };

  const handlePlayAll = async () => {
    if (songCount === 0) return;
    const allIds = playlist.songIds.filter((id) => getSongById(id));
    await setQueue(allIds, 0);
    await audioEngine.loadAndPlay(allIds[0]);
  };

  const headerActions: KebabAction[] = [
    {
      label: "Rename playlist",
      onClick: () => setShowRename(true),
    },
    {
      label: "Change cover",
      onClick: () => setShowCoverPicker(true),
    },
    {
      label: "Delete playlist",
      variant: "danger",
      onClick: () => setShowDeleteConfirm(true),
    },
  ];

  const coverStyle = getPlaylistCoverStyle(playlist.coverUrl);

  return (
    <div className="p-4 pb-4">
      {/* Header */}
      <div className="flex items-center gap-1 mb-3">
        <button
          onClick={() => setView({ type: "songs" })}
          className="w-10 h-10 flex items-center justify-center -ml-2 text-zinc-400"
          aria-label="Back"
        >
          <ChevronLeft size={22} />
        </button>

        <h1 className="flex-1 text-xl font-bold text-zinc-100 truncate">
          {playlist.name}
        </h1>

        <KebabMenuInline actions={headerActions} />
      </div>

      {/* Playlist cover */}
      {playlist.coverUrl && (
        <div
          className="w-full h-40 rounded-xl mb-4 flex items-center justify-center overflow-hidden"
          style={coverStyle}
        >
          {!coverStyle.background && (
            <Music2 size={40} className="text-zinc-500" />
          )}
        </div>
      )}

      {/* Stats */}
      <p className="text-xs text-zinc-500 mb-4 ml-11">
        {songCount} song{songCount === 1 ? "" : "s"}
        {songCount > 0 && ` · ${formatTotalDuration(totalDuration)}`}
      </p>

      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => void handlePlayAll()}
          disabled={songCount === 0}
          className="flex items-center gap-1.5 bg-amber-400 active:bg-amber-300 disabled:opacity-40 text-zinc-900 text-sm font-medium px-4 py-2 rounded-full"
        >
          <Play size={14} fill="currentColor" />
          Play all
        </button>
      </div>

      {/* Search */}
      {songCount > 0 && (
        <div className="relative mb-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in playlist…"
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-400/50"
          />
        </div>
      )}

      {/* Song list */}
      {songCount === 0 ? (
        <p className="text-sm text-zinc-500 py-8 text-center">
          No songs yet — add some from your Library.
        </p>
      ) : filteredSongs.length === 0 ? (
        <p className="text-sm text-zinc-500 py-8 text-center">
          No songs match "{query}".
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={playlist.songIds}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-0.5">
              {filteredSongs.map((song) => (
                <SortableSongRow
                  key={song.id}
                  song={song}
                  playlistId={playlist.id}
                  onPlay={() => void audioEngine.loadAndPlay(song.id)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      {/* Rename dialog */}
      {showRename && (
        <InputDialog
          title="Rename playlist"
          placeholder="New name…"
          defaultValue={playlist.name}
          confirmLabel="Rename"
          onConfirm={async (val) => {
            const trimmed = val.trim();
            if (trimmed && trimmed !== playlist.name)
              await renamePlaylist(playlist.id, trimmed);
            setShowRename(false);
          }}
          onCancel={() => setShowRename(false)}
        />
      )}

      {/* Delete dialog */}
      {showDeleteConfirm && (
        <ConfirmDialog
          title="Delete playlist"
          message={`Delete "${playlist.name}"? This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={async () => {
            await deletePlaylist(playlist.id);
            setShowDeleteConfirm(false);
            setView({ type: "songs" });
          }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}

      {/* Cover picker */}
      {showCoverPicker && (
        <CoverPicker
          currentCoverUrl={playlist.coverUrl}
          onSelect={(id) => void setPlaylistCover(playlist.id, id)}
          onClear={() => void setPlaylistCover(playlist.id, null)}
          onClose={() => setShowCoverPicker(false)}
        />
      )}
    </div>
  );
}
