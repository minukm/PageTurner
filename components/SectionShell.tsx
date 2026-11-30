import type { ReactNode } from "react";

interface SectionShellProps {
  id?: string;
  label?: string;
  title?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

/** Compact app section — single card, minimal vertical space. */
export function SectionShell({
  id,
  label,
  title,
  hint,
  className = "",
  children,
}: SectionShellProps) {
  const showHeader = label || title || hint;

  return (
    <section id={id} className={`scroll-mt-[3.25rem] ${className}`}>
      <div className="app-card">
        {showHeader && (
          <header className="mb-2 border-b border-app-border pb-1.5">
            {label ? <p className="app-section-label">{label}</p> : null}
            {title ? (
              <h2 className={`app-heading ${label ? "mt-0.5" : ""}`}>{title}</h2>
            ) : null}
            {hint ? <p className="app-hint">{hint}</p> : null}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}