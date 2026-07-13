import { useMemo, useState } from "react";
import Modal from "../common/Modal";
import { useStore } from "../../store/useStore";
import { MOOD_EMOJI } from "../../types";
import { dayjs, weekKeyOf } from "../../lib/utils";
import { Search as SearchIcon } from "lucide-react";
import BlockModal from "../calendar/BlockModal";
import type { TimeBlock } from "../../types";

export default function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const blocks = useStore((s) => s.blocks);
  const categories = useStore((s) => s.categories);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editing, setEditing] = useState<TimeBlock | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blocks
      .filter((b) => {
        if (statusFilter !== "all" && b.status !== statusFilter) return false;
        if (!q) return true;
        const cat = categories.find((c) => c.id === b.categoryId)?.name ?? "";
        return (
          b.title.toLowerCase().includes(q) ||
          cat.toLowerCase().includes(q) ||
          b.date.includes(q) ||
          weekKeyOf(dayjs(b.date)).toLowerCase().includes(q) ||
          (b.mood ?? "").includes(q) ||
          b.status.includes(q)
        );
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 60);
  }, [blocks, categories, query, statusFilter]);

  return (
    <>
      <Modal open={open} onClose={onClose} title="Search activities" width="max-w-xl">
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fog-500" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, category, mood, date, week…"
              className="w-full rounded-lg bg-hull-900 border border-hull-600 pl-8 pr-3 py-2 text-sm text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg bg-hull-900 border border-hull-600 px-2 py-2 text-xs text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
          >
            <option value="all">All status</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In Progress</option>
            <option value="missed">Missed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="space-y-1 max-h-96 overflow-y-auto">
          {results.length === 0 && <p className="text-sm text-fog-700 py-6 text-center">No matching activities.</p>}
          {results.map((b) => {
            const cat = categories.find((c) => c.id === b.categoryId);
            return (
              <button
                key={b.id}
                onClick={() => setEditing(b)}
                className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 hover:bg-hull-700/60 text-left transition-colors"
              >
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: cat?.color }} />
                <span className="text-sm text-fog-100 truncate flex-1">{b.title}</span>
                {b.mood && <span className="text-xs">{MOOD_EMOJI[b.mood]}</span>}
                <span className="text-[11px] font-mono text-fog-500 shrink-0">{dayjs(b.date).format("D MMM")}</span>
              </button>
            );
          })}
        </div>
      </Modal>
      <BlockModal
        open={!!editing}
        block={editing ?? undefined}
        onClose={() => setEditing(null)}
        onCreate={() => setEditing(null)}
      />
    </>
  );
}
