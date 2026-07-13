import { useMemo, useRef, useState } from "react";
import { useStore } from "../../store/useStore";
import { dayjs, hourLabel, clamp } from "../../lib/utils";
import type { TimeBlock } from "../../types";
import TimeBlockCard, { ROW_HEIGHT } from "./TimeBlockCard";
import BlockModal from "./BlockModal";
import { Plus } from "lucide-react";

export default function WeekCalendar({ weekStart }: { weekStart: dayjs.Dayjs }) {
  const blocks = useStore((s) => s.blocks);
  const categories = useStore((s) => s.categories);
  const settings = useStore((s) => s.settings);
  const updateBlock = useStore((s) => s.updateBlock);
  const addBlock = useStore((s) => s.addBlock);

  const [editing, setEditing] = useState<{ block?: TimeBlock; date?: string; hour?: number } | null>(null);
  const [drag, setDrag] = useState<{
    id: string;
    mode: "move" | "resize";
    startY: number;
    startX: number;
    origHour: number;
    origDuration: number;
    origDate: string;
    dayIndex: number;
  } | null>(null);
  const [ghost, setGhost] = useState<{ date: string; hour: number; duration: number } | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => weekStart.add(i, "day")),
    [weekStart]
  );
  const hours = useMemo(() => {
    const arr: number[] = [];
    for (let h = settings.workingHoursStart; h <= settings.workingHoursEnd; h++) arr.push(h);
    return arr;
  }, [settings.workingHoursStart, settings.workingHoursEnd]);

  const categoryMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);

  function blocksForDay(dateStr: string) {
    return blocks.filter((b) => b.date === dateStr);
  }

  function handleMoveStart(e: React.PointerEvent, block: TimeBlock, dayIndex: number) {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      id: block.id,
      mode: "move",
      startY: e.clientY,
      startX: e.clientX,
      origHour: block.startHour,
      origDuration: block.durationHours,
      origDate: block.date,
      dayIndex,
    });
  }

  function handleResizeStart(e: React.PointerEvent, block: TimeBlock, dayIndex: number) {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      id: block.id,
      mode: "resize",
      startY: e.clientY,
      startX: e.clientX,
      origHour: block.startHour,
      origDuration: block.durationHours,
      origDate: block.date,
      dayIndex,
    });
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!drag || !gridRef.current) return;
    const rect = gridRef.current.getBoundingClientRect();
    const colWidth = rect.width / 7;

    if (drag.mode === "resize") {
      const deltaY = e.clientY - drag.startY;
      const deltaHours = Math.round(deltaY / ROW_HEIGHT * 4) / 4;
      const newDuration = clamp(drag.origDuration + deltaHours, 0.5, hours.length);
      setGhost({ date: drag.origDate, hour: drag.origHour, duration: newDuration });
    } else {
      const deltaY = e.clientY - drag.startY;
      const deltaX = e.clientX - drag.startX;
      const deltaHours = Math.round(deltaY / ROW_HEIGHT);
      const deltaDays = Math.round(deltaX / colWidth);
      const newDayIndex = clamp(drag.dayIndex + deltaDays, 0, 6);
      const newHour = clamp(
        drag.origHour + deltaHours,
        settings.workingHoursStart,
        settings.workingHoursEnd - drag.origDuration + 1
      );
      setGhost({ date: days[newDayIndex].format("YYYY-MM-DD"), hour: newHour, duration: drag.origDuration });
    }
  }

  function handlePointerUp() {
    if (!drag || !ghost) {
      setDrag(null);
      setGhost(null);
      return;
    }
    updateBlock(drag.id, { date: ghost.date, startHour: ghost.hour, durationHours: ghost.duration });
    setDrag(null);
    setGhost(null);
  }

  function handleCellClick(dateStr: string, hour: number) {
    setEditing({ date: dateStr, hour });
  }

  const now = dayjs();
  const nowOffset =
    now.hour() >= settings.workingHoursStart && now.hour() <= settings.workingHoursEnd
      ? (now.hour() - settings.workingHoursStart) * ROW_HEIGHT + (now.minute() / 60) * ROW_HEIGHT
      : null;

  return (
    <div className="rounded-2xl border border-hull-600 bg-hull-800/60 overflow-hidden">
      {/* Day headers */}
      <div className="grid sticky top-0 z-30 bg-hull-800/95 backdrop-blur border-b border-hull-600" style={{ gridTemplateColumns: "56px repeat(7, 1fr)" }}>
        <div />
        {days.map((d) => {
          const isToday = d.isSame(now, "day");
          return (
            <div key={d.format("YYYY-MM-DD")} className="px-2 py-3 text-center border-l border-hull-700">
              <div className="text-[11px] font-mono uppercase tracking-wider text-fog-500">{d.format("ddd")}</div>
              <div
                className={`mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full font-display text-sm font-semibold ${
                  isToday ? "bg-brass-500 text-hull-950" : "text-fog-100"
                }`}
              >
                {d.format("D")}
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid body */}
      <div
        className="relative grid overflow-x-auto"
        style={{ gridTemplateColumns: "56px repeat(7, 1fr)" }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Hour labels column */}
        <div className="relative">
          {hours.map((h) => (
            <div
              key={h}
              className="text-right pr-2 text-[10px] font-mono text-fog-500 border-t border-hull-700"
              style={{ height: ROW_HEIGHT }}
            >
              <span className="relative -top-1.5">{hourLabel(h)}</span>
            </div>
          ))}
        </div>

        {/* Day columns */}
        <div className="col-span-7 grid grid-cols-7 relative" ref={gridRef}>
          {nowOffset !== null && (
            <div
              className="absolute left-0 right-0 h-px bg-coral-500 z-20 pointer-events-none"
              style={{ top: nowOffset }}
            >
              <span className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-coral-500" />
            </div>
          )}
          {days.map((d, dayIndex) => {
            const dateStr = d.format("YYYY-MM-DD");
            const dayBlocks = blocksForDay(dateStr);
            return (
              <div key={dateStr} className="relative border-l border-hull-700">
                {hours.map((h) => (
                  <div
                    key={h}
                    className="group/cell border-t border-hull-700 hover:bg-hull-700/40 cursor-pointer transition-colors"
                    style={{ height: ROW_HEIGHT }}
                    onClick={() => handleCellClick(dateStr, h)}
                  >
                    <Plus
                      size={12}
                      className="mx-auto mt-1 text-fog-700 opacity-0 group-hover/cell:opacity-100 transition-opacity"
                    />
                  </div>
                ))}
                {dayBlocks.map((b) => {
                  const isDragging = drag?.id === b.id;
                  const displayHour = isDragging && ghost ? ghost.hour : b.startHour;
                  const displayDuration = isDragging && ghost ? ghost.duration : b.durationHours;
                  const displayDate = isDragging && ghost ? ghost.date : b.date;
                  if (displayDate !== dateStr) return null;
                  return (
                    <div
                      key={b.id}
                      className="absolute left-0 right-0"
                      style={{
                        top: (displayHour - settings.workingHoursStart) * ROW_HEIGHT,
                        height: displayDuration * ROW_HEIGHT,
                        zIndex: isDragging ? 40 : 10,
                      }}
                    >
                      <TimeBlockCard
                        block={b}
                        category={categoryMap[b.categoryId]}
                        onOpen={() => setEditing({ block: b })}
                        onMoveStart={(e) => handleMoveStart(e, b, dayIndex)}
                        onResizeStart={(e) => handleResizeStart(e, b, dayIndex)}
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <BlockModal
        open={!!editing}
        block={editing?.block}
        defaultDate={editing?.date}
        defaultHour={editing?.hour}
        onClose={() => setEditing(null)}
        onCreate={(payload) => {
          addBlock(payload);
          setEditing(null);
        }}
      />
    </div>
  );
}
