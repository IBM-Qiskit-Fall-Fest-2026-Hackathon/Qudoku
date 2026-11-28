import React, { useState } from "react";
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  GitBranch,
  MousePointerClick,
  Play,
  Radio,
  Server,
  Sliders,
  Sparkles,
  Trash2,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import type { TranslationDict } from "../i18n/translations";
import type {
  CellCoord,
  CollapseStep,
  EntanglementCluster,
  EntanglementMode,
  GateOverride,
  HardwareBenchmark,
  NoiseProfile,
  SimulationOutcome,
  StateType,
  ThemeMode,
} from "../types/quantum";
import { getGridSpec, valueToSymbol } from "../utils/sudokuConfig";
import { HistogramChart } from "./HistogramChart";
import { InfoBadge, Tooltip } from "./InfoTooltip";
import { OpenQasmViewer } from "./OpenQasmViewer";
import { QuantumCircuitDiagram } from "./QuantumCircuitDiagram";

interface QuantumPanelProps {
  t: TranslationDict;
  gridSize: number;
  entanglementMode: EntanglementMode;
  onModeChange: (mode: EntanglementMode) => void;
  clusters: EntanglementCluster[];
  manualClusters: EntanglementCluster[];
  activeCluster: EntanglementCluster | null;
  onSelectCluster: (id: string) => void;
  onSelectManualCluster: (id: string) => void;
  onDeleteManualCluster: (id: string) => void;
  manualPicking: boolean;
  onToggleManualPicking: () => void;
  manualCells: CellCoord[];
  manualStateType: StateType;
  manualDigitA: number | null;
  manualDigitB: string | null;
  manualCustomState: string;
  onManualStateTypeChange: (st: StateType) => void;
  onManualDigitAChange: (d: number | null) => void;
  onManualDigitBChange: (d: string | null) => void;
  onManualCustomStateChange: (expr: string) => void;
  onSynthesizeManual: () => void;
  onClearManual: () => void;
  noiseProfile: NoiseProfile;
  onNoiseProfileChange: (p: NoiseProfile) => void;
  customNoiseLevel: number;
  onCustomNoiseChange: (v: number) => void;
  shots: number;
  onShotsChange: (s: number) => void;
  mitigateReadout: boolean;
  onMitigateReadoutChange: (v: boolean) => void;
  gateOverride: GateOverride;
  onGateOverrideChange: (g: GateOverride) => void;
  cascadeEnabled: boolean;
  onCascadeChange: (v: boolean) => void;
  autoFillSingleNote: boolean;
  onToggleAutoFillSingleNote: () => void;
  simulation: SimulationOutcome | null;
  isRunning: boolean;
  onRunCircuit: () => void;
  lastCollapseTrace: CollapseStep[];
  hardwareBenchmarks: HardwareBenchmark[];
  theme?: ThemeMode;
  isInspectingSingleCell?: boolean;
  onExitSingleCell?: () => void;
}

const BADGE_STYLE: Record<StateType, string> = {
  BELL: "bg-[#FFF0C2] text-[#302064] border-[#E5A923]",
  GHZ: "bg-[#EFEBF7] text-[#302064] border-[#786A9F]/50",
  W: "bg-[#EAF1E8] text-[#4D6346] border-[#718A69]/50",
  SUPERPOSITION: "bg-[#FDF3DF] text-[#8F6012] border-[#D49A35]/50",
  CUSTOM: "bg-[#EAE6D9] text-[#302064] border-[#49377D]/40",
};

