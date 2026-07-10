import { useState, useRef, useEffect } from "react";
import { ListPlus, Plus, Check } from "lucide-react";
import { useProfileStore } from "../../stores/profileStore";
import { usePlaylistStore } from "../../stores/playlistStore";

export function AddToPlaylistMenu({ songId }: { songId: string }) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const addSongToPlaylist = usePlaylistStore((s) => s.addSongToPlaylist);
  const removeSongFromPlaylist = usePlaylistStore(
    (s) => s.removeSongFromPlaylist
  );
  const createPlaylist = usePlaylistStore((s) => s.createPlaylist);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setCreating(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  if (!currentProfile) return null;

  const handleCreateAndAdd = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const newId = await createPlaylist(trimmed);
    if (newId) await addSongToPlaylist(newId, songId);
    setName("");
    setCreating(false);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label="Add to playlist"
        className="text-zinc-600 shrink-0 p-1.5"
      >
        <ListPlus size={16} />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 bottom-8 z-10 w-52 bg-zinc-900 border border-zinc-700 rounded-lg shadow-lg py-1"
        >
          {currentProfile.playlists.length === 0 && !creating && (
            <p className="px-3 py-2 text-xs text-zinc-500">No playlists yet</p>
          )}
          {currentProfile.playlists.map((playlist) => {
            const inPlaylist = playlist.songIds.includes(songId);
            return (
              <button
                key={playlist.id}
                onClick={() =>
                  void (inPlaylist
                    ? removeSongFromPlaylist(playlist.id, songId)
                    : addSongToPlaylist(playlist.id, songId))
                }
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-zinc-200 active:bg-zinc-800 text-left"
              >
                {inPlaylist ? (
                  <Check size={13} className="text-amber-400 shrink-0" />
                ) : (
                  <span className="w-[13px] shrink-0" />
                )}
                <span className="truncate">{playlist.name}</span>
              </button>
            );
          })}
          <div className="border-t border-zinc-800 mt-1 pt-1">
            {creating ? (
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleCreateAndAdd();
                  if (e.key === "Escape") setCreating(false);
                }}
                placeholder="Playlist name…"
                className="mx-2 my-1 w-[calc(100%-1rem)] bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-xs text-zinc-100 focus:outline-none"
              />
            ) : (
              <button
                onClick={() => setCreating(true)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-amber-400 active:bg-zinc-800 text-left"
              >
                <Plus size={13} />
                New playlist
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
