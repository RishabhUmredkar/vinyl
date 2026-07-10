import { useEffect, useRef } from "react";
import { audioEngine } from "../../services/AudioEngine";
import { usePlayerStore } from "../../stores/playerStore";

const BAR_COUNT = 32;

export function Visualizer() {
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  useEffect(() => {
    const dataArray = new Uint8Array(BAR_COUNT);

    function tick() {
      const analyser = audioEngine.getAnalyser();

      if (isPlaying && analyser) {
        analyser.getByteFrequencyData(dataArray);
        barRefs.current.forEach((bar, i) => {
          if (!bar) return;
          const v = dataArray[i % dataArray.length] ?? 0;
          bar.style.height = `${Math.max(4, (v / 255) * 64)}px`;
        });
      } else if (isPlaying) {
        // No analyser available (e.g. CORS blocked it) — fall back to a
        // gentle animated placeholder so it doesn't look broken.
        barRefs.current.forEach((bar) => {
          if (!bar) return;
          bar.style.height = `${4 + Math.random() * 40}px`;
        });
      } else {
        barRefs.current.forEach((bar) => {
          if (!bar) return;
          bar.style.height = "4px";
        });
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  return (
    <div className="flex items-end justify-center gap-1 h-16">
      {Array.from({ length: BAR_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            barRefs.current[i] = el;
          }}
          className="w-1 rounded-t bg-gradient-to-t from-amber-600 to-amber-400"
          style={{ height: "4px" }}
        />
      ))}
    </div>
  );
}