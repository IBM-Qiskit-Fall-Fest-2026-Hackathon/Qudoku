import React from "react";
import { Check, Eraser, Network, Pencil, Sparkles } from "lucide-react";
import type { TranslationDict } from "../i18n/translations";
import type {
  CellCoord,
  CollapseStep,
  EntanglementCluster,
  EntanglementMode,
  StateType,
  ThemeMode,
} from "../types/quantum";
import { getBoxIndex, getGridSpec, valueToSymbol } from "../utils/sudokuConfig";
import { Tooltip } from "./InfoTooltip";

interface SudokuBoardProps {
  board: number[][];
  givens: number[][];
  notes: number[][][];
  selectedCell: CellCoord | null;
  conflicts: CellCoord[];
  clusters: EntanglementCluster[];
  activeCluster: EntanglementCluster | null;
  entanglementMode: EntanglementMode;
  manualCells: CellCoord[];
  lastCollapseTrace: CollapseStep[];
  noteMode: boolean;
  showTethers: boolean;
  theme?: ThemeMode;
  onCellClick: (row: number, col: number, ctrlOrMeta: boolean) => void;
  onDigitInput: (digit: number) => void;
  onToggleNoteMode: () => void;
  onAutoFillNotes: () => void;
  onClearAllNotes: () => void;
  onToggleTethers: () => void;
  t: TranslationDict;
}

const STATE_COLORS: Record<StateType, string> = {
  BELL: "#E5A923",
  GHZ: "#786A9F",
  W: "#718A69",
  SUPERPOSITION: "#D49A35",
  CUSTOM: "#49377D",
};

const STATE_BADGE_TEXT: Record<StateType, string> = {
  BELL: "#302064",
  GHZ: "#FFFFFF",
  W: "#FFFFFF",
  SUPERPOSITION: "#302064",
  CUSTOM: "#FFFFFF",
};

const STATE_BADGE_BG: Record<StateType, string> = {
  BELL: "#FFC43D",
  GHZ: "#786A9F",
  W: "#718A69",
  SUPERPOSITION: "#FFF0C2",
  CUSTOM: "#49377D",
};

function sameCell(a: CellCoord, b: CellCoord): boolean {
  return a.row === b.row && a.col === b.col;
}

function isPeerCell(a: CellCoord, b: CellCoord, size: number): boolean {
  if (sameCell(a, b)) return false;
  return (
    a.row === b.row ||
    a.col === b.col ||
    getBoxIndex(a.row, a.col, size) === getBoxIndex(b.row, b.col, size)
  );
}