export const QuantumPanel: React.FC<QuantumPanelProps> = ({
  t,
  gridSize,
  entanglementMode,
  onModeChange,
  clusters,
  manualClusters,
  activeCluster,
  onSelectCluster,
  onSelectManualCluster,
  onDeleteManualCluster,
  manualPicking,
  onToggleManualPicking,
  manualCells,
  manualStateType,
  manualDigitA,
  manualDigitB,
  manualCustomState,
  onManualStateTypeChange,
  onManualDigitAChange,
  onManualDigitBChange,
  onManualCustomStateChange,
  onSynthesizeManual,
  onClearManual,
  noiseProfile,
  onNoiseProfileChange,
  customNoiseLevel,
  onCustomNoiseChange,
  shots,
  onShotsChange,
  mitigateReadout,
  onMitigateReadoutChange,
  gateOverride,
  onGateOverrideChange,
  cascadeEnabled,
  onCascadeChange,
  autoFillSingleNote,
  onToggleAutoFillSingleNote,
  simulation,
  isRunning,
  onRunCircuit,
  lastCollapseTrace,
  hardwareBenchmarks,
  theme = "light",
  isInspectingSingleCell,
  onExitSingleCell,
}) => {
  const [activeTab, setActiveTab] = useState<"circuit" | "histogram" | "hardware">("circuit");
  const [copiedCircuit, setCopiedCircuit] = useState(false);

  const handleCopyCircuit = () => {
    const content = simulation?.circuit?.qasm || simulation?.circuit?.circuit_diagram;
    if (!content) return;
    navigator.clipboard.writeText(content);
    setCopiedCircuit(true);
    setTimeout(() => setCopiedCircuit(false), 2000);
  };

  return (
    <div className="warm-card rounded-2xl p-4 sm:p-6 flex flex-col gap-5 min-w-0">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--divider)] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--plum-deep)]">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--plum-deep)] font-heading">
              {t.quantum_panel_title}
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)] font-medium">
              Qiskit 2.6 Aer Primitives
            </p>
          </div>
        </div>

        {/* Mode Selector Segmented Pill */}
        <div className="inline-flex rounded-xl p-1 bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
          <Tooltip text={t.tip_mode_auto} position="bottom">
            <button
              type="button"
              onClick={() => onModeChange("auto")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                entanglementMode === "auto"
                  ? "bg-[var(--surface-primary)] text-[var(--plum-deep)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--plum-deep)]"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E5A923]" />
                {t.mode_auto}
              </span>
            </button>
          </Tooltip>
          <Tooltip text={t.tip_mode_manual} position="bottom">
            <button
              type="button"
              onClick={() => onModeChange("manual")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                entanglementMode === "manual"
                  ? "bg-[var(--surface-primary)] text-[var(--plum-deep)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--plum-deep)]"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-[var(--plum-secondary)]" />
                {t.mode_manual}
              </span>
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Auto Clusters OR Manual Builder */}
      {entanglementMode === "auto" ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--plum-secondary)] flex items-center gap-2">
              <span>{t.clusters_title}</span>
              <span className="rounded-md bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] font-heading font-bold text-[var(--plum-deep)]">
                {clusters.length}
              </span>
            </span>
            {isInspectingSingleCell && onExitSingleCell && clusters.length > 0 && (
              <button
                type="button"
                onClick={onExitSingleCell}
                className="text-xs font-semibold text-[var(--plum-secondary)] hover:text-[var(--plum-deep)] transition underline underline-offset-2 flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.btn_back_to_clusters}</span>
              </button>
            )}
          </div>
          {clusters.length === 0 ? (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 text-center text-xs text-[var(--text-secondary)]">
              <p>{t.no_clusters}</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
              {clusters.map((cl) => {
                const isSelected = activeCluster?.id === cl.id;
                return (
                  <button
                    key={cl.id}
                    type="button"
                    onClick={() => onSelectCluster(cl.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
                      isSelected
                        ? "bg-[var(--gold-soft)] border-[#E5A923] text-[var(--plum-deep)] shadow-xs"
                        : "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:border-[var(--border-warm)] hover:bg-[var(--bg-secondary)]"
                    }`}
                  >
                    <span className="font-heading font-bold">{cl.state_type}</span>
                    <span className="text-[11px] opacity-75">({cl.cells.length}q)</span>
                    <span
                      className={`text-[11px] truncate max-w-[150px] ${
                        isSelected ? "opacity-85" : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {cl.house_label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Saved Manual Clusters List */}
          {manualClusters.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--plum-secondary)]">
                {t.manual_saved_clusters} ({manualClusters.length})
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {manualClusters.map((cl) => {
                  const isSelected = activeCluster?.id === cl.id;
                  return (
                    <div
                      key={cl.id}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-all ${
                        isSelected
                          ? "bg-[var(--gold-soft)] border-[#E5A923] text-[var(--plum-deep)] shadow-xs"
                          : "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:border-[var(--border-warm)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectManualCluster(cl.id)}
                        className="inline-flex items-center gap-1.5 text-left"
                      >
                        <span className="font-heading font-bold">{cl.state_type}</span>
                        <span className="text-[11px] opacity-75">({cl.cells.length}q)</span>
                        <span
                          className={`text-[11px] truncate max-w-[120px] ${
                            isSelected ? "opacity-85" : "text-[var(--text-secondary)]"
                          }`}
                        >
                          {cl.house_label}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteManualCluster(cl.id)}
                        className="ml-0.5 rounded-md p-0.5 text-[var(--text-muted)] hover:text-[#C86D69] transition"
                        title="Remove cluster"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Draft Manual Cluster Builder */}
          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-main)] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--plum-deep)] flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-[var(--plum-secondary)]" />
                {t.manual_builder_title}
              </span>
              <div className="flex items-center gap-2">
                <Tooltip text={t.tip_pick_cells} position="top">
                  <button
                    type="button"
                    onClick={onToggleManualPicking}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-semibold transition-all active:translate-y-[1px] ${
                      manualPicking
                        ? "bg-[#FFC43D] border-[#E5A923] text-[#302064] shadow-[0_2px_0_#E5A923]"
                        : "border-[var(--border-warm)] bg-[var(--surface-primary)] text-[var(--plum-deep)] hover:bg-[var(--bg-secondary)]"
                    }`}
                  >
                    <MousePointerClick className="w-3.5 h-3.5" />
                    <span>{t.manual_pick_cells}</span>
                    <span
                      className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                        manualPicking
                          ? "bg-[#302064] text-white"
                          : "bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {manualPicking ? "ON" : "OFF"}
                    </span>
                  </button>
                </Tooltip>
                <Tooltip text={t.tip_clear_manual} position="top">
                  <button
                    type="button"
                    onClick={onClearManual}
                    className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[#C86D69] flex items-center gap-1 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.manual_clear}
                  </button>
                </Tooltip>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--text-secondary)] font-semibold">
                {t.manual_cells_selected}:
              </span>
              {manualCells.length === 0 ? (
                <span className="text-[var(--text-muted)] italic text-[11px]">
                  {t.manual_pick_hint}
                </span>
              ) : (
                manualCells.map((c, idx) => (
                  <span
                    key={`${c.row}-${c.col}`}
                    className="rounded-lg bg-[var(--surface-primary)] border border-[var(--border-warm)] px-2 py-0.5 font-mono text-[var(--plum-deep)] font-semibold"
                  >
                    +{idx}: R{c.row + 1}C{c.col + 1}
                  </span>
                ))
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--plum-secondary)] mb-1">
                  {t.manual_state_type}
                </label>
                <select
                  value={manualStateType}
                  onChange={(e) => onManualStateTypeChange(e.target.value as StateType)}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--plum-secondary)] focus:outline-none focus:ring-2 focus:ring-[#302064]/15"
                >
                  <option value="BELL">Bell (2q Pair)</option>
                  <option value="GHZ">GHZ (3-6q Chain)</option>
                  <option value="W">W-State (One-Hot)</option>
                  <option value="CUSTOM">Custom Ket</option>
                </select>
              </div>
              {manualStateType === "CUSTOM" ? (
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[var(--plum-secondary)] mb-1">
                    {t.manual_custom_label}
                  </label>
                  <input
                    type="text"
                    value={manualCustomState}
                    onChange={(e) => onManualCustomStateChange(e.target.value)}
                    placeholder={t.manual_custom_placeholder}
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--plum-secondary)] focus:outline-none focus:ring-2 focus:ring-[#302064]/15"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--plum-secondary)] mb-1">
                      {t.manual_digit_1}
                    </label>
                    <select
                      value={manualDigitA ?? ""}
                      onChange={(e) =>
                        onManualDigitAChange(e.target.value ? Number(e.target.value) : null)
                      }
                      className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--plum-secondary)] focus:outline-none focus:ring-2 focus:ring-[#302064]/15"
                    >
                      <option value="">Auto</option>
                      {getGridSpec(gridSize).symbols.map((sym, idx) => {
                        const val = idx + 1;
                        return (
                          <option key={sym} value={val}>
                            {sym}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--plum-secondary)] mb-1">
                      {t.manual_digit_2}
                    </label>
                    <select
                      value={manualDigitB ?? ""}
                      onChange={(e) =>
                        onManualDigitBChange(e.target.value ? e.target.value : null)
                      }
                      className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--plum-secondary)] focus:outline-none focus:ring-2 focus:ring-[#302064]/15"
                    >
                      <option value="">Auto</option>
                      <option value="*">* (Any other symbol)</option>
                      {getGridSpec(gridSize).symbols.map((sym) => (
                        <option key={sym} value={sym}>
                          {sym}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </div>

            <Tooltip text={t.tip_manual_synthesize} position="top" className="w-full">
              <button
                type="button"
                onClick={onSynthesizeManual}
                disabled={manualCells.length === 0}
                className="btn-tactile-secondary w-full flex items-center justify-center gap-2 rounded-xl disabled:opacity-40 font-bold text-xs py-2.5 px-4"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{t.manual_synthesize}</span>
              </button>
            </Tooltip>
          </div>
        </div>
      )}

      {/* Active Cluster Hero Card */}
      {activeCluster && (
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-elevated)] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span
                className={`rounded-lg border px-2.5 py-0.5 text-xs font-heading font-bold shrink-0 ${
                  BADGE_STYLE[activeCluster.state_type]
                }`}
              >
                {activeCluster.state_type}
              </span>
              <span className="text-xs font-bold text-[var(--plum-deep)] tracking-wide">
                {activeCluster.house_label}
              </span>
            </div>
            {isInspectingSingleCell && onExitSingleCell && (
              <button
                type="button"
                onClick={onExitSingleCell}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-warm)] bg-[var(--surface-primary)] hover:bg-[var(--bg-secondary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--plum-deep)] transition"
              >
                <X className="w-3 h-3" />
                <span>{t.btn_back_to_clusters}</span>
              </button>
            )}
          </div>
          {simulation && (
            <div className="text-xs font-mono font-medium break-words py-2 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--plum-deep)]">
              {simulation.circuit.state_formula}
            </div>
          )}
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {activeCluster.mechanism}
          </p>
          {activeCluster.diagnostic && (
            <p
              className={`text-xs font-semibold flex items-center gap-1.5 ${
                activeCluster.consistent ? "text-[var(--status-success)]" : "text-[var(--status-warning)]"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{activeCluster.diagnostic}</span>
            </p>
          )}
        </div>
      )}

      {/* Primary Action Button (Golden Yellow Tactile CTA) */}
      <Tooltip text={t.tip_run_circuit} position="top" className="w-full">
        <button
          type="button"
          onClick={onRunCircuit}
          disabled={!activeCluster || isRunning}
          className="btn-tactile-primary w-full flex items-center justify-center gap-2.5 rounded-xl disabled:opacity-45 px-4 py-3 text-sm font-extrabold tracking-wide"
        >
          {isRunning ? (
            <div className="w-4 h-4 border-2 border-[#302064] border-t-transparent rounded-full animate-spin" />
          ) : (
            <Play className="w-4 h-4 fill-[#302064]" />
          )}
          <span>{isRunning ? "Simulating Quantum Circuit..." : t.btn_run_circuit}</span>
        </button>
      </Tooltip>

      {/* Convenient Helpers & Automation Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2.5 text-xs transition-colors hover:border-[var(--border-warm)]">
          <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
            <input
              type="checkbox"
              checked={cascadeEnabled}
              onChange={(e) => onCascadeChange(e.target.checked)}
              className="rounded border-[var(--border-warm)] accent-[#49377D] w-4 h-4 shrink-0 cursor-pointer"
            />
            <span className="truncate text-xs font-semibold text-[var(--plum-deep)]">
              {t.cascade_label}
            </span>
          </label>
          <InfoBadge text={t.tip_cascade} position="top" />
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2.5 text-xs transition-colors hover:border-[var(--border-warm)]">
          <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
            <input
              type="checkbox"
              checked={autoFillSingleNote}
              onChange={onToggleAutoFillSingleNote}
              className="rounded border-[var(--border-warm)] accent-[#49377D] w-4 h-4 shrink-0 cursor-pointer"
            />
            <span className="truncate text-xs font-semibold text-[var(--plum-deep)]">
              {t.btn_auto_single_note}
            </span>
          </label>
          <InfoBadge text={t.auto_single_note_title} position="top" />
        </div>
      </div>

      {/* Advanced Quantum Engine & Noise Parameters */}
      <details className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3.5 transition-all">
        <summary className="text-xs font-bold text-[var(--plum-deep)] hover:text-[var(--plum-secondary)] cursor-pointer flex items-center justify-between select-none list-none">
          <span className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[var(--plum-secondary)]" />
            <span>Advanced Quantum Hardware & Noise</span>
          </span>
          <ChevronDown className="w-4 h-4 text-[var(--plum-muted)] transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="pt-3.5 space-y-3.5">
          {/* Execution Backend & Shots */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--plum-secondary)] mb-1">
                <span>{t.noise_profile}</span>
                <InfoBadge text={t.tip_noise_profile} position="top" />
              </label>
              <select
                value={noiseProfile}
                onChange={(e) => onNoiseProfileChange(e.target.value as NoiseProfile)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--plum-secondary)] focus:outline-none focus:ring-2 focus:ring-[#302064]/15"
              >
                <option value="ideal">{t.noise_ideal}</option>
                <option value="ibm_heron">{t.noise_heron}</option>
                <option value="ibm_eagle">{t.noise_eagle}</option>
                <option value="custom">{t.noise_custom}</option>
              </select>
              {noiseProfile === "custom" && (
                <div className="mt-2.5 flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={0.15}
                    step={0.005}
                    value={customNoiseLevel}
                    onChange={(e) => onCustomNoiseChange(Number(e.target.value))}
                    className="w-full accent-[#49377D] cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold text-[var(--plum-deep)] w-12 text-right">
                    {(customNoiseLevel * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--plum-secondary)] mb-1">
                <span>{t.shots_label}</span>
                <InfoBadge text={t.tip_shots} position="top" />
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[256, 512, 1024].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onShotsChange(s)}
                    className={`rounded-xl border py-1.5 text-xs font-heading font-bold transition-all ${
                      shots === s
                        ? "border-[#E5A923] bg-[#FFF0C2] text-[#302064]"
                        : "border-[var(--border-subtle)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-warm)]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Gate Lab Perturbation & Readout Error Mitigation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--divider)] items-end">
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--plum-secondary)] mb-1">
                <Zap className="w-3.5 h-3.5 text-[#D49A35]" />
                <span>{t.gate_experiment_label}</span>
                <InfoBadge text={t.tip_gate_lab} position="top" />
              </label>
              <select
                value={gateOverride}
                onChange={(e) => onGateOverrideChange(e.target.value as GateOverride)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--plum-secondary)] focus:outline-none focus:ring-2 focus:ring-[#302064]/15"
              >
                <option value="normal">{t.gate_normal}</option>
                <option value="flip_q0">{t.gate_flip_q0}</option>
                <option value="no_entangle">{t.gate_no_entangle}</option>
              </select>
            </div>

            <div
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                noiseProfile === "ideal"
                  ? "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)] opacity-65"
                  : "border-[var(--border-warm)] bg-[var(--surface-primary)] text-[var(--plum-deep)]"
              }`}
            >
              <label
                className={`flex items-center gap-2 flex-1 min-w-0 ${
                  noiseProfile === "ideal" ? "cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                <input
                  type="checkbox"
                  checked={mitigateReadout}
                  disabled={noiseProfile === "ideal"}
                  onChange={(e) => onMitigateReadoutChange(e.target.checked)}
                  className="rounded border-[var(--border-warm)] accent-[#49377D] w-4 h-4 shrink-0 cursor-pointer disabled:opacity-40"
                />
                <span className="truncate text-xs font-semibold">{t.readout_mitigation_label}</span>
              </label>
              <InfoBadge text={t.tip_readout_mitigation} position="top" />
            </div>
          </div>
        </div>
      </details>

      {/* Workbench Tabs */}
      <div className="flex items-center border-b border-[var(--divider)] gap-2 overflow-x-auto">
        <Tooltip text={t.tip_tab_circuit} position="top">
          <button
            type="button"
            onClick={() => setActiveTab("circuit")}
            className={`flex items-center gap-2 px-3 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === "circuit"
                ? "border-[var(--plum-deep)] text-[var(--plum-deep)]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--plum-deep)]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E5A923]" />
            <span>{t.tab_circuit}</span>
          </button>
        </Tooltip>
        <Tooltip text={t.tip_tab_histogram} position="top">
          <button
            type="button"
            onClick={() => setActiveTab("histogram")}
            className={`flex items-center gap-2 px-3 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === "histogram"
                ? "border-[var(--plum-deep)] text-[var(--plum-deep)]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--plum-deep)]"
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-[var(--plum-secondary)]" />
            <span>{t.tab_histogram}</span>
          </button>
        </Tooltip>
        <Tooltip text={t.tip_tab_hardware} position="top">
          <button
            type="button"
            onClick={() => setActiveTab("hardware")}
            className={`flex items-center gap-2 px-3 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === "hardware"
                ? "border-[var(--plum-deep)] text-[var(--plum-deep)]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--plum-deep)]"
            }`}
          >
            <Server className="w-3.5 h-3.5 text-[var(--plum-muted)]" />
            <span>{t.tab_hardware}</span>
          </button>
        </Tooltip>
      </div>

      {/* Tab Content */}
      {activeTab === "circuit" && (
        <div className="space-y-3.5 min-w-0">
          {simulation ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {simulation.circuit.qubit_labels.map((lbl, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--plum-deep)]"
                    >
                      {lbl}
                    </span>
                  ))}
                  <span className="rounded-lg bg-[var(--gold-soft)] border border-[#E5A923]/40 px-2.5 py-1 text-[11px] font-heading font-bold text-[var(--plum-deep)]">
                    Depth: {simulation.circuit.depth}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCircuit}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--plum-secondary)] hover:text-[var(--plum-deep)] transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedCircuit ? "Copied QASM!" : "Copy QASM"}</span>
                </button>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--plum-secondary)] mb-2">
                  {t.circuit_diagram}
                </div>
                <QuantumCircuitDiagram
                  qasm={simulation.circuit.qasm}
                  numQubits={simulation.circuit.num_qubits}
                  qubitLabels={simulation.circuit.qubit_labels}
                  gateCounts={simulation.circuit.gate_counts}
                  fallbackText={simulation.circuit.circuit_diagram}
                  theme={theme}
                />
              </div>
              <OpenQasmViewer
                qasm={simulation.circuit.qasm}
                title={t.circuit_qasm}
                theme={theme}
              />
            </>
          ) : (
            <p className="text-xs text-[var(--text-secondary)] py-8 text-center">{t.no_clusters}</p>
          )}
        </div>
      )}

      {activeTab === "histogram" && (
        <div className="space-y-3.5">
          {simulation ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3">
                  <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                    {t.fidelity_label}
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2 mt-1">
                    <div
                      className={`text-xl font-extrabold font-heading ${
                        simulation.constraint_satisfaction_rate >= 0.95
                          ? "text-[var(--status-success)]"
                          : simulation.constraint_satisfaction_rate >= 0.8
                            ? "text-[var(--status-warning)]"
                            : "text-[var(--status-error)]"
                      }`}
                    >
                      {(simulation.constraint_satisfaction_rate * 100).toFixed(1)}%
                    </div>
                    {simulation.mitigated &&
                      simulation.unmitigated_satisfaction_rate != null && (
                        <span className="text-[11px] font-mono text-[var(--plum-secondary)] font-semibold">
                          ({(simulation.unmitigated_satisfaction_rate * 100).toFixed(1)}% → M⁻¹)
                        </span>
                      )}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3">
                  <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                    {t.sampled_outcome}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xl font-extrabold font-mono text-[var(--plum-deep)]">
                      |{simulation.sampled_label || simulation.sampled_bitstring}⟩
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        simulation.sampled_is_valid
                          ? "bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success)]/40"
                          : "bg-[var(--status-error-bg)] text-[var(--status-error-text)] border-[var(--status-error)]/40"
                      }`}
                    >
                      {simulation.sampled_is_valid ? t.valid_outcome : t.invalid_outcome}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5 font-medium">
                <Radio className="w-3.5 h-3.5 text-[var(--plum-secondary)]" />
                <span>{simulation.backend_label}</span>
              </div>
              <HistogramChart
                counts={simulation.counts}
                shots={simulation.shots}
                validBitstrings={simulation.valid_bitstrings}
                idealProbabilities={simulation.ideal_probabilities}
                displayLabels={simulation.display_labels}
                theme={theme}
              />
            </>
          ) : (
            <p className="text-xs text-[var(--text-secondary)] py-8 text-center">{t.no_clusters}</p>
          )}
        </div>
      )}

      {activeTab === "hardware" && (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-main)] p-3.5 text-xs">
            <div className="font-bold text-[var(--plum-deep)] flex items-center gap-1.5">
              <Server className="w-4 h-4 text-[var(--plum-secondary)]" />
              <span>{t.hardware_banner}</span>
            </div>
            <div className="text-[var(--text-secondary)] text-[11px] mt-1 leading-relaxed">
              {t.compare_hardware_note}
            </div>
          </div>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {hardwareBenchmarks.map((bm) => (
              <div
                key={bm.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-sm text-[var(--plum-deep)]">
                      {bm.backend_name}
                    </span>
                    <span className="ml-2 text-xs text-[var(--text-secondary)]">
                      {bm.processor_family} ({bm.num_qubits_qpu}q)
                    </span>
                  </div>
                  <span className="rounded-lg bg-[var(--status-success-bg)] border border-[var(--status-success)]/40 px-2 py-0.5 text-xs font-heading font-bold text-[var(--status-success-text)]">
                    {(bm.constraint_satisfaction_rate * 100).toFixed(1)}% valid
                  </span>
                </div>
                <div className="text-xs text-[var(--text-secondary)] flex flex-wrap gap-3 font-mono">
                  <span>State: {bm.state_type} ({bm.circuit_qubits}q)</span>
                  <span>2Q Err: {(bm.median_2q_error * 100).toFixed(2)}%</span>
                  <span>RO Err: {(bm.median_readout_error * 100).toFixed(2)}%</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{bm.notes}</p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(bm.counts)
                    .slice(0, 6)
                    .map(([bs, cnt]) => {
                      const isOk = bm.valid_bitstrings.includes(bs);
                      return (
                        <span
                          key={bs}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-mono border font-semibold ${
                            isOk
                              ? "border-[var(--status-success)]/40 bg-[var(--status-success-bg)] text-[var(--status-success-text)]"
                              : "border-[var(--status-error)]/40 bg-[var(--status-error-bg)] text-[var(--status-error-text)]"
                          }`}
                        >
                          |{bs}⟩: {((cnt / bm.shots) * 100).toFixed(1)}%
                        </span>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collapse Cascade Trace */}
      {lastCollapseTrace.length > 0 && (
        <div className="rounded-xl border border-[var(--status-success)]/40 bg-[var(--status-success-bg)] p-3.5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--status-success-text)] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[var(--status-success)]" />
            <span>{t.cascade_trace_title} ({lastCollapseTrace.length})</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {lastCollapseTrace.map((step, idx) => (
              <span
                key={`${step.row}-${step.col}-${idx}`}
                className="rounded-lg bg-[var(--surface-primary)] border border-[var(--status-success)]/30 px-2 py-0.5 text-xs font-mono font-bold text-[var(--plum-deep)]"
                title={step.reason}
              >
                R{step.row + 1}C{step.col + 1} → {valueToSymbol(step.digit, gridSize)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
