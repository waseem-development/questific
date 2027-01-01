import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { HomeNavAuth } from "@/components/HomeNavAuth";

const MARQUEE_ITEMS = [
  "3-angle web search",
  "Primary source scraping",
  "Verbatim URL verification",
  "Rubric scoring",
  "Critic revision loop",
  "SQLite archive",
  "Markdown & TXT export",
  "Browser print-to-PDF",
];

const PIPELINE_STEPS = [
  {
    phase: "Search",
    title: "Gather three distinct angles",
    desc: "Runs three focused Tavily queries covering recent developments, peer-reviewed or official reports, and limitations—skipping conference calendars and duplicates.",
    tag: "Up to 15 URLs",
  },
  {
    phase: "Read",
    title: "Scrape primary pages directly",
    desc: "Selects up to two English high-authority pages, strips navigation and script clutter, checks content type, and falls back cleanly if a page blocks scraping.",
    tag: "2 full pages",
  },
  {
    phase: "Draft",
    title: "Write strictly from evidence",
    desc: "Synthesizes a concise briefing using only facts inside the retrieved text, labeling vendor claims and predictions and naming links after the real domain.",
    tag: "Markdown",
  },
  {
    phase: "Evaluate",
    title: "Score with a 10-point rubric",
    desc: "A structured critic scores accuracy, relevance, structure, and citations while automated code checks every URL and enforces a 1-for-1 Sources list.",
    tag: "Score / 10",
  },
  {
    phase: "Revise",
    title: "Fix flagged gaps once",
    desc: "If the draft scores below target or fails any citation check, a reviser repairs the flagged claims and keeps whichever version ranks higher.",
    tag: "Best draft",
  },
];

const STANDARDS = [
  {
    title: "Verbatim URL checks",
    body: "Automated Python validation rejects any link not present in the retrieved search results instead of trusting the model blindly.",
  },
  {
    title: "Hard 4/10 hallucination cap",
    body: "If the critic flags an unsupported claim or Python catches an invented URL, the final score is clamped to 4/10 in code.",
  },
  {
    title: "1-for-1 Sources list",
    body: "Every inline link must appear under Sources—and uncited URLs copied from search results are flagged and dropped.",
  },
  {
    title: "Prompt-injection boundaries",
    body: "Raw web pages and snippets are fenced as untrusted data so instructions hidden in scraped pages cannot hijack the writer or critic.",
  },
  {
    title: "Zero extra tokens to export",
    body: "Briefings are stored once as Markdown in SQLite. Downloading .md, .txt, or printing to PDF runs locally with zero API cost.",
  },
  {
    title: "Runs on modest hardware",
    body: "Cloud APIs handle inference while FastAPI, SQLite, and Next.js keep idle server memory well under 1 GB on a home laptop.",
  },
];

const RUBRIC_BARS = [
  { label: "Accuracy & grounding", score: "4 / 4" },
  { label: "Relevance & balance", score: "3 / 3" },
  { label: "Structure & clarity", score: "2 / 2" },
  { label: "Verified citations", score: "1 / 1" },
];

