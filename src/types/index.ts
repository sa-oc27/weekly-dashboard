export type Status = "completed" | "in-progress" | "missed" | "cancelled";

export type Mood = "great" | "good" | "okay" | "meh" | "bad" | "tired" | "sad" | "angry";

export const MOOD_EMOJI: Record<Mood, string> = {
  great: "😀",
  good: "😄",
  okay: "🙂",
  meh: "😐",
  bad: "😞",
  tired: "😴",
  sad: "😭",
  angry: "😤",
};

export interface Category {
  id: string;
  name: string;
  color: string; // hex
  icon?: string;
}

export interface TimeBlock {
  id: string;
  date: string; // YYYY-MM-DD
  startHour: number; // 0..23
  durationHours: number; // 1..N (in 1hr increments for grid, can be fractional)
  title: string;
  categoryId: string;
  status: Status;
  mood?: Mood;
  notes?: string;
  priority: "low" | "medium" | "high";
  color?: string; // overrides category color if set
  createdAt: number;
  updatedAt: number;
}

export interface DailyJournalEntry {
  date: string;
  notes: string;
}

export interface WeeklyReflection {
  weekKey: string; // YYYY-Www
  biggestAchievement: string;
  wentWell: string;
  wentWrong: string;
  lessonsLearned: string;
  problems: string;
  solutions: string;
  thingsToImprove: string;
  peopleToAppreciate: string;
  targetNextWeek: string;
  notes: string;
}

export interface Goal {
  id: string;
  title: string;
  type: "weekly" | "monthly" | "yearly";
  target: number;
  progress: number;
  unit: string;
  weekKey?: string;
  monthKey?: string;
  yearKey?: string;
  createdAt: number;
}

export interface Habit {
  id: string;
  name: string;
  color: string;
  createdAt: number;
  checks: Record<string, boolean>; // date -> checked
}

export interface AppSettings {
  workingHoursStart: number;
  workingHoursEnd: number;
  weekStartsMonday: boolean;
  theme: "dark" | "light" | "system";
  backupFrequencyDays: number;
  lastBackupAt?: number;
  notificationsEnabled: boolean;
}

export interface WeekTemplate {
  id: string;
  name: string;
  blocks: Omit<TimeBlock, "id" | "date" | "createdAt" | "updatedAt" | "status">[];
  createdAt: number;
}

export interface AppState {
  categories: Category[];
  blocks: TimeBlock[];
  journal: DailyJournalEntry[];
  reflections: WeeklyReflection[];
  goals: Goal[];
  habits: Habit[];
  settings: AppSettings;
  templates: WeekTemplate[];
  lastDeleted?: { block: TimeBlock; timeoutId?: number } | null;
}
