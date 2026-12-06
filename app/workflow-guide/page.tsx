"use client";

import { useState } from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

type RoleKey = "all" | "owner" | "admin" | "author" | "reviewer" | "member";

export default function WorkflowGuidePage() {
  const [selectedRole, setSelectedRole] = useState<RoleKey>("all");
  const [copiedShortcut, setCopiedShortcut] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedShortcut(text);
    setTimeout(() => setCopiedShortcut(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-sky-500 selection:text-white">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-28 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        <div className="max-w-6xl mx-auto">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
              User Operating Manual
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Production Version 2026.4
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
              Responsive Mobile & Desktop
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                ForgeFlow Web Architecture & <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                  Multi-Role Workflow Playbook
                </span>
              </h1>
              <p className="mt-3 text-sm sm:text-base md:text-lg text-slate-400 max-w-3xl leading-relaxed">
                Step-by-step visual working guide from pre-login discovery to post-login execution.
                Tailored standard operating procedures (SOPs) for every enterprise role.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="/ForgeFlow_User_Workflow_Guide.pdf"
                download="ForgeFlow_User_Workflow_Guide.pdf"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm transition-all shadow-lg shadow-sky-600/25 active:scale-95"
              >
                <span>📥</span>
                <span>Download PDF Guide (616 KB)</span>
              </a>
              <a
                href="/ForgeFlow_User_Workflow_Guide.html"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition-all border border-slate-700"
              >
                <span>🌐</span>
                <span>Open Clean Visual HTML</span>
              </a>
            </div>
          </div>

          {/* Quick Metadata Bar */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900/80 border border-slate-800 rounded-xl p-3 sm:p-4 text-xs sm:text-sm">
            <div>
              <span className="block text-slate-500 text-[10px] sm:text-xs uppercase font-mono tracking-wider">Engine</span>
              <span className="font-semibold text-slate-200">Industrial SEO & AEO</span>
            </div>
            <div>
              <span className="block text-slate-500 text-[10px] sm:text-xs uppercase font-mono tracking-wider">Roles</span>
              <span className="font-semibold text-slate-200">5 RBAC Permissions</span>
            </div>
            <div>
              <span className="block text-slate-500 text-[10px] sm:text-xs uppercase font-mono tracking-wider">Governance</span>
              <span className="font-semibold text-slate-200">PE Sign-Off & QA Guardrails</span>
            </div>
            <div>
              <span className="block text-slate-500 text-[10px] sm:text-xs uppercase font-mono tracking-wider">Devices</span>
              <span className="font-semibold text-slate-200">Mobile, Tablet, Desktop</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 sm:space-y-16">

        {/* Section 1: Architecture Pipeline */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 font-bold text-xs">01</span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Platform Architecture & Data Flow
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-400">
            How ForgeFlow transforms raw engineering specifications and 3D CAD models into high-ranking Answer Engine citations and direct pipeline revenue.
          </p>

          {/* Visual Step Cards (Mobile Vertical, Desktop Horizontal) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
            {[
              {
                step: "1",
                title: "CAD & Spec Ingestion",
                desc: "Parses STEP CAD files & OEM manuals for tolerances, alloy codes, & standards.",
                tag: "STEP / PDF",
                color: "border-sky-500/30 bg-sky-950/20",
              },
              {
                step: "2",
                title: "Studio Synthesis",
                desc: "Synthesizes deterministic engineering guides with root cause & MTBF impacts.",
                tag: "Zero-Fluff",
                color: "border-indigo-500/30 bg-indigo-950/20",
              },
              {
                step: "3",
                title: "PE Governance",
                desc: "Licensed Professional Engineer reviews formulas & endorses with digital stamp.",
                tag: "PE Sign-Off",
                color: "border-purple-500/30 bg-purple-950/20",
              },
              {
                step: "4",
                title: "AEO Schema Hub",
                desc: "Generates nested JSON-LD schema (TechArticle, HowTo, DefinedTerm) for AI citations.",
                tag: "JSON-LD",
                color: "border-emerald-500/30 bg-emerald-950/20",
              },
              {
                step: "5",
                title: "ERP & RFQ Revenue",
                desc: "Connects real-time SAP stock badges & tracks pipeline deals into Salesforce/HubSpot.",
                tag: "Deals & Stock",
                color: "border-amber-500/30 bg-amber-950/20",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`relative p-4 rounded-xl border ${item.color} flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-6 h-6 rounded-full bg-slate-800 text-sky-400 flex items-center justify-center font-bold text-xs">
                      {item.step}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-100 text-sm mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: End-to-End User Journey */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 font-bold text-xs">02</span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              End-to-End User Journey (Pre-Login to Post-Login)
            </h2>
          </div>

          {/* Phase A: Pre-Login */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 sm:p-6 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-sky-400 flex items-center gap-2">
              <span>Phase A: Pre-Login & Public Web Discovery</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-lg">
                <span className="font-semibold text-slate-200 text-xs sm:text-sm block mb-1">
                  1. Live AI Search Simulator
                </span>
                <p className="text-xs text-slate-400">
                  Interactive simulation showing how Google AI, Perplexity, and ChatGPT cite ForgeFlow articles.
                </p>
              </div>
              <div className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-lg">
                <span className="font-semibold text-slate-200 text-xs sm:text-sm block mb-1">
                  2. Industrial Footprint Calculator
                </span>
                <p className="text-xs text-slate-400">
                  Input target pages, search volume, and ACV to model net-new RFQ pipeline value.
                </p>
              </div>
              <div className="p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-lg">
                <span className="font-semibold text-slate-200 text-xs sm:text-sm block mb-1">
                  3. Enterprise Authentication
                </span>
                <p className="text-xs text-slate-400">
                  Corporate email verification (24h SHA-256) or automated SAML 2.0 / SCIM SSO.
                </p>
              </div>
            </div>
          </div>

          {/* Phase B: The 4 Hubs */}
          <div className="space-y-3 pt-2">
            <h3 className="text-base sm:text-lg font-bold text-slate-200">
              Phase B: Post-Login Workspace (The 4 Operational Hubs)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Hub 1 */}
              <div className="p-4 sm:p-5 rounded-xl border border-sky-500/20 bg-gradient-to-br from-sky-950/20 to-slate-900/40">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-sky-300 text-sm sm:text-base">1. Studio & Synthesis Core</h4>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-sky-500/10 text-sky-400">Drafting</span>
                </div>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-4">
                  <li><strong>Taxonomy Matrix:</strong> 7 pre-built verticals (HVAC, Sanitary, Steel, SCADA).</li>
                  <li><strong>STEP CAD Extractor:</strong> Converts 3D CAD files into engineering tolerance specs.</li>
                  <li><strong>Technical Whitepapers:</strong> Compiles technical guides into branded PDF whitepapers.</li>
                  <li><strong>AEO Prompt Tester:</strong> Simulates answer engine citation results.</li>
                </ul>
              </div>

              {/* Hub 2 */}
              <div className="p-4 sm:p-5 rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-950/20 to-slate-900/40">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-purple-300 text-sm sm:text-base">2. Governance & Review Studio</h4>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-purple-500/10 text-purple-400">PE QA</span>
                </div>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-4">
                  <li><strong>QA Review Studio:</strong> Split-view review with 1,800+ word count & fluff checks.</li>
                  <li><strong>Mobile Review App:</strong> Touch-optimized swipe QA interface for engineers on phones.</li>
                  <li><strong>Standards Fact-Checker:</strong> Cross-checks ISO, ASME, ASTM, and 3-A standards.</li>
                  <li><strong>Claim Guardrails:</strong> Pre-publish filters preventing unsubstantiated marketing fluff.</li>
                </ul>
              </div>

              {/* Hub 3 */}
              <div className="p-4 sm:p-5 rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950/20 to-slate-900/40">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-emerald-300 text-sm sm:text-base">3. Search & Distribution</h4>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">CMS & SERP</span>
                </div>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-4">
                  <li><strong>AEO Schema Hub:</strong> Multi-entity JSON-LD generation with schema validator.</li>
                  <li><strong>Publishing Pipeline:</strong> 1-click publishing to WordPress, Webflow, & HubSpot.</li>
                  <li><strong>Competitor Displacer:</strong> Identifies gap queries to out-cite rival OEMs.</li>
                  <li><strong>Content Decay Alerts:</strong> Triggers alerts when page citations drop.</li>
                </ul>
              </div>

              {/* Hub 4 */}
              <div className="p-4 sm:p-5 rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-950/20 to-slate-900/40">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-amber-300 text-sm sm:text-base">4. Operations & Revenue Router</h4>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-400">Deals & Stock</span>
                </div>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-4">
                  <li><strong>ERP Stock Router:</strong> Embeds live SAP/NetSuite stock availability badges.</li>
                  <li><strong>CRM Pipeline ROI:</strong> Multi-touch deal attribution into Salesforce & HubSpot.</li>
                  <li><strong>Client ROI Report:</strong> One-click executive PDF generator for board reviews.</li>
                  <li><strong>Developer API:</strong> REST endpoints, webhooks, and enterprise SCIM provisioning.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Role-Based Workflows (Interactive Selector) */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 font-bold text-xs">03</span>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Role-Based Workflows & SOPs
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Select a role below to view tailored operating procedures:
                </p>
              </div>
            </div>

            {/* Role Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
              {(
                [
                  { id: "all", label: "Show All" },
                  { id: "owner", label: "👑 Owner" },
                  { id: "admin", label: "⚙️ Admin" },
                  { id: "author", label: "✍️ Author" },
                  { id: "reviewer", label: "🛡️ Reviewer" },
                  { id: "member", label: "🤝 Member" },
                ] as const
              ).map((role) => (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedRole === role.id
                      ? "bg-sky-500 text-white shadow-md shadow-sky-500/25"
                      : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                  }`}
                >
                  {role.label}
                </button>
              ))}
            </div>
          </div>

          {/* Role 1: Owner */}
          {(selectedRole === "all" || selectedRole === "owner") && (
            <div className="p-5 sm:p-6 rounded-xl border border-sky-500/20 bg-slate-900/60 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">👑</span>
                  <h3 className="font-bold text-white text-base sm:text-lg">
                    Role 1: Executive & Organization Owner
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/20 w-fit">
                  Role: OWNER (CEO, CMO, VP Growth)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                <strong>Core Focus:</strong> High-ticket RFQ pipeline tracking, executive board reporting, enterprise security, and contract quota oversight.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-sky-400 font-bold text-xs mb-1">Step 1: Mission Control</span>
                  <p className="text-xs text-slate-300">Inspect live metrics: Active High-Intent Pages, AI Citations, and Total Pipeline ($).</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-sky-400 font-bold text-xs mb-1">Step 2: CRM Pipeline ROI</span>
                  <p className="text-xs text-slate-300">Audit closed equipment deals in Salesforce/HubSpot influenced by technical guides.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-sky-400 font-bold text-xs mb-1">Step 3: Executive ROI Report</span>
                  <p className="text-xs text-slate-300">Generate a 1-click white-labeled PDF compiling traffic, citations, and agency savings.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-sky-400 font-bold text-xs mb-1">Step 4: Invoicing & Quotas</span>
                  <p className="text-xs text-slate-300">Monitor monthly page usage or issue corporate NET-30 invoice purchase orders.</p>
                </div>
              </div>
            </div>
          )}

          {/* Role 2: Admin */}
          {(selectedRole === "all" || selectedRole === "admin") && (
            <div className="p-5 sm:p-6 rounded-xl border border-slate-700 bg-slate-900/60 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚙️</span>
                  <h3 className="font-bold text-white text-base sm:text-lg">
                    Role 2: Technical Platform Lead & Admin
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-800 text-slate-300 border border-slate-700 w-fit">
                  Role: ADMIN (Marketing Ops, IT Lead)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                <strong>Core Focus:</strong> Team RBAC onboarding, CMS webhooks, Tri-Model AI COGS optimization, and brand voice guardrails.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-slate-200 font-bold text-xs mb-1">Step 1: Team & SSO Sync</span>
                  <p className="text-xs text-slate-300">Invite team members with role restrictions & configure SAML / SCIM provisioning.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-slate-200 font-bold text-xs mb-1">Step 2: CMS Webhooks</span>
                  <p className="text-xs text-slate-300">Connect WordPress, Webflow, or HubSpot; enable Auto-Publish on Approved.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-slate-200 font-bold text-xs mb-1">Step 3: AI Router COGS</span>
                  <p className="text-xs text-slate-300">Tune model routing weights across Sonnet 3.7, GPT-4o, and Haiku for best cost/speed.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-slate-200 font-bold text-xs mb-1">Step 4: Claim Guardrails</span>
                  <p className="text-xs text-slate-300">Enforce mandatory engineering disclosures & ban unverified superlative claims.</p>
                </div>
              </div>
            </div>
          )}

          {/* Role 3: Author */}
          {(selectedRole === "all" || selectedRole === "author") && (
            <div className="p-5 sm:p-6 rounded-xl border border-emerald-500/20 bg-slate-900/60 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">✍️</span>
                  <h3 className="font-bold text-white text-base sm:text-lg">
                    Role 3: Industrial Content Engineer
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 w-fit">
                  Role: AUTHOR (Technical Writer, Application Eng)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                <strong>Core Focus:</strong> Ingesting STEP CAD assemblies, synthesizing deterministic guides, auto-patching QA flags, and submitting for PE review.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-emerald-400 font-bold text-xs mb-1">Step 1: CAD & Spec Ingest</span>
                  <p className="text-xs text-slate-300">Upload 3D STEP files or OEM manuals to extract geometric tolerances and alloys.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-emerald-400 font-bold text-xs mb-1">Step 2: Taxonomy Synthesis</span>
                  <p className="text-xs text-slate-300">Select industrial failure mode and click Generate Technical Architecture.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-emerald-400 font-bold text-xs mb-1">Step 3: Closed-Loop QA</span>
                  <p className="text-xs text-slate-300">Check 12-point QA score; click Auto-Patch Injection to fix citation or link flags.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-emerald-400 font-bold text-xs mb-1">Step 4: Assign to Reviewer</span>
                  <p className="text-xs text-slate-300">Test headlines in A/B Studio and assign to certified PE (status becomes IN_REVIEW).</p>
                </div>
              </div>
            </div>
          )}

          {/* Role 4: Reviewer */}
          {(selectedRole === "all" || selectedRole === "reviewer") && (
            <div className="p-5 sm:p-6 rounded-xl border border-purple-500/20 bg-slate-900/60 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🛡️</span>
                  <h3 className="font-bold text-white text-base sm:text-lg">
                    Role 4: Subject Matter Expert & Professional Engineer
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 w-fit">
                  Role: REVIEWER (Licensed PE, Compliance Lead)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                <strong>Core Focus:</strong> Rigorous engineering validation, standards compliance, section delta regeneration, and digital PE stamp approval.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-purple-400 font-bold text-xs mb-1">Step 1: Open Review Queue</span>
                  <p className="text-xs text-slate-300">Open draft in Desktop QA Studio or on phone via Mobile Review Swipe App.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-purple-400 font-bold text-xs mb-1">Step 2: Fact-Check Matrix</span>
                  <p className="text-xs text-slate-300">Verify engineering calculations, torque limits, and ISO/ASME/ASTM standards.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-purple-400 font-bold text-xs mb-1">Step 3: Section Delta Regen</span>
                  <p className="text-xs text-slate-300">Regenerate specific faulty subsections without altering approved content.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-purple-400 font-bold text-xs mb-1">Step 4: Formal PE Sign-Off</span>
                  <p className="text-xs text-slate-300">Approve with verified credentials (attaches E-E-A-T schema) or request changes.</p>
                </div>
              </div>
            </div>
          )}

          {/* Role 5: Member */}
          {(selectedRole === "all" || selectedRole === "member") && (
            <div className="p-5 sm:p-6 rounded-xl border border-amber-500/20 bg-slate-900/60 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🤝</span>
                  <h3 className="font-bold text-white text-base sm:text-lg">
                    Role 5: Commercial, Sales & Channel Partner
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 w-fit">
                  Role: MEMBER (Sales Engineer, Distributor)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                <strong>Core Focus:</strong> Inbound RFQ notifications, live ERP stock badge monitoring, and distributor syndication.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-amber-400 font-bold text-xs mb-1">Step 1: Inbound RFQ Leads</span>
                  <p className="text-xs text-slate-300">View incoming quote requests tagged with originating technical article URL.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-amber-400 font-bold text-xs mb-1">Step 2: Sync to CRM</span>
                  <p className="text-xs text-slate-300">One-click route qualified industrial leads directly to sales teams in CRM.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-amber-400 font-bold text-xs mb-1">Step 3: ERP Stock Badges</span>
                  <p className="text-xs text-slate-300">Verify published pages display live SAP inventory and lead times.</p>
                </div>
                <div className="p-3.5 bg-slate-950/80 rounded-lg border border-slate-800">
                  <span className="block text-amber-400 font-bold text-xs mb-1">Step 4: Channel Syndication</span>
                  <p className="text-xs text-slate-300">Export canonical-protected syndicated content bundles to regional dealers.</p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Section 4: Content Lifecycle State Machine */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 font-bold text-xs">04</span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Content Lifecycle State Machine
            </h2>
          </div>

          {/* Visual State Chain (Wraps on mobile) */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-bold">DRAFT</span>
            <span className="text-slate-500">➔</span>
            <span className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30">IN_REVIEW</span>
            <span className="text-slate-500">➔</span>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">APPROVED</span>
            <span className="text-slate-500">➔</span>
            <span className="px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-400 font-bold border border-sky-500/30">PUBLISHED</span>
            <span className="text-slate-500">➔</span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-400 font-bold">ARCHIVED</span>
          </div>

          {/* Responsive Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-800/80 text-slate-400 text-xs uppercase font-mono">
                <tr>
                  <th className="py-3 px-4">State</th>
                  <th className="py-3 px-4">Authorized Roles</th>
                  <th className="py-3 px-4">Actions Permitted</th>
                  <th className="py-3 px-4">Public Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-200">DRAFT</td>
                  <td className="py-3 px-4">Owner, Admin, Author</td>
                  <td className="py-3 px-4">CAD ingestion, synthesis, auto-patch fixes</td>
                  <td className="py-3 px-4 text-slate-500">Private; no schema</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-amber-400">IN_REVIEW</td>
                  <td className="py-3 px-4">Owner, Admin, Reviewer</td>
                  <td className="py-3 px-4">PE audit, section delta regen, request revisions</td>
                  <td className="py-3 px-4 text-amber-500">Locked for editing</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-rose-400">CHANGES_REQUESTED</td>
                  <td className="py-3 px-4">Author, Admin, Reviewer</td>
                  <td className="py-3 px-4">Author updates flagged issues & re-submits</td>
                  <td className="py-3 px-4 text-rose-500">In author queue</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-emerald-400">APPROVED</td>
                  <td className="py-3 px-4">Owner, Admin</td>
                  <td className="py-3 px-4">Trigger CMS push or schedule queue</td>
                  <td className="py-3 px-4 text-emerald-500">PE stamp attached</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-sky-400">PUBLISHED</td>
                  <td className="py-3 px-4">All Roles (Read-Only)</td>
                  <td className="py-3 px-4">Track GSC clicks, AI citations, live stock</td>
                  <td className="py-3 px-4 text-sky-400">Live on CMS</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 5: Command Palette Shortcuts */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 font-bold text-xs">05</span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Command Palette Cheat Sheet (Ctrl + K)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs">Ctrl + K</kbd> (Windows) or <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs">Cmd + K</kbd> (Mac) from any screen:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { key: "Mission", desc: "Jump to Mission Control" },
              { key: "CAD", desc: "Open STEP CAD Extractor" },
              { key: "Review", desc: "Launch QA Review Studio" },
              { key: "Schema", desc: "Open AEO JSON-LD Hub" },
              { key: "ROI", desc: "Generate Executive ROI Report" },
              { key: "Pipeline", desc: "Open CMS Publishing Pipeline" },
            ].map((shortcut) => (
              <button
                key={shortcut.key}
                onClick={() => handleCopy(`Ctrl+K -> ${shortcut.key}`)}
                className="text-left p-3 rounded-lg bg-slate-900 border border-slate-800 hover:border-sky-500/40 transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-mono text-xs text-sky-400 font-bold">
                    Ctrl+K ➔ {shortcut.key}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {copiedShortcut === `Ctrl+K -> ${shortcut.key}` ? "Copied!" : "Click to copy"}
                  </span>
                </div>
                <span className="text-xs text-slate-400">{shortcut.desc}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Section 6: Download & Print Callout */}
        <section className="p-6 sm:p-8 rounded-2xl border border-sky-500/30 bg-gradient-to-r from-sky-950/40 via-slate-900 to-indigo-950/40 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
              Need to share this with your team or clients?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Download the official 3-page printable PDF playbook formatted for executive audits, team onboarding, and stakeholder reviews.
            </p>
          </div>
          <a
            href="/ForgeFlow_User_Workflow_Guide.pdf"
            download="ForgeFlow_User_Workflow_Guide.pdf"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm transition-all shadow-xl shadow-sky-500/25 shrink-0"
          >
            <span>📥</span>
            <span>Download Official PDF (616 KB)</span>
          </a>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
}
