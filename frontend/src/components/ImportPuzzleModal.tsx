import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileUp,
  Play,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import type { TranslationDict } from "../i18n/translations";
import type { PuzzleSpec } from "../types/quantum";
import { parseSudokuInput } from "../utils/sessionStorage";
import {
  validateSudokuStrict,
  type StrictValidationResult,
} from "../utils/strictSudokuValidator";
import {
  getGridSpec,
  SUPPORTED_SIZES,
  valueToSymbol,
  type GridSize,
} from "../utils/sudokuConfig";

interface ImportPuzzleModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  onImportPuzzle: (puzzle: PuzzleSpec) => void;
}

const SAMPLES_BY_SIZE: Record<GridSize, string> = {
  4: "1 4 . 2\n2 . 4 1\n. 1 . .\n4 2 . .",
  6: ". 5 6 4 . 1\n. 2 4 . 5 3\n. . . 1 . .\n. 6 1 . 4 5\n. 1 . . 3 .\n. 3 . 5 . 4",
  9: "003020600900305001001806400008102900700000008006708200002609500800203009005010300",
  12: [
    "2 . C . 8 1 7 . . . 4 B",
    ". . 4 . C 3 A 2 1 9 8 .",
    ". 7 8 1 . . . . . . C .",
    ". . . C 3 . 9 A . 7 1 .",
    "A . . 8 . 4 6 7 C . 5 2",
    "7 . . 4 5 . 2 B 8 . . 9",
    "1 . . . 6 B . . . . . .",
    "5 . 6 B . . . 3 . . . 4",
    "3 8 2 A . . . 1 B . . C",
    "C . B 2 A 9 . . 6 . . 5",
    "8 1 A . 7 6 5 4 . . . 3",
    ". 5 7 6 B 2 . . 9 8 A 1",
  ].join("\n"),
  16: [
    "5 A C 8 E 0 . . 9 D . F . 6 . 1",
    ". 6 1 . . F D 9 . . E 0 . . . .",
    "4 . B . 2 . . 7 5 C . A . F 3 .",
    "9 F . . 8 A . 5 . . 2 6 . . E .",
    ". 8 . C B E . . . 9 D . . . 1 7",
    "A 3 . . . 8 5 0 . . 1 . . E . 4",
    "F 2 . 1 D 3 . A 6 . . E . . C 5",
    ". E 4 . 1 . 7 . 0 . C 8 A . D .",
    "C . 8 A . 5 E . D 3 . 7 . 4 . 2",
    "1 . 2 . F . 3 . B . . 5 . . . .",
    ". . E 0 . 4 2 . C . A 9 . . . 3",
    ". . . F . 9 8 . . 2 . 4 B 5 . E",
    ". . . 9 5 . 0 E . . 7 . . B 4 6",
    ". . F . . . A . 2 . 4 . E . . 0",
    "2 B 6 4 7 1 F . . 0 . C 8 . 9 .",
    "E C 0 5 . B 6 . 8 . . . 3 1 7 F",
  ].join("\n"),
};

