import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { LESSONS } from "../data/curriculum";
import type { TranslationDict } from "../i18n/translations";

interface LessonsPageProps {
  t: TranslationDict;
  currentPuzzleId: string | undefined;
  onLoadPuzzle: (puzzleId: string) => void;
  onBackToBoard: () => void;
  onOpenQuiz: () => void;
}

const CONCEPT_BADGE: Record<string, string> = {
  SUPERPOSITION: "border-[#D49A35]/50 bg-[#FFF0C2] text-[#302064]",
  BELL: "border-[#E5A923] bg-[#FFF0C2] text-[#302064]",
  GHZ: "border-[#786A9F]/40 bg-[#EFEBF7] text-[#302064]",
  W: "border-[#718A69]/40 bg-[#EAF1E8] text-[#4D6346]",
  NOISE: "border-[#C86D69]/40 bg-[#FBEAE9] text-[#B54B47]",
  SCALING: "border-[#6989A7]/40 bg-[#EBF1F6] text-[#3B5975]",
};

export const LessonsPage: React.FC<LessonsPageProps> = ({
  t,
  currentPuzzleId,
  onLoadPuzzle,
  onBackToBoard,
  onOpenQuiz,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const activeLesson = LESSONS[activeIdx] ?? LESSONS[0];
  const isCompleted = completedIds.includes(activeLesson.id);
  const isBoardLoaded =
    currentPuzzleId === activeLesson.puzzleId ||
    currentPuzzleId === activeLesson.warmupPuzzleId;

  const markComplete = (id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleCompleteAndNext = () => {
    markComplete(activeLesson.id);
    if (activeIdx + 1 < LESSONS.length) {
      setActiveIdx(activeIdx + 1);
    } else {
      onOpenQuiz();
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5 flex-1">
      {/* Top Page Breadcrumb Bar */}
      <div className="warm-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 sm:px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToBoard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-elevated)] hover:bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--plum-deep)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[var(--plum-secondary)]" />
            {t.btn_back_to_board}
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[var(--plum-deep)] flex items-center gap-2 font-heading">
              <BookOpen className="w-5 h-5 text-[var(--plum-secondary)]" />
              {t.lessons_title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">{t.lessons_page_subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-xl border border-[#718A69]/40 bg-[#EAF1E8] px-3 py-1 text-xs font-heading font-bold text-[#4D6346]">
            {completedIds.length} / {LESSONS.length} {t.lessons_completed}
          </span>
          <button
            type="button"
            onClick={onOpenQuiz}
            className="btn-tactile-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
          >
            <HelpCircle className="w-4 h-4" />
            {t.btn_quiz}
          </button>
        </div>
      </div>

      {/* Main Two-Column Page Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Chapter Sidebar */}
        <aside className="lg:col-span-4 space-y-2.5 warm-card rounded-2xl p-4 lg:sticky lg:top-20">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--plum-secondary)] px-1 pb-1">
            {t.lessons_modules_label}
          </div>
          {LESSONS.map((lesson, idx) => {
            const selected = idx === activeIdx;
            const done = completedIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`w-full text-left rounded-xl border p-3.5 transition-all space-y-1.5 ${
                  selected
                    ? "border-[#E5A923] bg-[var(--gold-soft)]/70 shadow-xs"
                    : "border-[var(--border-subtle)] bg-[var(--bg-main)] hover:border-[var(--border-warm)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-heading font-bold ${
                      CONCEPT_BADGE[lesson.concept] ?? CONCEPT_BADGE.BELL
                    }`}
                  >
                    {lesson.concept}
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] font-medium">
                    <Clock className="w-3 h-3" />
                    <span>{lesson.duration}</span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#718A69]" />}
                  </div>
                </div>
                <div className="text-xs sm:text-sm font-bold text-[var(--plum-deep)] font-heading">
                  {t[lesson.titleKey]}
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                  {t[lesson.summaryKey]}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Right Detailed Beginner Reader */}
        <article className="lg:col-span-8 warm-card rounded-2xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--divider)] pb-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-lg border px-2.5 py-0.5 text-xs font-heading font-bold ${
                    CONCEPT_BADGE[activeLesson.concept] ?? CONCEPT_BADGE.BELL
                  }`}
                >
                  {activeLesson.concept}
                </span>
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Module {activeIdx + 1} of {LESSONS.length} · {activeLesson.duration}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--plum-deep)] font-heading">
                {t[activeLesson.titleKey]}
              </h3>
              <p className="text-sm text-[var(--plum-secondary)] font-semibold">
                {t[activeLesson.summaryKey]}
              </p>
            </div>

            {isBoardLoaded && (
              <span className="rounded-xl border border-[#718A69]/40 bg-[#EAF1E8] px-3 py-1 text-xs font-bold text-[#4D6346]">
                Active Practice Board
              </span>
            )}
          </div>

          {/* 1. Intuitive Analogy Box */}
          <div className="rounded-xl border border-[#E5A923]/40 bg-[var(--gold-soft)]/50 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#302064]">
              <Lightbulb className="w-4 h-4 text-[#D49A35]" />
              {t.lesson_analogy_heading}
            </div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {t[activeLesson.analogyKey]}
            </p>
          </div>

          {/* 2. Core Concept & Plain Explanation */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--plum-secondary)]">
              <Sparkles className="w-4 h-4 text-[#E5A923]" />
              {t.lesson_concept_heading}
            </div>
            <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
              {t[activeLesson.bodyKey]}
            </p>
          </div>

          {/* 3. Interactive Quantum Equation Breakdown */}
          <div className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-main)] p-4 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--plum-secondary)]">
              {t.lesson_formula_heading}
            </div>
            <div className="font-mono text-base sm:text-lg font-bold text-[var(--plum-deep)] break-words">
              {activeLesson.formula}
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {t[activeLesson.formulaExplainKey]}
            </p>
          </div>

          {/* 4. Try It Step-by-Step in Qudoku */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--plum-deep)]">
              <FlaskConical className="w-4 h-4 text-[var(--plum-secondary)]" />
              {t.lesson_try_heading}
            </div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-line">
              {t[activeLesson.stepsKey]}
            </p>
          </div>

          {/* 5. Common Misconception vs Reality */}
          <div className="rounded-xl border border-[#C86D69]/35 bg-[#FBEAE9]/65 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B54B47]">
              <AlertCircle className="w-4 h-4" />
              {t.lesson_misconception_heading}
            </div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {t[activeLesson.misconceptionKey]}
            </p>
          </div>

          {/* 6. Key Takeaway */}
          <div className="rounded-xl border border-[#718A69]/40 bg-[#EAF1E8] p-3.5 text-sm text-[#3F533A] font-semibold">
            {t[activeLesson.takeawayKey]}
          </div>

          {/* Bottom Interactive Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--divider)]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  markComplete(activeLesson.id);
                  onLoadPuzzle(activeLesson.warmupPuzzleId);
                  onBackToBoard();
                }}
                className="btn-tactile-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
              >
                <PlayCircle className="w-4 h-4" />
                {t.lesson_try_4x4}
              </button>
              <button
                type="button"
                onClick={() => {
                  markComplete(activeLesson.id);
                  onLoadPuzzle(activeLesson.puzzleId);
                  onBackToBoard();
                }}
                className="btn-tactile-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
              >
                <PlayCircle className="w-4 h-4" />
                {t.load_lesson_board}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={activeIdx === 0}
                onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] hover:bg-[var(--bg-secondary)] disabled:opacity-40 px-3 py-2 text-xs font-semibold text-[var(--plum-deep)] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t.btn_prev_module}
              </button>
              <button
                type="button"
                onClick={handleCompleteAndNext}
                className="btn-tactile-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                {isCompleted ? null : <CheckCircle2 className="w-3.5 h-3.5" />}
                {activeIdx + 1 < LESSONS.length ? t.btn_next_module : t.btn_go_to_quiz}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
