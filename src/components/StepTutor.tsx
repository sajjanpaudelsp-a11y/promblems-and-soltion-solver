import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  ImagePlus,
  Loader2,
  Send,
  X,
} from "lucide-react";
import { SUBJECTS, SUBJECT_MAP } from "../data/subjects";
import { SavedTutorHistory, SubjectId, TutorSolution } from "../types/study";

interface StepTutorProps {
  initialSubject: SubjectId;
  initialPrompt: string;
  onConsumePrompt: () => void;
  onSaveToNotes: (subject: SubjectId, title: string, content: string) => void;
  tutorHistory: SavedTutorHistory[];
  onSaveHistory: (entry: SavedTutorHistory) => void;
}

const EXAMPLE_PROMPTS: Record<SubjectId, string[]> = {
  maths: [
    "Solve 2x² − 7x + 3 = 0 step by step",
    "Find the compound interest on $2,500 at 8% for 3 years",
    "A cone has radius 6 cm and height 8 cm. Find its slant height and curved surface area.",
  ],
  science: [
    "Three resistors 4 Ω, 6 Ω, and 12 Ω are connected in parallel to a 12 V battery. Find total current.",
    "A car accelerates from rest at 3 m/s² for 5 seconds. Find final velocity and distance.",
    "Why is baking soda used to neutralize acidic soil or bee stings?",
  ],
  escience: [
    "How does deforestation affect both the water cycle and atmospheric CO₂ levels?",
    "Calculate the energy available to tertiary consumers if grass captures 25,000 J.",
    "Compare solar photovoltaic energy and hydropower in terms of reliability and environmental impact.",
  ],
  optmath: [
    "Prove the identity (1 − cos²θ) ÷ sinθ = sinθ",
    "Find the angle between vectors a⃗ = (1, √3) and b⃗ = (√3, 1)",
    "Find the inverse of matrix A = [4, 2; 3, 2]",
  ],
};

