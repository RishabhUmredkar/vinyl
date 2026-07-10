import { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";

export function InputDialog({
  title,
  placeholder,
  defaultValue,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  placeholder?: string;
  defaultValue?: string;
  confirmLabel?: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onCancel} />
      <div className="relative bg-zinc-900 border border-zinc-700 rounded-2xl w-[90%] max-w-sm p-5 shadow-2xl">
        <button
          onClick={onCancel}
          className="absolute top-3 right-3 text-zinc-500 p-1"
        >
          <X size={16} />
        </button>
        <h3 className="text-base font-bold text-zinc-100 mb-3 pr-6">
          {title}
        </h3>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onConfirm(value);
            }
            if (e.key === "Escape") onCancel();
          }}
          placeholder={placeholder}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-400/50 mb-4"
        />
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 text-sm bg-zinc-800 text-zinc-300 rounded-lg active:bg-zinc-700"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(value)}
            disabled={!value.trim()}
            className="flex-1 py-2.5 text-sm bg-amber-400 text-zinc-900 rounded-lg active:bg-amber-300 font-medium disabled:opacity-40"
          >
            {confirmLabel ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
