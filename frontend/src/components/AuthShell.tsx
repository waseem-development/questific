import Link from "next/link";

interface AuthShellProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerHref: string;
  footerLabel: string;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  footerText,
  footerHref,
  footerLabel,
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className="px-6 py-5 border-b border-rule/70">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl tracking-tight text-ink">
            Questific<span className="text-accent">.</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-wider text-faint">
            Research Desk
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[400px]">
          <div className="bg-surface border border-rule rounded-md p-8">
            <h1 className="font-serif text-[28px] leading-tight tracking-tight text-ink">
              {title}
            </h1>
            <p className="mt-2 text-sm text-muted leading-relaxed">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>

          <p className="mt-5 text-center text-sm text-muted">
            {footerText}{" "}
            <Link
              href={footerHref}
              className="text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent font-medium"
            >
              {footerLabel}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
