import type { Habit, TimeBlock } from "../types";
import { dayjs } from "./utils";

const MOOD_SCORE: Record<string, number> = {
  great: 5,
  good: 4,
  okay: 3,
  meh: 2.5,
  tired: 2.5,
  bad: 1.5,
  sad: 1,
  angry: 1,
};

export function weekBlocks(blocks: TimeBlock[], weekDates: string[]) {
  return blocks.filter((b) => weekDates.includes(b.date));
}

export function dayBlocks(blocks: TimeBlock[], date: string) {
  return blocks.filter((b) => b.date === date);
}

export function totalHours(blocks: TimeBlock[]) {
  return blocks.reduce((sum, b) => sum + b.durationHours, 0);
}

export function statusBreakdown(blocks: TimeBlock[]) {
  const total = blocks.length || 1;
  const completed = blocks.filter((b) => b.status === "completed").length;
  const missed = blocks.filter((b) => b.status === "missed").length;
  const inProgress = blocks.filter((b) => b.status === "in-progress").length;
  const cancelled = blocks.filter((b) => b.status === "cancelled").length;
  return {
    completed,
    missed,
    inProgress,
    cancelled,
    completedPct: Math.round((completed / total) * 100),
    missedPct: Math.round((missed / total) * 100),
  };
}

export function averageMood(blocks: TimeBlock[]): number | null {
  const moods = blocks.filter((b) => b.mood).map((b) => MOOD_SCORE[b.mood as string] ?? 3);
  if (moods.length === 0) return null;
  return Math.round((moods.reduce((a, b) => a + b, 0) / moods.length) * 10) / 10;
}

export function hoursByCategory(blocks: TimeBlock[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const b of blocks) map[b.categoryId] = (map[b.categoryId] ?? 0) + b.durationHours;
  return map;
}

export function mostUsedCategory(blocks: TimeBlock[]): string | null {
  const map = hoursByCategory(blocks);
  const entries = Object.entries(map);
  if (entries.length === 0) return null;
  return entries.sort((a, b) => b[1] - a[1])[0][0];
}

export function focusHours(blocks: TimeBlock[], focusCategoryIds: string[]) {
  return blocks.filter((b) => focusCategoryIds.includes(b.categoryId)).reduce((s, b) => s + b.durationHours, 0);
}

export function dailyProductivity(blocks: TimeBlock[], weekDates: string[]) {
  return weekDates.map((date) => {
    const db = dayBlocks(blocks, date);
    const { completedPct } = statusBreakdown(db);
    return { date, label: dayjs(date).format("ddd"), value: db.length ? completedPct : 0, hours: totalHours(db) };
  });
}

export function habitStreak(habit: Habit): { current: number; longest: number } {
  const dates = Object.keys(habit.checks)
    .filter((d) => habit.checks[d])
    .sort();
  if (dates.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < dates.length; i++) {
    const diff = dayjs(dates[i]).diff(dayjs(dates[i - 1]), "day");
    if (diff === 1) {
      run++;
    } else {
      longest = Math.max(longest, run);
      run = 1;
    }
  }
  longest = Math.max(longest, run);

  let current = 0;
  let cursor = dayjs();
  const checkedSet = new Set(dates);
  while (checkedSet.has(cursor.format("YYYY-MM-DD"))) {
    current++;
    cursor = cursor.subtract(1, "day");
  }
  return { current, longest };
}

export function blockStreak(blocks: TimeBlock[]): { current: number; longest: number } {
  const days = Array.from(new Set(blocks.filter((b) => b.status === "completed").map((b) => b.date))).sort();
  if (days.length === 0) return { current: 0, longest: 0 };
  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    const diff = dayjs(days[i]).diff(dayjs(days[i - 1]), "day");
    if (diff === 1) run++;
    else {
      longest = Math.max(longest, run);
      run = 1;
    }
  }
  longest = Math.max(longest, run);

  let current = 0;
  let cursor = dayjs();
  const set = new Set(days);
  while (set.has(cursor.format("YYYY-MM-DD"))) {
    current++;
    cursor = cursor.subtract(1, "day");
  }
  return { current, longest };
}
