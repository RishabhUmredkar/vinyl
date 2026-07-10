import { useEffect, useState } from "react";
import { Music } from "lucide-react";
import { useProfileStore } from "../../stores/profileStore";

const PRESET_PROFILES = [
  { id: "adi", displayName: "Adi", avatarColor: "#f59e0b" },
  { id: "rishabh", displayName: "Rishabh", avatarColor: "#38bdf8" },
];

export function ProfileGate({ children }: { children: React.ReactNode }) {
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const profiles = useProfileStore((s) => s.profiles);
  const loading = useProfileStore((s) => s.loading);
  const loadProfiles = useProfileStore((s) => s.loadProfiles);
  const switchProfile = useProfileStore((s) => s.switchProfile);
  const createProfile = useProfileStore((s) => s.createProfile);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  const handlePick = async (preset: (typeof PRESET_PROFILES)[number]) => {
    setBusyId(preset.id);
    try {
      const exists = profiles.some((p) => p.id === preset.id);
      if (!exists) {
        await createProfile(preset.id, preset.displayName, preset.avatarColor);
      }
      await switchProfile(preset.id);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-zinc-400 gap-3">
        <Music size={32} className="text-zinc-600 animate-pulse" />
        <p className="text-sm">Loading…</p>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white px-6 safe-top safe-bottom">
        {/* Brand */}
        <div className="mb-10 flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Music size={28} className="text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight">Who's listening?</h1>
            <p className="text-sm text-zinc-500 mt-1">Pick a profile to get started</p>
          </div>
        </div>

        {/* Profile cards */}
        <div className="flex gap-6">
          {PRESET_PROFILES.map((preset) => {
            const isBusy = busyId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => void handlePick(preset)}
                disabled={isBusy}
                className="group flex flex-col items-center gap-3 disabled:opacity-50"
              >
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold text-zinc-900 shadow-xl transition-all duration-200 group-active:scale-95 group-active:shadow-md"
                  style={{
                    backgroundColor: preset.avatarColor,
                    boxShadow: `0 8px 30px ${preset.avatarColor}33`,
                  }}
                >
                  {isBusy ? (
                    <div className="w-6 h-6 border-2 border-zinc-900/30 border-t-zinc-900 rounded-full animate-spin" />
                  ) : (
                    preset.displayName[0]
                  )}
                </div>
                <span className="text-sm font-medium text-zinc-300 group-active:text-white transition-colors">
                  {preset.displayName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer hint */}
        <p className="mt-12 text-xs text-zinc-600">
          Your playlists, favorites, and queue are saved per profile
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
