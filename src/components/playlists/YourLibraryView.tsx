import { useState } from "react";
import { Plus, Music2 } from "lucide-react";
import { useProfileStore } from "../../stores/profileStore";
import { usePlaylistStore } from "../../stores/playlistStore";
import { useUIStore } from "../../stores/uiStore";
import type { Playlist } from "../../types/models";
import { KebabMenuInline, type KebabAction } from "../shared/KebabMenu";
import { ConfirmDialog } from "../shared/ConfirmDialog";
import { InputDialog } from "../shared/InputDialog";
import { getPlaylistCoverStyle } from "../shared/coverPresets";

function PlaylistRow({ playlist }: { playlist: Playlist }) {
  const view = useUIStore((s) => s.view);
  const setView = useUIStore((s) => s.setView);
  const deletePlaylist = usePlaylistStore((s) => s.deletePlaylist);
  const renamePlaylist = usePlaylistStore((s) => s.renamePlaylist);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRename, setShowRename] = useState(false);

  const coverStyle = getPlaylistCoverStyle(playlist.coverUrl);

  const actions: KebabAction[] = [
    {
      label: "Rename",
      onClick: () => setShowRename(true),
    },
    {
      label: "Delete",
      variant: "danger",
      onClick: () => setShowDeleteConfirm(true),
    },
  ];

  return (
    <>
      <li className="flex items-center gap-3 px-3 py-3 rounded-lg active:bg-zinc-800/60">
        <button
          onClick={() => setView({ type: "playlist", id: playlist.id })}
          className="flex-1 min-w-0 flex items-center gap-3 text-left"
        >
          <div
            className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0 overflow-hidden"
            style={coverStyle}
          >
            {coverStyle.background ? null : (
              <span className="text-zinc-500 font-medium">
                {playlist.name[0]}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p
              className={`text-sm font-medium truncate ${
                view.type === "playlist" && view.id === playlist.id
                  ? "text-amber-400"
                  : "text-zinc-100"
              }`}
            >
              {playlist.name}
            </p>
            <p className="text-xs text-zinc-500">
              {playlist.songIds.length} song
              {playlist.songIds.length === 1 ? "" : "s"}
            </p>
          </div>
        </button>

        <KebabMenuInline actions={actions} />
      </li>

      {showDeleteConfirm && (
        <ConfirmDialog
          title="Delete playlist"
          message={`Delete "${playlist.name}"? This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={async () => {
            await deletePlaylist(playlist.id);
            setShowDeleteConfirm(false);
            if (view.type === "playlist" && view.id === playlist.id) {
              setView({ type: "songs" });
            }
          }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}

      {showRename && (
        <InputDialog
          title="Rename playlist"
          placeholder="New name…"
          defaultValue={playlist.name}
          confirmLabel="Rename"
          onConfirm={async (val) => {
            const trimmed = val.trim();
            if (trimmed) await renamePlaylist(playlist.id, trimmed);
            setShowRename(false);
          }}
          onCancel={() => setShowRename(false)}
        />
      )}
    </>
  );
}

export function YourLibraryView() {
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const setView = useUIStore((s) => s.setView);
  const createPlaylist = usePlaylistStore((s) => s.createPlaylist);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const playlists = currentProfile?.playlists ?? [];

  const handleCreate = async () => {
    const trimmed = name.trim();
    setCreating(false);
    if (!trimmed) return;
    const id = await createPlaylist(trimmed);
    setName("");
    if (id) setView({ type: "playlist", id });
  };

  return (
    <div className="px-4 pt-4 pb-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-zinc-100">Your Library</h1>
        <button
          onClick={() => setCreating(true)}
          aria-label="New playlist"
          className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-zinc-200 rounded-full hover:bg-zinc-800"
        >
          <Plus size={20} />
        </button>
      </div>

      {creating && (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => void handleCreate()}
          onKeyDown={(e) => {
            if (e.key === "Enter") void handleCreate();
            if (e.key === "Escape") {
              setName("");
              setCreating(false);
            }
          }}
          placeholder="Playlist name…"
          className="w-full mb-3 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-400/50"
        />
      )}

      {playlists.length === 0 && !creating ? (
        <div className="flex flex-col items-center justify-center py-16 text-zinc-500 gap-3">
          <Music2 size={32} />
          <p className="text-sm">No playlists yet</p>
          <button
            onClick={() => setCreating(true)}
            className="text-sm text-amber-400 hover:text-amber-300"
          >
            Create one
          </button>
        </div>
      ) : (
        <ul className="space-y-1">
          {playlists.map((playlist) => (
            <PlaylistRow key={playlist.id} playlist={playlist} />
          ))}
        </ul>
      )}
    </div>
  );
}
