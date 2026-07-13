import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppSettings,
  AppState,
  Category,
  DailyJournalEntry,
  Goal,
  TimeBlock,
  WeekTemplate,
  WeeklyReflection,
} from "../types";
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, sampleBlocksForCurrentWeek } from "../data/defaultData";
import { uid, weekKeyOf, dayjs } from "../lib/utils";

interface Toast {
  id: string;
  message: string;
  action?: { label: string; onClick: () => void };
}

interface Store extends AppState {
  toasts: Toast[];
  pushToast: (message: string, action?: Toast["action"]) => void;
  dismissToast: (id: string) => void;

  addCategory: (c: Omit<Category, "id">) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  addBlock: (b: Omit<TimeBlock, "id" | "createdAt" | "updatedAt">) => TimeBlock;
  updateBlock: (id: string, patch: Partial<TimeBlock>) => void;
  deleteBlock: (id: string) => void;
  undoDelete: () => void;
  duplicateBlock: (id: string, targetDate?: string, targetHour?: number) => void;

  upsertJournal: (date: string, notes: string) => void;
  getJournal: (date: string) => DailyJournalEntry | undefined;

  upsertReflection: (weekKey: string, patch: Partial<WeeklyReflection>) => void;
  getReflection: (weekKey: string) => WeeklyReflection;

  addGoal: (g: Omit<Goal, "id" | "createdAt">) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  addHabit: (name: string, color: string) => void;
  toggleHabit: (id: string, date: string) => void;
  deleteHabit: (id: string) => void;

  updateSettings: (patch: Partial<AppSettings>) => void;

  saveTemplate: (name: string, weekDates: string[]) => void;
  applyTemplate: (templateId: string, weekStart: string) => void;
  deleteTemplate: (id: string) => void;
  copyWeek: (fromWeekStart: string, toWeekStart: string) => void;

  importData: (data: Partial<AppState>) => void;
  resetData: () => void;
}

function emptyReflection(weekKey: string): WeeklyReflection {
  return {
    weekKey,
    biggestAchievement: "",
    wentWell: "",
    wentWrong: "",
    lessonsLearned: "",
    problems: "",
    solutions: "",
    thingsToImprove: "",
    peopleToAppreciate: "",
    targetNextWeek: "",
    notes: "",
  };
}

