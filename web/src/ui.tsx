import { motion, useReducedMotion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function Panel({
  children,
  title,
  right,
  accent,
  className = '',
}: {
  children: ReactNode;
  title?: string;
  right?: ReactNode;
  accent?: string;
  className?: string;
}) {
  return (
    <div className={`panel p-5 ${className}`} style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="sys-label" style={{ color: accent ?? 'var(--color-cyan)' }}>
            {title}
          </span>
          {right}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** One-time scroll reveal. Reduced motion keeps the fade, drops the rise. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

export function Bar({ value, max, color = 'var(--color-cyan)' }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <div className="relative h-1.5 overflow-hidden bg-cyan/10" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div
        className="bar-fill absolute inset-0"
        style={{ transform: `scaleX(${pct})`, background: color, boxShadow: `0 0 8px ${color}` }}
      />
    </div>
  );
}

export function SectionHeading({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="sys-label text-cyan">{kicker}</p>
      <h2 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{title}</h2>
      {children ? <p className="mt-3 text-lg text-muted">{children}</p> : null}
    </div>
  );
}
