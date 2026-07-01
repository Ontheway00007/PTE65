import Link from "next/link";
import { signUp } from "@/app/auth-actions";
import { SubmitButton } from "@/components/ui";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <section className="rounded-[8px] border border-[var(--border)] bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-semibold">Create account</h1>
        <p className="mt-2 text-[var(--muted)]">
          Start a personal mistake dictionary for PTE 65+.
        </p>
        {message ? (
          <p className="mt-4 rounded-[8px] bg-[var(--soft-rose)] p-3 text-sm">
            {message}
          </p>
        ) : null}
        <form action={signUp} className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-medium">
            Name
            <input
              name="full_name"
              className="focus-ring rounded-[8px] border border-[var(--border)] px-4 py-3"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Email
            <input
              required
              type="email"
              name="email"
              className="focus-ring rounded-[8px] border border-[var(--border)] px-4 py-3"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Password
            <input
              required
              minLength={6}
              type="password"
              name="password"
              className="focus-ring rounded-[8px] border border-[var(--border)] px-4 py-3"
            />
          </label>
          <SubmitButton>Create account</SubmitButton>
        </form>
        <p className="mt-5 text-sm text-[var(--muted)]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[var(--primary)]">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
