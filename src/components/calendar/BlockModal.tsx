import { useEffect, useState } from "react";
import Modal from "../common/Modal";
import ConfirmDialog from "../common/ConfirmDialog";
import { useStore } from "../../store/useStore";
import type { Mood, Status, TimeBlock } from "../../types";
import { MOOD_EMOJI } from "../../types";
import { Copy, Trash2 } from "lucide-react";
import { dayjs } from "../../lib/utils";

const STATUS_OPTIONS: { value: Status; label: string; color: string }[] = [
  { value: "completed", label: "Completed", color: "var(--color-foam-500)" },
  { value: "in-progress", label: "In Progress", color: "var(--color-teal-500)" },
  { value: "missed", label: "Missed", color: "var(--color-coral-500)" },
  { value: "cancelled", label: "Cancelled", color: "var(--color-fog-500)" },
];

export default function BlockModal({
  open,
  block,
  defaultDate,
  defaultHour,
  onClose,
  onCreate,
}: {
  open: boolean;
  block?: TimeBlock;
  defaultDate?: string;
  defaultHour?: number;
  onClose: () => void;
  onCreate: (b: Omit<TimeBlock, "id" | "createdAt" | "updatedAt">) => void;
}) {
  const categories = useStore((s) => s.categories);
  const updateBlock = useStore((s) => s.updateBlock);
  const deleteBlock = useStore((s) => s.deleteBlock);
  const duplicateBlock = useStore((s) => s.duplicateBlock);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "other");
  const [status, setStatus] = useState<Status>("in-progress");
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState<TimeBlock["priority"]>("medium");
  const [date, setDate] = useState(defaultDate ?? dayjs().format("YYYY-MM-DD"));
  const [startHour, setStartHour] = useState(defaultHour ?? 8);
  const [duration, setDuration] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (block) {
      setTitle(block.title);
      setCategoryId(block.categoryId);
      setStatus(block.status);
      setMood(block.mood);
      setNotes(block.notes ?? "");
      setPriority(block.priority);
      setDate(block.date);
      setStartHour(block.startHour);
      setDuration(block.durationHours);
    } else {
      setTitle("");
      setCategoryId(categories[0]?.id ?? "other");
      setStatus("in-progress");
      setMood(undefined);
      setNotes("");
      setPriority("medium");
      setDate(defaultDate ?? dayjs().format("YYYY-MM-DD"));
      setStartHour(defaultHour ?? 8);
      setDuration(1);
    }
  }, [block, defaultDate, defaultHour, open, categories]);

  function save() {
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      categoryId,
      status,
      mood,
      notes,
      priority,
      date,
      startHour,
      durationHours: duration,
    };
    if (block) {
      updateBlock(block.id, payload);
      onClose();
    } else {
      onCreate(payload);
    }
  }

  return (
    <>
      <Modal open={open} onClose={onClose} title={block ? "Edit Block" : "New Time Block"}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-fog-500 mb-1 block">Title</label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Hull Design Studio"
              className="w-full rounded-lg bg-hull-900 border border-hull-600 px-3 py-2 text-sm text-fog-100 placeholder:text-fog-700 focus:outline-none focus:ring-2 focus:ring-brass-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-fog-500 mb-1 block">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg bg-hull-900 border border-hull-600 px-2 py-2 text-sm text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-fog-500 mb-1 block">Start hour</label>
              <input
                type="number"
                min={0}
                max={23}
                value={startHour}
                onChange={(e) => setStartHour(Number(e.target.value))}
                className="w-full rounded-lg bg-hull-900 border border-hull-600 px-2 py-2 text-sm text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500 font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-fog-500 mb-1 block">Duration (h)</label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                max={18}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full rounded-lg bg-hull-900 border border-hull-600 px-2 py-2 text-sm text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-fog-500 mb-1.5 block">Category</label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategoryId(c.id)}
                  className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all"
                  style={{
                    borderColor: categoryId === c.id ? c.color : "var(--color-hull-600)",
                    backgroundColor: categoryId === c.id ? `color-mix(in srgb, ${c.color} 20%, transparent)` : "transparent",
                    color: categoryId === c.id ? c.color : "var(--color-fog-300)",
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-fog-500 mb-1.5 block">Status</label>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setStatus(s.value)}
                  className="rounded-full border px-2.5 py-1 text-xs font-medium transition-all"
                  style={{
                    borderColor: status === s.value ? s.color : "var(--color-hull-600)",
                    backgroundColor: status === s.value ? `color-mix(in srgb, ${s.color} 20%, transparent)` : "transparent",
                    color: status === s.value ? s.color : "var(--color-fog-300)",
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-fog-500 mb-1.5 block">Mood</label>
              <div className="flex flex-wrap gap-1">
                {(Object.keys(MOOD_EMOJI) as Mood[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMood(mood === m ? undefined : m)}
                    className={`h-8 w-8 rounded-lg text-base flex items-center justify-center border transition-colors ${
                      mood === m ? "border-brass-500 bg-brass-500/15" : "border-transparent hover:bg-hull-700"
                    }`}
                    title={m}
                  >
                    {MOOD_EMOJI[m]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-fog-500 mb-1.5 block">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TimeBlock["priority"])}
                className="w-full rounded-lg bg-hull-900 border border-hull-600 px-3 py-2 text-sm text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-fog-500 mb-1 block">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Any details worth logging…"
              className="w-full rounded-lg bg-hull-900 border border-hull-600 px-3 py-2 text-sm text-fog-100 placeholder:text-fog-700 focus:outline-none focus:ring-2 focus:ring-brass-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-hull-700">
            <div className="flex gap-1.5">
              {block && (
                <>
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="p-2 rounded-lg text-coral-400 hover:bg-coral-500/15 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button
                    onClick={() => {
                      duplicateBlock(block.id);
                      onClose();
                    }}
                    className="p-2 rounded-lg text-fog-300 hover:bg-hull-700 transition-colors"
                    title="Duplicate"
                  >
                    <Copy size={16} />
                  </button>
                </>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={onClose} className="px-3.5 py-2 rounded-lg text-sm font-medium text-fog-300 hover:bg-hull-700 transition-colors">
                Cancel
              </button>
              <button
                onClick={save}
                disabled={!title.trim()}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-brass-500 hover:bg-brass-400 text-hull-950 transition-colors disabled:opacity-40"
              >
                {block ? "Save changes" : "Add block"}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {block && (
        <ConfirmDialog
          open={confirmDelete}
          title="Delete this block?"
          message={`"${block.title}" will be removed from your log. You can undo this for a few seconds after.`}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deleteBlock(block.id);
            setConfirmDelete(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
