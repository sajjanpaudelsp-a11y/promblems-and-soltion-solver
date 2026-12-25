import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { SUBJECTS, SUBJECT_MAP } from "./data/subjects";
import {
  AppView,
  QuizAttempt,
  SavedTutorHistory,
  StudyNote,
  SubjectId,
} from "./types/study";
import {
  loadBookmarks,
  loadNotes,
  loadQuizHistory,
  loadTutorHistory,
  saveBookmarks,
  saveNotes,
  saveQuizHistory,
  saveTutorHistory,
} from "./utils/storage";
import SubjectCardImage from "./components/SubjectCardImage";
import MathsQuadraticLab from "./components/labs/MathsQuadraticLab";
import ScienceCircuitLab from "./components/labs/ScienceCircuitLab";
import EScienceClimateLab from "./components/labs/EScienceClimateLab";
import OptMathUnitCircleLab from "./components/labs/OptMathUnitCircleLab";
import FormulaVault from "./components/FormulaVault";
import QuizCenter from "./components/QuizCenter";
import StepTutor from "./components/StepTutor";
import ProgressTracker from "./components/ProgressTracker";

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: "labs", label: "Labs" },
  { id: "formulas", label: "Formulas" },
  { id: "quiz", label: "Quiz" },
  { id: "progress", label: "Progress" },
];