let deleteTimeout: ReturnType<typeof setTimeout> | undefined;

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      categories: DEFAULT_CATEGORIES,
      blocks: sampleBlocksForCurrentWeek(),
      journal: [],
      reflections: [],
      goals: [],
      habits: [],
      templates: [],
      settings: DEFAULT_SETTINGS,
      lastDeleted: null,
      toasts: [],

      pushToast: (message, action) => {
        const id = uid();
        set((s) => ({ toasts: [...s.toasts, { id, message, action }] }));
        setTimeout(() => get().dismissToast(id), 5000);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      addCategory: (c) => set((s) => ({ categories: [...s.categories, { ...c, id: uid() }] })),
      updateCategory: (id, patch) =>
        set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      deleteCategory: (id) =>
        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id),
          blocks: s.blocks.map((b) => (b.categoryId === id ? { ...b, categoryId: "other" } : b)),
        })),

      addBlock: (b) => {
        const block: TimeBlock = { ...b, id: uid(), createdAt: Date.now(), updatedAt: Date.now() };
        set((s) => ({ blocks: [...s.blocks, block] }));
        return block;
      },
      updateBlock: (id, patch) =>
        set((s) => ({
          blocks: s.blocks.map((b) => (b.id === id ? { ...b, ...patch, updatedAt: Date.now() } : b)),
        })),
      deleteBlock: (id) => {
        const block = get().blocks.find((b) => b.id === id);
        if (!block) return;
        set((s) => ({ blocks: s.blocks.filter((b) => b.id !== id), lastDeleted: { block } }));
        get().pushToast(`Deleted "${block.title}"`, {
          label: "Undo",
          onClick: () => get().undoDelete(),
        });
        clearTimeout(deleteTimeout);
        deleteTimeout = setTimeout(() => set({ lastDeleted: null }), 5000);
      },
      undoDelete: () => {
        const d = get().lastDeleted;
        if (!d) return;
        set((s) => ({ blocks: [...s.blocks, d.block], lastDeleted: null }));
      },
      duplicateBlock: (id, targetDate, targetHour) => {
        const block = get().blocks.find((b) => b.id === id);
        if (!block) return;
        const copy: TimeBlock = {
          ...block,
          id: uid(),
          date: targetDate ?? block.date,
          startHour: targetHour ?? block.startHour,
          status: "in-progress",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((s) => ({ blocks: [...s.blocks, copy] }));
      },

      upsertJournal: (date, notes) =>
        set((s) => {
          const exists = s.journal.find((j) => j.date === date);
          if (exists) {
            return { journal: s.journal.map((j) => (j.date === date ? { ...j, notes } : j)) };
          }
          return { journal: [...s.journal, { date, notes }] };
        }),
      getJournal: (date) => get().journal.find((j) => j.date === date),

      upsertReflection: (weekKey, patch) =>
        set((s) => {
          const exists = s.reflections.find((r) => r.weekKey === weekKey);
          if (exists) {
            return { reflections: s.reflections.map((r) => (r.weekKey === weekKey ? { ...r, ...patch } : r)) };
          }
          return { reflections: [...s.reflections, { ...emptyReflection(weekKey), ...patch }] };
        }),
      getReflection: (weekKey) => get().reflections.find((r) => r.weekKey === weekKey) ?? emptyReflection(weekKey),

      addGoal: (g) => set((s) => ({ goals: [...s.goals, { ...g, id: uid(), createdAt: Date.now() }] })),
      updateGoal: (id, patch) => set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),
      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      addHabit: (name, color) =>
        set((s) => ({ habits: [...s.habits, { id: uid(), name, color, createdAt: Date.now(), checks: {} }] })),
      toggleHabit: (id, date) =>
        set((s) => ({
          habits: s.habits.map((h) =>
            h.id === id ? { ...h, checks: { ...h.checks, [date]: !h.checks[date] } } : h
          ),
        })),
      deleteHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      saveTemplate: (name, weekDates) => {
        const blocks = get().blocks.filter((b) => weekDates.includes(b.date));
        const template: WeekTemplate = {
          id: uid(),
          name,
          createdAt: Date.now(),
          blocks: blocks.map((b) => ({
            startHour: b.startHour,
            durationHours: b.durationHours,
            title: b.title,
            categoryId: b.categoryId,
            mood: b.mood,
            notes: b.notes,
            priority: b.priority,
            color: b.color,
            dayOfWeek: dayjs(b.date).isoWeekday(),
          })) as unknown as WeekTemplate["blocks"],
        };
        set((s) => ({ templates: [...s.templates, template] }));
        get().pushToast(`Template "${name}" saved`);
      },
      applyTemplate: (templateId, weekStart) => {
        const template = get().templates.find((t) => t.id === templateId);
        if (!template) return;
        const start = dayjs(weekStart);
        const newBlocks: TimeBlock[] = template.blocks.map((b) => {
          const dow = (b as unknown as { dayOfWeek?: number }).dayOfWeek ?? 1;
          return {
            ...b,
            id: uid(),
            date: start.add(dow - 1, "day").format("YYYY-MM-DD"),
            status: "in-progress",
            createdAt: Date.now(),
            updatedAt: Date.now(),
          } as TimeBlock;
        });
        set((s) => ({ blocks: [...s.blocks, ...newBlocks] }));
        get().pushToast(`Applied template "${template.name}"`);
      },
      deleteTemplate: (id) => set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),

      copyWeek: (fromWeekStart, toWeekStart) => {
        const from = dayjs(fromWeekStart);
        const to = dayjs(toWeekStart);
        const offset = to.diff(from, "day");
        const weekEnd = from.add(6, "day").format("YYYY-MM-DD");
        const source = get().blocks.filter((b) => b.date >= fromWeekStart && b.date <= weekEnd);
        const copies: TimeBlock[] = source.map((b) => ({
          ...b,
          id: uid(),
          date: dayjs(b.date).add(offset, "day").format("YYYY-MM-DD"),
          status: "in-progress",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }));
        set((s) => ({ blocks: [...s.blocks, ...copies] }));
        get().pushToast(`Copied ${copies.length} blocks to new week`);
      },

      importData: (data) =>
        set((s) => ({
          ...s,
          ...data,
        })),
      resetData: () =>
        set({
          categories: DEFAULT_CATEGORIES,
          blocks: [],
          journal: [],
          reflections: [],
          goals: [],
          habits: [],
          templates: [],
          settings: DEFAULT_SETTINGS,
          lastDeleted: null,
        }),
    }),
    {
      name: "logbook-storage",
      partialize: (s) => {
        const { toasts, ...rest } = s;
        void toasts;
        return rest;
      },
    }
  )
);

export function currentWeekKey() {
  return weekKeyOf(dayjs());
}
