import { useState, useRef, useEffect } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { useProfileStore } from "../../stores/profileStore";
import { ConfirmDialog } from "../shared/ConfirmDialog";

const LAST_ACTIVE_KEY = "vinyl:lastActiveProfileId";

const PRESET_PROFILES = [
  { id: "adi", displayName: "Adi", avatarColor: "#f59e0b" },
  { id: "rishabh", displayName: "Rishabh", avatarColor: "#38bdf8" },
];

export function ProfileBadge() {
  const currentProfile = useProfileStore((s) => s.currentProfile);
  const profiles = useProfileStore((s) => s.profiles);
  const switchProfile = useProfileStore((s) => s.switchProfile);
  const createProfile = useProfileStore((s) => s.createProfile);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  if (!currentProfile) return null;

  const handleSwitch = async (presetId: string) => {
    setBusyId(presetId);
    try {
      const exists = profiles.some((p) => p.id === presetId);
      if (!exists) {
        const preset = PRESET_PROFILES.find((p) => p.id === presetId);
        if (preset) {
          await createProfile(preset.id, preset.displayName, preset.avatarColor);
        }
      }
      await switchProfile(presetId);
      setOpen(false);
    } finally {
      setBusyId(null);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem(LAST_ACTIVE_KEY);
    useProfileStore.setState({ currentProfile: null });
    setOpen(false);
    setShowSignOutConfirm(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 px-4 py-3 safe-top w-full active:bg-zinc-900/80"
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-zinc-900 shrink-0 shadow-lg"
          style={{ backgroundColor: currentProfile.avatarColor }}
        >
          {currentProfile.displayName[0]}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm font-semibold text-zinc-100 leading-tight">
            {currentProfile.displayName}
          </p>
          <p className="text-[11px] text-zinc-500 leading-tight">
            Tap to switch profile
          </p>
        </div>
        <ChevronDown
          size={18}
          className={`text-zinc-500 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-3 right-3 top-full mt-1 z-40 bg-zinc-900 border border-zinc-700/80 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden">
          <div className="px-4 pt-3 pb-2">
            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">
              Switch profile
            </p>
          </div>
          <div className="px-2 pb-1">
            {PRESET_PROFILES.map((preset) => {
              const isCurrent = currentProfile.id === preset.id;
              const isLoading = busyId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => void handleSwitch(preset.id)}
                  disabled={isCurrent || isLoading}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-colors ${
                    isCurrent
                      ? "bg-zinc-800/80"
                      : "active:bg-zinc-800"
                  } ${isLoading ? "opacity-50" : ""}`}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-base font-bold text-zinc-900 shrink-0 shadow-md"
                    style={{ backgroundColor: preset.avatarColor }}
                  >
                    {preset.displayName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-100 truncate">
                      {preset.displayName}
                    </p>
                    {isCurrent && (
                      <p className="text-[11px] text-amber-400 font-medium">
                        Currently active
                      </p>
                    )}
                  </div>
                  {isLoading && (
                    <span className="text-xs text-zinc-500 animate-pulse">
                      Switching…
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="border-t border-zinc-800 px-2 py-1">
            <button
              onClick={() => {
                setOpen(false);
                setShowSignOutConfirm(true);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-400 rounded-xl active:bg-zinc-800"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      )}

      {showSignOutConfirm && (
        <ConfirmDialog
          title="Sign out"
          message="You'll need to select your profile again to sign back in."
          confirmLabel="Sign out"
          onConfirm={handleSignOut}
          onCancel={() => setShowSignOutConfirm(false)}
        />
      )}
    </div>
  );
}
