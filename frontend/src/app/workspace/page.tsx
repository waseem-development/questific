"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Menu } from "lucide-react";
import { ProgressTimeline } from "@/components/ProgressTimeline";
import { ReportView } from "@/components/ReportView";
import { ResearchComposer } from "@/components/ResearchComposer";
import { Sidebar } from "@/components/Sidebar";
import {
  ApiError,
  deleteReport,
  getHealth,
  getMe,
  getReport,
  listReports,
  logout,
  streamResearch,
  type HealthResponse,
  type Provider,
  type ReportDetail,
  type ReportSummary,
  type StreamEvent,
  type User,
} from "@/lib/api";

type View = "composer" | "running" | "report";

export default function WorkspacePage() {
  const router = useRouter();
  const abortRef = useRef<AbortController | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [reports, setReports] = useState<ReportSummary[]>([]);

  const [view, setView] = useState<View>("composer");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [provider, setProvider] = useState<Provider>("gemini");
  const [maxRevisions, setMaxRevisions] = useState(1);
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [activeReport, setActiveReport] = useState<ReportDetail | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [{ user: me }, healthRes, listRes] = await Promise.all([
          getMe(),
          getHealth().catch(() => null),
          listReports().catch(() => ({ reports: [] })),
        ]);
        if (!active) return;
        setUser(me);
        setHealth(healthRes);
        setReports(listRes.reports);
        if (healthRes) {
          if (healthRes.providers.gemini) setProvider("gemini");
          else if (healthRes.providers.openai) setProvider("openai");
          else if (healthRes.providers.groq) setProvider("groq");
        }
        setAuthReady(true);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          router.replace("/login");
          return;
        }
        setError("Could not reach the backend API. Make sure FastAPI is running on port 8000.");
        setAuthReady(true);
      }
    })();
    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, [router]);

  const handleRun = async () => {
    const trimmed = topic.trim();
    if (trimmed.length < 3) return;
    setError(null);
    setEvents([{ step: "searching", message: "Starting research pipeline..." }]);
    setView("running");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const report = await streamResearch(
        { topic: trimmed, provider, max_revisions: maxRevisions },
        (ev) => setEvents((prev) => [...prev, ev]),
        controller.signal
      );
      setActiveReport(report);
      setReports((prev) => [
        {
          id: report.id,
          topic: report.topic,
          provider: report.provider,
          model: report.model,
          score: report.score,
          created_at: report.created_at,
        },
        ...prev.filter((r) => r.id !== report.id),
      ]);
      setView("report");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setView("composer");
        return;
      }
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Research run failed.");
      setView("composer");
    } finally {
      abortRef.current = null;
    }
  };

  const handleSelectReport = async (id: number) => {
    abortRef.current?.abort();
    setError(null);
    setLoadingReport(true);
    try {
      const detail = await getReport(id);
      setActiveReport(detail);
      setView("report");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load report.");
    } finally {
      setLoadingReport(false);
    }
  };

  const handleDeleteReport = async (id: number) => {
    try {
      await deleteReport(id);
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (activeReport?.id === id) {
        setActiveReport(null);
        setView("composer");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete report.");
    }
  };

  const handleNew = () => {
    abortRef.current?.abort();
    setError(null);
    setActiveReport(null);
    setView("composer");
  };

  const handleLogout = async () => {
    await logout().catch(() => {});
    router.replace("/login");
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center text-muted">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-6">
        <div className="max-w-md bg-surface border border-rule rounded-md p-6 text-sm text-danger">
          {error || "Redirecting to sign in..."}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper flex">
      <Sidebar
        user={user}
        reports={reports}
        activeReportId={view === "report" ? (activeReport?.id ?? null) : null}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNew={handleNew}
        onSelect={handleSelectReport}
        onDelete={handleDeleteReport}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile header */}
        <header className="md:hidden print:hidden sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-rule px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded text-ink hover:bg-sidebar"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-serif text-xl tracking-tight text-ink">
            Questific<span className="text-accent">.</span>
          </span>
        </header>

        <main className="flex-1">
          {loadingReport ? (
            <div className="py-24 flex items-center justify-center text-muted gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading briefing...
            </div>
          ) : view === "running" ? (
            <ProgressTimeline
              topic={topic.trim()}
              provider={provider}
              events={events}
              onCancel={() => abortRef.current?.abort()}
            />
          ) : view === "report" && activeReport ? (
            <ReportView
              report={activeReport}
              onBack={handleNew}
              onDelete={handleDeleteReport}
            />
          ) : (
            <ResearchComposer
              topic={topic}
              provider={provider}
              maxRevisions={maxRevisions}
              health={health}
              error={error}
              onTopicChange={setTopic}
              onProviderChange={setProvider}
              onMaxRevisionsChange={setMaxRevisions}
              onSubmit={handleRun}
            />
          )}
        </main>
      </div>
    </div>
  );
}
