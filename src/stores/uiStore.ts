import { create } from "zustand";

export type Tab = "home" | "search" | "library";
export type View =
  | { type: "songs" }
  | { type: "favorites" }
  | { type: "playlist"; id: string };

interface UIState {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  view: View;
  setView: (view: View) => void;
  nowPlayingOpen: boolean;
  setNowPlayingOpen: (open: boolean) => void;
  queueOpen: boolean;
  toggleQueue: () => void;
  setQueueOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeTab: "home",
  setActiveTab: (activeTab) => set({ activeTab, view: { type: "songs" } }),
  view: { type: "songs" },
  setView: (view) => set({ view }),
  nowPlayingOpen: false,
  setNowPlayingOpen: (nowPlayingOpen) => set({ nowPlayingOpen }),
  queueOpen: false,
  toggleQueue: () => set((s) => ({ queueOpen: !s.queueOpen })),
  setQueueOpen: (open) => set({ queueOpen: open }),
}));
