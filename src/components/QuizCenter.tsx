import { useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { QUIZ_BANK } from "../data/quizBank";
import { SUBJECTS, SUBJECT_MAP } from "../data/subjects";
import { QuizAttempt, QuizQuestion, SubjectId } from "../types/study";

interface QuizCenterProps {
  initialSubject: SubjectId;
  onSaveAttempt: (attempt: QuizAttempt) => void;
  onAskTutor: (subject: SubjectId, prompt: string) => void;
}

const DIFFICULTIES = ["Foundations", "Intermediate", "Challenge"];

export default function QuizCenter({
  initialSubject,
  onSaveAttempt,
  onAskTutor,
}: QuizCenterProps) {
  const [subject, setSubject] = useState<SubjectId>(initialSubject);
  const [topic, setTopic] = useState<string>("Mixed Essentials");
  const [difficulty, setDifficulty] = useState<string>("Intermediate");
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [source, setSource] = useState<"Practice Bank" | "Fresh Quiz">("Practice Bank");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeSubjectMeta = SUBJECT_MAP[subject];

  const startBuiltInQuiz = (subj: SubjectId = subject) => {
    setError(null);
    const bank = QUIZ_BANK[subj];
    const shuffled = [...bank].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setSource("Practice Bank");
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCompleted(false);
  };

  const generateAiQuiz = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: activeSubjectMeta.name,
          topic,
          difficulty,
          count: questionCount,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not generate a fresh quiz right now.");
      }
      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error("The quiz generator returned no questions. Please try again.");
      }
      setQuestions(data.questions);
      setSource("Fresh Quiz");
      setCurrentIndex(0);
      setSelectedOption(null);
      setScore(0);
      setCompleted(false);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to generate fresh quiz questions."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const current = questions[currentIndex];
    if (idx === current.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setCompleted(true);
      onSaveAttempt({
        id: `att-${Date.now()}`,
        date: new Date().toISOString(),
        subject,
        topic: source === "Practice Bank" ? "Mixed Essentials" : topic,
        difficulty,
        score,
        total: questions.length,
        source,
      });
    }
  };

  const currentQuestion = questions[currentIndex];
  const isQuizActive = questions.length > 0 && !completed;

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs font-medium text-slate-500">
          Assessment · Built-In Bank &amp; Fresh Topic Quizzes
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">
          Practice Quiz
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Start an instant practice session from our verified question bank or generate a fresh set
          tailored to any chapter and difficulty.
        </p>
      </div>

      {/* Setup Card when not actively answering */}
      {!isQuizActive && !completed && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Configure Quiz Session</h2>
              <p className="text-xs text-slate-500 mt-1">
                Pick a subject, chapter focus, and difficulty level.
              </p>
            </div>

            {/* Subject selector */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700">Subject</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SUBJECTS.map((subj) => (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => {
                      setSubject(subj.id);
                      setTopic("Mixed Essentials");
                    }}
                    className={`px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      subject === subj.id
                        ? "bg-[#EFF6FF] border-[#0B57D0] text-[#0B57D0]"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {subj.shortName}
                  </button>
                ))}
              </div>
            </div>

            {/* Chapter & Difficulty */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="quiz-topic" className="text-xs font-medium text-slate-700">
                  Chapter / Topic
                </label>
                <select
                  id="quiz-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-[#0B57D0] focus:outline-none"
                >
                  <option value="Mixed Essentials">Mixed Essentials</option>
                  {activeSubjectMeta.chapters.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quiz-count" className="text-xs font-medium text-slate-700">
                  Fresh Quiz Length
                </label>
                <select
                  id="quiz-count"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-[#0B57D0] focus:outline-none"
                >
                  <option value={3}>3 questions</option>
                  <option value={5}>5 questions</option>
                  <option value={8}>8 questions</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700">Difficulty</label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {DIFFICULTIES.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      difficulty === level
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={generateAiQuiz}
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating quiz...
                  </>
                ) : (
                  <>Generate fresh quiz</>
                )}
              </button>

              <button
                type="button"
                onClick={() => startBuiltInQuiz(subject)}
                className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Start instant set ({QUIZ_BANK[subject].length})
              </button>
            </div>
          </div>

          {/* Right Quick Practice Cards */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Instant Practice Sets</h3>
            <p className="text-xs text-slate-500">
              Curated exam-style questions ready to launch with zero waiting.
            </p>
            <div className="divide-y divide-slate-100">
              {SUBJECTS.map((subj) => (
                <div key={subj.id} className="flex items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{subj.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {QUIZ_BANK[subj.id].length} questions · Mixed topics
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubject(subj.id);
                      startBuiltInQuiz(subj.id);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-[#0B57D0] border border-slate-200 rounded-lg hover:bg-[#EFF6FF] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Start
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Quiz Card */}
      {isQuizActive && currentQuestion && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="text-xs text-slate-500">
              <span className="font-semibold text-slate-900">{currentQuestion.subject}</span>
              <span aria-hidden="true"> · </span>
              <span>{currentQuestion.topic}</span>
              <span aria-hidden="true"> · </span>
              <span>{currentQuestion.difficulty}</span>
              <span aria-hidden="true"> · </span>
              <span>{source}</span>
            </div>
            <div className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
              Question {currentIndex + 1} / {questions.length} · Score: {score}
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0B57D0] transition-all duration-300"
              style={{
                width: `${((currentIndex + (selectedOption !== null ? 1 : 0)) / questions.length) * 100}%`,
              }}
            />
          </div>

          <h2 className="text-xl font-semibold text-slate-900 leading-relaxed">
            {currentQuestion.question}
          </h2>

          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              const showFeedback = selectedOption !== null;

              let styleClass =
                "border-slate-200 bg-white text-slate-800 hover:bg-slate-50";
              if (showFeedback) {
                if (isCorrect) {
                  styleClass = "border-[#047857] bg-[#ECFDF5] text-[#065F46]";
                } else if (isSelected && !isCorrect) {
                  styleClass = "border-[#B91C1C] bg-[#FEF2F2] text-[#991B1B]";
                } else {
                  styleClass = "border-slate-200 bg-slate-50 text-slate-500";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  disabled={showFeedback}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium border rounded-lg transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold opacity-70">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span>{opt}</span>
                  </div>
                  {showFeedback && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct
                    </span>
                  )}
                  {showFeedback && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] shrink-0">
                      <XCircle className="w-4 h-4" />
                      Incorrect
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="p-4 bg-[#F7F9FC] border border-slate-200 rounded-lg space-y-2">
              <p className="text-xs font-semibold text-slate-900">Explanation</p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {currentQuestion.explanation}
              </p>
              {currentQuestion.formula && (
                <p className="font-mono text-xs text-slate-600 pt-1">
                  Key rule: {currentQuestion.formula}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      subject,
                      `Explain this quiz question step by step: ${currentQuestion.question}`
                    )
                  }
                  className="text-xs font-semibold text-[#0B57D0] hover:underline cursor-pointer"
                >
                  Break down further in Tutor
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors cursor-pointer"
                >
                  {currentIndex + 1 < questions.length ? "Next Question" : "Finish Quiz"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setQuestions([]);
                setCompleted(false);
              }}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Exit quiz and change topic
            </button>
          </div>
        </div>
      )}

      {/* Completed Summary */}
      {completed && (
        <div className="max-w-xl bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
          <p className="text-xs font-medium text-slate-500">
            {activeSubjectMeta.name} · {source} · {difficulty}
          </p>
          <h2 className="text-4xl font-bold text-slate-900 tabular-nums">
            {score} / {questions.length}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {score / questions.length >= 0.8
              ? "Strong grasp of these concepts. Try raising the difficulty or moving to the next chapter."
              : score / questions.length >= 0.5
              ? "Solid progress. Review the formulas you missed and run another quick round."
              : "Good practice run. Open the Formula Vault or ask the Tutor to walk through tricky steps."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startBuiltInQuiz(subject)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Try again
            </button>
            <button
              type="button"
              onClick={() => {
                setQuestions([]);
                setCompleted(false);
              }}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Choose another quiz
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
