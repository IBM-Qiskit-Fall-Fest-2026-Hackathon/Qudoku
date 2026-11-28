import React, { useEffect } from "react";
import { CheckCircle2, Clock, History, Play, Trash2, X } from "lucide-react";
import type { TranslationDict } from "../i18n/translations";
import type { SessionGameRecord } from "../types/quantum";

interface SessionGamesModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  games: SessionGameRecord[];
  activePuzzleId: string | undefined;
  onResumeGame: (record: SessionGameRecord) => void;
  onDeleteGame: (puzzleId: string) => void;
  onClearAll: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export const SessionGamesModal: React.FC<SessionGamesModalProps> = ({
  open,
  onClose,
  t,
  games,
  activePuzzleId,
  onResumeGame,
  onDeleteGame,
  onClearAll,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sorted = [...games].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[3px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
    >
      <div
        className="w-full max-w-2xl warm-card-elevated rounded-2xl p-5 sm:p-6 space-y-4 max-h-[85vh] flex flex-col text-[var(--text-primary)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between gap-3 border-b border-[var(--divider)] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--plum-deep)] shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="session-modal-title"
                  className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--plum-deep)] font-heading"
                >
                  {t.session_games_title}
                </h2>
                <span className="rounded-lg bg-[var(--gold-soft)] border border-[#E5A923]/40 px-2 py-0.5 text-xs font-heading font-bold text-[var(--plum-deep)]">
                  {sorted.length}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
                {t.session_games_subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {sorted.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--status-error)]/40 bg-[var(--status-error-bg)] px-3 py-1.5 text-xs font-bold text-[var(--status-error-text)] hover:brightness-95 transition-all active:translate-y-[1px]"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>{t.session_clear_all}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.quiz_close}
              className="rounded-xl p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--plum-deep)] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Saved Game List */}
        <div className="space-y-3 overflow-y-auto pr-1 flex-1">
          {sorted.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--bg-main)] text-center py-12 px-4 space-y-2.5">
              <div className="w-11 h-11 rounded-xl bg-[var(--bg-secondary)] flex items-center justify-center mx-auto text-[var(--plum-muted)]">
                <History className="w-5 h-5" />
              </div>
              <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] max-w-sm mx-auto">
                {t.session_empty}
              </p>
            </div>
          ) : (
            sorted.map((rec) => {
              const size = rec.puzzle.grid_size ?? rec.board.length;
              const totalCells = size * size;
              const filled = rec.board.flat().filter((v) => v !== 0).length;
              const pct = totalCells > 0 ? Math.round((filled / totalCells) * 100) : 0;
              const isCurrent = rec.puzzle.id === activePuzzleId;
              const title = rec.puzzle.customTitle ?? t[rec.puzzle.title_key] ?? rec.puzzle.id;

              return (
                <div
                  key={rec.puzzle.id}
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                    isCurrent
                      ? "border-[var(--border-warm)] border-l-4 border-l-[#FFC43D] bg-[var(--surface-primary)] shadow-sm"
                      : "border-[var(--border-subtle)] bg-[var(--bg-main)] hover:border-[var(--border-warm)]"
                  }`}
                >
                  <div className="min-w-0 space-y-2.5 flex-1">
                    {/* Title & Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-[var(--plum-deep)] truncate font-heading">
                        {title}
                      </span>
                      <span className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-heading font-bold text-[var(--plum-secondary)]">
                        {size}×{size}
                        {size === 16 ? " Hex" : ""}
                      </span>
                      {isCurrent && (
                        <span className="rounded-lg bg-[var(--gold-soft)] border border-[#E5A923]/40 px-2 py-0.5 text-[11px] font-bold text-[var(--plum-deep)]">
                          Active
                        </span>
                      )}
                      {rec.puzzle.isCustom && (
                        <span className="rounded-lg bg-[var(--status-custom-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-custom-text)]">
                          Custom
                        </span>
                      )}
                      {rec.solved && (
                        <span className="rounded-lg bg-[var(--status-success-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--status-success-text)] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {t.status_solved}
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] font-medium">
                        <span>
                          {filled} / {totalCells} {t.session_filled} ({pct}%)
                        </span>
                        <span className="flex items-center gap-2 font-heading font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[var(--plum-muted)]" />
                            {formatDuration(rec.elapsedSeconds)}
                          </span>
                          <span className="opacity-50">•</span>
                          <span>
                            {new Date(rec.updatedAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: rec.solved ? "var(--status-success)" : "#FFC43D",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => {
                        onResumeGame(rec);
                        onClose();
                      }}
                      className="btn-tactile-primary inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-extrabold"
                    >
                      <Play className="w-3.5 h-3.5 fill-[#302064]" />
                      <span>{t.session_resume}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGame(rec.puzzle.id)}
                      className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] p-2 text-[var(--text-secondary)] hover:text-[var(--status-error-text)] hover:border-[var(--status-error)]/60 hover:bg-[var(--status-error-bg)] transition-colors"
                      title={t.session_delete}
                      aria-label={t.session_delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
