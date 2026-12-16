"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HelpCircle } from "lucide-react";

interface InfoTooltipProps {
  label: string;
  content: string;
  align?: "left" | "center" | "right";
}

export function InfoTooltip({
  label,
  content,
  align = "center",
}: InfoTooltipProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();

  const open = hovered || focused || pinned;

  useEffect(() => {
    if (!open) return;

    const closeAll = () => {
      setPinned(false);
      setHovered(false);
      setFocused(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAll();
      }
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        closeAll();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const positionClass =
    align === "left"
      ? "left-0"
      : align === "right"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-label={`What is ${label}?`}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setPinned((prev) => !prev);
        }}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (
            containerRef.current &&
            !containerRef.current.contains(e.relatedTarget as Node | null)
          ) {
            setFocused(false);
          }
        }}
        className="relative inline-flex h-4 w-4 items-center justify-center rounded-full text-[var(--ink-muted)] hover:text-[var(--ink)] before:absolute before:-inset-2 cursor-pointer"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open ? (
        <span
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-auto absolute bottom-full z-50 mb-2 w-60 max-w-[calc(100vw-2rem)] rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-2.5 text-left text-[11px] font-normal normal-case tracking-normal leading-relaxed text-[var(--ink)] shadow-xl ${positionClass}`}
        >
          <span className="block font-semibold text-[var(--ink)]">{label}</span>
          <span className="mt-0.5 block text-[var(--ink-muted)]">{content}</span>
        </span>
      ) : null}
    </span>
  );
}