function emptyGrid(size: GridSize): number[][] {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

function gridToInputString(grid: number[][], size: number): string {
  const sep = size > 9 ? " " : "";
  return grid
    .map((row) =>
      row.map((v) => (v === 0 ? "." : valueToSymbol(v, size))).join(sep)
    )
    .join("\n");
}

export const ImportPuzzleModal: React.FC<ImportPuzzleModalProps> = ({
  open,
  onClose,
  t,
  onImportPuzzle,
}) => {
  const [preferredSize, setPreferredSize] = useState<GridSize>(9);
  const [title, setTitle] = useState("My Custom Sudoku");
  const [rawText, setRawText] = useState("");
  const [grid, setGrid] = useState<number[][]>(() => emptyGrid(9));
  const [parseError, setParseError] = useState<string | null>(null);
  const [selectedPreviewCell, setSelectedPreviewCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [showSolvedGrid, setShowSolvedGrid] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validation, setValidation] = useState<StrictValidationResult | null>(null);

  const runStrictValidationAsync = (targetGrid: number[][]) => {
    setIsValidating(true);
    setShowSolvedGrid(false);
    window.setTimeout(() => {
      const result = validateSudokuStrict(targetGrid);
      setValidation(result);
      setIsValidating(false);
    }, 0);
  };

  useEffect(() => {
    if (!open) return;
    if (!rawText.trim()) {
      setGrid(emptyGrid(preferredSize));
      setParseError(null);
      setValidation(null);
      setShowSolvedGrid(false);
      return;
    }
    const parsed = parseSudokuInput(
      rawText,
      title || "My Custom Sudoku",
      preferredSize
    );
    if ("error" in parsed) {
      setParseError(parsed.error);
      setValidation(null);
      setShowSolvedGrid(false);
      return;
    }
    setParseError(null);
    setPreferredSize(parsed.size);
    setGrid(parsed.givens);
    runStrictValidationAsync(parsed.givens);
  }, [rawText, open]);

  if (!open) return null;

  const handleSizeSwitch = (nextSize: GridSize) => {
    setPreferredSize(nextSize);
    setRawText("");
    setGrid(emptyGrid(nextSize));
    setParseError(null);
    setValidation(null);
    setShowSolvedGrid(false);
    setSelectedPreviewCell(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const baseName = file.name.replace(/\.[^.]+$/, "");
    if (baseName) setTitle(baseName);
    setRawText(text);
  };

  const handleValidateButton = () => {
    if (parseError) return;
    runStrictValidationAsync(grid);
  };

  const handleEditPreviewCell = (digit: number) => {
    if (!selectedPreviewCell) return;
    const activeSize = grid.length;
    const next = grid.map((r) => [...r]);
    next[selectedPreviewCell.row][selectedPreviewCell.col] = digit;
    setGrid(next);
    setRawText(gridToInputString(next, activeSize));
  };

  const handleLoadPuzzle = (loadSolved = false) => {
    if (!validation || validation.status !== "unique" || !validation.firstSolution) {
      return;
    }
    const spec = getGridSpec(grid.length);
    const givensToLoad = loadSolved
      ? validation.firstSolution
      : grid.map((row) => [...row]);

    const customPuzzle: PuzzleSpec = {
      id: `custom-${Date.now()}`,
      title_key: "custom_puzzle_title",
      description_key: "custom_puzzle_desc",
      customTitle: title.trim() || `Custom ${spec.size}×${spec.size}`,
      isCustom: true,
      difficulty: `${spec.label} · Strict Unique`,
      concept_focus: "MIXED",
      grid_size: spec.size,
      box_rows: spec.boxRows,
      box_cols: spec.boxCols,
      symbols: spec.symbols,
      givens: givensToLoad,
      solution: validation.firstSolution,
    };
    onImportPuzzle(customPuzzle);
    setRawText("");
    setValidation(null);
    setShowSolvedGrid(false);
    onClose();
  };

  const activeSpec = getGridSpec(grid.length);
  const { size: gridSize, boxRows, boxCols, symbols } = activeSpec;
  const totalCells = gridSize * gridSize;
  const conflictSet = new Set(
    (validation?.conflictCells ?? []).map((c) => `${c.row},${c.col}`)
  );
  const ambiguousSet = new Set(
    (validation?.ambiguousCells ?? []).map((c) => `${c.row},${c.col}`)
  );
  const displayedGrid =
    showSolvedGrid && validation?.firstSolution ? validation.firstSolution : grid;
  const givensCount = grid.flat().filter((v) => v !== 0).length;
  const hasBlankEdits = rawText.trim() !== "" || givensCount > 0 || gridSize !== 9;
  const previewSizeClass =
    gridSize >= 12 ? "w-64 h-64 sm:w-72 sm:h-72" : "w-52 h-52";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302064]/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-2xl warm-card-elevated rounded-2xl p-5 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto text-[var(--text-primary)]">
        <div className="flex items-center justify-between border-b border-[var(--divider)] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[var(--gold-soft)] border border-[#E5A923]/50 text-[#302064]">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[var(--plum-deep)] font-heading">
                {t.import_title}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">{t.import_subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--plum-deep)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grid Size Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-[var(--plum-secondary)] mr-1">
            Grid Size:
          </span>
          {SUPPORTED_SIZES.map((sz) => {
            const spec = getGridSpec(sz);
            const active = preferredSize === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => handleSizeSwitch(sz)}
                className={`rounded-xl border px-3 py-1 text-xs font-heading font-bold transition-colors ${
                  active
                    ? "border-[#E5A923] bg-[#FFF0C2] text-[#302064]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:border-[var(--border-warm)] hover:text-[var(--plum-deep)]"
                }`}
              >
                {spec.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--plum-secondary)] mb-1">
              {t.import_name_label}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--plum-secondary)] focus:outline-none focus:ring-2 focus:ring-[#302064]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--plum-secondary)] mb-1">
              {t.import_file_label}
            </label>
            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-warm)] bg-[var(--bg-main)] hover:bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold text-[var(--plum-deep)] cursor-pointer transition-colors">
              <FileUp className="w-4 h-4 text-[var(--plum-secondary)]" />
              <span>{t.import_choose_file}</span>
              <input
                type="file"
                accept=".txt,.json,.sdk,.sdm,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-[var(--plum-secondary)]">
              {t.import_paste_label}
            </label>
            <button
              type="button"
              onClick={() => {
                const sample = SAMPLES_BY_SIZE[preferredSize] || SAMPLES_BY_SIZE[9];
                if (!SAMPLES_BY_SIZE[preferredSize]) setPreferredSize(9);
                setRawText(sample);
                setTitle("Sample Uploaded Puzzle");
              }}
              className="text-xs font-semibold text-[var(--plum-secondary)] hover:text-[var(--plum-deep)] underline underline-offset-2"
            >
              {t.import_use_sample}
            </button>
          </div>
          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              preferredSize === 16
                ? "Paste 16×16 hex grid (0-9, A-F, '.' for empty), 16 space-separated lines, or JSON [[...]]"
                : preferredSize === 12
                  ? "Paste 12×12 grid (1-9, A-C, '.' or '0' for empty), 12 space-separated lines, or JSON [[...]]"
                  : "003020600900305001... or rows separated by newlines, or JSON [[...]]"
            }
            className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-main)] p-3 font-mono text-xs text-[var(--plum-deep)] focus:border-[var(--plum-secondary)] focus:outline-none focus:ring-2 focus:ring-[#302064]/15"
          />
        </div>

        {parseError && (
          <div className="flex items-center gap-2 rounded-xl border border-[#C86D69]/50 bg-[#FBEAE9] px-3 py-2 text-xs font-medium text-[#B54B47]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{parseError}</span>
          </div>
        )}

        {/* Strict Mode Preview Grid & Validation Status */}
        {!parseError && hasBlankEdits && (
          <div className="flex flex-col sm:flex-row items-start gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4">
            <div className="space-y-2 shrink-0">
              <div
                className={`grid border-2 border-[#B8A482] bg-[var(--surface-primary)] rounded-lg overflow-hidden ${previewSizeClass}`}
                style={{
                  gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
                }}
              >
                {displayedGrid.map((row, r) =>
                  row.map((val, c) => {
                    const key = `${r},${c}`;
                    const isConflict = conflictSet.has(key);
                    const isAmbiguous = ambiguousSet.has(key);
                    const isSel =
                      selectedPreviewCell?.row === r &&
                      selectedPreviewCell?.col === c;
                    const isSolvedFill =
                      showSolvedGrid && grid[r][c] === 0 && val !== 0;

                    let cellCls = "text-[var(--plum-deep)]";
                    if (isConflict) {
                      cellCls =
                        "bg-[#FBEAE9] text-[#B54B47] ring-1 ring-inset ring-[#C86D69] font-bold";
                    } else if (isAmbiguous) {
                      cellCls =
                        "bg-[#FFF0C2] text-[#302064] ring-1 ring-inset ring-[#D49A35]";
                    } else if (isSel) {
                      cellCls =
                        "bg-[#FFC43D] ring-1 ring-inset ring-[#302064] text-[#302064] font-bold";
                    } else if (isSolvedFill) {
                      cellCls = "text-[#577150] font-semibold";
                    } else if (val === 0) {
                      cellCls = "text-[var(--text-muted)]";
                    }

                    const isBoxRight = c < gridSize - 1 && (c + 1) % boxCols === 0;
                    const isBoxBottom = r < gridSize - 1 && (r + 1) % boxRows === 0;

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedPreviewCell({ row: r, col: c })}
                        className={`flex items-center justify-center ${
                          gridSize >= 12 ? "text-[9px]" : "text-[11px]"
                        } font-heading font-semibold border-[var(--divider)] ${
                          isBoxRight
                            ? "border-r-2 border-r-[#B8A482]"
                            : "border-r"
                        } ${
                          isBoxBottom
                            ? "border-b-2 border-b-[#B8A482]"
                            : "border-b"
                        } ${cellCls}`}
                      >
                        {val !== 0 ? valueToSymbol(val, gridSize) : "·"}
                      </button>
                    );
                  })
                )}
              </div>

              {selectedPreviewCell && !showSolvedGrid && (
                <div className="flex flex-wrap gap-1 w-64 justify-center">
                  {symbols.map((sym, idx) => {
                    const d = idx + 1;
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => handleEditPreviewCell(d)}
                        className="w-6 h-6 rounded-md border border-[var(--border-warm)] bg-[var(--surface-primary)] text-[10px] font-heading font-bold text-[var(--plum-deep)] hover:bg-[var(--gold-soft)]"
                      >
                        {sym}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleEditPreviewCell(0)}
                    className="w-6 h-6 rounded-md border border-[var(--border-warm)] bg-[var(--surface-primary)] text-[10px] font-heading font-bold text-[#B54B47] hover:bg-[#FBEAE9]"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2.5 text-xs flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[var(--plum-deep)] font-bold">
                  {activeSpec.label} · Givens: {givensCount} / {totalCells}
                </span>
                {validation && (
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    MRV Stop-at-2: {validation.durationMs} ms
                  </span>
                )}
              </div>

              {isValidating && (
                <div className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-3 py-2 text-[var(--plum-deep)] font-medium">
                  Running Strict Mode solver...
                </div>
              )}

              {!isValidating && validation && (
                <div
                  className={`rounded-xl border p-3 space-y-1.5 ${
                    validation.valid
                      ? "border-[#718A69]/40 bg-[#EAF1E8] text-[#4D6346]"
                      : validation.status === "multiple_solutions"
                        ? "border-[#D49A35]/40 bg-[#FFF0C2]/70 text-[#6F4C0D]"
                        : "border-[#C86D69]/40 bg-[#FBEAE9] text-[#B54B47]"
                  }`}
                >
                  <div className="flex items-start gap-2 font-bold">
                    {validation.valid ? (
                      <CheckCircle2 className="w-4 h-4 text-[#718A69] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{validation.message}</span>
                  </div>

                  {validation.status === "duplicates" && (
                    <p className="text-[11px] opacity-90">
                      Conflicting cells are highlighted in red. Click a cell to fix it, then click Validate Sudoku Puzzle.
                    </p>
                  )}

                  {validation.status === "multiple_solutions" && (
                    <p className="text-[11px] opacity-90">
                      {validation.ambiguousCells.length} ambiguous cell(s) differ between solution #1 and #2 (highlighted in amber). Click any highlighted cell to add a clue.
                    </p>
                  )}

                  {validation.status === "unique" && (
                    <div className="pt-1 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setShowSolvedGrid((s) => !s)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#718A69]/40 bg-white hover:bg-[#F5F9F4] px-2.5 py-1 text-[11px] font-semibold text-[#4D6346] transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {showSolvedGrid ? t.import_hide_solved : t.import_show_solved}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2 pt-3 border-t border-[var(--divider)]">
          <button
            type="button"
            disabled={!!parseError || !rawText.trim() || isValidating}
            onClick={handleValidateButton}
            className="btn-tactile-secondary inline-flex items-center gap-1.5 rounded-xl disabled:opacity-40 px-4 py-2 text-xs font-bold"
          >
            <ShieldCheck className="w-4 h-4" />
            {t.import_validate_btn}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--plum-deep)] hover:bg-[var(--bg-secondary)] transition-colors"
            >
              {t.quiz_close}
            </button>
            <button
              type="button"
              disabled={!validation || validation.status !== "unique" || isValidating}
              onClick={() => handleLoadPuzzle(false)}
              className="btn-tactile-primary inline-flex items-center gap-1.5 rounded-xl disabled:opacity-40 px-4 py-2 text-xs font-extrabold"
            >
              <Play className="w-3.5 h-3.5 fill-[#302064]" />
              {t.import_load_btn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
