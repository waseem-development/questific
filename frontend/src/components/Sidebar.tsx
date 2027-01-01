"use client";

import { LogOut, Plus, Trash2, X } from "lucide-react";
import type { ReportSummary, User } from "@/lib/api";

interface SidebarProps {
  user: User;
  reports: ReportSummary[];
  activeReportId: number | null;
  open: boolean;
  onClose: () => void;
  onNew: () => void;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
  onLogout: () => void;
}

function scoreTone(score: number) {
  if (score >= 8) return "text-[#1d4b3d] bg-[#e8f0ec] border-[#c5d7ce]";
  if (score >= 5) return "text-[#835212] bg-[#f8f0df] border-[#e4cfa7]";
  return "text-[#8b2626] bg-[#f9ebeb] border-[#e5c3c3]";
}

function formatShortDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function Sidebar({
  user,
  reports,
  activeReportId,
  open,
  onClose,
  onNew,
  onSelect,
  onDelete,
  onLogout,
}: SidebarProps) {
  const content = (
    <div className="h-full flex flex-col bg-sidebar border-r border-rule w-[272px]">
      <div className="px-5 pt-5 pb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            onNew();
            onClose();
          }}
          className="font-serif text-[23px] leading-none tracking-tight text-ink cursor-pointer"
        >
          Questific<span className="text-accent">.</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="md:hidden p-1 text-muted hover:text-ink"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={() => {
            onNew();
            onClose();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium bg-surface border border-rule rounded-md text-ink hover:border-ink/40 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New research
        </button>
      </div>

      <div className="px-5 pb-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
          Archive ({reports.length})
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {reports.length === 0 ? (
          <p className="px-2 py-4 text-xs text-muted leading-relaxed">
            Completed briefings will appear here for quick reading and export.
          </p>
        ) : (
          reports.map((item) => {
            const active = activeReportId === item.id;
            return (
              <div
                key={item.id}
                className={`group flex items-start gap-2 rounded-md px-2.5 py-2.5 transition-colors border ${
                  active
                    ? "bg-surface border-rule text-ink"
                    : "border-transparent hover:bg-paper/70 text-ink/85"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item.id);
                    onClose();
                  }}
                  className="flex-1 text-left min-w-0 cursor-pointer"
                >
                  <p className="text-[13px] leading-snug line-clamp-2 font-medium">
                    {item.topic}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 border rounded ${scoreTone(
                        item.score
                      )}`}
                    >
                      {item.score}/10
                    </span>
                    <span className="font-mono text-[10px] text-faint uppercase">
                      {item.provider}
                    </span>
                    <span className="font-mono text-[10px] text-faint ml-auto">
                      {formatShortDate(item.created_at)}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-faint hover:text-danger transition-opacity cursor-pointer"
                  aria-label="Delete report"
                  title="Delete report"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 border-t border-rule flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink truncate">{user.name}</p>
          <p className="text-[11px] text-muted truncate">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="shrink-0 p-2 rounded-md text-muted hover:text-ink hover:bg-paper/80 transition-colors cursor-pointer"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden md:block shrink-0 h-screen sticky top-0 print:hidden">
        {content}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden print:hidden flex">
          <div className="fixed inset-0 bg-ink/25" onClick={onClose} />
          <div className="relative z-50 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
