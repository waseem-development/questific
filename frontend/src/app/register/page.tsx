"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { ApiError, register } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      router.replace("/workspace");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Set up a private archive for your research briefings."
      footerText="Already registered?"
      footerHref="/login"
      footerLabel="Sign in"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-xs font-medium text-ink mb-1.5">
            Name
          </label>
          <input
            id="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Waseem"
            className="w-full px-3 py-2 text-sm bg-paper/40 border border-rule rounded focus:outline-none focus:bg-surface focus:border-ink/50"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-medium text-ink mb-1.5">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3 py-2 text-sm bg-paper/40 border border-rule rounded focus:outline-none focus:bg-surface focus:border-ink/50"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-medium text-ink mb-1.5">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="w-full px-3 py-2 text-sm bg-paper/40 border border-rule rounded focus:outline-none focus:bg-surface focus:border-ink/50"
          />
        </div>

        {error && (
          <p className="text-xs px-3 py-2 bg-danger-soft border border-[#e5c3c3] text-danger rounded">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 text-sm font-medium bg-accent text-paper rounded hover:bg-accent-hover disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Create account
        </button>
      </form>
    </AuthShell>
  );
}
