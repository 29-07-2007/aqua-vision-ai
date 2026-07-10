import { useRef, useState } from "react";
import { GripVertical } from "lucide-react";

/** Lightweight image compare slider (no external dep). */
export function ImageCompareSlider({ left, right, leftLabel, rightLabel }: { left: string; right: string; leftLabel?: string; rightLabel?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);

  const onMove = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  };

  return (
    <div
      ref={ref}
      className="relative aspect-video w-full select-none overflow-hidden rounded-2xl border border-border/60 bg-black"
      onMouseMove={(e) => dragging.current && onMove(e.clientX)}
      onMouseUp={() => (dragging.current = false)}
      onMouseLeave={() => (dragging.current = false)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
    >
      <img src={right} alt="After" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img src={left} alt="Before" className="absolute inset-0 h-full w-full object-cover" style={{ width: `${(100 / Math.max(pos, 0.01)) * 100}%` }} />
      </div>
      {leftLabel && <div className="absolute left-3 top-3 rounded-md bg-black/50 px-2 py-1 text-xs text-white">{leftLabel}</div>}
      {rightLabel && <div className="absolute right-3 top-3 rounded-md bg-black/50 px-2 py-1 text-xs text-white">{rightLabel}</div>}
      <div
        className="absolute inset-y-0"
        style={{ left: `${pos}%`, transform: "translateX(-50%)" }}
      >
        <div className="h-full w-0.5 bg-white/80" />
        <button
          type="button"
          onMouseDown={() => (dragging.current = true)}
          onTouchStart={() => (dragging.current = true)}
          className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-white shadow-lg"
          aria-label="Compare"
        >
          <GripVertical className="size-4 text-slate-900" />
        </button>
      </div>
    </div>
  );
}