export default function App() {
  const [view, setView] = useState<AppView>("labs");
  const [activeSubject, setActiveSubject] = useState<SubjectId>("maths");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [quizHistory, setQuizHistory] = useState<QuizAttempt[]>(() => loadQuizHistory());
  const [notes, setNotes] = useState<StudyNote[]>(() => loadNotes());
  const [tutorHistory, setTutorHistory] = useState<SavedTutorHistory[]>(() =>
    loadTutorHistory()
  );

  // Handoff prompt when jumping from a Lab / Formula / Quiz to Ask Tutor
  const [tutorPrompt, setTutorPrompt] = useState("");
  const [tutorSubject, setTutorSubject] = useState<SubjectId>("maths");

  useEffect(() => {
    saveBookmarks(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveQuizHistory(quizHistory);
  }, [quizHistory]);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    saveTutorHistory(tutorHistory);
  }, [tutorHistory]);

  const handleToggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveQuizAttempt = (attempt: QuizAttempt) => {
    setQuizHistory((prev) => [attempt, ...prev]);
  };

  const handleAddNote = (subject: SubjectId, title: string, content: string) => {
    const newNote: StudyNote = {
      id: `note-${Date.now()}`,
      subject,
      title,
      content,
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleSaveTutorHistory = (entry: SavedTutorHistory) => {
    setTutorHistory((prev) => [entry, ...prev.slice(0, 19)]);
  };

  const navigateToTutor = (subject: SubjectId, prompt = "") => {
    setTutorSubject(subject);
    setTutorPrompt(prompt);
    setView("tutor");
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToQuiz = (subject: SubjectId) => {
    setActiveSubject(subject);
    setView("quiz");
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToView = (target: AppView) => {
    setView(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeMeta = SUBJECT_MAP[activeSubject];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigateToView("labs")}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ScholarLab
          </button>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToView(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                    isActive
                      ? "text-[#0B57D0] border-[#0B57D0]"
                      : "text-slate-600 border-transparent hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateToTutor(activeSubject)}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ask Tutor
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToView(item.id)}
                className={`block w-full text-left py-2.5 px-3 text-sm font-medium rounded-lg cursor-pointer ${
                  view === item.id
                    ? "bg-[#EFF6FF] text-[#0B57D0]"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigateToTutor(activeSubject)}
              className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B57D0] rounded-lg cursor-pointer"
            >
              Ask Tutor
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {view === "labs" && (
          <div className="space-y-12">
            {/* Concise Editorial Hero */}
            <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-medium text-slate-500">
                  Interactive Study Studio · Maths · Science · E-Science · Optional Math
                </p>
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08]">
                  See the concept. Solve it step by step.
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  Experiment with live graphs, circuits, climate models, and trigonometric waves,
                  then lock in each chapter with verified formulas and practice quizzes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateToTutor(activeSubject)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Step-by-Step Tutor
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateToView("formulas")}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Browse Formulas
                </button>
              </div>
            </section>

            {/* 4 Subject Showcase Cards (Generated Images) */}
            <section aria-label="Choose a subject" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {SUBJECTS.map((subj) => {
                const isSelected = activeSubject === subj.id;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => {
                      setActiveSubject(subj.id);
                      const el = document.getElementById("interactive-lab-stage");
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`group text-left bg-white rounded-xl overflow-hidden border transition-all flex flex-col cursor-pointer ${
                      isSelected
                        ? "border-[#0B57D0] ring-1 ring-[#0B57D0]"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      <SubjectCardImage
                        src={subj.imageUrl}
                        alt={`${subj.name} — ${subj.tagline}`}
                        title={subj.name}
                        accentHex={subj.accentHex}
                        softBg={subj.softBg}
                        className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <p className="text-xs text-slate-500">
                          <span style={{ color: subj.accentHex }} className="font-semibold">
                            {isSelected ? "Active lab" : "Interactive lab"}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{subj.chapters.length} chapters</span>
                        </p>
                        <h2 className="text-lg font-bold text-slate-900 mt-1">{subj.name}</h2>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {subj.tagline}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Interactive 2-Zone Simulation Workbench */}
            <section id="interactive-lab-stage" className="space-y-5 scroll-mt-24">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Interactive Simulation · {activeMeta.name}
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                    {activeMeta.labTitle}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                    {activeMeta.labSummary}
                  </p>
                </div>

                {/* Segmented Subject Switcher */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto shrink-0">
                  {SUBJECTS.map((subj) => (
                    <button
                      key={subj.id}
                      type="button"
                      onClick={() => setActiveSubject(subj.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeSubject === subj.id
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {subj.shortName}
                    </button>
                  ))}
                </div>
              </div>

              {activeSubject === "maths" && (
                <MathsQuadraticLab
                  onAskTutor={(p) => navigateToTutor("maths", p)}
                  onStartQuiz={() => navigateToQuiz("maths")}
                />
              )}
              {activeSubject === "science" && (
                <ScienceCircuitLab
                  onAskTutor={(p) => navigateToTutor("science", p)}
                  onStartQuiz={() => navigateToQuiz("science")}
                />
              )}
              {activeSubject === "escience" && (
                <EScienceClimateLab
                  onAskTutor={(p) => navigateToTutor("escience", p)}
                  onStartQuiz={() => navigateToQuiz("escience")}
                />
              )}
              {activeSubject === "optmath" && (
                <OptMathUnitCircleLab
                  onAskTutor={(p) => navigateToTutor("optmath", p)}
                  onStartQuiz={() => navigateToQuiz("optmath")}
                />
              )}
            </section>

            {/* Active Subject Chapters Quick Strip */}
            <section className="pt-4 border-t border-slate-200">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h3 className="text-lg font-semibold text-slate-900">
                  {activeMeta.name} Core Chapters
                </h3>
                <p className="text-xs text-slate-500">
                  Click any chapter to request a concise study guide in Tutor
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {activeMeta.chapters.map((chapter, idx) => (
                  <button
                    key={chapter}
                    type="button"
                    onClick={() =>
                      navigateToTutor(
                        activeSubject,
                        `Give me a concise revision summary and 1 worked example for "${chapter}" in ${activeMeta.name}.`
                      )
                    }
                    className="text-left p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0B57D0] transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, "0")}.
                    </span>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{chapter}</p>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {view === "formulas" && (
          <FormulaVault
            initialSubject="all"
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onAskTutor={navigateToTutor}
          />
        )}

        {view === "quiz" && (
          <QuizCenter
            initialSubject={activeSubject}
            onSaveAttempt={handleSaveQuizAttempt}
            onAskTutor={navigateToTutor}
          />
        )}

        {view === "tutor" && (
          <StepTutor
            initialSubject={tutorSubject}
            initialPrompt={tutorPrompt}
            onConsumePrompt={() => setTutorPrompt("")}
            onSaveToNotes={handleAddNote}
            tutorHistory={tutorHistory}
            onSaveHistory={handleSaveTutorHistory}
          />
        )}

        {view === "progress" && (
          <ProgressTracker
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            quizHistory={quizHistory}
            notes={notes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onOpenQuiz={navigateToQuiz}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-display font-semibold text-slate-800">ScholarLab</p>
          <p>Maths · Science · E-Science · Optional Math</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigateToView("formulas")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Formulas
            </button>
            <button
              type="button"
              onClick={() => navigateToView("quiz")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Practice Quiz
            </button>
            <button
              type="button"
              onClick={() => navigateToTutor(activeSubject)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Ask Tutor
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
