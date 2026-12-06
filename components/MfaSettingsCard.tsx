"use client";

import { useCallback, useEffect, useState } from "react";

type Status = { mfaEnabled: boolean; recoveryCodesRemaining: number };
type Step = "idle" | "scan" | "codes" | "disable";

/**
 * Two-factor authentication (TOTP) enrollment & management.
 * Works with any RFC 6238 authenticator (Google/Microsoft Authenticator, 1Password, Authy…).
 */
export function MfaSettingsCard() {
  const [status, setStatus] = useState<Status | null>(null);
  const [step, setStep] = useState<Step>("idle");
  const [secret, setSecret] = useState("");
  const [otpauthUri, setOtpauthUri] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/auth/mfa", { cache: "no-store" });
    if (res.ok) setStatus(await res.json());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function call(method: "POST" | "DELETE", body: Record<string, unknown>) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/mfa", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Request failed.");
      return data;
    } catch (err) {
      setMessage({ tone: "error", text: err instanceof Error ? err.message : "Request failed." });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function startSetup() {
    const data = await call("POST", { action: "setup" });
    if (data) {
      setSecret(data.secret);
      setOtpauthUri(data.otpauthUri);
      setCode("");
      setStep("scan");
    }
  }

  async function confirmSetup(e: React.FormEvent) {
    e.preventDefault();
    const data = await call("POST", { action: "enable", code });
    if (data) {
      setRecoveryCodes(data.recoveryCodes);
      setStep("codes");
      setSecret("");
      setCode("");
      void refresh();
    }
  }

  async function regenerate() {
    const entered = window.prompt("Enter a current 6-digit code from your authenticator to generate new recovery codes:");
    if (!entered) return;
    const data = await call("POST", { action: "regenerate", code: entered });
    if (data) {
      setRecoveryCodes(data.recoveryCodes);
      setStep("codes");
      void refresh();
    }
  }

  async function disable(e: React.FormEvent) {
    e.preventDefault();
    const data = await call("DELETE", { password, code });
    if (data) {
      setStep("idle");
      setPassword("");
      setCode("");
      setMessage({ tone: "success", text: "Two-factor authentication has been turned off." });
      void refresh();
    }
  }

  function downloadCodes() {
    const blob = new Blob(
      [`ForgeFlow recovery codes\nEach code works once. Store them somewhere safe.\n\n${recoveryCodes.join("\n")}\n`],
      { type: "text/plain" },
    );
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: "forgeflow-recovery-codes.txt" });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copySecret() {
    await navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 transition";

  return (
    <section aria-labelledby="mfa-heading" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="mfa-heading" className="text-base font-bold text-slate-900">Two-factor authentication</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            Protect your account with a time-based code from an authenticator app, in addition to your password.
          </p>
        </div>
        {status && (
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
              status.mfaEnabled
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {status.mfaEnabled ? "● Enabled" : "○ Not enabled"}
          </span>
        )}
      </header>

      {message && (
        <div
          role={message.tone === "error" ? "alert" : "status"}
          className={`p-3 rounded-lg text-sm border ${
            message.tone === "error" ? "bg-red-50 border-red-200 text-red-700" : "bg-emerald-50 border-emerald-200 text-emerald-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {step === "idle" && status && !status.mfaEnabled && (
        <button
          type="button"
          onClick={startSetup}
          disabled={busy}
          className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
        >
          {busy ? "Preparing…" : "Set up authenticator app"}
        </button>
      )}

      {step === "idle" && status?.mfaEnabled && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-slate-600">
            Recovery codes remaining: <strong>{status.recoveryCodesRemaining}</strong>
            {status.recoveryCodesRemaining <= 3 && <span className="text-amber-600"> — consider generating new ones</span>}
          </p>
          <button type="button" onClick={regenerate} disabled={busy} className="px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium hover:bg-slate-50 cursor-pointer">
            New recovery codes
          </button>
          <button type="button" onClick={() => { setStep("disable"); setMessage(null); }} className="px-3 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 cursor-pointer">
            Turn off
          </button>
        </div>
      )}

      {step === "scan" && (
        <form onSubmit={confirmSetup} className="grid gap-5 md:grid-cols-2">
          <ol className="space-y-3 text-sm text-slate-600 list-decimal list-inside">
            <li>Open your authenticator app and choose <em>Add account</em>.</li>
            <li>
              On this device,{" "}
              <a href={otpauthUri} className="text-sky-600 font-medium underline">tap to add ForgeFlow</a>, or enter this setup key manually:
              <div className="mt-2 flex items-center gap-2">
                <code className="px-3 py-2 rounded-lg bg-slate-100 font-mono text-xs break-all select-all">{secret.match(/.{1,4}/g)?.join(" ")}</code>
                <button type="button" onClick={copySecret} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50 cursor-pointer">
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
            </li>
            <li>Enter the 6-digit code the app shows.</li>
          </ol>
          <div className="space-y-3">
            <label htmlFor="mfa-code" className="block text-sm font-medium text-slate-700">Verification code</label>
            <input
              id="mfa-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className={`${inputClass} text-center text-lg tracking-[0.5em] font-mono`}
            />
            <div className="flex gap-2">
              <button type="submit" disabled={busy || code.length !== 6} className="flex-1 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer">
                {busy ? "Verifying…" : "Verify & enable"}
              </button>
              <button type="button" onClick={() => setStep("idle")} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm cursor-pointer">
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {step === "codes" && (
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
            Save these recovery codes now — they won&apos;t be shown again. Each code can be used once if you lose your device.
          </div>
          <ul className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-sm">
            {recoveryCodes.map((c) => (
              <li key={c} className="px-3 py-2 rounded-lg bg-slate-100 text-center select-all">{c}</li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button type="button" onClick={downloadCodes} className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium hover:bg-slate-50 cursor-pointer">
              Download .txt
            </button>
            <button type="button" onClick={() => { setRecoveryCodes([]); setStep("idle"); }} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer">
              I&apos;ve saved them
            </button>
          </div>
        </div>
      )}

      {step === "disable" && (
        <form onSubmit={disable} className="grid gap-3 sm:grid-cols-3 items-end">
          <div>
            <label htmlFor="mfa-disable-password" className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input id="mfa-disable-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="mfa-disable-code" className="block text-sm font-medium text-slate-700 mb-1">Authenticator code</label>
            <input id="mfa-disable-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={inputClass} />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer">
              Turn off 2FA
            </button>
            <button type="button" onClick={() => setStep("idle")} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm cursor-pointer">Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}
