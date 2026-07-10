import { ProfileGate } from "./components/profile/ProfileGate";
import { ProfileBadge } from "./components/profile/ProfileBadge";
import { HomeView } from "./components/library/HomeView";
import { LibraryView } from "./components/library/LibraryView";
import { FavoritesView } from "./components/library/FavoritesView";
import { YourLibraryView } from "./components/playlists/YourLibraryView";
import { PlaylistDetail } from "./components/playlists/PlaylistDetail";
import { MiniPlayer } from "./components/navigation/MiniPlayer";
import { BottomNav, SidebarNav } from "./components/navigation/BottomNav";
import { NowPlayingView } from "./components/player/NowPlayingView";
import { QueuePanel } from "./components/queue/QueuePanel";
import { useUIStore } from "./stores/uiStore";

function App() {
  const activeTab = useUIStore((s) => s.activeTab);
  const view = useUIStore((s) => s.view);
  const nowPlayingOpen = useUIStore((s) => s.nowPlayingOpen);
  const queueOpen = useUIStore((s) => s.queueOpen);
  const setQueueOpen = useUIStore((s) => s.setQueueOpen);

  return (
    <ProfileGate>
      <div className="flex flex-col lg:flex-row h-dvh h-screen bg-zinc-950 text-white overflow-hidden">
        {/* Desktop sidebar nav */}
        <SidebarNav />

        {/* Mobile header */}
        <div className="lg:hidden">
          <ProfileBadge />
        </div>

        {/* Scrollable content area */}
        <div className="main-scroll flex-1 min-w-0">
          {view.type === "playlist" ? (
            <PlaylistDetail playlistId={view.id} />
          ) : view.type === "favorites" ? (
            <FavoritesView />
          ) : activeTab === "home" ? (
            <HomeView />
          ) : activeTab === "search" ? (
            <LibraryView autoFocusSearch />
          ) : (
            <YourLibraryView />
          )}
        </div>

        {/* Mini player + bottom nav — fixed at bottom on mobile */}
        <div className="lg:hidden">
          <MiniPlayer />
          <BottomNav />
        </div>

        {/* Overlays */}
        {nowPlayingOpen && <NowPlayingView />}
        {queueOpen && <QueuePanel onClose={() => setQueueOpen(false)} />}
      </div>
    </ProfileGate>
  );
}

export default App;
