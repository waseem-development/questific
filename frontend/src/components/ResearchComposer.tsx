"use client";

import { ArrowRight } from "lucide-react";
import type { HealthResponse, Provider } from "@/lib/api";

interface ResearchComposerProps {
  topic: string;
  provider: Provider;
  maxRevisions: number;
  health: HealthResponse | null;
  error: string | null;
  onTopicChange: (value: string) => void;
  onProviderChange: (provider: Provider) => void;
  onMaxRevisionsChange: (value: number) => void;
  onSubmit: () => void;
}

const PROVIDERS: { id: Provider; label: string; note: string }[] = [
  { id: "gemini", label: "Gemini", note: "Fast" },
  { id: "openai", label: "OpenAI", note: "Balanced" },
  { id: "groq", label: "Groq", note: "Free tier" },
];

const EXAMPLES = [
  "Post-quantum cryptography migration bottlenecks in real-world enterprises",
  "GLP-1 receptor agonist clinical trial outcomes beyond weight loss",
  "Solid-state EV batteries: costs, scaling hurdles, and realistic timelines",
];

export function ResearchComposer({
  topic,
  provider,
  maxRevisions,
  health,
  error,
  onTopicChange,
  onProviderChange,
  onMaxRevisionsChange,
  onSubmit,
}: ResearchComposerProps) {
  const canSubmit = topic.trim().length >= 3;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-14 md:py-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
        New Briefing
      </p>
      <h1 className="mt-2 font-serif text-4xl md:text-[42px] leading-[1.15] tracking-tight text-ink">
        What are you investigating?
      </h1>
      <p className="mt-3 text-[15px] text-muted max-w-xl leading-relaxed">
        Searches multiple web angles, reads primary sources directly, drafts a
        cited briefing, and checks every claim against the retrieved material.
      </p>

      <div className="mt-8 bg-surface border border-rule rounded-md focus-within:border-ink/50 transition-colors">
        <textarea
          value={topic}
          onChange={(e) => onTopicChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={4}
          placeholder="Ask a specific question — e.g., benefits, trade-offs, recent trial outcomes, or enterprise bottlenecks..."
          className="w-full resize-none bg-transparent px-5 pt-4 pb-3 text-[15px] leading-relaxed text-ink placeholder:text-faint focus:outline-none"
        />

        <div className="px-4 py-3 border-t border-rule/80 flex flex-wrap items-center gap-3 justify-between bg-paper/45">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1" role="group" aria-label="LLM Provider">
              {PROVIDERS.map((item) => {
                const available = health ? health.providers[item.id] : true;
                const active = provider === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!available}
                    onClick={() => onProviderChange(item.id)}
                    title={available ? `${item.label} (${item.note})` : "API key not configured"}
                    className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? "bg-ink text-paper border-ink font-medium"
                        : "bg-surface text-muted border-rule hover:text-ink hover:border-ink/30"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-2 text-xs text-muted">
              <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                Revisions
              </span>
              <select
                value={maxRevisions}
                onChange={(e) => onMaxRevisionsChange(Number(e.target.value))}
                className="bg-surface border border-rule rounded px-2 py-1 text-xs text-ink focus:outline-none focus:border-ink/40"
              >
                <option value={0}>0</option>
                <option value={1}>1</option>
                <option value={2}>2</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            disabled={!canSubmit}
            onClick={onSubmit}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-accent text-paper rounded hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Run research
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-faint font-mono">
        <span>Press Ctrl/Cmd + Enter to submit</span>
        {health && !health.providers.tavily && (
          <span className="text-danger">TAVILY_API_KEY missing on server</span>
        )}
      </div>

      {error && (
        <div className="mt-5 px-4 py-3 text-sm bg-danger-soft border border-[#e5c3c3] text-danger rounded-md">
          {error}
        </div>
      )}

      <div className="mt-10 pt-6 border-t border-rule/80">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint mb-3">
          Suggested topics
        </p>
        <div className="space-y-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => onTopicChange(example)}
              className="block w-full text-left text-sm text-muted hover:text-ink py-1.5 px-2 -mx-2 rounded hover:bg-sidebar/70 transition-colors cursor-pointer"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
