"use client";

import { useState } from "react";

export function EnterpriseScimProvisioning() {
  const [urlCopied, setUrlCopied] = useState(false);
  const scimBaseUrl = typeof window !== "undefined" ? `${window.location.origin}/api/scim/v2` : "http://localhost:8080/api/scim/v2";

  return (
    <div className="space-y-6 font-humanist">
      {/* Top Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-50 text-sky-800 border border-sky-200">
                RFC 7643 &bull; RFC 7644
              </span>
              <span className="text-[11px] text-slate-500 font-mono">Okta &bull; Azure AD &bull; PingFederate</span>
            </div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              SCIM 2.0 Automated User Provisioning &amp; De-Provisioning
            </h2>
            <p className="mt-1 text-xs text-slate-600 max-w-2xl leading-relaxed">
              Enterprise compliance requires automated lifecycle management. When application engineers leave your organization, Okta or Azure AD immediately revokes their QA review and sign-off access in ForgeFlow without manual intervention.
            </p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Credentials Column */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm tracking-wide uppercase font-mono">
            Directory Sync Credentials
          </h3>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
              SCIM 2.0 Base URL
            </label>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={scimBaseUrl}
                className="w-full bg-slate-50 border border-slate-300 font-mono text-xs px-3.5 py-2 rounded-xl text-slate-900 outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(scimBaseUrl);
                  setUrlCopied(true);
                  setTimeout(() => setUrlCopied(false), 2000);
                }}
                className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
              >
                {urlCopied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-600">
            The bearer token is the <code className="font-mono">SCIM_BEARER_TOKEN</code> set on your server. It is never shown here.
          </p>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">Supported RFC Attributes:</span>
            <p className="font-mono text-[11px]">userName, name.formatted, emails.work, active, roles, meta</p>
          </div>
        </div>

      </div>
    </div>
  );
}
