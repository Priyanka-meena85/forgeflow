"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LandingPage, type AuthUser } from "@/components/LandingPage";

export default function HomePage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    // Check if user already has an active session
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setCurrentUser(data.user);
          }
        }
      } catch {
        // Unauthenticated visitor
      }
    }
    void checkSession();
  }, []);

  const handleAuthenticated = (user: AuthUser) => {
    setCurrentUser(user);
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <>
      {currentUser && (
        <div className="bg-cyan-50 border-b border-cyan-200 text-cyan-700 text-xs py-2 px-3 font-humanist flex items-center justify-between sm:justify-center gap-3 backdrop-blur-sm">
          <span className="min-w-0 truncate">
            Signed in as <strong>{currentUser.email}</strong>
            <span className="hidden md:inline"> ({currentUser.organization.name})</span>
          </span>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            Open <span className="hidden sm:inline">Mission Control </span>Console &rarr;
          </button>
        </div>
      )}
      <LandingPage onAuthenticated={handleAuthenticated} />
    </>
  );
}
