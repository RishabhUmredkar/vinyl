import { Home, Search, Library } from "lucide-react";
import { useUIStore, type Tab } from "../../stores/uiStore";

const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "search", label: "Search", icon: Search },
  { id: "library", label: "Your Library", icon: Library },
];

export function BottomNav() {
  const activeTab = useUIStore((s) => s.activeTab);
  const setActiveTab = useUIStore((s) => s.setActiveTab);

  return (
    <nav className="safe-bottom flex items-center border-t border-zinc-800 bg-zinc-950/95 backdrop-blur">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 min-h-[48px] transition-colors ${
              active ? "text-white" : "text-zinc-500"
            }`}
          >
            <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function SidebarNav() {
  const activeTab = useUIStore((s) => s.activeTab);
  const setActiveTab = useUIStore((s) => s.setActiveTab);

  return (
    <nav className="hidden lg:flex flex-col gap-1 p-2 w-56 shrink-0 bg-zinc-950 border-r border-zinc-800">
      <p className="text-xs font-bold uppercase tracking-widest text-zinc-600 px-3 pt-3 pb-2">
        Vinyl
      </p>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              active
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Icon size={18} strokeWidth={active ? 2.5 : 1.5} />
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
