import { WritingForm } from "@/app/(protected)/writing/writing-form";

export default function WritingPage() {
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
          Writing practice
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Evaluate your writing</h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Write one paragraph. Your coach will correct it and save useful
          mistakes for practice.
        </p>
      </div>
      <WritingForm />
    </div>
  );
}
