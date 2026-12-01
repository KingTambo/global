"use client";

import { useEffect, useRef } from "react";
import type { PrivateTerminal } from "@/lib/private-terminals";

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21s7-4.35 7-10a7 7 0 1 0-14 0c0 5.65 7 10 7 10Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="11" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function LandingFboField({
  fieldKey,
  label,
  placeholder,
  terminals,
  selected,
  open,
  excludeCode,
  onOpen,
  onClose,
  onChange,
}: {
  fieldKey: "origin" | "destination";
  label: string;
  placeholder: string;
  terminals: PrivateTerminal[];
  selected: PrivateTerminal | null;
  open: boolean;
  excludeCode?: string;
  onOpen: () => void;
  onClose: () => void;
  onChange: (terminal: PrivateTerminal) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const options = terminals.filter((t) => t.code !== excludeCode);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, onClose]);

  return (
    <div
      ref={wrapRef}
      className={`landing-search-field landing-search-field--airport${open ? " is-open" : ""}`}
    >
      <button
        type="button"
        className="landing-cabin-trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        onClick={() => (open ? onClose() : onOpen())}
      >
        <span className="landing-search-icon" aria-hidden="true">
          <PinIcon />
        </span>
        <span className="landing-search-content">
          <span className="landing-search-label">{label}</span>
          <span
            className={`landing-search-input${selected ? "" : " is-placeholder"}`}
          >
            {selected?.label ?? placeholder}
          </span>
        </span>
      </button>

      {open ? (
        <ul
          className="landing-airport-panel"
          role="listbox"
          aria-label="Private Terminal / FBO"
        >
          {options.map((terminal) => (
            <li key={`${fieldKey}-${terminal.code}`}>
              <button
                type="button"
                role="option"
                aria-selected={selected?.code === terminal.code}
                className={selected?.code === terminal.code ? "is-active" : undefined}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(terminal);
                  onClose();
                }}
              >
                <strong>{terminal.label}</strong>
                <span>Private Terminal / FBO · {terminal.city}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
