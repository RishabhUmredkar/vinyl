export const COVER_PRESETS = [
  { id: "amber", gradient: "from-amber-500 to-orange-600" },
  { id: "sky", gradient: "from-sky-500 to-blue-600" },
  { id: "violet", gradient: "from-violet-500 to-purple-600" },
  { id: "rose", gradient: "from-rose-500 to-pink-600" },
  { id: "emerald", gradient: "from-emerald-500 to-teal-600" },
  { id: "lime", gradient: "from-lime-500 to-green-600" },
  { id: "fuchsia", gradient: "from-fuchsia-500 to-pink-500" },
  { id: "slate", gradient: "from-slate-600 to-zinc-700" },
];

const GRADIENT_MAP: Record<string, string> = {
  amber: "linear-gradient(135deg, #f59e0b, #ea580c)",
  sky: "linear-gradient(135deg, #0ea5e9, #2563eb)",
  violet: "linear-gradient(135deg, #8b5cf6, #9333ea)",
  rose: "linear-gradient(135deg, #f43f5e, #ec4899)",
  emerald: "linear-gradient(135deg, #10b981, #0d9488)",
  lime: "linear-gradient(135deg, #84cc16, #16a34a)",
  fuchsia: "linear-gradient(135deg, #d946ef, #ec4899)",
  slate: "linear-gradient(135deg, #475569, #3f3f46)",
};

export function getPlaylistCoverStyle(
  coverUrl: string | null
): React.CSSProperties {
  if (!coverUrl) return {};
  return { background: GRADIENT_MAP[coverUrl] ?? undefined };
}
