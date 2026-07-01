import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-5 py-12">
      <section className="grid gap-8 rounded-[8px] border border-[var(--border)] bg-white/90 p-6 shadow-sm sm:p-10">
        <div className="max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
            PTE 65+ practice
          </p>
          <h1 className="text-4xl font-semibold leading-tight sm:text-6xl">
            Personal PTE Coach
          </h1>
          <p className="mt-5 text-lg leading-8 text-[var(--muted)]">
            Practise PTE writing, spelling, and grammar with your own mistake
            dictionary.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/login"
            className="focus-ring rounded-[8px] bg-[var(--primary)] px-6 py-4 text-center text-base font-semibold text-white transition hover:bg-[var(--primary-strong)]"
          >
            Sign in
          </Link>
          <Link
            href="/dashboard"
            className="focus-ring rounded-[8px] border border-[var(--border)] bg-white px-6 py-4 text-center text-base font-semibold text-[var(--foreground)] transition hover:border-[var(--primary)]"
          >
            Go to Dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
