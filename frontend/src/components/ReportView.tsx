"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Printer,
  Trash2,
} from "lucide-react";
import { exportReportUrl, type ReportDetail } from "@/lib/api";

interface ReportViewProps {
  report: ReportDetail;
  onBack: () => void;
  onDelete: (id: number) => void;
}

function scoreTone(score: number) {
  if (score >= 8) return "text-[#1d4b3d] bg-[#e8f0ec] border-[#c5d7ce]";
  if (score >= 5) return "text-[#835212] bg-[#f8f0df] border-[#e4cfa7]";
  return "text-[#8b2626] bg-[#f9ebeb] border-[#e5c3c3]";
}

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ReportView({ report, onBack, onDelete }: ReportViewProps) {
  const [showCritic, setShowCritic] = useState(false);

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 md:py-12">
      {/* Toolbar (hidden when printing to PDF) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-rule">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          New research
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={exportReportUrl(report.id, "md")}
            download
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-surface border border-rule rounded text-ink hover:border-ink/40 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Markdown
          </a>
          <a
            href={exportReportUrl(report.id, "txt")}
            download
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-surface border border-rule rounded text-ink hover:border-ink/40 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            TXT
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-surface border border-rule rounded text-ink hover:border-ink/40 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print PDF
          </button>
          <button
            type="button"
            onClick={() => onDelete(report.id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-surface border border-rule rounded text-muted hover:text-danger hover:border-[#e5c3c3] transition-colors cursor-pointer"
            title="Delete report"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Editorial briefing sheet */}
      <article className="print-sheet bg-surface border border-rule rounded-md px-6 py-8 md:px-11 md:py-10">
        <header className="mb-8 pb-6 border-b border-rule">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span
              className={`font-mono text-[11px] font-medium px-2 py-0.5 border rounded ${scoreTone(
                report.score
              )}`}
            >
              Score {report.score}/10
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-faint">
              {report.provider}
              {report.model ? ` · ${report.model}` : ""}
            </span>
            <span className="font-mono text-[11px] text-faint">
              {formatDate(report.created_at)}
            </span>
          </div>
          <h1 className="font-serif text-3xl md:text-[34px] leading-[1.2] tracking-tight text-ink">
            {report.topic}
          </h1>
        </header>

        <div className="report-prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              ),
            }}
          >
            {report.report}
          </ReactMarkdown>
        </div>

        {report.sources.length > 0 && (
          <div className="mt-8 pt-6 border-t border-rule print:mt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint mb-3">
              Verified Citations ({report.sources.length})
            </p>
            <ul className="space-y-1.5">
              {report.sources.map((url) => (
                <li key={url} className="text-xs font-mono">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-muted hover:text-accent break-all transition-colors"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0 print:hidden" />
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>

      {/* Collapsible Critic Evaluation margin panel */}
      <section className="print:hidden mt-6 bg-surface border border-rule rounded-md overflow-hidden">
        <button
          type="button"
          onClick={() => setShowCritic((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-paper/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              Critic Review
            </span>
            <span className="text-sm font-medium text-ink">
              Rubric score: {report.score}/10
            </span>
          </div>
          {showCritic ? (
            <ChevronUp className="w-4 h-4 text-muted" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted" />
          )}
        </button>

        {showCritic && (
          <div className="px-5 py-4 border-t border-rule bg-paper/40">
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-ink/85">
              {report.feedback}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
