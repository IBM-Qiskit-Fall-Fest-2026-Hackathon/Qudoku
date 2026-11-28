import React, { useMemo } from "react";
import type { ThemeMode } from "../types/quantum";

interface QuantumCircuitDiagramProps {
  qasm: string;
  numQubits: number;
  qubitLabels: string[];
  gateCounts?: Record<string, number>;
  fallbackText?: string;
  theme?: ThemeMode;
}

type GateKind = "H" | "X" | "ROT" | "CX" | "CRY" | "CRZ" | "MEASURE" | "OTHER";

interface ParsedGate {
  id: string;
  name: string;
  kind: GateKind;
  qubits: number[];
  param?: string;
  clbit?: number;
}

interface PlacedGate extends ParsedGate {
  col: number;
}

function formatParam(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  // Format expressions like pi/2 or numeric radians concisely
  if (trimmed.includes("pi")) {
    return trimmed.replace(/\*/g, "");
  }
  const firstPart = trimmed.split(",")[0].trim();
  const num = Number(firstPart);
  if (!Number.isNaN(num)) {
    const piRatio = num / Math.PI;
    if (Math.abs(piRatio - 0.5) < 0.01) return "π/2";
    if (Math.abs(piRatio + 0.5) < 0.01) return "-π/2";
    if (Math.abs(piRatio - 1) < 0.01) return "π";
    if (Math.abs(piRatio + 1) < 0.01) return "-π";
    if (Math.abs(piRatio - 0.25) < 0.01) return "π/4";
    return num.toFixed(2);
  }
  return trimmed.length > 10 ? `${trimmed.slice(0, 8)}…` : trimmed;
}

function parseQasm(qasm: string, fallbackQubits: number): { numQubits: number; gates: ParsedGate[] } {
  let numQubits = Math.max(1, fallbackQubits);
  const gates: ParsedGate[] = [];
  const lines = qasm.split(/\r?\n/);

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim().replace(/;$/, "");
    if (!line || line.startsWith("//") || line.startsWith("OPENQASM") || line.startsWith("include")) {
      return;
    }

    const qregMatch = line.match(/^qreg\s+\w+\[(\d+)\]$/);
    if (qregMatch) {
      numQubits = Math.max(1, Number(qregMatch[1]));
      return;
    }
    if (line.startsWith("creg ")) return;

    const measMatch = line.match(/^measure\s+\w+\[(\d+)\]\s*->\s*\w+\[(\d+)\]$/);
    if (measMatch) {
      gates.push({
        id: `g-${idx}`,
        name: "M",
        kind: "MEASURE",
        qubits: [Number(measMatch[1])],
        clbit: Number(measMatch[2]),
      });
      return;
    }

    const gateMatch = line.match(/^([a-zA-Z0-9_]+)(?:\(([^)]*)\))?\s+(.+)$/);
    if (!gateMatch) return;

    const op = gateMatch[1].toLowerCase();
    const paramRaw = gateMatch[2];
    const argsStr = gateMatch[3];
    const qubitMatches = Array.from(argsStr.matchAll(/\[(\d+)\]/g)).map((m) => Number(m[1]));
    if (qubitMatches.length === 0) return;

    let kind: GateKind = "OTHER";
    let displayName = op.toUpperCase();

    if (op === "h") {
      kind = "H";
      displayName = "H";
    } else if (op === "x") {
      kind = "X";
      displayName = "X";
    } else if (op === "cx") {
      kind = "CX";
      displayName = "CX";
    } else if (op === "cry") {
      kind = "CRY";
      displayName = "RY";
    } else if (op === "crz") {
      kind = "CRZ";
      displayName = "RZ";
    } else if (["u", "u1", "u2", "u3", "ry", "rz", "rx", "sx", "s", "t", "y", "z"].includes(op)) {
      kind = "ROT";
      displayName = op.toUpperCase();
    }

    gates.push({
      id: `g-${idx}`,
      name: displayName,
      kind,
      qubits: qubitMatches,
      param: paramRaw ? formatParam(paramRaw) : undefined,
    });
  });

  return { numQubits, gates };
}

