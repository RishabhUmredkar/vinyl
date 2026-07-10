import { useRef, useEffect, useState } from "react";
import { MoreVertical, Check } from "lucide-react";

export interface KebabAction {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: "danger" | "default";
}

export function KebabMenuInline({ actions }: { actions: KebabAction[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="w-8 h-8 flex items-center justify-center rounded-full text-zinc-500 active:text-zinc-200 active:bg-zinc-800"
        aria-label="More options"
      >
        <MoreVertical size={16} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-30 w-56 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl py-1.5">
          {actions.map((action) => (
            <button
              key={action.label}
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                action.onClick();
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left active:bg-zinc-800 ${
                action.variant === "danger"
                  ? "text-red-400"
                  : "text-zinc-200"
              }`}
            >
              {action.icon && <span className="shrink-0">{action.icon}</span>}
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function PlaylistPicker({
  playlists,
  currentPlaylistId,
  onSelect,
  onClose,
}: {
  playlists: { id: string; name: string; songIds: string[] }[];
  currentPlaylistId: string;
  onSelect: (playlistId: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        ref={ref}
        className="relative bg-zinc-900 border border-zinc-700 rounded-t-2xl sm:rounded-2xl w-full max-w-sm max-h-[60vh] flex flex-col shadow-2xl safe-bottom"
      >
        <div className="px-5 pt-4 pb-3 border-b border-zinc-800">
          <h3 className="text-base font-bold text-zinc-100">
            Add to playlist
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Choose a playlist</p>
        </div>
        <div className="flex-1 overflow-y-auto py-1">
          {playlists
            .filter((p) => p.id !== currentPlaylistId)
            .map((playlist) => (
              <button
                key={playlist.id}
                onClick={() => {
                  onSelect(playlist.id);
                  onClose();
                }}
                className="w-full flex items-center gap-3 px-5 py-3 text-sm text-left active:bg-zinc-800"
              >
                <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                  <span className="text-zinc-500 font-medium">
                    {playlist.name[0]}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-zinc-200 truncate">
                    {playlist.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {playlist.songIds.length} song
                    {playlist.songIds.length === 1 ? "" : "s"}
                  </p>
                </div>
              </button>
            ))}
          {playlists.filter((p) => p.id !== currentPlaylistId).length === 0 && (
            <p className="text-sm text-zinc-500 text-center py-8">
              No other playlists
            </p>
          )}
        </div>
        <div className="px-5 py-3 border-t border-zinc-800">
          <button
            onClick={onClose}
            className="w-full py-2.5 text-sm text-zinc-400 bg-zinc-800 rounded-lg active:bg-zinc-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export function PlaylistPickerItem({
  selected,
  label,
}: {
  selected: boolean;
  label: string;
}) {
  return (
    <>
      {selected && <Check size={13} className="text-amber-400 shrink-0" />}
      <span className="truncate">{label}</span>
    </>
  );
}