export const SudokuBoard: React.FC<SudokuBoardProps> = ({
  board,
  givens,
  notes,
  selectedCell,
  conflicts,
  clusters,
  activeCluster,
  entanglementMode,
  manualCells,
  lastCollapseTrace,
  noteMode,
  showTethers,
  theme = "light",
  onCellClick,
  onDigitInput,
  onToggleNoteMode,
  onAutoFillNotes,
  onClearAllNotes,
  onToggleTethers,
  t,
}) => {
  const isDark = theme === "dark";
  const spec = getGridSpec(board.length);
  const { size, boxRows, boxCols, symbols } = spec;
  const activeColor = activeCluster ? STATE_COLORS[activeCluster.state_type] : "#E5A923";
  const activeBadgeBg = activeCluster ? STATE_BADGE_BG[activeCluster.state_type] : "#FFC43D";
  const activeBadgeText = activeCluster ? STATE_BADGE_TEXT[activeCluster.state_type] : "#302064";

  const qubitIndexMap = new Map<string, number>();
  if (activeCluster && showTethers) {
    activeCluster.cells.forEach((cell, idx) => {
      qubitIndexMap.set(`${cell.row},${cell.col}`, idx);
    });
  }

  const draftIndexMap = new Map<string, number>();
  manualCells.forEach((cell, idx) => {
    draftIndexMap.set(`${cell.row},${cell.col}`, idx);
  });

  const traceMap = new Map<string, CollapseStep>();
  lastCollapseTrace.forEach((step) => {
    traceMap.set(`${step.row},${step.col}`, step);
  });

  const conflictSet = new Set(conflicts.map((c) => `${c.row},${c.col}`));

  const selectedIsEmpty =
    selectedCell !== null && board[selectedCell.row]?.[selectedCell.col] === 0;
  const selectedCellNotes =
    selectedIsEmpty && selectedCell ? (notes[selectedCell.row]?.[selectedCell.col] ?? []) : [];

  const selectedDigit =
    selectedCell && board[selectedCell.row]?.[selectedCell.col]
      ? board[selectedCell.row][selectedCell.col]
      : 0;

  const digitCounts = Array(size + 1).fill(0);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = board[r]?.[c] ?? 0;
      if (v >= 1 && v <= size) digitCounts[v]++;
    }
  }

  const boardMaxWidthClass =
    size >= 16
      ? "max-w-[620px]"
      : size >= 12
        ? "max-w-[570px]"
        : "max-w-[520px]";

  const valueTextSizeClass =
    size <= 6
      ? "text-3xl sm:text-4xl"
      : size === 9
        ? "text-xl sm:text-2xl"
        : size === 12
          ? "text-sm sm:text-base"
          : "text-xs sm:text-sm";

  const noteTextSizeClass =
    size <= 6
      ? "text-[11px] sm:text-xs leading-none"
      : size === 9
        ? "text-[9px] sm:text-[10px] leading-none"
        : size === 12
          ? "text-[7px] sm:text-[8px] leading-none"
          : "text-[6px] sm:text-[7px] leading-none";

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Warm Elevated Sudoku Board Frame */}
      <div
        className={`relative w-full ${boardMaxWidthClass} aspect-square rounded-[24px] p-2.5 sm:p-3.5 transition-all duration-200 select-none ${
          isDark
            ? "bg-[#27203D] border border-[#4A3F6E] shadow-[0_12px_32px_rgba(12,8,24,0.35)]"
            : "bg-[#FFFEFA] border border-[#D8C7A5] shadow-[0_10px_32px_rgba(48,32,100,0.08),0_2px_6px_rgba(48,32,100,0.04)]"
        }`}
      >
        {/* Dynamic N×N Grid */}
        <div
          className={`grid w-full h-full rounded-2xl overflow-hidden border-2 ${
            isDark ? "border-[#5D4F85] bg-[#1E1833]" : "border-[#B8A482] bg-[#FFFFFF]"
          }`}
          style={{
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
          }}
        >
          {board.map((rowArr, r) =>
            rowArr.map((val, c) => {
              const key = `${r},${c}`;
              const cellPos = { row: r, col: c };
              const isGiven = (givens[r]?.[c] ?? 0) !== 0;
              const isSelected = selectedCell ? sameCell(selectedCell, cellPos) : false;
              const isPeer = selectedCell ? isPeerCell(selectedCell, cellPos, size) : false;
              const isSameDigit = selectedDigit !== 0 && val === selectedDigit && !isSelected;
              const isConflict = conflictSet.has(key);
              const qIdx = qubitIndexMap.get(key);
              const dIdx = draftIndexMap.get(key);
              const traceStep = traceMap.get(key);
              const userNotes = notes[r]?.[c] ?? [];

              const isBoxRight = c < size - 1 && (c + 1) % boxCols === 0;
              const isBoxBottom = r < size - 1 && (r + 1) % boxRows === 0;

              const borderRight = isBoxRight
                ? isDark
                  ? "border-r-2 border-r-[#5D4F85]"
                  : "border-r-2 border-r-[#B8A482]"
                : c < size - 1
                  ? isDark
                    ? "border-r border-r-[#3A3058]"
                    : "border-r border-r-[#EAE4D8]"
                  : "";
              const borderBottom = isBoxBottom
                ? isDark
                  ? "border-b-2 border-b-[#5D4F85]"
                  : "border-b-2 border-b-[#B8A482]"
                : r < size - 1
                  ? isDark
                    ? "border-b border-b-[#3A3058]"
                    : "border-b border-b-[#EAE4D8]"
                  : "";

              const isEvenBox = (Math.floor(r / boxRows) + Math.floor(c / boxCols)) % 2 === 0;

              let bgClass = isDark
                ? isEvenBox
                  ? "bg-[#241E38]"
                  : "bg-[#292240]"
                : isEvenBox
                  ? "bg-[#FFFFFF]"
                  : "bg-[#FAF7EF]";

              if (isConflict) {
                bgClass = isDark
                  ? "bg-[#C86D69]/25 ring-2 ring-inset ring-[#C86D69]"
                  : "bg-[#FBEAE9] ring-2 ring-inset ring-[#C86D69]";
              } else if (dIdx !== undefined && entanglementMode === "manual") {
                bgClass = isDark
                  ? "bg-[#786A9F]/30 ring-2 ring-inset ring-[#AEA2CC]"
                  : "bg-[#EFEBF7] ring-2 ring-inset ring-[#786A9F]";
              } else if (isSelected) {
                bgClass =
                  val === 0 && noteMode
                    ? isDark
                      ? "bg-[#FFC43D]/25 ring-2 ring-inset ring-[#FFC43D]"
                      : "bg-[#FFF0C2] ring-2 ring-inset ring-[#E5A923]"
                    : isDark
                      ? "bg-[#FFC43D] ring-2 ring-inset ring-[#302064]"
                      : "bg-[#FFC43D] ring-2 ring-inset ring-[#302064]/50";
              } else if (isSameDigit) {
                bgClass = isDark
                  ? "bg-[#FFC43D]/25 ring-1 ring-inset ring-[#FFC43D]/60"
                  : "bg-[#FFF0C2] ring-1 ring-inset ring-[#E5A923]/60";
              } else if (isPeer) {
                bgClass = isDark
                  ? "bg-[#342B52]"
                  : "bg-[#F0EBDD]";
              } else if (qIdx !== undefined) {
                bgClass = isDark
                  ? "bg-[#31294B]"
                  : "bg-[#F6F3E9]";
              }

              const textClass = isConflict
                ? isDark
                  ? "text-[#F0ABA8] font-bold"
                  : "text-[#B54B47] font-bold"
                : isSelected && !noteMode
                  ? "text-[#302064] font-extrabold"
                  : isGiven
                    ? isDark
                      ? "text-[#F6F3E9] font-extrabold"
                      : "text-[#302064] font-extrabold"
                    : traceStep
                      ? isDark
                        ? "text-[#9DC093] font-bold"
                        : "text-[#577150] font-bold"
                      : isDark
                        ? "text-[#FFC43D] font-bold"
                        : "text-[#49377D] font-semibold";

              return (
                <button
                  key={key}
                  type="button"
                  onClick={(e) => onCellClick(r, c, e.ctrlKey || e.metaKey)}
                  className={`relative flex items-center justify-center transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#302064] ${bgClass} ${borderRight} ${borderBottom} ${
                    traceStep ? "collapse-flash" : ""
                  } ${
                    !isSelected && !isConflict
                      ? isDark
                        ? "hover:bg-[#3A305C]"
                        : "hover:bg-[#FFF8E2]"
                      : ""
                  }`}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                >
                  {/* Active cluster qubit badge */}
                  {qIdx !== undefined && (
                    <span
                      className="absolute top-0.5 left-0.5 z-20 rounded-md px-1 py-0.2 text-[8px] sm:text-[9px] font-bold leading-tight font-heading shadow-xs border border-black/10"
                      style={{
                        backgroundColor: activeBadgeBg,
                        color: activeBadgeText,
                      }}
                    >
                      q{qIdx}
                    </span>
                  )}

                  {/* Draft pick index badge in Manual mode */}
                  {entanglementMode === "manual" && dIdx !== undefined && (
                    <span className="absolute bottom-0.5 right-0.5 z-20 rounded-md bg-[#49377D] px-1 py-0.2 text-[8px] sm:text-[9px] font-bold leading-tight text-white font-heading">
                      +{dIdx}
                    </span>
                  )}

                  {val !== 0 ? (
                    <span className={`${valueTextSizeClass} font-heading tracking-tight select-none ${textClass}`}>
                      {valueToSymbol(val, size)}
                    </span>
                  ) : (
                    <div
                      className="grid w-full h-full p-0.5 place-items-center pointer-events-none"
                      style={{
                        gridTemplateColumns: `repeat(${boxCols}, minmax(0, 1fr))`,
                        gridTemplateRows: `repeat(${boxRows}, minmax(0, 1fr))`,
                      }}
                    >
                      {symbols.map((sym, idx) => {
                        const d = idx + 1;
                        const active = userNotes.includes(d);
                        return (
                          <span
                            key={sym}
                            className={`${noteTextSizeClass} font-sans ${
                              active
                                ? isSelected
                                  ? "text-[#302064] font-bold"
                                  : isDark
                                    ? "text-[#FFC43D] font-semibold"
                                    : "text-[#49377D] font-semibold"
                                : "text-transparent"
                            }`}
                          >
                            {sym}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Clean, Non-Neon SVG Entanglement Tether Overlay */}
        {showTethers && (
          <svg
            viewBox={`0 0 ${size * 100} ${size * 100}`}
            className="pointer-events-none absolute inset-0 w-full h-full z-10 p-2.5 sm:p-3.5"
          >
            {/* Inactive clusters: thin soft lavender connection lines */}
            {clusters
              .filter(
                (cl) =>
                  (!activeCluster || cl.id !== activeCluster.id) &&
                  cl.cells.every((c) => c.row < size && c.col < size)
              )
              .map((cl) => {
                if (cl.cells.length < 2) return null;
                return (
                  <g key={`bg-${cl.id}`} opacity={0.55}>
                    {cl.cells.slice(0, -1).map((cell, idx) => {
                      const next = cl.cells[idx + 1];
                      const x1 = cell.col * 100 + 50;
                      const y1 = cell.row * 100 + 50;
                      const x2 = next.col * 100 + 50;
                      const y2 = next.row * 100 + 50;
                      return (
                        <line
                          key={idx}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={isDark ? "#9F93C2" : "#A799CC"}
                          strokeWidth={2.5}
                          strokeDasharray="6 5"
                          strokeLinecap="round"
                        />
                      );
                    })}
                    {cl.cells.map((cell, idx) => (
                      <circle
                        key={`bg-node-${idx}`}
                        cx={cell.col * 100 + 50}
                        cy={cell.row * 100 + 50}
                        r={28}
                        fill="none"
                        stroke={isDark ? "#9F93C2" : "#A799CC"}
                        strokeWidth={1.75}
                        strokeOpacity={0.65}
                      />
                    ))}
                  </g>
                );
              })}

            {/* Active Entangled Cluster: crisp curved vector paths */}
            {activeCluster &&
              activeCluster.cells.length >= 2 &&
              activeCluster.cells.every((c) => c.row < size && c.col < size) && (
              <g className="tether-animate">
                {activeCluster.cells.map((cell, idx) => {
                  const x1 = cell.col * 100 + 50;
                  const y1 = cell.row * 100 + 50;
                  const next = activeCluster.cells[(idx + 1) % activeCluster.cells.length];
                  if (idx === activeCluster.cells.length - 1 && activeCluster.cells.length <= 2) {
                    return null;
                  }
                  if (
                    idx === activeCluster.cells.length - 1 &&
                    activeCluster.state_type !== "W"
                  ) {
                    return null;
                  }
                  const x2 = next.col * 100 + 50;
                  const y2 = next.row * 100 + 50;
                  const mx = (x1 + x2) / 2;
                  const my = (y1 + y2) / 2;
                  const dx = x2 - x1;
                  const dy = y2 - y1;
                  const cx = mx - dy * 0.12;
                  const cy = my + dx * 0.12;
                  return (
                    <path
                      key={`act-edge-${idx}`}
                      d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                      fill="none"
                      stroke={activeColor}
                      strokeWidth={3.5}
                      strokeLinecap="round"
                      strokeDasharray={activeCluster.state_type === "W" ? "9 6" : undefined}
                    />
                  );
                })}

                {activeCluster.cells.map((cell, idx) => (
                  <circle
                    key={`node-${idx}`}
                    cx={cell.col * 100 + 50}
                    cy={cell.row * 100 + 50}
                    r={34}
                    fill="none"
                    stroke={activeColor}
                    strokeWidth={2.5}
                    strokeOpacity={0.9}
                  />
                ))}
              </g>
            )}

            {/* Single empty cell superposition ring */}
            {activeCluster &&
              activeCluster.cells.length === 1 &&
              activeCluster.cells[0].row < size &&
              activeCluster.cells[0].col < size && (
              <circle
                cx={activeCluster.cells[0].col * 100 + 50}
                cy={activeCluster.cells[0].row * 100 + 50}
                r={36}
                fill="none"
                stroke="#D49A35"
                strokeWidth={3}
                strokeDasharray="7 5"
              />
            )}

            {/* Draft manual selection preview */}
            {entanglementMode === "manual" && manualCells.length >= 2 && (
              <g>
                {manualCells.slice(0, -1).map((cell, idx) => {
                  const next = manualCells[idx + 1];
                  return (
                    <line
                      key={`man-${idx}`}
                      x1={cell.col * 100 + 50}
                      y1={cell.row * 100 + 50}
                      x2={next.col * 100 + 50}
                      y2={next.row * 100 + 50}
                      stroke="#786A9F"
                      strokeWidth={3}
                      strokeDasharray="6 5"
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Tactile Tools Toolbar */}
      <div className="flex flex-wrap items-center justify-center gap-2 w-full max-w-[520px] px-1">
        <Tooltip text={t.tip_btn_notes} position="top">
          <button
            type="button"
            onClick={onToggleNoteMode}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all active:translate-y-[1px] ${
              noteMode
                ? "bg-[#FFC43D] border-[#E5A923] text-[#302064] shadow-[0_2px_0_#E5A923]"
                : "bg-[var(--surface-primary)] border-[var(--border-warm)] text-[var(--plum-deep)] hover:bg-[var(--surface-secondary)] shadow-[0_2px_0_var(--border-subtle)]"
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{t.btn_notes_mode}</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                noteMode
                  ? "bg-[#302064] text-[#FFFEFA]"
                  : "bg-[var(--surface-secondary)] text-[var(--text-secondary)]"
              }`}
            >
              {noteMode ? "ON" : "OFF"}
            </span>
          </button>
        </Tooltip>

        <Tooltip text={t.tip_btn_auto_notes} position="top">
          <button
            type="button"
            onClick={onAutoFillNotes}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] hover:bg-[var(--surface-secondary)] px-3 py-2 text-xs font-semibold text-[var(--plum-deep)] shadow-[0_2px_0_var(--border-subtle)] transition-all active:translate-y-[1px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--plum-secondary)]" />
            <span>{t.btn_auto_notes}</span>
          </button>
        </Tooltip>

        <Tooltip text={t.tip_btn_clear_notes} position="top">
          <button
            type="button"
            onClick={onClearAllNotes}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] hover:bg-[#FBEAE9] hover:border-[#C86D69] px-3 py-2 text-xs font-semibold text-[var(--plum-deep)] hover:text-[#B54B47] shadow-[0_2px_0_var(--border-subtle)] transition-all active:translate-y-[1px]"
          >
            <Eraser className="w-3.5 h-3.5 text-[#C86D69]" />
            <span>{t.btn_clear_notes}</span>
          </button>
        </Tooltip>

        <Tooltip text={t.tip_btn_tethers} position="top">
          <button
            type="button"
            onClick={onToggleTethers}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all active:translate-y-[1px] ${
              showTethers
                ? "bg-[var(--surface-secondary)] border-[#786A9F] text-[var(--plum-deep)] shadow-[0_2px_0_#786A9F]"
                : "bg-[var(--surface-primary)] border-[var(--border-warm)] text-[var(--text-secondary)] hover:text-[var(--plum-deep)] shadow-[0_2px_0_var(--border-subtle)]"
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>{t.btn_tethers}</span>
          </button>
        </Tooltip>
      </div>

      {/* Tactile Primary Symbol Keypad */}
      <div className={`flex flex-nowrap items-center justify-center gap-1.5 w-full ${boardMaxWidthClass} px-1 overflow-x-auto pb-1`}>
        {symbols.map((sym, idx) => {
          const d = idx + 1;
          const remaining = Math.max(0, size - digitCounts[d]);
          const isNotedInSelected = selectedCellNotes.includes(d);
          const done = remaining === 0 && !noteMode && !isNotedInSelected;
          return (
            <button
              key={sym}
              type="button"
              onClick={() => onDigitInput(d)}
              disabled={!selectedCell || done}
              className={`relative ${
                size > 9 ? "w-8 sm:w-9 h-10 text-xs" : "w-9 sm:w-11 h-11 sm:h-12 text-sm sm:text-base"
              } shrink-0 rounded-xl border font-heading transition-all duration-150 flex flex-col items-center justify-center active:translate-y-[1px] ${
                isNotedInSelected
                  ? "border-[#E5A923] bg-[#FFC43D] text-[#302064] font-extrabold shadow-[0_2px_0_#E5A923]"
                  : done
                    ? "border-[var(--border-subtle)] bg-[var(--surface-secondary)] text-[var(--text-muted)] opacity-50 cursor-not-allowed"
                    : "border-[var(--border-warm)] bg-[var(--surface-primary)] text-[var(--plum-deep)] font-bold hover:bg-[var(--gold-soft)] hover:border-[#E5A923] shadow-[0_2px_0_var(--border-warm)]"
              } disabled:cursor-not-allowed`}
            >
              <span className="leading-none">{sym}</span>
              <span
                className={`text-[9px] leading-none mt-1 font-sans font-semibold ${
                  isNotedInSelected
                    ? "text-[#302064]"
                    : done
                      ? "text-[#718A69]"
                      : "text-[var(--text-muted)]"
                }`}
              >
                {done ? <Check className="w-2.5 h-2.5 inline stroke-[3]" /> : remaining}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onDigitInput(0)}
          disabled={!selectedCell}
          className={`px-3 sm:px-3.5 ${
            size > 9 ? "h-10" : "h-11 sm:h-12"
          } shrink-0 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-secondary)] text-[var(--plum-deep)] hover:bg-[#FBEAE9] hover:border-[#C86D69] hover:text-[#B54B47] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 shadow-[0_2px_0_var(--border-warm)] active:translate-y-[1px]`}
        >
          {t.btn_clear_cell}
        </button>
      </div>
    </div>
  );
};