function scheduleColumns(gates: ParsedGate[], numQubits: number): { placed: PlacedGate[]; totalCols: number } {
  const nextFreeCol = Array(numQubits).fill(0);
  const placed: PlacedGate[] = [];

  for (const g of gates) {
    if (g.kind === "MEASURE") continue;
    const minQ = Math.min(...g.qubits);
    const maxQ = Math.max(...g.qubits);
    let col = 0;
    // Reserve full vertical span for multi-qubit gates so vertical control lines never cross another gate
    for (let q = minQ; q <= maxQ; q++) {
      if (q < numQubits) col = Math.max(col, nextFreeCol[q]);
    }
    placed.push({ ...g, col });
    for (let q = minQ; q <= maxQ; q++) {
      if (q < numQubits) nextFreeCol[q] = col + 1;
    }
  }

  const maxGateCol = placed.reduce((acc, g) => Math.max(acc, g.col + 1), 0);
  const measureGates = gates.filter((g) => g.kind === "MEASURE");
  const hasMeasures = measureGates.length > 0;
  for (const mg of measureGates) {
    placed.push({ ...mg, col: maxGateCol });
  }

  return {
    placed,
    totalCols: Math.max(1, maxGateCol + (hasMeasures ? 1 : 0)),
  };
}

function extractShortCell(label: string | undefined, idx: number): { qName: string; cellTag: string } {
  if (!label) return { qName: `q${idx}`, cellTag: "" };
  const match = label.match(/^(q\d+(?:\.\.q\d+)?):\s*(R\d+C\d+(?:\[b\d+\])?)/);
  if (match) return { qName: match[1], cellTag: match[2] };
  return { qName: `q${idx}`, cellTag: "" };
}

