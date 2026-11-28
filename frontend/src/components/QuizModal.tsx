import React, { useState } from "react";
import { Award, CheckCircle2, HelpCircle, X, XCircle } from "lucide-react";
import { QUIZ_QUESTIONS } from "../data/curriculum";
import type { TranslationDict } from "../i18n/translations";

interface QuizModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
}

export const QuizModal: React.FC<QuizModalProps> = ({ open, onClose, t }) => {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!open) return null;

  const q = QUIZ_QUESTIONS[index];

  const handleSelect = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === q.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 < QUIZ_QUESTIONS.length) {
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302064]/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-xl warm-card-elevated rounded-2xl p-5 sm:p-6 space-y-4 text-[var(--text-primary)]">
        <div className="flex items-center justify-between border-b border-[var(--divider)] pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[var(--plum-secondary)]" />
            <h2 className="text-lg font-extrabold text-[var(--plum-deep)] font-heading">
              {t.quiz_title}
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

        {finished ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--gold-soft)] border border-[#E5A923] flex items-center justify-center mx-auto">
              <Award className="w-8 h-8 text-[#302064]" />
            </div>
            <div className="text-2xl font-extrabold text-[var(--plum-deep)] font-heading">
              {t.quiz_score}: {score} / {QUIZ_QUESTIONS.length}
            </div>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile-primary rounded-xl px-4 py-2 text-sm font-extrabold"
              >
                {t.quiz_restart}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-4 py-2 text-sm font-semibold text-[var(--plum-deep)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                {t.quiz_close}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-heading font-semibold">
              <span>
                {index + 1} / {QUIZ_QUESTIONS.length}
              </span>
              <span>
                {t.quiz_score}: {score}
              </span>
            </div>

            <p className="text-sm sm:text-base font-bold text-[var(--plum-deep)] leading-relaxed font-heading">
              {t[q.questionKey]}
            </p>

            <div className="space-y-2">
              {q.optionKeys.map((optKey, optIdx) => {
                const isChosen = selected === optIdx;
                const isCorrect = optIdx === q.correctIndex;
                let cls =
                  "border-[var(--border-warm)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:border-[#49377D]";
                if (selected !== null) {
                  if (isCorrect) {
                    cls = "border-[#718A69] bg-[#EAF1E8] text-[#3F533A] font-semibold";
                  } else if (isChosen) {
                    cls = "border-[#C86D69] bg-[#FBEAE9] text-[#9A3A36]";
                  } else {
                    cls = "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-muted)]";
                  }
                }
                return (
                  <button
                    key={optKey}
                    type="button"
                    onClick={() => handleSelect(optIdx)}
                    className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors ${cls}`}
                  >
                    <span>{t[optKey]}</span>
                    {selected !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-[#718A69] shrink-0" />
                    )}
                    {selected !== null && isChosen && !isCorrect && (
                      <XCircle className="w-4 h-4 text-[#C86D69] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-primary)]">
                {t[q.explanationKey]}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                disabled={selected === null}
                className="btn-tactile-primary rounded-xl disabled:opacity-40 px-4 py-2 text-xs sm:text-sm font-extrabold"
              >
                {t.quiz_next}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
