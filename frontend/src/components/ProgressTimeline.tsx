"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import type { Provider, StreamEvent } from "@/lib/api";

interface ProgressTimelineProps {
  topic: string;
  provider: Provider;
  events: StreamEvent[];
  onCancel: () => void;
}

const STAGES = [
  { key: "searching", doneKey: "searched", label: "Search web sources" },
  { key: "scraping", doneKey: "scraped", label: "Read primary pages" },
  { key: "writing", doneKey: null, label: "Draft cited briefing" },
  { key: "reviewing", doneKey: null, label: "Evaluate accuracy & citations" },
  { key: "revising", doneKey: null, label: "Revise flagged issues" },
];

export function ProgressTimeline({
  topic,
  provider,
  events,
  onCancel,
}: ProgressTimelineProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const seenSteps = new Set(events.map((e) => e.step));
  const latestStep = events[events.length - 1]?.step;

  const latestMessageFor = (key: string, doneKey: string | null) => {
    const matches = events.filter((e) => e.step === key || (doneKey && e.step === doneKey));
    return matches[matches.length - 1]?.message;
  };

  const activeStageIndex = (() => {
    if (seenSteps.has("revising")) return 4;
    if (seenSteps.has("reviewing")) return 3;
    if (seenSteps.has("writing")) return 2;
    if (seenSteps.has("scraping") || seenSteps.has("scraped")) return 1;
    return 0;
  })();

  return (
    <div className="max-w-2xl mx-auto px-6 py-16 md:py-24">
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
          Research in progress · {provider}
        </span>
        <span className="font-mono text-xs text-muted tabular-nums">{elapsed}s</span>
      </div>

      <h1 className="mt-3 font-serif text-3xl leading-snug tracking-tight text-ink">
        {topic}
      </h1>

      <div className="mt-10 bg-surface border border-rule rounded-md divide-y divide-rule/70">
        {STAGES.map((stage, idx) => {
          const isOptionalUnused = stage.key === "revising" && !seenSteps.has("revising");
          const isDone =
            (stage.doneKey && seenSteps.has(stage.doneKey)) || idx < activeStageIndex;
          const isActive =
            !isDone &&
            idx === activeStageIndex &&
            latestStep !== "done" &&
            !isOptionalUnused;
          const message = latestMessageFor(stage.key, stage.doneKey);

          return (
            <div
              key={stage.key}
              className={`px-5 py-4 flex items-start gap-3.5 ${
                isOptionalUnused ? "opacity-45" : ""
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <span className="w-5 h-5 rounded-full bg-accent-soft text-accent flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </span>
                ) : isActive ? (
                  <span className="w-5 h-5 flex items-center justify-center text-accent">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </span>
                ) : (
                  <span className="w-5 h-5 rounded-full border border-rule block" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-medium ${
                    isActive || isDone ? "text-ink" : "text-muted"
                  }`}
                >
                  {stage.label}
                </p>
                {message && (
                  <p className="mt-1 font-mono text-xs text-muted leading-relaxed">
                    {message}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-medium text-muted hover:text-ink underline underline-offset-4 cursor-pointer"
        >
          Cancel run
        </button>
      </div>
    </div>
  );
}
