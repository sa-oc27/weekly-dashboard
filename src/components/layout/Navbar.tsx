import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Compass, Moon, Plus, Search, Settings, Sun, LayoutTemplate } from "lucide-react";
import { dayjs, weekKeyOf } from "../../lib/utils";
import { useStore } from "../../store/useStore";

export default function Navbar({
  weekStart,
  onWeekChange,
  onQuickAdd,
  onOpenSearch,
  onOpenSettings,
  onOpenTemplates,
}: {
  weekStart: dayjs.Dayjs;
  onWeekChange: (d: dayjs.Dayjs) => void;
  onQuickAdd: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenTemplates: () => void;
}) {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const [now, setNow] = useState(dayjs());

  useEffect(() => {
    const t = setInterval(() => setNow(dayjs()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const isLight =
      settings.theme === "light" ||
      (settings.theme === "system" && window.matchMedia("(prefers-color-scheme: light)").matches);
    root.classList.toggle("light", isLight);
  }, [settings.theme]);

  function cycleTheme() {
    const next = settings.theme === "dark" ? "light" : settings.theme === "light" ? "system" : "dark";
    updateSettings({ theme: next });
  }

  const weekEnd = weekStart.add(6, "day");
  const isCurrentWeek = weekKeyOf(now) === weekKeyOf(weekStart);

  return (
    <header className="sticky top-0 z-40 border-b border-hull-600 bg-hull-950/85 backdrop-blur-md">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-3 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 mr-2">
          <div className="h-8 w-8 rounded-lg bg-brass-500/15 border border-brass-500/40 flex items-center justify-center">
            <Compass size={17} className="text-brass-400" />
          </div>
          <span className="font-display font-semibold text-fog-100 hidden sm:inline">Logbook</span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-hull-600 bg-hull-800/60 px-1 py-1">
          <button
            onClick={() => onWeekChange(weekStart.subtract(1, "week"))}
            className="p-1.5 rounded-md hover:bg-hull-700 text-fog-300 transition-colors"
            aria-label="Previous week"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => onWeekChange(dayjs().startOf(settings.weekStartsMonday ? "isoWeek" : "week"))}
            className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors ${
              isCurrentWeek ? "text-brass-400" : "text-fog-300 hover:bg-hull-700"
            }`}
          >
            {weekStart.format("D MMM")} – {weekEnd.format("D MMM")}
          </button>
          <button
            onClick={() => onWeekChange(weekStart.add(1, "week"))}
            className="p-1.5 rounded-md hover:bg-hull-700 text-fog-300 transition-colors"
            aria-label="Next week"
          >
            <ChevronRight size={16} />
          </button>
          <input
            type="date"
            className="bg-transparent text-[11px] text-fog-500 w-[110px] pl-1 focus:outline-none"
            onChange={(e) => e.target.value && onWeekChange(dayjs(e.target.value))}
          />
        </div>

        <div className="flex-1" />

        <button
          onClick={onOpenTemplates}
          className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-fog-300 hover:bg-hull-800 border border-transparent hover:border-hull-600 transition-colors"
        >
          <LayoutTemplate size={15} /> Templates
        </button>
        <button
          onClick={onOpenSearch}
          className="p-2 rounded-lg text-fog-300 hover:bg-hull-800 border border-transparent hover:border-hull-600 transition-colors"
          aria-label="Search"
        >
          <Search size={16} />
        </button>
        <button
          onClick={cycleTheme}
          className="p-2 rounded-lg text-fog-300 hover:bg-hull-800 border border-transparent hover:border-hull-600 transition-colors"
          aria-label="Toggle theme"
          title={`Theme: ${settings.theme}`}
        >
          {settings.theme === "dark" ? <Moon size={16} /> : settings.theme === "light" ? <Sun size={16} /> : <Compass size={16} />}
        </button>
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg text-fog-300 hover:bg-hull-800 border border-transparent hover:border-hull-600 transition-colors"
          aria-label="Settings"
        >
          <Settings size={16} />
        </button>
        <button
          onClick={onQuickAdd}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-brass-500 hover:bg-brass-400 text-hull-950 transition-colors shadow-sm"
        >
          <Plus size={16} /> <span className="hidden sm:inline">Quick add</span>
        </button>
      </div>
    </header>
  );
}
