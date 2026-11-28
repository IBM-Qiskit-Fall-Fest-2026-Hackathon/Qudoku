import React, { useMemo, useState } from "react";
import { Check, ChevronDown, Code2, Copy } from "lucide-react";
import type { ThemeMode } from "../types/quantum";

interface OpenQasmViewerProps {
  qasm: string;
  title: string;
  theme?: ThemeMode;
}

interface Token {
  text: string;
  cls: string;
}

function tokenizeQasmLine(line: string, isDark: boolean): Token[] {
  const trimmed = line.trim();
  if (!trimmed) return [{ text: " ", cls: "" }];

  const cKeyword = isDark ? "text-[#AEA2CC] font-bold" : "text-[#302064] font-bold";
  const cGate = isDark ? "text-[#FFC43D] font-bold" : "text-[#B87A14] font-bold";
  const cString = isDark ? "text-[#9DC093]" : "text-[#577150]";
  const cReg = isDark ? "text-[#DCD4F2] font-semibold" : "text-[#49377D] font-semibold";
  const cNum = isDark ? "text-[#85A6C4]" : "text-[#527494]";
  const cPunct = isDark ? "text-[#968EAD]" : "text-[#96908A]";
  const cComment = isDark ? "text-[#968EAD] italic" : "text-[#96908A] italic";

  if (trimmed.startsWith("//")) {
    return [{ text: line, cls: cComment }];
  }

  const tokens: Token[] = [];
  const regex =
    /("[^"]*")|(\b(?:OPENQASM|include|qreg|creg|measure|barrier|gate|opaque|if|reset)\b)|(\b(?:h|x|y|z|s|t|sdg|tdg|sx|cx|cy|cz|cry|crz|cp|rx|ry|rz|u|u1|u2|u3|swap|ccx)\b)|(\b[qc]\[\d+\])|(->|[(),;])|(\b\d+(?:\.\d+)?\b|\bpi\b)/g;

  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIdx) {
      tokens.push({ text: line.slice(lastIdx, match.index), cls: "" });
    }
    const [full, str, kw, gate, reg, punct, num] = match;
    if (str) tokens.push({ text: full, cls: cString });
    else if (kw) tokens.push({ text: full, cls: cKeyword });
    else if (gate) tokens.push({ text: full, cls: cGate });
    else if (reg) tokens.push({ text: full, cls: cReg });
    else if (punct) tokens.push({ text: full, cls: cPunct });
    else if (num) tokens.push({ text: full, cls: cNum });
    else tokens.push({ text: full, cls: "" });
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < line.length) {
    tokens.push({ text: line.slice(lastIdx), cls: "" });
  }

  return tokens;
}

export const OpenQasmViewer: React.FC<OpenQasmViewerProps> = ({
  qasm,
  title,
  theme = "light",
}) => {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const isDark = theme === "dark";

  const lines = useMemo(() => {
    const raw = qasm.trimEnd().split(/\r?\n/);
    return raw.map((line) => ({
      raw: line,
      tokens: tokenizeQasmLine(line, isDark),
    }));
  }, [qasm, isDark]);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(qasm);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] overflow-hidden transition-colors">
      {/* Header Bar */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded((v) => !v);
          }
        }}
        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer select-none hover:bg-[var(--bg-secondary)]/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#302064]"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-subtle)] text-[var(--plum-secondary)]">
            <Code2 className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-[var(--plum-deep)] font-heading truncate">
            {title}
          </span>
          <span className="rounded-md bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
            {lines.length} lines
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-primary)] hover:border-[var(--border-warm)] px-2 py-1 text-[11px] font-semibold text-[var(--plum-secondary)] hover:text-[var(--plum-deep)] transition-colors"
            title="Copy OpenQASM 2.0"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-[var(--status-success)]" />
                <span className="text-[var(--status-success)]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
          <ChevronDown
            className={`w-4 h-4 text-[var(--plum-muted)] transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {/* Expandable Syntax-Highlighted Code Body */}
      {expanded && (
        <div className="border-t border-[var(--divider)] bg-[var(--surface-elevated)] overflow-x-auto">
          <div className="py-2.5 text-xs font-mono leading-6 min-w-max">
            {lines.map((lineObj, i) => (
              <div
                key={i}
                className="flex items-baseline px-3 hover:bg-[var(--gold-soft)]/35 transition-colors"
              >
                <span className="w-6 shrink-0 select-none text-right pr-3 mr-3 border-r border-[var(--divider)] text-[11px] text-[var(--text-muted)]">
                  {i + 1}
                </span>
                <code className="whitespace-pre text-[var(--text-primary)]">
                  {lineObj.tokens.map((tok, j) => (
                    <span key={j} className={tok.cls}>
                      {tok.text}
                    </span>
                  ))}
                </code>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