export default function StepTutor({
  initialSubject,
  initialPrompt,
  onConsumePrompt,
  onSaveToNotes,
  tutorHistory,
  onSaveHistory,
}: StepTutorProps) {
  const [subject, setSubject] = useState<SubjectId>(initialSubject);
  const [question, setQuestion] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("image/jpeg");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solution, setSolution] = useState<TutorSolution | null>(null);
  const [activeQuestionText, setActiveQuestionText] = useState("");
  const [savedNoteFlag, setSavedNoteFlag] = useState(false);

  const [followUpInput, setFollowUpInput] = useState("");
  const [followUpThread, setFollowUpThread] = useState<
    Array<{ role: "user" | "assistant"; text: string }>
  >([]);
  const [isFollowUpLoading, setIsFollowUpLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSubject(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    if (initialPrompt.trim()) {
      setQuestion(initialPrompt);
      onConsumePrompt();
      void submitSolve(initialSubject, initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please attach a JPG, PNG, or WebP image file.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Please choose an image smaller than 4 MB.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setImagePreview(result);
      setImageMimeType(file.type || "image/jpeg");
      const base64Part = result.split(",")[1] || "";
      setImageBase64(base64Part);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submitSolve = async (
    targetSubject: SubjectId = subject,
    targetQuestion: string = question
  ) => {
    const cleanQ = targetQuestion.trim();
    if (!cleanQ && !imageBase64) {
      setError("Type a problem or attach a photo of a question first.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setSavedNoteFlag(false);
    setFollowUpThread([]);

    try {
      const response = await fetch("/api/tutor/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: SUBJECT_MAP[targetSubject].name,
          question: cleanQ,
          imageBase64: imageBase64 || undefined,
          imageMimeType: imageBase64 ? imageMimeType : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to solve the problem right now.");
      }
      const sol = data.solution as TutorSolution;
      setSolution(sol);
      const qLabel = cleanQ || sol.title || "Image problem";
      setActiveQuestionText(qLabel);
      onSaveHistory({
        id: `tut-${Date.now()}`,
        subject: targetSubject,
        question: qLabel,
        solution: sol,
        createdAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to reach the tutor service."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const submitFollowUp = async (text: string) => {
    const clean = text.trim();
    if (!clean || !solution || isFollowUpLoading) return;
    setIsFollowUpLoading(true);
    setFollowUpInput("");
    setError(null);

    const nextHistory = [...followUpThread, { role: "user" as const, text: clean }];
    setFollowUpThread(nextHistory);

    try {
      const response = await fetch("/api/tutor/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: SUBJECT_MAP[subject].name,
          question: activeQuestionText,
          previousAnswer: solution.finalAnswer,
          followUp: clean,
          history: followUpThread,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not get a follow-up answer.");
      }
      setFollowUpThread([
        ...nextHistory,
        { role: "assistant", text: data.reply as string },
      ]);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to send follow-up question."
      );
    } finally {
      setIsFollowUpLoading(false);
    }
  };

  const handleSaveNote = () => {
    if (!solution) return;
    const body = [
      `Formula: ${solution.formulaUsed}`,
      ...solution.steps.map((s, idx) => `${idx + 1}. ${s.label}: ${s.math}`),
      `Answer: ${solution.finalAnswer}`,
    ].join("\n");
    onSaveToNotes(subject, solution.title, body);
    setSavedNoteFlag(true);
  };

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs font-medium text-slate-500">
          Step-by-Step Solver · Text or Photo Input
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">
          Ask Tutor
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Enter any question from Maths, Science, E-Science, or Optional Math—or upload a clear
          photo of a textbook problem—to see worked steps and key concepts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form & Examples */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {SUBJECTS.map((subj) => (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => setSubject(subj.id)}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    subject === subj.id
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {subj.shortName}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tutor-question" className="text-xs font-medium text-slate-700">
                Your question
              </label>
              <textarea
                id="tutor-question"
                rows={4}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={`Example: ${EXAMPLE_PROMPTS[subject][0]}`}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:outline-none resize-y"
              />
            </div>

            {/* Optional Image Attachment */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="tutor-image-upload"
              />
              {imagePreview ? (
                <div className="relative rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
                  <img
                    src={imagePreview}
                    alt="Attached problem"
                    className="w-full max-h-48 object-contain"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    aria-label="Remove attached photo"
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-slate-700 border border-slate-200 hover:bg-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="tutor-image-upload"
                  className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  Attach photo of problem (optional)
                </label>
              )}
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => void submitSolve(subject, question)}
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Working through steps...
                </>
              ) : (
                <>Solve step by step</>
              )}
            </button>
          </div>

          {/* Quick Try Examples */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Try a {SUBJECT_MAP[subject].name} example
            </h3>
            <div className="divide-y divide-slate-100">
              {EXAMPLE_PROMPTS[subject].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setQuestion(prompt);
                    void submitSolve(subject, prompt);
                  }}
                  className="w-full text-left py-2.5 text-xs text-slate-700 hover:text-[#0B57D0] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Recent Solved Questions */}
          {tutorHistory.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900">Recent Solutions</h3>
              <div className="divide-y divide-slate-100">
                {tutorHistory.slice(0, 4).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setSubject(entry.subject);
                      setSolution(entry.solution);
                      setActiveQuestionText(entry.question);
                      setFollowUpThread([]);
                      setSavedNoteFlag(false);
                    }}
                    className="w-full text-left py-2.5 hover:text-[#0B57D0] transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-medium text-slate-800 truncate">
                      {entry.solution.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {SUBJECT_MAP[entry.subject]?.name || entry.subject} · {entry.solution.finalAnswer}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Structured Step Solution */}
        <div className="lg:col-span-7">
          {!solution && !isLoading && (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <h3 className="text-lg font-semibold text-slate-900">
                Ready for your next question
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Each solution shows the underlying concept, exact formula used, numbered step-by-step
                working, final answer, and a common mistake to watch out for.
              </p>
            </div>
          )}

          {isLoading && (
            <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-6 h-6 text-[#0B57D0] animate-spin" />
              <p className="text-sm font-medium text-slate-900">
                Breaking down the problem into steps...
              </p>
              <p className="text-xs text-slate-500">Checking formulas and calculations</p>
            </div>
          )}

          {solution && !isLoading && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              {/* Solution Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">
                    <span className="font-medium text-slate-800">{solution.subject}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{solution.concept}</span>
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900 mt-1">{solution.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  disabled={savedNoteFlag}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 disabled:text-[#047857] disabled:border-[#A7F3D0] disabled:bg-[#ECFDF5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {savedNoteFlag ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Saved to notes
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      Save to notes
                    </>
                  )}
                </button>
              </div>

              {/* Formula Used */}
              <div className="px-4 py-3 bg-[#F7F9FC] rounded-lg">
                <p className="text-xs text-slate-500 mb-1">Key Formula / Rule</p>
                <p className="font-mono text-sm font-semibold text-slate-900">
                  {solution.formulaUsed}
                </p>
              </div>

              {/* Numbered Steps */}
              <ol className="space-y-4">
                {solution.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#0B57D0] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <h3 className="text-sm font-semibold text-slate-900">{step.label}</h3>
                    </div>
                    <p className="font-mono text-sm font-medium text-slate-900 mt-1.5 pl-6 tabular-nums break-words">
                      {step.math}
                    </p>
                    <p className="text-sm text-slate-600 mt-1 pl-6 leading-relaxed">
                      {step.explanation}
                    </p>
                  </li>
                ))}
              </ol>

              {/* Final Answer */}
              <div className="p-4 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0]">
                <p className="text-xs font-semibold text-[#065F46]">Final Answer</p>
                <p className="font-mono text-lg font-semibold text-[#064E3B] mt-0.5 tabular-nums">
                  {solution.finalAnswer}
                </p>
              </div>

              {/* Common Mistake Tip */}
              <div className="text-sm text-slate-700 leading-relaxed pt-1">
                <span className="font-semibold text-slate-900">Watch out for: </span>
                {solution.tip}
              </div>

              {/* Follow-up Thread */}
              <div className="pt-5 border-t border-slate-200 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">Ask a follow-up</h3>

                {followUpThread.length > 0 && (
                  <div className="space-y-3">
                    {followUpThread.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg text-sm leading-relaxed ${
                          msg.role === "user"
                            ? "bg-[#EFF6FF] text-slate-900"
                            : "bg-[#F7F9FC] text-slate-800 border border-slate-200"
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-slate-500 mb-1">
                          {msg.role === "user" ? "You" : "Tutor"}
                        </p>
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {solution.followUpSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {solution.followUpSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void submitFollowUp(s)}
                        disabled={isFollowUpLoading}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submitFollowUp(followUpInput);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={followUpInput}
                    onChange={(e) => setFollowUpInput(e.target.value)}
                    placeholder="Ask why a step works or request a similar problem..."
                    className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-[#0B57D0] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isFollowUpLoading || !followUpInput.trim()}
                    aria-label="Send follow-up"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {isFollowUpLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
