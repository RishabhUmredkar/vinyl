import { useState } from "react";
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
import { GripVertical, X, Trash2, Music2 } from "lucide-react";
import { useQueueStore } from "../../stores/queueStore";
import { usePlayerStore } from "../../stores/playerStore";
import { useLibraryStore } from "../../stores/libraryStore";
import { audioEngine } from "../../services/AudioEngine";

function SortableQueueRow({
  songId,
  isCurrent,
  onPlay,
  onRemove,
}: {
  songId: string;
  isCurrent: boolean;
  onPlay: () => void;
  onRemove: () => void;
}) {
  const song = useLibraryStore((s) => s.getSongById(songId));
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: songId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  if (!song) return null;

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
        isCurrent ? "bg-amber-400/10" : ""
      }`}
    >
      <button
        className="text-zinc-600 touch-none cursor-grab active:cursor-grabbing shrink-0"
        aria-label="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={14} />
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

      {isCurrent && (
        <span className="text-[10px] text-amber-400 font-mono shrink-0">
          ▶
        </span>
      )}

      <button
        onClick={onRemove}
        aria-label="Remove from queue"
        className="text-zinc-600 hover:text-red-400 shrink-0 p-1"
      >
        <X size={14} />
      </button>
    </li>
  );
}

export function QueuePanel({ onClose }: { onClose: () => void }) {
  const songIds = useQueueStore((s) => s.songIds);
  const currentIndex = useQueueStore((s) => s.currentIndex);
  const reorderQueue = useQueueStore((s) => s.reorderQueue);
  const removeFromQueue = useQueueStore((s) => s.removeFromQueue);
  const clearQueue = useQueueStore((s) => s.clearQueue);
  const currentSongId = usePlayerStore((s) => s.currentSongId);
  const [confirmClear, setConfirmClear] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const currentId = songIds[currentIndex] ?? currentSongId;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = songIds.indexOf(active.id as string);
    const newIndex = songIds.indexOf(over.id as string);
    void reorderQueue(arrayMove(songIds, oldIndex, newIndex));
  };

  const handleClear = async () => {
    await clearQueue();
    setConfirmClear(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-80 max-w-full bg-zinc-900 border-l border-zinc-800 flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-100">Queue</h2>
          <button
            onClick={onClose}
            aria-label="Close queue"
            className="text-zinc-400 hover:text-zinc-200 p-1"
          >
            <X size={18} />
          </button>
        </div>

        {/* Now playing */}
        {currentId && (
          <div className="px-4 py-3 border-b border-zinc-800">
            <p className="text-xs uppercase tracking-wide text-zinc-500 mb-2">
              Now playing
            </p>
            <QueueSongInfo songId={currentId} />
          </div>
        )}

        {/* Queue list */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {songIds.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-2">
              <Music2 size={24} />
              <p className="text-sm">Queue is empty</p>
            </div>
          ) : (
            <>
              <p className="text-xs uppercase tracking-wide text-zinc-500 px-2 mb-1">
                Next up
              </p>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={songIds}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="space-y-0.5">
                    {songIds.map((id) => (
                      <SortableQueueRow
                        key={id}
                        songId={id}
                        isCurrent={id === currentId}
                        onPlay={() => void audioEngine.loadAndPlay(id)}
                        onRemove={() => void removeFromQueue(id)}
                      />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            </>
          )}
        </div>

        {/* Clear button */}
        {songIds.length > 0 && (
          <div className="px-4 py-3 border-t border-zinc-800">
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => void handleClear()}
                  className="flex-1 text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30 py-2 rounded-lg"
                >
                  Clear queue
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="flex-1 text-sm bg-zinc-800 text-zinc-300 hover:bg-zinc-700 py-2 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="w-full flex items-center justify-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 py-2"
              >
                <Trash2 size={14} />
                Clear queue
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function QueueSongInfo({ songId }: { songId: string }) {
  const song = useLibraryStore((s) => s.getSongById(songId));
  if (!song) return null;
  return (
    <div className="flex items-center gap-3">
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
      <div className="min-w-0">
        <p className="text-sm font-medium text-zinc-100 truncate">
          {song.title}
        </p>
        <p className="text-xs text-zinc-400 truncate">{song.artist}</p>
      </div>
    </div>
  );
}
