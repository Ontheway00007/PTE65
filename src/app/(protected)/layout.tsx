import Link from "next/link";
import { getUserOrRedirect } from "@/lib/auth";

const nav = [
  ["Dashboard", "/dashboard"],
  ["Writing", "/writing"],
  ["Mistakes", "/mistakes"],
  ["Spelling", "/spelling"],
  ["Phrases", "/phrases"],
  ["Daily", "/practice"],
];

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { email } = await getUserOrRedirect();

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] bg-white/90">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/dashboard" className="text-xl font-semibold">
            Personal PTE Coach
          </Link>
          <nav className="flex flex-wrap gap-2 text-sm">
            {nav.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="focus-ring rounded-[8px] border border-[var(--border)] px-3 py-2 font-medium hover:border-[var(--primary)]"
              >
                {label}
              </Link>
            ))}
            <Link
              href="/logout"
              className="focus-ring rounded-[8px] bg-[var(--foreground)] px-3 py-2 font-medium text-white"
            >
              Logout
            </Link>
          </nav>
        </div>
        <div className="mx-auto w-full max-w-6xl px-5 pb-3 text-sm text-[var(--muted)]">
          {email ? `Signed in as ${email}` : "Signed in"}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}
