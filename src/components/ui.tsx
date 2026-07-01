import Link from "next/link";
import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[8px] border border-[var(--border)] bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  const styles =
    variant === "primary"
      ? "bg-[var(--primary)] text-white hover:bg-[var(--primary-strong)]"
      : "border border-[var(--border)] bg-white text-[var(--foreground)] hover:border-[var(--primary)]";

  return (
    <Link
      href={href}
      className={`focus-ring rounded-[8px] px-5 py-4 text-center font-semibold transition ${styles}`}
    >
      {children}
    </Link>
  );
}

export function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      className="focus-ring rounded-[8px] bg-[var(--primary)] px-5 py-3 font-semibold text-white transition hover:bg-[var(--primary-strong)]"
    >
      {children}
    </button>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[8px] border border-dashed border-[var(--border)] bg-white/70 p-6 text-center text-[var(--muted)]">
      {children}
    </div>
  );
}
