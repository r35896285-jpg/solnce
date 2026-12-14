import type { ReactNode } from 'react';

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-card/70 shadow-[0_0_32px_rgba(98,155,255,0.06)] backdrop-blur-md ${className}`}
    >
      {children}
    </div>
  );
}

export function ToggleButton({
  active,
  onClick,
  children,
  className = '',
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-lg border px-3 py-1.5 text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
        active
          ? 'border-accent/60 bg-accent/15 text-accent'
          : 'border-white/10 text-white/70 hover:border-white/30 hover:text-white'
      } ${className}`}
    >
      {children}
    </button>
  );
}
