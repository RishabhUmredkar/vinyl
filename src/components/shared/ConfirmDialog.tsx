import { X } from "lucide-react";

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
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
        <h3 className="text-base font-bold text-zinc-100 mb-2 pr-6">
          {title}
        </h3>
        <p className="text-sm text-zinc-400 mb-5">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 text-sm bg-zinc-800 text-zinc-300 rounded-lg active:bg-zinc-700"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 text-sm bg-red-500/20 text-red-400 rounded-lg active:bg-red-500/30 font-medium"
          >
            {confirmLabel ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
