import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ThemeMode } from "../types/quantum";

interface HistogramChartProps {
  counts: Record<string, number>;
  shots: number;
  validBitstrings: string[];
  idealProbabilities?: Record<string, number>;
  displayLabels?: Record<string, string>;
  theme?: ThemeMode;
}

export const HistogramChart: React.FC<HistogramChartProps> = ({
  counts,
  shots,
  validBitstrings,
  idealProbabilities,
  displayLabels,
  theme = "light",
}) => {
  const isDark = theme === "dark";
  const validSet = new Set(validBitstrings);

  const allKeys = new Set<string>([
    ...Object.keys(counts),
    ...Object.keys(idealProbabilities ?? {}),
  ]);

  const data = Array.from(allKeys)
    .map((bitstring) => {
      const count = counts[bitstring] ?? 0;
      const prob = shots > 0 ? Number(((count / shots) * 100).toFixed(1)) : 0;
      const ideal = idealProbabilities?.[bitstring]
        ? Number((idealProbabilities[bitstring] * 100).toFixed(1))
        : 0;
      const lbl = displayLabels?.[bitstring] ?? bitstring;
      return {
        bitstring: `|${lbl}⟩`,
        raw: bitstring,
        probability: prob,
        ideal,
        count,
        isValid: validSet.has(bitstring),
      };
    })
    .sort((a, b) => b.probability - a.probability || a.raw.localeCompare(b.raw))
    .slice(0, 12);

  return (
    <div className="w-full h-60 min-w-0 pt-1">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 12, left: -14, bottom: 4 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isDark ? "#3B3259" : "#EAE4D8"}
            vertical={false}
          />
          <XAxis
            dataKey="bitstring"
            tick={{
              fill: isDark ? "#C8C1D6" : "#49377D",
              fontSize: 11,
              fontFamily: "JetBrains Mono",
              fontWeight: 600,
            }}
            axisLine={{ stroke: isDark ? "#4A3F6E" : "#D8C7A5" }}
            tickLine={false}
          />
          <YAxis
            unit="%"
            domain={[0, 100]}
            tick={{
              fill: isDark ? "#C8C1D6" : "#68636A",
              fontSize: 11,
              fontFamily: "Nunito Sans",
            }}
            axisLine={{ stroke: isDark ? "#4A3F6E" : "#D8C7A5" }}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: isDark ? "rgba(255,196,61,0.08)" : "rgba(48,32,100,0.04)" }}
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const item = payload[0].payload;
              return (
                <div
                  className={`rounded-xl border p-3 shadow-lg text-xs space-y-1 font-sans ${
                    isDark
                      ? "bg-[#2D2545] border-[#4A3F6E] text-[#F6F3E9]"
                      : "bg-[#FFFEFA] border-[#D8C7A5] text-[#27252B]"
                  }`}
                >
                  <div className="font-bold flex items-center justify-between gap-3 text-sm font-mono">
                    <span className={isDark ? "text-[#FFC43D]" : "text-[#302064]"}>
                      {item.bitstring}
                    </span>
                    <span
                      className={`text-[10px] font-sans px-2 py-0.5 rounded-md font-bold ${
                        item.isValid
                          ? "bg-[#EAF1E8] text-[#4D6346]"
                          : "bg-[#FBEAE9] text-[#B54B47]"
                      }`}
                    >
                      {item.isValid ? "VALID" : "INVALID"}
                    </span>
                  </div>
                  <div className="text-[11px] opacity-90">
                    Measured:{" "}
                    <span className="font-bold font-mono">{item.probability}%</span> ({item.count} shots)
                  </div>
                  {item.ideal > 0 && (
                    <div className="text-[11px] opacity-90">
                      Ideal: <span className="font-bold font-mono">{item.ideal}%</span>
                    </div>
                  )}
                </div>
              );
            }}
          />
          <Bar dataKey="probability" radius={[6, 6, 0, 0]} maxBarSize={40}>
            {data.map((entry) => (
              <Cell
                key={entry.raw}
                fill={
                  entry.isValid
                    ? isDark
                      ? "#FFC43D"
                      : "#49377D"
                    : "#C86D69"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
