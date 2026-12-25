import { QuizAttempt, SavedTutorHistory, StudyNote } from "../types/study";

const KEYS = {
  bookmarks: "scholarlab_bookmarks_v1",
  quizHistory: "scholarlab_quiz_history_v1",
  notes: "scholarlab_notes_v1",
  tutorHistory: "scholarlab_tutor_history_v1",
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadBookmarks(): string[] {
  return readJson<string[]>(KEYS.bookmarks, ["m-quad", "s-ohm", "e-co2", "o-pythid"]);
}

export function saveBookmarks(ids: string[]): void {
  writeJson(KEYS.bookmarks, ids);
}

export function loadQuizHistory(): QuizAttempt[] {
  return readJson<QuizAttempt[]>(KEYS.quizHistory, []);
}

export function saveQuizHistory(items: QuizAttempt[]): void {
  writeJson(KEYS.quizHistory, items.slice(0, 40));
}

export function loadNotes(): StudyNote[] {
  return readJson<StudyNote[]>(KEYS.notes, [
    {
      id: "seed-note-1",
      subject: "maths",
      title: "Discriminant Quick Check",
      content: "Before factoring any quadratic, compute b² − 4ac. If it is a perfect square, it factors cleanly with integers.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "seed-note-2",
      subject: "optmath",
      title: "CAST Rule Signs",
      content: "Quadrant I: All positive. Q II: Sin (+). Q III: Tan (+). Q IV: Cos (+). Always check quadrant sign before writing final trig answers.",
      updatedAt: new Date().toISOString(),
    },
  ]);
}

export function saveNotes(notes: StudyNote[]): void {
  writeJson(KEYS.notes, notes);
}

export function loadTutorHistory(): SavedTutorHistory[] {
  return readJson<SavedTutorHistory[]>(KEYS.tutorHistory, []);
}

export function saveTutorHistory(items: SavedTutorHistory[]): void {
  writeJson(KEYS.tutorHistory, items.slice(0, 20));
}
