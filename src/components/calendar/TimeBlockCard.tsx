import { useRef } from "react";
import type { TimeBlock, Category } from "../../types";
import { MOOD_EMOJI } from "../../types";
import { cn } from "../../lib/utils";

const ROW_HEIGHT = 52;

const STATUS_STYLE: Record<TimeBlock["status"], string> = {
  completed: "opacity-100",
  "in-progress": "opacity-100",
  missed: "opacity-60 line-through decoration-1",
  cancelled: "opacity-40 line-through decoration-2",
};

export default function TimeBlockCard({
  block,
  category,
  onOpen,
  onMoveStart,
  onResizeStart,
  compact,
}: {
  block: TimeBlock;
  category?: Category;
  onOpen: () => void;
  onMoveStart: (e: React.PointerEvent) => void;
  onResizeStart: (e: React.PointerEvent) => void;
  compact?: boolean;
}) {
  const color = block.color || category?.color || "#8c93a6";
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      className={cn(
        "group absolute inset-x-0.5 inset-y-0 rounded-lg border px-2 py-1 cursor-grab active:cursor-grabbing select-none rivet-corners overflow-hidden",
        "shadow-sm hover:shadow-md hover:z-20 transition-shadow",
        STATUS_STYLE[block.status]
      )}
      style={{
        backgroundColor: `color-mix(in srgb, ${color} 22%, var(--color-hull-800))`,
        borderColor: `color-mix(in srgb, ${color} 55%, transparent)`,
      }}
      onPointerDown={onMoveStart}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      title={block.title}
    >
      <div className="flex items-start justify-between gap-1 min-w-0">
        <span
          className="text-[11px] font-medium leading-tight truncate"
          style={{ color: `color-mix(in srgb, ${color} 75%, white)` }}
        >
          {block.title || "Untitled"}
        </span>
        {block.mood && !compact && <span className="text-[11px] shrink-0">{MOOD_EMOJI[block.mood]}</span>}
      </div>
      {block.durationHours >= 1.5 && !compact && (
        <div className="text-[10px] font-mono text-fog-500 mt-0.5 truncate">{category?.name}</div>
      )}
      {block.status === "in-progress" && (
        <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" />
      )}
      <div
        className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize opacity-0 group-hover:opacity-100"
        onPointerDown={(e) => {
          e.stopPropagation();
          onResizeStart(e);
        }}
      >
        <div className="mx-auto mt-1 h-0.5 w-6 rounded-full bg-fog-500" />
      </div>
    </div>
  );
}

export { ROW_HEIGHT };
