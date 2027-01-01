export type Provider = "gemini" | "openai" | "groq";

export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface HealthResponse {
  status: string;
  providers: {
    openai: boolean;
    gemini: boolean;
    groq: boolean;
    tavily: boolean;
  };
}

export interface ReportSummary {
  id: number;
  topic: string;
  provider: string;
  model: string | null;
  score: number;
  created_at: string;
}

export interface ReportDetail extends ReportSummary {
  report: string;
  feedback: string;
  sources: string[];
}

export interface StreamEvent {
  step: string;
  message: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
        message = data.detail[0].msg;
      }
    } catch {
      // keep default error text
    }
    throw new ApiError(res.status, message);
  }

  return res.json() as Promise<T>;
}

export function getHealth() {
  return request<HealthResponse>("/health");
}

export function getMe() {
  return request<{ user: User }>("/auth/me");
}

export function getSession() {
  return request<{ authenticated: boolean; user: User | null }>("/auth/session");
}

export function login(email: string, password: string) {
  return request<{ user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function register(name: string, email: string, password: string) {
  return request<{ user: User }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function logout() {
  return request<{ ok: boolean }>("/auth/logout", { method: "POST" });
}

export function listReports() {
  return request<{ reports: ReportSummary[] }>("/reports");
}

export function getReport(id: number) {
  return request<ReportDetail>(`/reports/${id}`);
}

export function deleteReport(id: number) {
  return request<{ ok: boolean }>(`/reports/${id}`, { method: "DELETE" });
}

export function exportReportUrl(id: number, format: "md" | "txt") {
  return `${API_BASE}/reports/${id}/export?format=${format}`;
}

export async function streamResearch(
  params: { topic: string; provider: Provider; max_revisions: number },
  onStep: (event: StreamEvent) => void,
  signal?: AbortSignal
): Promise<ReportDetail> {
  const res = await fetch(`${API_BASE}/research/stream`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    signal,
  });

  if (!res.ok) {
    let message = `Research request failed (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") message = data.detail;
    } catch {
      // ignore
    }
    throw new ApiError(res.status, message);
  }

  if (!res.body) {
    throw new ApiError(500, "Streaming response was empty.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalReport: ReportDetail | null = null;

  const handleChunk = (block: string) => {
    const lines = block.split("\n");
    let eventName = "";
    let dataLine = "";
    for (const line of lines) {
      if (line.startsWith("event:")) eventName = line.slice(6).trim();
      if (line.startsWith("data:")) dataLine += line.slice(5).trim();
    }
    if (!dataLine) return;
    const payload = JSON.parse(dataLine);
    if (eventName === "step") {
      onStep(payload as StreamEvent);
    } else if (eventName === "done") {
      finalReport = payload as ReportDetail;
    } else if (eventName === "error") {
      throw new ApiError(502, payload?.detail || "Research pipeline failed.");
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";
    for (const part of parts) {
      if (part.trim()) handleChunk(part);
    }
  }

  if (buffer.trim()) handleChunk(buffer);
  if (!finalReport) {
    throw new ApiError(502, "Stream ended before a report was returned.");
  }
  return finalReport;
}
