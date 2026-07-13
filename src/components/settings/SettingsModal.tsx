import { useRef, useState } from "react";
import Modal from "../common/Modal";
import ConfirmDialog from "../common/ConfirmDialog";
import { useStore } from "../../store/useStore";
import { downloadFile, toCSV, dayjs } from "../../lib/utils";
import { Download, Upload, Trash2, Plus, RotateCcw } from "lucide-react";

export default function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const categories = useStore((s) => s.categories);
  const addCategory = useStore((s) => s.addCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);
  const updateCategory = useStore((s) => s.updateCategory);
  const blocks = useStore((s) => s.blocks);
  const importData = useStore((s) => s.importData);
  const resetData = useStore((s) => s.resetData);
  const pushToast = useStore((s) => s.pushToast);

  const [newCat, setNewCat] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function exportJSON() {
    const state = useStore.getState();
    const { toasts: _t, ...rest } = state;
    void _t;
    downloadFile(`logbook-backup-${dayjs().format("YYYY-MM-DD")}.json`, JSON.stringify(rest, null, 2), "application/json");
    updateSettings({ lastBackupAt: Date.now() });
    pushToast("Backup exported as JSON");
  }

  function exportCSV() {
    const rows = blocks.map((b) => ({
      date: b.date,
      startHour: b.startHour,
      durationHours: b.durationHours,
      title: b.title,
      category: categories.find((c) => c.id === b.categoryId)?.name ?? b.categoryId,
      status: b.status,
      mood: b.mood ?? "",
      priority: b.priority,
      notes: (b.notes ?? "").replace(/\n/g, " "),
    }));
    downloadFile(`logbook-blocks-${dayjs().format("YYYY-MM-DD")}.csv`, toCSV(rows), "text/csv");
    pushToast("Blocks exported as CSV");
  }

  function exportPDF() {
    window.print();
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        importData(data);
        pushToast("Backup imported successfully");
      } catch {
        pushToast("Could not read that file — is it a valid backup JSON?");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <>
      <Modal open={open} onClose={onClose} title="Settings" width="max-w-xl">
        <div className="space-y-6">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-fog-500 mb-2">Working hours</h4>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={0}
                max={23}
                value={settings.workingHoursStart}
                onChange={(e) => updateSettings({ workingHoursStart: Number(e.target.value) })}
                className="w-16 rounded-lg bg-hull-900 border border-hull-600 px-2 py-1.5 text-sm font-mono text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
              />
              <span className="text-fog-500 text-sm">to</span>
              <input
                type="number"
                min={0}
                max={23}
                value={settings.workingHoursEnd}
                onChange={(e) => updateSettings({ workingHoursEnd: Number(e.target.value) })}
                className="w-16 rounded-lg bg-hull-900 border border-hull-600 px-2 py-1.5 text-sm font-mono text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
              />
              <label className="ml-auto flex items-center gap-2 text-sm text-fog-300">
                <input
                  type="checkbox"
                  checked={settings.weekStartsMonday}
                  onChange={(e) => updateSettings({ weekStartsMonday: e.target.checked })}
                  className="accent-brass-500"
                />
                Week starts Monday
              </label>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-fog-500 mb-2">Categories</h4>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={c.color}
                    onChange={(e) => updateCategory(c.id, { color: e.target.value })}
                    className="h-7 w-7 rounded-md border border-hull-600 bg-transparent cursor-pointer"
                  />
                  <input
                    value={c.name}
                    onChange={(e) => updateCategory(c.id, { name: e.target.value })}
                    className="flex-1 rounded-md bg-hull-900 border border-hull-600 px-2 py-1.5 text-sm text-fog-100 focus:outline-none focus:ring-1 focus:ring-brass-500"
                  />
                  <button onClick={() => deleteCategory(c.id)} className="text-fog-700 hover:text-coral-400 p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <input
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                placeholder="New category name"
                className="flex-1 rounded-lg bg-hull-900 border border-hull-600 px-3 py-2 text-sm text-fog-100 focus:outline-none focus:ring-2 focus:ring-brass-500"
              />
              <button
                onClick={() => {
                  if (!newCat.trim()) return;
                  addCategory({ name: newCat.trim(), color: "#8c93a6" });
                  setNewCat("");
                }}
                className="px-3 rounded-lg bg-hull-700 hover:bg-hull-600 text-fog-100 text-sm flex items-center gap-1"
              >
                <Plus size={14} /> Add
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-fog-500 mb-2">Notifications</h4>
            <label className="flex items-center gap-2 text-sm text-fog-300">
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={async (e) => {
                  if (e.target.checked && "Notification" in window) {
                    const perm = await Notification.requestPermission();
                    updateSettings({ notificationsEnabled: perm === "granted" });
                    if (perm !== "granted") pushToast("Browser notifications were blocked");
                  } else {
                    updateSettings({ notificationsEnabled: false });
                  }
                }}
                className="accent-brass-500"
              />
              Enable reminders before activities & weekly reflection
            </label>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-fog-500 mb-2">Backup & data</h4>
            <div className="flex flex-wrap gap-2">
              <button onClick={exportJSON} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-hull-700 hover:bg-hull-600 text-fog-100">
                <Download size={13} /> Export JSON
              </button>
              <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-hull-700 hover:bg-hull-600 text-fog-100">
                <Download size={13} /> Export CSV
              </button>
              <button onClick={exportPDF} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-hull-700 hover:bg-hull-600 text-fog-100">
                <Download size={13} /> Export PDF (print)
              </button>
              <button onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-hull-700 hover:bg-hull-600 text-fog-100">
                <Upload size={13} /> Import JSON
              </button>
              <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
              <button
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-coral-600/15 hover:bg-coral-600/25 text-coral-400 ml-auto"
              >
                <RotateCcw size={13} /> Reset all data
              </button>
            </div>
            <p className="text-[11px] text-fog-700 mt-2">
              Backup reminder every {settings.backupFrequencyDays} days.{" "}
              {settings.lastBackupAt && `Last backup: ${dayjs(settings.lastBackupAt).format("D MMM, HH:mm")}.`}
            </p>
          </div>
        </div>
      </Modal>
      <ConfirmDialog
        open={confirmReset}
        title="Reset all data?"
        message="This permanently deletes every block, journal entry, reflection, goal, and habit. Export a backup first if you're not sure."
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetData();
          setConfirmReset(false);
          onClose();
        }}
      />
    </>
  );
}
