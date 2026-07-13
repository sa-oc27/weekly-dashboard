import type { AppSettings, Category, TimeBlock } from "../types";
import { dayjs, uid } from "../lib/utils";

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "college", name: "College", color: "#e3a542" },
  { id: "study", name: "Study", color: "#4fb6a8" },
  { id: "project", name: "Project", color: "#5f8fbe" },
  { id: "organization", name: "Organization", color: "#9b7fd4" },
  { id: "exercise", name: "Exercise", color: "#5fbe8a" },
  { id: "worship", name: "Worship", color: "#e3d542" },
  { id: "reading", name: "Reading", color: "#de6b52" },
  { id: "family", name: "Family", color: "#e39cc2" },
  { id: "rest", name: "Rest", color: "#8c93a6" },
  { id: "entertainment", name: "Entertainment", color: "#c48a2f" },
  { id: "other", name: "Other", color: "#5b6178" },
];

export const DEFAULT_SETTINGS: AppSettings = {
  workingHoursStart: 0,
  workingHoursEnd: 23,
  weekStartsMonday: true,
  theme: "dark",
  backupFrequencyDays: 7,
  notificationsEnabled: false,
};

export function sampleBlocksForCurrentWeek(): TimeBlock[] {
  const start = dayjs().startOf("isoWeek");
  const now = Date.now();
  const mk = (
    dayOffset: number,
    startHour: number,
    durationHours: number,
    title: string,
    categoryId: string,
    status: TimeBlock["status"],
    mood?: TimeBlock["mood"]
  ): TimeBlock => ({
    id: uid(),
    date: start.add(dayOffset, "day").format("YYYY-MM-DD"),
    startHour,
    durationHours,
    title,
    categoryId,
    status,
    mood,
    priority: "medium",
    notes: "",
    createdAt: now,
    updatedAt: now,
  });

  return [
    mk(0, 8, 2, "Naval Architecture Lecture", "college", "completed", "good"),
    mk(0, 13, 1, "Read: Ship Stability Ch.4", "reading", "completed", "okay"),
    mk(0, 19, 1, "Gym — Legs", "exercise", "completed", "great"),
    mk(1, 9, 3, "Hull Design Studio", "project", "in-progress", "okay"),
    mk(1, 16, 1, "Web Dev — HTML/CSS practice", "study", "completed", "good"),
    mk(2, 7, 1, "Morning Prayer", "worship", "completed"),
    mk(2, 10, 2, "Structural Analysis Assignment", "college", "missed", "bad"),
    mk(3, 14, 2, "Group Project Meeting", "organization", "completed", "okay"),
    mk(4, 20, 1, "Family Dinner", "family", "completed", "great"),
    mk(5, 11, 2, "Portfolio Website Build", "project", "in-progress", "good"),
    mk(6, 9, 1, "Rest & Reset", "rest", "completed", "okay"),
  ];
}
