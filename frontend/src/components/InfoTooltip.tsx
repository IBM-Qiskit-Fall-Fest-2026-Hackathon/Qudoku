import React from "react";
import { HelpCircle } from "lucide-react";

interface TooltipProps {
  text: string;
  children: React.ReactNode;
  position?: "top" | "bottom";
  className?: string;
}

/**
 * Accessible hover/focus tooltip wrapper with warm ivory surface, deep plum typography, and pointer caret.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  text,
  children,
  position = "bottom",
  className = "",
}) => {
  const posCls =
    position === "top"
      ? "bottom-full mb-2.5 left-1/2 -translate-x-1/2"
      : "top-full mt-2.5 left-1/2 -translate-x-1/2";

  const arrowCls =
    position === "top"
      ? "top-full -mt-1.5 border-b border-r"
      : "bottom-full -mb-1.5 border-t border-l";

  return (
    <div className={`relative inline-flex group/tip ${className}`}>
      {children}
      <div
        role="tooltip"
        className={`pointer-events-none absolute ${posCls} z-50 w-56 sm:w-64 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-medium leading-snug text-[var(--plum-deep)] shadow-[0_8px_24px_rgba(48,32,100,0.12)] opacity-0 scale-95 transition-all duration-150 group-hover/tip:opacity-100 group-hover/tip:scale-100 group-focus-within/tip:opacity-100 group-focus-within/tip:scale-100`}
      >
        {text}
        <span
          aria-hidden="true"
          className={`absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[var(--surface-elevated)] border-[var(--border-warm)] ${arrowCls}`}
        />
      </div>
    </div>
  );
};

interface InfoBadgeProps {
  text: string;
  position?: "top" | "bottom";
}

export const InfoBadge: React.FC<InfoBadgeProps> = ({ text, position = "top" }) => (
  <Tooltip text={text} position={position}>
    <span
      tabIndex={0}
      aria-label={text}
      className="inline-flex items-center justify-center rounded-full text-[var(--plum-muted)] hover:text-[var(--plum-deep)] focus:text-[var(--plum-deep)] focus:outline-none cursor-help transition-colors"
    >
      <HelpCircle className="w-3.5 h-3.5" />
    </span>
  </Tooltip>
);
