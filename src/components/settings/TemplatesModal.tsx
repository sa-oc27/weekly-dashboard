import { useState } from "react";
import Modal from "../common/Modal";
import { useStore } from "../../store/useStore";
import { dayjs } from "../../lib/utils";
import { Trash2, LayoutTemplate, Copy } from "lucide-react";

export default function TemplatesModal({
  open,
  onClose,
  weekStart,
}: {
  open: boolean;
  onClose: () => void;
  weekStart: ReturnType<typeof dayjs>;
}) {
  const templates = useStore((s) => s.templates);
  const saveTemplate = useStore((s) => s.saveTemplate);
  const applyTemplate = useStore((s) => s.applyTemplate);
  const deleteTemplate = useStore((s) => s.deleteTemplate);
  const copyWeek = useStore((s) => s.copyWeek);
  const [name, setName] = useState("");

  const weekDates = Array.from({ length: 7 }, (_, i) => weekStart.add(i, "day").format("YYYY-MM-DD"));

  return (
    <Modal open={open} onClose={onClose} title="Templates & week tools" width="max-w-lg">
      <div className="space-y-5">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-fog-500 mb-2">Save current week as template</h4>
          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Typical study week"
              className="flex-1 rounded-lg bg-hull-900 border border-hull-600 px-3 py-2 text-sm text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
            />
            <button
              onClick={() => {
                if (!name.trim()) return;
                saveTemplate(name.trim(), weekDates);
                setName("");
              }}
              className="px-3.5 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-hull-950 text-sm font-semibold"
            >
              Save
            </button>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-fog-500 mb-2">Your templates</h4>
          {templates.length === 0 && <p className="text-sm text-fog-700">No templates saved yet.</p>}
          <div className="space-y-1.5">
            {templates.map((t) => (
              <div key={t.id} className="flex items-center gap-2 rounded-lg border border-hull-600 px-3 py-2">
                <LayoutTemplate size={14} className="text-brass-400 shrink-0" />
                <span className="text-sm text-fog-100 flex-1 truncate">{t.name}</span>
                <span className="text-[11px] font-mono text-fog-500">{t.blocks.length} blocks</span>
                <button
                  onClick={() => applyTemplate(t.id, weekStart.format("YYYY-MM-DD"))}
                  className="text-xs font-medium text-teal-400 hover:text-teal-300"
                >
                  Apply to this week
                </button>
                <button onClick={() => deleteTemplate(t.id)} className="text-fog-700 hover:text-coral-400">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-fog-500 mb-2">Copy previous week</h4>
          <button
            onClick={() => copyWeek(weekStart.subtract(1, "week").format("YYYY-MM-DD"), weekStart.format("YYYY-MM-DD"))}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-hull-700 hover:bg-hull-600 text-fog-100"
          >
            <Copy size={13} /> Duplicate last week into this week
          </button>
        </div>
      </div>
    </Modal>
  );
}