export const QuantumCircuitDiagram: React.FC<QuantumCircuitDiagramProps> = ({
  qasm,
  numQubits: propQubits,
  qubitLabels,
  gateCounts,
  fallbackText,
  theme = "light",
}) => {
  const isDark = theme === "dark";

  const { numQubits, placed, totalCols } = useMemo(() => {
    const parsed = parseQasm(qasm, propQubits);
    const sched = scheduleColumns(parsed.gates, parsed.numQubits);
    return { numQubits: parsed.numQubits, ...sched };
  }, [qasm, propQubits]);

  if (placed.length === 0 && fallbackText) {
    return (
      <pre className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-main)] p-3.5 text-xs font-mono text-[var(--plum-deep)] overflow-x-auto whitespace-pre">
        {fallbackText}
      </pre>
    );
  }

  const leftPad = 86;
  const rightPad = 24;
  const topPad = 22;
  const rowGap = 48;
  const colGap = 62;
  const clRegOffset = 40;
  const hasMeasures = placed.some((g) => g.kind === "MEASURE");

  const width = Math.max(360, leftPad + totalCols * colGap + rightPad);
  const lastQubitY = topPad + (numQubits - 1) * rowGap;
  const clY = lastQubitY + clRegOffset;
  const height = hasMeasures ? clY + 34 : lastQubitY + 34;

  const wireStroke = isDark ? "#4A3F6E" : "#D8C7A5";
  const clWireStroke = isDark ? "#665894" : "#B8A482";
  const textPrimary = isDark ? "#F6F3E9" : "#302064";
  const textMuted = isDark ? "#AEA2CC" : "#68636A";
  const cardBg = isDark ? "#241E38" : "#F6F3E9";

  const nonMeasureGateEntries = Object.entries(gateCounts ?? {}).filter(
    ([name]) => name !== "measure" && name !== "barrier"
  );

  return (
    <div className="space-y-2.5">
      <div
        className={`rounded-2xl border p-3 overflow-x-auto ${
          isDark
            ? "border-[#4A3F6E] bg-[#241E38]"
            : "border-[var(--border-warm)] bg-[#F6F3E9]/70"
        }`}
      >
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block mx-auto select-none"
          role="img"
          aria-label="Quantum Circuit Diagram"
        >
          {/* Qubit Wires & Left Labels */}
          {Array.from({ length: numQubits }, (_, q) => {
            const y = topPad + q * rowGap;
            const { qName, cellTag } = extractShortCell(qubitLabels[q], q);
            return (
              <g key={`wire-${q}`}>
                {/* Left Pill Label */}
                <rect
                  x={6}
                  y={y - 14}
                  width={70}
                  height={28}
                  rx={8}
                  fill={isDark ? "#31294B" : "#FFFFFF"}
                  stroke={wireStroke}
                  strokeWidth={1.25}
                />
                <text
                  x={cellTag ? 21 : 41}
                  y={y + 4}
                  textAnchor="middle"
                  fill={textPrimary}
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="'Nunito', sans-serif"
                >
                  {qName}
                </text>
                {cellTag && (
                  <text
                    x={52}
                    y={y + 3.5}
                    textAnchor="middle"
                    fill={textMuted}
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    {cellTag}
                  </text>
                )}

                {/* Horizontal Qubit Wire */}
                <line
                  x1={leftPad - 6}
                  y1={y}
                  x2={width - rightPad + 8}
                  y2={y}
                  stroke={wireStroke}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Classical Bit Register Double Wire */}
          {hasMeasures && (
            <g>
              <rect
                x={6}
                y={clY - 12}
                width={70}
                height={24}
                rx={7}
                fill={isDark ? "#27203D" : "#EAE6D9"}
                stroke={wireStroke}
                strokeWidth={1}
              />
              <text
                x={41}
                y={clY + 3.5}
                textAnchor="middle"
                fill={textMuted}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="'JetBrains Mono', monospace"
              >
                c[{numQubits}]
              </text>
              <line
                x1={leftPad - 6}
                y1={clY - 2}
                x2={width - rightPad + 8}
                y2={clY - 2}
                stroke={clWireStroke}
                strokeWidth={1.5}
              />
              <line
                x1={leftPad - 6}
                y1={clY + 2}
                x2={width - rightPad + 8}
                y2={clY + 2}
                stroke={clWireStroke}
                strokeWidth={1.5}
              />
            </g>
          )}

          {/* Gates */}
          {placed.map((g) => {
            const x = leftPad + g.col * colGap + colGap / 2;

            if (g.kind === "CX" && g.qubits.length >= 2) {
              const ctrlY = topPad + g.qubits[0] * rowGap;
              const targY = topPad + g.qubits[1] * rowGap;
              const lineColor = isDark ? "#DCD4F2" : "#49377D";
              return (
                <g key={g.id}>
                  <line
                    x1={x}
                    y1={ctrlY}
                    x2={x}
                    y2={targY}
                    stroke={lineColor}
                    strokeWidth={2.25}
                  />
                  {/* Control Dot */}
                  <circle cx={x} cy={ctrlY} r={5.5} fill={lineColor} />
                  {/* Target CNOT Crosshair Circle */}
                  <circle
                    cx={x}
                    cy={targY}
                    r={13}
                    fill={isDark ? "#2D2545" : "#FFFFFF"}
                    stroke={lineColor}
                    strokeWidth={2.25}
                  />
                  <line
                    x1={x - 7}
                    y1={targY}
                    x2={x + 7}
                    y2={targY}
                    stroke={lineColor}
                    strokeWidth={2}
                  />
                  <line
                    x1={x}
                    y1={targY - 7}
                    x2={x}
                    y2={targY + 7}
                    stroke={lineColor}
                    strokeWidth={2}
                  />
                </g>
              );
            }

            if ((g.kind === "CRY" || g.kind === "CRZ") && g.qubits.length >= 2) {
              const ctrlY = topPad + g.qubits[0] * rowGap;
              const targY = topPad + g.qubits[1] * rowGap;
              const lineColor = isDark ? "#8AA881" : "#718A69";
              return (
                <g key={g.id}>
                  <line
                    x1={x}
                    y1={ctrlY}
                    x2={x}
                    y2={targY}
                    stroke={lineColor}
                    strokeWidth={2.25}
                  />
                  <circle cx={x} cy={ctrlY} r={5.5} fill={lineColor} />
                  <rect
                    x={x - 20}
                    y={targY - 16}
                    width={40}
                    height={32}
                    rx={8}
                    fill={isDark ? "#303D2E" : "#EAF1E8"}
                    stroke={lineColor}
                    strokeWidth={1.75}
                  />
                  <text
                    x={x}
                    y={g.param ? targY - 1 : targY + 4}
                    textAnchor="middle"
                    fill={isDark ? "#EAF1E8" : "#3F533A"}
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="'Nunito', sans-serif"
                  >
                    {g.name}
                  </text>
                  {g.param && (
                    <text
                      x={x}
                      y={targY + 11}
                      textAnchor="middle"
                      fill={isDark ? "#C4D6BF" : "#4D6346"}
                      fontSize="8.5"
                      fontWeight="600"
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {g.param}
                    </text>
                  )}
                </g>
              );
            }

            if (g.kind === "MEASURE") {
              const qY = topPad + g.qubits[0] * rowGap;
              const measOffset = (g.qubits[0] - (numQubits - 1) / 2) * 3;
              const dropX = x + measOffset;
              const boxFill = isDark ? "#31294B" : "#FFFEFA";
              const boxStroke = isDark ? "#AEA2CC" : "#786A9F";
              const iconStroke = isDark ? "#F6F3E9" : "#302064";

              return (
                <g key={g.id}>
                  {/* Double vertical drop line to classical register */}
                  <line
                    x1={dropX - 1.5}
                    y1={qY + 15}
                    x2={dropX - 1.5}
                    y2={clY}
                    stroke={clWireStroke}
                    strokeWidth={1.2}
                  />
                  <line
                    x1={dropX + 1.5}
                    y1={qY + 15}
                    x2={dropX + 1.5}
                    y2={clY}
                    stroke={clWireStroke}
                    strokeWidth={1.2}
                  />
                  {/* Classical bit index dot + label */}
                  <circle cx={dropX} cy={clY} r={3} fill={boxStroke} />
                  <text
                    x={dropX}
                    y={clY + 16}
                    textAnchor="middle"
                    fill={textMuted}
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    {g.clbit ?? g.qubits[0]}
                  </text>

                  {/* Measurement Box with Gauge Arc & Needle */}
                  <rect
                    x={x - 16}
                    y={qY - 15}
                    width={32}
                    height={30}
                    rx={8}
                    fill={boxFill}
                    stroke={boxStroke}
                    strokeWidth={1.6}
                  />
                  <path
                    d={`M ${x - 8} ${qY + 5} A 8 8 0 0 1 ${x + 8} ${qY + 5}`}
                    fill="none"
                    stroke={iconStroke}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                  />
                  <line
                    x1={x}
                    y1={qY + 6}
                    x2={x + 6}
                    y2={qY - 5}
                    stroke={iconStroke}
                    strokeWidth={1.7}
                    strokeLinecap="round"
                  />
                  <circle cx={x} cy={qY + 6} r={1.6} fill={iconStroke} />
                </g>
              );
            }

            // Single-qubit gate (H, X, ROT, OTHER)
            const qY = topPad + g.qubits[0] * rowGap;
            const boxWidth = g.param ? 42 : 34;

            let fill = isDark ? "#3A305C" : "#EFEBF7";
            let stroke = isDark ? "#AEA2CC" : "#786A9F";
            let labelFill = isDark ? "#F6F3E9" : "#302064";

            if (g.kind === "H") {
              fill = "#FFC43D";
              stroke = "#E5A923";
              labelFill = "#302064";
            } else if (g.kind === "X") {
              fill = "#302064";
              stroke = isDark ? "#786A9F" : "#22154A";
              labelFill = "#FFFFFF";
            }

            return (
              <g key={g.id}>
                {/* Subtle tactile bottom lip for H & X gates */}
                {(g.kind === "H" || g.kind === "X") && (
                  <rect
                    x={x - boxWidth / 2}
                    y={qY - 14}
                    width={boxWidth}
                    height={32}
                    rx={8}
                    fill={stroke}
                  />
                )}
                <rect
                  x={x - boxWidth / 2}
                  y={qY - 16}
                  width={boxWidth}
                  height={32}
                  rx={8}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={1.5}
                />
                <text
                  x={x}
                  y={g.param ? qY - 1 : qY + 4.5}
                  textAnchor="middle"
                  fill={labelFill}
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="'Nunito', sans-serif"
                >
                  {g.name}
                </text>
                {g.param && (
                  <text
                    x={x}
                    y={qY + 11}
                    textAnchor="middle"
                    fill={labelFill}
                    opacity={0.85}
                    fontSize="8.5"
                    fontWeight="600"
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    {g.param}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Clean Gate Legend / Summary */}
      {nonMeasureGateEntries.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-semibold text-[var(--text-secondary)] mr-0.5">Gates:</span>
            {nonMeasureGateEntries.map(([gateName, count]) => (
              <span
                key={gateName}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2 py-0.5 font-mono font-semibold text-[var(--plum-deep)]"
              >
                {count}× {gateName.toUpperCase()}
              </span>
            ))}
          </div>
          <span
            className="text-[11px] font-medium"
            style={{ color: cardBg === "#241E38" ? "#AEA2CC" : "#96908A" }}
          >
            {numQubits}q · {totalCols} steps
          </span>
        </div>
      )}
    </div>
  );
};
