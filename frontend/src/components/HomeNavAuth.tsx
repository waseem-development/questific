"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSession } from "@/lib/api";

export function HomeNavAuth() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    getSession()
      .then((res) => setSignedIn(res.authenticated))
      .catch(() => setSignedIn(false));
  }, []);

  if (signedIn) {
    return (
      <Link
        href="/workspace"
        className="inline-flex h-10 items-center gap-1.5 bg-[var(--qf-brand)] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[var(--qf-brand-hover)]"
      >
        <span>Open workspace</span>
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <Link
        href="/login"
        className="hidden text-[13px] font-medium text-[var(--qf-body)] transition-colors hover:text-[var(--qf-ink)] sm:inline"
      >
        Sign in
      </Link>
      <Link
        href="/register"
        className="inline-flex h-10 items-center gap-1.5 bg-[var(--qf-ink)] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[var(--qf-brand)]"
      >
        <span>Get started</span>
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
