import React from "react";
import { BookOpen, PlayCircle, X } from "lucide-react";
import { LESSONS } from "../data/curriculum";
import type { TranslationDict } from "../i18n/translations";

interface LessonDrawerProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  currentPuzzleId: string | undefined;
  onLoadPuzzle: (puzzleId: string) => void;
}

export const LessonDrawer: React.FC<LessonDrawerProps> = ({
  open,
  onClose,
  t,
  currentPuzzleId,
  onLoadPuzzle,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#302064]/30 backdrop-blur-[2px]">
      <div className="w-full max-w-lg bg-[var(--surface-primary)] border-l border-[var(--border-warm)] h-full overflow-y-auto p-5 space-y-4 shadow-2xl text-[var(--text-primary)]">
        <div className="flex items-center justify-between border-b border-[var(--divider)] pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--plum-secondary)]" />
            <h2 className="text-lg font-extrabold text-[var(--plum-deep)] font-heading">
              {t.lessons_title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--plum-deep)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {LESSONS.map((lesson) => {
            const isActive = currentPuzzleId === lesson.puzzleId;
            return (
              <div
                key={lesson.id}
                className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                  isActive
                    ? "border-[#E5A923] bg-[var(--gold-soft)]/50"
                    : "border-[var(--border-subtle)] bg-[var(--bg-main)]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-sm text-[var(--plum-deep)] font-heading">
                    {t[lesson.titleKey]}
                  </h3>
                  <span className="rounded-lg bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-heading font-bold text-[var(--plum-secondary)] shrink-0">
                    {lesson.concept}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--plum-secondary)]">
                  {t[lesson.summaryKey]}
                </p>
                <div className="rounded-xl bg-[var(--surface-primary)] border border-[var(--border-subtle)] px-3 py-2 font-mono text-xs text-[var(--plum-deep)]">
                  {lesson.formula}
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {t[lesson.bodyKey]}
                </p>
                <p className="text-[11px] text-[#4D6346] bg-[#EAF1E8] border border-[#718A69]/30 rounded-lg px-2.5 py-1.5 font-medium">
                  {t[lesson.takeawayKey]}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onLoadPuzzle(lesson.puzzleId);
                    onClose();
                  }}
                  className="btn-tactile-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                >
                  <PlayCircle className="w-4 h-4" />
                  {t.load_lesson_board}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
