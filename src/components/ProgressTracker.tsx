import { useMemo, useState } from "react";
import { Bookmark, Plus, Trash2 } from "lucide-react";
import { FORMULAS } from "../data/formulas";
import { SUBJECTS, SUBJECT_MAP } from "../data/subjects";
import { QuizAttempt, StudyNote, SubjectId } from "../types/study";

interface ProgressTrackerProps {
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  quizHistory: QuizAttempt[];
  notes: StudyNote[];
  onAddNote: (subject: SubjectId, title: string, content: string) => void;
  onDeleteNote: (id: string) => void;
  onOpenQuiz: (subject: SubjectId) => void;
}

export default function ProgressTracker({
  bookmarks,
  onToggleBookmark,
  quizHistory,
  notes,
  onAddNote,
  onDeleteNote,
  onOpenQuiz,
}: ProgressTrackerProps) {
  const [noteSubject, setNoteSubject] = useState<SubjectId>("maths");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [showNewNote, setShowNewNote] = useState(false);

  const stats = useMemo(() => {
    const totalAttempts = quizHistory.length;
    const totalCorrect = quizHistory.reduce((sum, a) => sum + a.score, 0);
    const totalQuestions = quizHistory.reduce((sum, a) => sum + a.total, 0);
    const avgPct =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    const perSubject = SUBJECTS.map((subj) => {
      const items = quizHistory.filter((q) => q.subject === subj.id);
      const c = items.reduce((s, a) => s + a.score, 0);
      const t = items.reduce((s, a) => s + a.total, 0);
      return {
        ...subj,
        attempts: items.length,
        accuracy: t > 0 ? Math.round((c / t) * 100) : null,
      };
    });

    return { totalAttempts, totalQuestions, avgPct, perSubject };
  }, [quizHistory]);

  const savedFormulas = useMemo(
    () => FORMULAS.filter((f) => bookmarks.includes(f.id)),
    [bookmarks]
  );

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    onAddNote(noteSubject, noteTitle.trim(), noteBody.trim());
    setNoteTitle("");
    setNoteBody("");
    setShowNewNote(false);
  };

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs font-medium text-slate-500">
          Saved Locally · Quiz Accuracy, Bookmarks &amp; Revision Notes
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">
          My Progress
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Track quiz scores across every subject, review bookmarked formulas, and keep short
          revision notes ready before exams.
        </p>
      </div>

      {/* Top 4-column summary KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Quizzes Taken</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {stats.totalAttempts}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Overall Accuracy</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {stats.totalQuestions > 0 ? `${stats.avgPct}%` : "—"}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Saved Formulas</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {savedFormulas.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Study Notes</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {notes.length}
          </p>
        </div>
      </div>

      {/* Subject Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Subject Readiness</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.perSubject.map((subj) => (
            <div key={subj.id} className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">{subj.name}</p>
                <span className="font-mono text-sm font-semibold text-slate-700 tabular-nums">
                  {subj.accuracy === null ? "No quiz yet" : `${subj.accuracy}%`}
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${subj.accuracy ?? 0}%`,
                    backgroundColor: subj.accentHex,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="tabular-nums">{subj.attempts} quiz(zes)</span>
                <button
                  type="button"
                  onClick={() => onOpenQuiz(subj.id)}
                  className="font-semibold text-[#0B57D0] hover:underline cursor-pointer"
                >
                  Practice
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Study Notes */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Study Notes</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Quick reminders and steps saved from the Tutor or written by you.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewNote((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New note
            </button>
          </div>

          {showNewNote && (
            <form
              onSubmit={handleSaveNote}
              className="p-4 bg-[#F7F9FC] border border-slate-200 rounded-lg space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value as SubjectId)}
                  className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title..."
                  className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                  required
                />
              </div>
              <textarea
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Write a key formula, trick, or concept summary..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 resize-y"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewNote(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] cursor-pointer"
                >
                  Save note
                </button>
              </div>
            </form>
          )}

          {notes.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No notes yet. Add your first quick revision reminder above.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {notes.map((note) => {
                const subj = SUBJECT_MAP[note.subject];
                return (
                  <div key={note.id} className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-slate-500">
                        <span style={{ color: subj.accentHex }} className="font-medium">
                          {subj.name}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900">{note.title}</h3>
                      <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                        {note.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label={`Delete note ${note.title}`}
                      className="p-1.5 text-slate-400 hover:text-[#B91C1C] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bookmarked Formulas & Quiz History */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">Bookmarked Formulas</h2>
            {savedFormulas.length === 0 ? (
              <p className="text-sm text-slate-500">
                Bookmark formulas in the Formula Vault to keep them handy here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {savedFormulas.map((f) => (
                  <div key={f.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{f.name}</p>
                      <p className="font-mono text-xs text-slate-600 mt-0.5 tabular-nums truncate">
                        {f.expression}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(f.id)}
                      aria-label={`Remove ${f.name} bookmark`}
                      className="p-1 text-[#0B57D0] hover:opacity-75 shrink-0 cursor-pointer"
                    >
                      <Bookmark className="w-4 h-4" fill="currentColor" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">Recent Quizzes</h2>
            {quizHistory.length === 0 ? (
              <p className="text-sm text-slate-500">
                Complete a practice quiz to see your score history here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-medium">Subject</th>
                      <th className="py-2 pr-3 font-medium">Topic</th>
                      <th className="py-2 font-medium text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quizHistory.slice(0, 8).map((att) => (
                      <tr key={att.id}>
                        <td className="py-2.5 pr-3 font-medium text-slate-900 whitespace-nowrap">
                          {SUBJECT_MAP[att.subject]?.shortName || att.subject}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600 truncate max-w-[140px]">
                          {att.topic}
                        </td>
                        <td className="py-2.5 font-mono font-semibold text-slate-900 text-right tabular-nums whitespace-nowrap">
                          {att.score}/{att.total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
