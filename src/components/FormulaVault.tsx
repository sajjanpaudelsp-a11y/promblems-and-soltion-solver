import { useMemo, useState } from "react";
import { Bookmark, Check, Copy, Search } from "lucide-react";
import { FORMULAS } from "../data/formulas";
import { SUBJECTS, SUBJECT_MAP } from "../data/subjects";
import { SubjectId } from "../types/study";

interface FormulaVaultProps {
  initialSubject: SubjectId | "all";
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  onAskTutor: (subject: SubjectId, prompt: string) => void;
}

export default function FormulaVault({
  initialSubject,
  bookmarks,
  onToggleBookmark,
  onAskTutor,
}: FormulaVaultProps) {
  const [filterSubject, setFilterSubject] = useState<SubjectId | "all" | "saved">(initialSubject);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FORMULAS.filter((item) => {
      if (filterSubject === "saved" && !bookmarks.includes(item.id)) return false;
      if (
        filterSubject !== "all" &&
        filterSubject !== "saved" &&
        item.subject !== filterSubject
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.expression.toLowerCase().includes(q) ||
        item.variables.toLowerCase().includes(q)
      );
    });
  }, [filterSubject, search, bookmarks]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section className="space-y-8">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Reference · 36 Verified Formulas</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Formula Vault
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Search key equations across Maths, Science, E-Science, and Optional Math. Bookmark
            formulas you want to revise before exams.
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search formula, topic, or symbol..."
            aria-label="Search formulas"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:outline-none"
          />
        </div>
      </div>

      {/* Interactive Filter Segmented Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setFilterSubject("all")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterSubject === "all"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All Subjects
          </button>
          {SUBJECTS.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => setFilterSubject(subj.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterSubject === subj.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {subj.shortName}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFilterSubject("saved")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterSubject === "saved"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Saved ({bookmarks.length})
          </button>
        </div>

        <p className="text-xs text-slate-500 tabular-nums">
          Showing {filtered.length} of {FORMULAS.length} formulas
        </p>
      </div>

      {/* Formula Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-base font-semibold text-slate-900">No formulas match your search</p>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing the search query or selecting All Subjects.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFilterSubject("all");
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors cursor-pointer"
          >
            Show all formulas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const subj = SUBJECT_MAP[item.subject];
            const isSaved = bookmarks.includes(item.id);
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 truncate">
                        <span style={{ color: subj.accentHex }} className="font-medium">
                          {subj.name}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.topic}</span>
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 mt-1 leading-snug">
                        {item.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={isSaved ? `Remove ${item.name} bookmark` : `Bookmark ${item.name}`}
                      className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                        isSaved
                          ? "text-[#0B57D0] bg-[#EFF6FF]"
                          : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>

                  {/* Formula expression cleanly separated with hairline */}
                  <div className="py-3 px-3.5 bg-[#F7F9FC] rounded-lg font-mono text-sm font-semibold text-slate-900 tabular-nums break-words">
                    {item.expression}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-600 leading-relaxed">{item.variables}</p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      <span className="font-medium text-slate-700">Example:</span> {item.example}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, `${item.name}: ${item.expression}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#047857]" />
                        <span className="text-[#047857]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onAskTutor(
                        item.subject,
                        `Explain "${item.name}" (${item.expression}) with one easy worked example and one exam-style problem.`
                      )
                    }
                    className="text-xs font-semibold text-[#0B57D0] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Practice in Tutor
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
