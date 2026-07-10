import { useState } from "react";
import { X, Check } from "lucide-react";
import { COVER_PRESETS } from "./coverPresets";

export function CoverPicker({
  currentCoverUrl,
  onSelect,
  onClear,
  onClose,
}: {
  currentCoverUrl: string | null;
  onSelect: (url: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(currentCoverUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-zinc-900 border border-zinc-700 rounded-t-2xl sm:rounded-2xl w-full max-w-sm p-5 safe-bottom">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-zinc-100">Choose cover</h3>
          <button onClick={onClose} className="text-zinc-400 p-1">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-4">
          {COVER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                setSelected(preset.id);
                onSelect(preset.id);
                onClose();
              }}
              className={`aspect-square rounded-xl bg-gradient-to-br ${preset.gradient} flex items-center justify-center transition-transform active:scale-95`}
            >
              {selected === preset.id && (
                <Check size={20} className="text-white drop-shadow" />
              )}
            </button>
          ))}
        </div>

        {currentCoverUrl && (
          <button
            onClick={() => {
              onClear();
              onClose();
            }}
            className="w-full py-2.5 text-sm text-red-400 bg-zinc-800 rounded-lg active:bg-zinc-700"
          >
            Remove cover
          </button>
        )}
      </div>
    </div>
  );
}