export default function HomePage() {
  return (
    <div className="qf-home min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--qf-rule)] bg-[var(--qf-bg)]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="font-serif text-[25px] leading-none tracking-tight text-[var(--qf-ink)]"
          >
            Questific<span className="text-[var(--qf-brand)]">.</span>
          </Link>

          <nav className="hidden items-center gap-8 text-[13px] font-medium text-[var(--qf-body)] md:flex">
            <a href="#how-it-works" className="transition-colors hover:text-[var(--qf-ink)]">
              How it works
            </a>
            <a href="#specimen" className="transition-colors hover:text-[var(--qf-ink)]">
              Specimen
            </a>
            <a href="#standards" className="transition-colors hover:text-[var(--qf-ink)]">
              Standards
            </a>
          </nav>

          <HomeNavAuth />
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pb-16 pt-16 sm:pt-24 md:pb-24">
          <div className="qf-hero-grid" aria-hidden="true" />

          <div className="relative mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14">
            {/* Left column */}
            <div className="flex flex-col items-start gap-6">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--qf-brand)]">
                Multi-agent research desk
              </span>

              <h1 className="max-w-[660px] text-[clamp(38px,5.2vw,66px)] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--qf-ink)] text-balance">
                Briefings that{" "}
                <em className="font-serif font-medium italic tracking-[-0.02em] text-[var(--qf-brand)]">
                  search, verify and cite.
                </em>
              </h1>

              <p className="max-w-[520px] text-[16px] leading-[1.65] text-[var(--qf-body)] sm:text-[18px]">
                A five-step research pipeline that pulls real web sources, reads
                primary pages, checks every URL in code, and archives your
                finished report locally.
              </p>

              <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:items-center">
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center justify-center gap-2 bg-[var(--qf-brand)] px-6 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--qf-brand-hover)]"
                >
                  <span>Start researching</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex h-12 items-center justify-center gap-2 border border-[var(--qf-ink)]/20 bg-white px-6 text-[14.5px] font-medium text-[var(--qf-ink)] transition-colors hover:border-[var(--qf-ink)]"
                >
                  <span>See how it runs</span>
                </a>
              </div>

              <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[var(--qf-rule)] pt-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--qf-muted)] sm:w-auto sm:border-t-0 sm:pt-1">
                <span>Gemini · OpenAI · Groq</span>
                <span aria-hidden="true">·</span>
                <span>Tavily search</span>
                <span aria-hidden="true">·</span>
                <span>SQLite archive</span>
              </div>
            </div>

            {/* Right column: crisp architectural briefing specimen (no fake glow) */}
            <div
              id="specimen"
              className="border border-[var(--qf-ink)]/18 bg-[var(--qf-card)] shadow-[0_14px_40px_rgba(20,26,33,0.06)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--qf-rule)] bg-[var(--qf-bg)]/60 px-5 py-3">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--qf-muted)]">
                  Output specimen · PQC briefing
                </span>
                <span className="border border-[var(--qf-brand)]/35 bg-[var(--qf-brand)]/8 px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--qf-brand)]">
                  10 / 10
                </span>
              </div>

              <div className="p-6 sm:p-7">
                <h2 className="font-serif text-[23px] leading-[1.2] tracking-[-0.015em] text-[var(--qf-ink)]">
                  Post-Quantum Cryptography Migration in Enterprises
                </h2>

                <div className="mt-5 space-y-3.5 border-l-2 border-[var(--qf-brand)]/30 pl-4 text-[13.5px] leading-[1.6] text-[var(--qf-body)]">
                  <p>
                    <strong className="font-semibold text-[var(--qf-ink)]">
                      Adoption gap:
                    </strong>{" "}
                    While 87% of IT leaders report planning or testing PQC, only
                    7% have deployed it across most certificates{" "}
                    <span className="font-mono text-[11.5px] text-[var(--qf-brand)]">
                      [Memeburn]
                    </span>
                    .
                  </p>
                  <p>
                    <strong className="font-semibold text-[var(--qf-ink)]">
                      Protocol maturity:
                    </strong>{" "}
                    Hybrid post-quantum encryption is deployed in TLS 1.3, while
                    legacy TLS 1.2 and DNSSEC still lag{" "}
                    <span className="font-mono text-[11.5px] text-[var(--qf-brand)]">
                      [Encryption Consulting]
                    </span>
                    .
                  </p>
                </div>

                {/* Rubric breakdown ledger */}
                <div className="mt-6 border-t border-[var(--qf-rule)] pt-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--qf-muted)]">
                      Automated + critic check
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--qf-brand)]">
                      <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                      0 bad URLs
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {RUBRIC_BARS.map((bar) => (
                      <div
                        key={bar.label}
                        className="flex items-center justify-between border border-[var(--qf-rule)] bg-[var(--qf-bg)]/55 px-2.5 py-1.5 font-mono text-[10.5px]"
                      >
                        <span className="truncate text-[var(--qf-body)]">
                          {bar.label}
                        </span>
                        <span className="ml-2 shrink-0 font-semibold text-[var(--qf-ink)]">
                          {bar.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capability Marquee Strip */}
        <section
          className="overflow-hidden border-y border-[var(--qf-rule)] bg-white py-4"
          aria-label="Pipeline capabilities"
        >
          <div className="qf-marquee-wrap qf-marquee-mask">
            <div className="qf-marquee-track items-center">
              {[0, 1].map((dup) => (
                <div
                  key={dup}
                  aria-hidden={dup === 1 || undefined}
                  className="flex shrink-0 items-center"
                >
                  {MARQUEE_ITEMS.map((item, idx) => (
                    <span key={`${dup}-${item}`} className="inline-flex shrink-0 items-center">
                      <span
                        className={`px-7 text-[17px] leading-none whitespace-nowrap sm:text-[18px] ${
                          idx % 2 === 1
                            ? "font-serif italic text-[var(--qf-body)]"
                            : "font-normal tracking-[-0.015em] text-[var(--qf-ink)]"
                        }`}
                      >
                        {item}
                      </span>
                      <span aria-hidden="true" className="text-[var(--qf-muted)]/50">
                        —
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5-Step Architectural Ledger */}
        <section id="how-it-works" className="py-20 md:py-24">
          <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-[700px]">
                <span className="mb-3 block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--qf-brand)]">
                  How a briefing runs
                </span>
                <h2 className="text-[clamp(30px,4vw,46px)] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--qf-ink)]">
                  Five stages.{" "}
                  <em className="font-serif font-medium italic text-[var(--qf-brand)]">
                    Every step visible.
                  </em>
                </h2>
              </div>

              <Link
                href="/register"
                className="inline-flex shrink-0 items-center gap-1.5 border-b border-[var(--qf-ink)]/30 pb-1 text-[14px] font-medium text-[var(--qf-ink)] transition-colors hover:border-[var(--qf-brand)] hover:text-[var(--qf-brand)]"
              >
                <span>Run your first topic</span>
                <ArrowUpRight className="h-4 w-4 text-[var(--qf-brand)]" aria-hidden="true" />
              </Link>
            </div>

            <div className="border border-[var(--qf-ink)]/15 bg-white shadow-[0_10px_28px_rgba(20,26,33,0.035)]">
              {PIPELINE_STEPS.map((step, idx) => {
                const num = String(idx + 1).padStart(2, "0");
                const isLast = idx === PIPELINE_STEPS.length - 1;
                return (
                  <div
                    key={step.phase}
                    className={`group relative grid grid-cols-1 gap-4 p-6 transition-colors duration-200 hover:bg-[#eef2f5]/55 sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-8 ${
                      isLast ? "" : "border-b border-[var(--qf-rule)]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 top-0 w-[3.5px] bg-transparent transition-colors duration-200 group-hover:bg-[var(--qf-brand)]"
                    />

                    <div className="flex items-baseline gap-4 lg:col-span-4">
                      <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-[var(--qf-brand)]">
                        {num}
                      </span>
                      <div>
                        <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--qf-muted)]">
                          {step.phase}
                        </span>
                        <h3 className="mt-1 text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--qf-ink)] transition-colors group-hover:text-[var(--qf-brand)] sm:text-[22px]">
                          {step.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-[14.5px] leading-[1.65] text-[var(--qf-body)] lg:col-span-6">
                      {step.desc}
                    </p>

                    <div className="flex lg:col-span-2 lg:justify-end">
                      <span className="inline-flex whitespace-nowrap border border-[var(--qf-ink)]/15 bg-[var(--qf-bg)] px-3 py-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--qf-ink)] transition-colors group-hover:border-[var(--qf-ink)] group-hover:bg-[var(--qf-ink)] group-hover:text-white">
                        {step.tag}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bold Contrast Standards Band */}
        <section id="standards" className="pb-20 md:pb-24">
          <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
            <div className="border-t-[3px] border-[var(--qf-brass)] bg-[var(--qf-navy)] p-7 text-white sm:p-10 lg:p-12">
              <div className="flex flex-col justify-between gap-4 border-b border-white/12 pb-6 sm:flex-row sm:items-end">
                <div>
                  <span className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--qf-brass)]">
                    Built-in safeguards
                  </span>
                  <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-white sm:text-[34px]">
                    What keeps every briefing honest.
                  </h2>
                </div>
                <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">
                  Code-enforced · Not just prompts
                </span>
              </div>

              <div className="grid grid-cols-1 gap-x-10 md:grid-cols-2 lg:grid-cols-3">
                {STANDARDS.map((item, idx) => (
                  <div
                    key={item.title}
                    className="flex flex-col gap-2 border-b border-white/10 py-6"
                  >
                    <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-[var(--qf-brass)]">
                      0{idx + 1}
                    </span>
                    <h3 className="text-[16px] font-semibold leading-[1.3] text-white">
                      {item.title}
                    </h3>
                    <p className="text-[14px] leading-[1.6] text-[#b8c4d0]">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-7 max-w-[760px] border-l-2 border-[var(--qf-brass)] pl-4 text-[14px] leading-[1.65] text-[#d5dee7]">
                Honest limitation: grounding prevents the model from fabricating
                facts beyond its retrieved sources, not from inheriting errors if
                a single secondary blog is wrong. Always inspect the linked
                primary sources for high-stakes decisions.
              </p>
            </div>
          </div>
        </section>

        {/* Quiet Closing CTA */}
        <section className="border-t border-[var(--qf-rule)] bg-white py-16 md:py-20">
          <div className="mx-auto flex max-w-[1220px] flex-col items-start justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center">
            <div className="max-w-[560px]">
              <h2 className="text-[clamp(28px,3.6vw,40px)] font-semibold leading-[1.12] tracking-[-0.03em] text-[var(--qf-ink)]">
                Ready to investigate{" "}
                <em className="font-serif font-medium italic text-[var(--qf-brand)]">
                  your next topic?
                </em>
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--qf-body)]">
                Create an account to stream live pipeline steps, review rubric
                scores, and export briefings as Markdown, TXT, or PDF.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex h-12 items-center gap-2 bg-[var(--qf-ink)] px-6 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--qf-brand)]"
              >
                <span>Create account</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center border border-[var(--qf-ink)]/20 px-6 text-[14.5px] font-medium text-[var(--qf-ink)] transition-colors hover:border-[var(--qf-ink)]"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[var(--qf-rule)] bg-[var(--qf-bg)] py-7">
        <div className="mx-auto flex max-w-[1220px] flex-col items-start justify-between gap-3 px-5 sm:flex-row sm:items-center sm:px-8">
          <span className="font-serif text-[20px] tracking-tight text-[var(--qf-ink)]">
            Questific<span className="text-[var(--qf-brand)]">.</span>
          </span>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--qf-muted)]">
            FastAPI · SQLite · Next.js · LangChain
          </p>
        </div>
      </footer>
    </div>
  );
}
