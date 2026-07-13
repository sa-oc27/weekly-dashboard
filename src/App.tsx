import { useMemo, useState } from "react";
import Navbar from "./components/layout/Navbar";
import WeekCalendar from "./components/calendar/WeekCalendar";
import BlockModal from "./components/calendar/BlockModal";
import StatsOverview from "./components/dashboard/StatsOverview";
import DashboardSection from "./components/dashboard/DashboardSection";
import StatisticsSummary from "./components/dashboard/StatisticsSummary";
import WeeklyReflection from "./components/reflection/WeeklyReflection";
import DailyJournal from "./components/journal/DailyJournal";
import Goals from "./components/goals/Goals";
import HabitTracker from "./components/habits/HabitTracker";
import SettingsModal from "./components/settings/SettingsModal";
import TemplatesModal from "./components/settings/TemplatesModal";
import SearchModal from "./components/search/SearchModal";
import ToastHost from "./components/common/ToastHost";
import { useStore } from "./store/useStore";
import { dayjs, weekKeyOf, getWeekDates } from "./lib/utils";
import { Compass } from "lucide-react";

function App() {
  const settings = useStore((s) => s.settings);
  const addBlock = useStore((s) => s.addBlock);
  const [weekStart, setWeekStart] = useState(() => dayjs().startOf(settings.weekStartsMonday ? "isoWeek" : "week"));
  const [quickAdd, setQuickAdd] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const days = useMemo(() => getWeekDates(weekStart, settings.weekStartsMonday), [weekStart, settings.weekStartsMonday]);
  const weekDates = useMemo(() => days.map((d) => d.format("YYYY-MM-DD")), [days]);
  const weekKey = useMemo(() => weekKeyOf(weekStart), [weekStart]);

  return (
    <div className="min-h-screen">
      <Navbar
        weekStart={weekStart}
        onWeekChange={setWeekStart}
        onQuickAdd={() => setQuickAdd(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenTemplates={() => setTemplatesOpen(true)}
      />

      <main className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 space-y-8">
        <StatsOverview weekDates={weekDates} />

        <div>
          <h2 className="font-display text-lg font-semibold text-fog-100 mb-3">Weekly Calendar</h2>
          <WeekCalendar weekStart={weekStart} />
        </div>

        <DailyJournal days={days} />

        <WeeklyReflection weekKey={weekKey} />

        <div>
          <h2 className="font-display text-lg font-semibold text-fog-100 mb-3">Dashboard</h2>
          <DashboardSection weekDates={weekDates} />
        </div>

        <StatisticsSummary />

        <div>
          <h2 className="font-display text-lg font-semibold text-fog-100 mb-3">Goals</h2>
          <Goals weekKey={weekKey} monthKey={weekStart.format("YYYY-MM")} yearKey={weekStart.format("YYYY")} />
        </div>

        <HabitTracker days={days} />
      </main>

      <footer className="border-t border-hull-600 mt-10">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-fog-500">
          <div className="flex items-center gap-1.5">
            <Compass size={14} className="text-brass-400" />
            <span className="font-display">Logbook</span>
            <span className="text-fog-700">— weekly time blocking & self evaluation</span>
          </div>
          <span className="font-mono">All data stays on this device, in your browser's local storage.</span>
        </div>
      </footer>

      <BlockModal
        open={quickAdd}
        defaultDate={dayjs().format("YYYY-MM-DD")}
        defaultHour={dayjs().hour()}
        onClose={() => setQuickAdd(false)}
        onCreate={(payload) => {
          addBlock(payload);
          setQuickAdd(false);
        }}
      />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <TemplatesModal open={templatesOpen} onClose={() => setTemplatesOpen(false)} weekStart={weekStart} />
      <ToastHost />
    </div>
  );
}

export default App;
