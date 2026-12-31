"use client";

import { useCallback, useEffect, useState } from "react";

type DeviceSession = { id: string; createdAt: string; expiresAt: string; current: boolean };

export function DeviceSessionsCard() {
  const [sessions, setSessions] = useState<DeviceSession[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/sessions", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setSessions(((await res.json()) as { sessions: DeviceSession[] }).sessions);
      setMessage("");
    } catch {
      setMessage("Could not load your signed-in devices.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const signOutOthers = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/sessions", { method: "DELETE" });
      if (!res.ok) throw new Error();
      await load();
      setMessage("All other devices have been signed out.");
    } catch {
      setMessage("Could not sign out other devices. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const others = sessions?.filter((s) => !s.current).length ?? 0;

  return (
    <section className="card-premium rounded-2xl p-5 sm:p-6 space-y-4">
      <div>
        <h2 className="text-base font-bold text-slate-900">Signed-in devices</h2>
        <p className="text-xs text-slate-500">If you do not recognise a sign-in, sign out the others and change your password.</p>
      </div>
      <ul className="divide-y divide-slate-100 text-xs">
        {sessions?.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
            <span className="text-slate-700">Signed in {new Date(s.createdAt).toLocaleString()}</span>
            {s.current && <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">This device</span>}
          </li>
        ))}
        {sessions === null && !message && <li className="py-2.5 text-slate-500">Loading…</li>}
      </ul>
      {message && (
        <p role="status" className="text-xs text-slate-700">
          {message}{" "}
          {sessions === null && (
            <button type="button" onClick={() => void load()} className="font-bold text-sky-700 underline">
              Try again
            </button>
          )}
        </p>
      )}
      <button type="button" disabled={busy || others === 0} onClick={() => void signOutOthers()} className="btn-secondary-premium px-4 py-2 text-xs disabled:opacity-50">
        {busy ? "Signing out…" : others === 0 ? "No other devices signed in" : `Sign out ${others} other ${others === 1 ? "device" : "devices"}`}
      </button>
    </section>
  );
}
