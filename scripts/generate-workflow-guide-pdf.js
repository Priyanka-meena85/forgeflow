const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>ForgeFlow Enterprise User Workflow & Operations Visual Playbook</title>
  <style>
    /* CSS Variables & Defaults */
    :root {
      --primary: #0284c7;
      --primary-dark: #0369a1;
      --primary-light: #e0f2fe;
      --text: #0f172a;
      --muted: #475569;
      --border: #e2e8f0;
      --bg-card: #f8fafc;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Plus Jakarta Sans", sans-serif;
      color: var(--text);
      background: #ffffff;
      line-height: 1.5;
      font-size: 10pt;
      margin: 0;
      padding: 0;
    }

    /* Print layout rules */
    @media print {
      @page {
        size: A4;
        margin: 10mm 12mm 10mm 12mm;
      }

      .no-print {
        display: none !important;
      }

      .page-break {
        page-break-before: always;
        break-before: page;
      }

      .avoid-break {
        page-break-inside: avoid;
        break-inside: avoid;
      }

      body {
        background: #ffffff !important;
        padding: 0 !important;
      }

      .app-screen-wrapper {
        box-shadow: none !important;
        border: none !important;
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100% !important;
      }

      .flow-container {
        display: flex !important;
        flex-direction: row !important;
      }

      .flow-arrow {
        display: flex !important;
        transform: none !important;
      }

      .meta-grid {
        display: grid !important;
        grid-template-columns: repeat(4, 1fr) !important;
      }

      .hub-grid {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
      }

      .steps-list {
        display: grid !important;
        grid-template-columns: repeat(4, 1fr) !important;
      }

      .state-chain {
        display: flex !important;
        flex-direction: row !important;
      }

      .state-arrow {
        transform: none !important;
      }
    }

    /* Screen layout rules for responsive web & mobile viewing */
    @media screen {
      body {
        background: #090d16;
        color: #0f172a;
        min-height: 100vh;
      }

      .app-screen-wrapper {
        max-width: 1120px;
        margin: 16px auto 40px auto;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 12px 48px rgba(0,0,0,0.4);
        padding: 24px 32px;
      }

      /* Sticky Top Navigation Bar */
      .nav-top-bar {
        position: sticky;
        top: 0;
        z-index: 100;
        background: #0f172a;
        color: #ffffff;
        border-bottom: 1px solid #1e293b;
        padding: 10px 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }

      .nav-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 800;
        font-size: 11pt;
        letter-spacing: -0.3px;
      }

      .nav-brand-tag {
        background: #0284c7;
        color: #ffffff;
        font-size: 7.5pt;
        padding: 2px 6px;
        border-radius: 4px;
        font-family: ui-monospace, monospace;
      }

      .nav-links-row {
        display: flex;
        align-items: center;
        gap: 8px;
        overflow-x: auto;
        white-space: nowrap;
        padding: 4px 0;
      }

      .nav-pill {
        color: #94a3b8;
        text-decoration: none;
        font-size: 8.5pt;
        font-weight: 600;
        padding: 5px 10px;
        border-radius: 6px;
        transition: all 0.2s ease;
        background: #1e293b;
      }

      .nav-pill:hover, .nav-pill:focus {
        background: #0284c7;
        color: #ffffff;
      }

      .btn-download-pdf {
        background: #0284c7;
        color: #ffffff;
        text-decoration: none;
        font-weight: 700;
        font-size: 9pt;
        padding: 6px 14px;
        border-radius: 6px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: background 0.2s;
        border: none;
        cursor: pointer;
        white-space: nowrap;
      }

      .btn-download-pdf:hover {
        background: #0369a1;
      }

      /* Tablet Breakpoint (641px - 1024px) */
      @media (max-width: 1024px) {
        .app-screen-wrapper {
          margin: 12px;
          padding: 20px 20px;
          border-radius: 8px;
        }

        .meta-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .steps-list {
          grid-template-columns: repeat(2, 1fr);
        }

        .hub-grid {
          grid-template-columns: 1fr 1fr;
        }
      }

      /* Mobile Phone Breakpoint (< 640px) */
      @media (max-width: 640px) {
        body {
          background: #ffffff;
        }

        .app-screen-wrapper {
          margin: 0;
          border-radius: 0;
          padding: 14px 12px;
          box-shadow: none;
        }

        .nav-top-bar {
          flex-direction: column;
          align-items: stretch;
          gap: 8px;
          padding: 8px 12px;
        }

        .nav-brand-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .doc-badge-row {
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
        }

        h1.title {
          font-size: 15pt !important;
        }

        .subtitle {
          font-size: 9pt !important;
        }

        .meta-grid {
          grid-template-columns: 1fr 1fr !important;
          gap: 6px;
        }

        .flow-container {
          flex-direction: column !important;
          gap: 6px;
        }

        .flow-arrow {
          justify-content: center;
          transform: rotate(90deg);
          margin: 1px 0;
          font-size: 12pt;
        }

        .hub-grid {
          grid-template-columns: 1fr !important;
          gap: 10px;
        }

        .steps-list {
          grid-template-columns: 1fr !important;
          gap: 6px;
        }

        .role-header-row {
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
        }

        .state-chain {
          flex-direction: column !important;
          gap: 5px;
          padding: 10px;
        }

        .state-arrow {
          transform: rotate(90deg);
        }

        .table-responsive {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          margin: 8px 0;
        }

        .shortcuts-grid {
          grid-template-columns: 1fr !important;
        }
      }
    }

    /* Core Document Header & Badges */
    .doc-header {
      border-bottom: 2px solid var(--primary);
      padding-bottom: 12px;
      margin-bottom: 16px;
    }

    .doc-badge-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .badge {
      display: inline-block;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 7.5pt;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .badge-primary { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
    .badge-enterprise { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; }
    .badge-success { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .badge-warning { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
    .badge-purple { background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe; }

    h1.title {
      font-size: 19pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.2;
      margin: 0 0 6px 0;
      letter-spacing: -0.5px;
    }

    .subtitle {
      font-size: 10.5pt;
      color: #475569;
      margin: 0 0 12px 0;
      font-weight: 400;
    }

    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 8.5pt;
    }

    .meta-item strong {
      display: block;
      color: #64748b;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }

    h2 {
      font-size: 12.5pt;
      font-weight: 800;
      color: #0f172a;
      margin: 16px 0 10px 0;
      padding-bottom: 4px;
      border-bottom: 1.5px solid #e2e8f0;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    h3 {
      font-size: 10.5pt;
      font-weight: 700;
      color: #1e293b;
      margin: 12px 0 6px 0;
    }

    p {
      margin: 0 0 8px 0;
      color: #334155;
      font-size: 9.5pt;
    }

    /* Visual Workflow Cards */
    .flow-container {
      display: flex;
      align-items: stretch;
      gap: 6px;
      margin: 10px 0;
    }

    .flow-step {
      flex: 1;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 9px;
      position: relative;
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }

    .flow-step.active {
      border-color: #0284c7;
      background: #f0f9ff;
    }

    .step-number {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #0284c7;
      color: #ffffff;
      font-size: 8pt;
      font-weight: 800;
      margin-bottom: 5px;
    }

    .step-title {
      font-weight: 700;
      font-size: 9pt;
      color: #0f172a;
      margin-bottom: 3px;
    }

    .step-desc {
      font-size: 8pt;
      color: #64748b;
      line-height: 1.35;
    }

    .flow-arrow {
      display: flex;
      align-items: center;
      color: #94a3b8;
      font-weight: 800;
      font-size: 12pt;
    }

    /* Grid for Hubs */
    .hub-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin: 10px 0;
    }

    .hub-card {
      border-radius: 8px;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      background: #f8fafc;
    }

    .hub-card.hub-1 { border-left: 4px solid #0284c7; }
    .hub-card.hub-2 { border-left: 4px solid #8b5cf6; }
    .hub-card.hub-3 { border-left: 4px solid #10b981; }
    .hub-card.hub-4 { border-left: 4px solid #f59e0b; }

    .hub-header {
      font-weight: 800;
      font-size: 10pt;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .hub-items {
      font-size: 8.5pt;
      color: #475569;
      line-height: 1.45;
      padding-left: 18px;
      margin: 0;
    }

    .hub-items li {
      margin-bottom: 3px;
    }

    /* Role Workflow Boxes */
    .role-box {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 12px;
      background: #ffffff;
      box-shadow: 0 1px 2px rgba(0,0,0,0.03);
    }

    .role-header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid #f1f5f9;
    }

    .role-title {
      font-size: 10.5pt;
      font-weight: 800;
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .steps-list {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-top: 8px;
    }

    .step-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 8px;
      font-size: 8pt;
    }

    .step-card strong {
      display: block;
      color: #0f172a;
      font-size: 8.5pt;
      margin-bottom: 3px;
    }

    /* State Machine Visual */
    .state-chain {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #0f172a;
      color: #ffffff;
      border-radius: 8px;
      padding: 10px 12px;
      margin: 10px 0;
    }

    .state-node {
      text-align: center;
      padding: 6px 9px;
      border-radius: 6px;
      background: #1e293b;
      border: 1px solid #334155;
      font-family: ui-monospace, monospace;
      font-size: 8pt;
      font-weight: 700;
    }

    .state-node.draft { border-color: #64748b; color: #cbd5e1; }
    .state-node.in-review { border-color: #f59e0b; color: #fbbf24; }
    .state-node.approved { border-color: #10b981; color: #34d399; }
    .state-node.published { border-color: #0284c7; color: #38bdf8; background: #082f49; }
    .state-arrow { color: #94a3b8; font-weight: 800; font-size: 11pt; }

    /* Tables */
    .table-responsive {
      width: 100%;
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5pt;
      margin: 8px 0;
      min-width: 500px;
    }

    th, td {
      border: 1px solid #e2e8f0;
      padding: 6px 9px;
      text-align: left;
    }

    th {
      background: #f1f5f9;
      font-weight: 700;
      color: #334155;
    }

    tr:nth-child(even) td {
      background: #f8fafc;
    }

    /* Shortcuts Grid */
    .shortcuts-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 8px 0;
    }

    /* Footer */
    .doc-footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 8px;
      margin-top: 14px;
      display: flex;
      justify-content: space-between;
      font-size: 7.5pt;
      color: #94a3b8;
    }
  </style>
</head>
<body>

  <!-- STICKY TOP RESPONSIVE ACTION BAR FOR WEB & MOBILE (HIDDEN ON PRINT) -->
  <div class="nav-top-bar no-print">
    <div class="nav-brand-row">
      <div class="nav-brand">
        <span>⚡ ForgeFlow</span>
        <span class="nav-brand-tag">v2026.4</span>
      </div>
      <div>
        <a href="ForgeFlow_User_Workflow_Guide.pdf" download class="btn-download-pdf">
          <span>📥 Download PDF (616 KB)</span>
        </a>
      </div>
    </div>
    <div class="nav-links-row">
      <a href="#pipeline" class="nav-pill">Architecture</a>
      <a href="#journey" class="nav-pill">User Journey</a>
      <a href="#role-owner" class="nav-pill">👑 Owner</a>
      <a href="#role-admin" class="nav-pill">⚙️ Admin</a>
      <a href="#role-author" class="nav-pill">✍️ Author</a>
      <a href="#role-reviewer" class="nav-pill">🛡️ Reviewer</a>
      <a href="#role-member" class="nav-pill">🤝 Member</a>
      <a href="#lifecycle" class="nav-pill">Lifecycle</a>
    </div>
  </div>

  <div class="app-screen-wrapper">

    <!-- PAGE 1: TITLE, ARCHITECTURE & END-TO-END WEB JOURNEY -->
    <div class="doc-header">
      <div class="doc-badge-row">
        <div>
          <span class="badge badge-primary">ForgeFlow Enterprise</span>
          <span class="badge badge-enterprise">Official User Playbook</span>
          <span class="badge badge-success">Production Ready</span>
        </div>
        <div>
          <span class="badge badge-purple">Responsive • All Screen Sizes</span>
        </div>
      </div>
      <h1 class="title">ForgeFlow: Web Architecture & Role Workflow Playbook</h1>
      <div class="subtitle">Complete visual operating guide for pre-login discovery, post-login execution, content lifecycles, and role-based standard operating procedures (SOP).</div>
      
      <div class="meta-grid">
        <div class="meta-item">
          <strong>Platform</strong>
          ForgeFlow AEO & SEO Engine
        </div>
        <div class="meta-item">
          <strong>Roles Supported</strong>
          Owner, Admin, Author, Reviewer, Member
        </div>
        <div class="meta-item">
          <strong>Target Industry</strong>
          Industrial OEM & Reliability
        </div>
        <div class="meta-item">
          <strong>Governance Standard</strong>
          PE Sign-Off & Closed-Loop QA
        </div>
      </div>
    </div>

    <h2 id="pipeline">1. Platform Architecture & Data Pipeline</h2>
    <p>ForgeFlow converts engineering specifications and 3D CAD assemblies into deterministic, schema-validated technical content that earns citations across AI Answer Engines (Google AI Overviews, Perplexity, ChatGPT) and drives high-ticket RFQ pipeline deals.</p>

    <div class="flow-container avoid-break">
      <div class="flow-step">
        <div class="step-number">1</div>
        <div class="step-title">Ingestion & CAD</div>
        <div class="step-desc">Extracts tolerances, metallurgy, & standards from STEP/CAD & OEM PDF specs.</div>
      </div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">
        <div class="step-number">2</div>
        <div class="step-title">Studio Synthesis</div>
        <div class="step-desc">Generates deterministic guides with MTBF impact & diagnostic workflows.</div>
      </div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">
        <div class="step-number">3</div>
        <div class="step-title">PE Governance</div>
        <div class="step-desc">Licensed PE reviews formulas, checks standards, & signs off via digital stamp.</div>
      </div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">
        <div class="step-number">4</div>
        <div class="step-title">AEO Schema Hub</div>
        <div class="step-desc">Injects nested JSON-LD schema (TechArticle, HowTo, DefinedTerm).</div>
      </div>
      <div class="flow-arrow">➔</div>
      <div class="flow-step">
        <div class="step-number">5</div>
        <div class="step-title">ERP & CRM Revenue</div>
        <div class="step-desc">Connects live SAP stock badges & routes high-ticket RFQs to CRM.</div>
      </div>
    </div>

    <h2 id="journey">2. End-to-End User Journey: Pre-Login to Post-Login</h2>

    <div class="avoid-break">
      <h3>Phase A: Pre-Login Discovery & Verification</h3>
      <div class="flow-container">
        <div class="flow-step">
          <div class="step-title">Public Landing & Simulator</div>
          <div class="step-desc">Interactive live search simulator tests Google vs. Perplexity vs. ChatGPT answers.</div>
        </div>
        <div class="flow-arrow">➔</div>
        <div class="flow-step">
          <div class="step-title">ROI Footprint Calculator</div>
          <div class="step-desc">Inputs published pages, searches, & deal size to project net-new RFQ pipeline.</div>
        </div>
        <div class="flow-arrow">➔</div>
        <div class="flow-step">
          <div class="step-title">Secure Registration</div>
          <div class="step-desc">Work email registration, 24-hr SHA-256 token verification, or Enterprise SAML SSO.</div>
        </div>
      </div>
    </div>

    <div class="avoid-break" style="margin-top: 14px;">
      <h3>Phase B: Post-Login Workspace Navigation (The 4 Functional Hubs)</h3>
      <div class="hub-grid">
        <div class="hub-card hub-1">
          <div class="hub-header">
            <span>1. Studio & Synthesis Core</span>
            <span class="badge badge-primary">Drafting</span>
          </div>
          <ul class="hub-items">
            <li><strong>Taxonomy Matrix:</strong> 7 verticals (Food, Steel, Automotive, HVAC, SCADA).</li>
            <li><strong>STEP CAD Extractor:</strong> Parses 3D CAD geometry into engineering tolerances.</li>
            <li><strong>Technical Whitepapers:</strong> Compiles guides into downloadable engineering PDFs.</li>
            <li><strong>AEO Prompt Tester:</strong> Simulates answer engine citation response.</li>
          </ul>
        </div>

        <div class="hub-card hub-2">
          <div class="hub-header">
            <span>2. Governance & Review Studio</span>
            <span class="badge badge-purple">PE QA</span>
          </div>
          <ul class="hub-items">
            <li><strong>QA Review Studio:</strong> Split-screen review with word count & fluff filters.</li>
            <li><strong>Mobile Review App:</strong> Fast-swipe review interface for PEs on phones/tablets.</li>
            <li><strong>Standards Fact-Checker:</strong> Validates ISO, ASME, ASTM, and DIN protocols.</li>
            <li><strong>Claim Guardrails:</strong> Pre-publish filters blocking unsupported claims.</li>
          </ul>
        </div>

        <div class="hub-card hub-3">
          <div class="hub-header">
            <span>3. Search & Distribution</span>
            <span class="badge badge-success">CMS</span>
          </div>
          <ul class="hub-items">
            <li><strong>AEO Schema Hub:</strong> Multi-entity JSON-LD generation with live validator.</li>
            <li><strong>Publishing Pipeline:</strong> Direct connectors to WordPress, Webflow, & HubSpot.</li>
            <li><strong>Competitor Displacer:</strong> Generates superior technical answers to steal citations.</li>
            <li><strong>Content Decay Alerts:</strong> Alerts when ranking or citation positions drop.</li>
          </ul>
        </div>

        <div class="hub-card hub-4">
          <div class="hub-header">
            <span>4. Operations & Revenue Router</span>
            <span class="badge badge-warning">Deals</span>
          </div>
          <ul class="hub-items">
            <li><strong>ERP Stock Router:</strong> Connects live SAP/NetSuite inventory to active pages.</li>
            <li><strong>CRM Pipeline ROI:</strong> Multi-touch attribution mapping articles to closed deals.</li>
            <li><strong>Client ROI Report:</strong> One-click executive PDF export for leadership & clients.</li>
            <li><strong>Developer API & SSO:</strong> Webhooks, REST API keys, and SCIM directory sync.</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="doc-footer">
      <span>ForgeFlow Enterprise Operating Manual • Confidential</span>
      <span>Page 1 of 3</span>
    </div>

    <!-- PAGE 2: ROLE-BASED WORKFLOWS -->
    <div class="page-break"></div>

    <div class="doc-header" style="margin-top: 18px;">
      <div class="doc-badge-row">
        <span class="badge badge-primary">SOP Section</span>
        <span class="badge badge-enterprise">Role-Based Standard Operating Procedures</span>
      </div>
      <h1 class="title" style="font-size: 16pt;">3. Role-Based Operating Workflows</h1>
      <div class="subtitle">Detailed visual workflows according to workspace permissions and job functions.</div>
    </div>

    <!-- ROLE 1: OWNER -->
    <div class="role-box avoid-break" id="role-owner">
      <div class="role-header-row">
        <div class="role-title">
          <span>👑 Role 1: Organization Owner & Executive (C-Suite, VP Growth, CMO)</span>
        </div>
        <span class="badge badge-primary">Role: OWNER</span>
      </div>
      <p style="font-size: 8.5pt;"><strong>Objective:</strong> High-level performance tracking, RFQ deal pipeline visibility, executive reporting, and compliance oversight.</p>
      
      <div class="steps-list">
        <div class="step-card">
          <strong>1. Mission Control</strong>
          Inspect active high-intent pages, total AEO citations, and pipeline value ($).
        </div>
        <div class="step-card">
          <strong>2. CRM Pipeline ROI</strong>
          Review closed deals in Salesforce/HubSpot attributed to technical articles.
        </div>
        <div class="step-card">
          <strong>3. Executive ROI PDF</strong>
          Generate one-click white-labeled ROI audit for investors or board review.
        </div>
        <div class="step-card">
          <strong>4. Invoicing & Quotas</strong>
          Approve monthly page capacity or issue NET-30 corporate purchase orders.
        </div>
      </div>
    </div>

    <!-- ROLE 2: ADMIN -->
    <div class="role-box avoid-break" id="role-admin">
      <div class="role-header-row">
        <div class="role-title">
          <span>⚙️ Role 2: Platform Lead & Technical Admin (Marketing Director, Tech Ops)</span>
        </div>
        <span class="badge badge-enterprise">Role: ADMIN</span>
      </div>
      <p style="font-size: 8.5pt;"><strong>Objective:</strong> Workspace management, CMS integrations, AI model COGS routing, and pre-publish guardrails.</p>
      
      <div class="steps-list">
        <div class="step-card">
          <strong>1. Team & SSO Sync</strong>
          Invite team members, assign RBAC roles, & configure SAML / SCIM provisioning.
        </div>
        <div class="step-card">
          <strong>2. CMS Webhooks</strong>
          Connect WordPress, Webflow, or HubSpot; configure Auto-Publish on Approved.
        </div>
        <div class="step-card">
          <strong>3. AI Router COGS</strong>
          Tune Tri-Model weights (Sonnet 3.7 / GPT-4o / Haiku) for optimal speed & cost.
        </div>
        <div class="step-card">
          <strong>4. Guardrails & Rules</strong>
          Establish banned fluff terms and enforce mandatory engineering disclosures.
        </div>
      </div>
    </div>

    <!-- ROLE 3: AUTHOR -->
    <div class="role-box avoid-break" id="role-author">
      <div class="role-header-row">
        <div class="role-title">
          <span>✍️ Role 3: Industrial Content Engineer (Technical Author, Application Engineer)</span>
        </div>
        <span class="badge badge-success">Role: AUTHOR</span>
      </div>
      <p style="font-size: 8.5pt;"><strong>Objective:</strong> Ingesting CAD/specs, deterministic synthesis, QA auto-patching, and submitting for expert PE sign-off.</p>
      
      <div class="steps-list">
        <div class="step-card">
          <strong>1. Spec & CAD Ingest</strong>
          Upload 3D STEP files or OEM manuals to extract tolerances and metallurgy.
        </div>
        <div class="step-card">
          <strong>2. Taxonomy Synthesis</strong>
          Select failure mode & standard; click Generate Technical Architecture.
        </div>
        <div class="step-card">
          <strong>3. Closed-Loop QA</strong>
          Review 12-point QA score; apply Auto-Patch Injection to fix flags instantly.
        </div>
        <div class="step-card">
          <strong>4. Submit to Reviewer</strong>
          Run A/B headline tests and assign draft to certified PE. Status becomes IN_REVIEW.
        </div>
      </div>
    </div>

    <!-- ROLE 4: REVIEWER -->
    <div class="role-box avoid-break" id="role-reviewer">
      <div class="role-header-row">
        <div class="role-title">
          <span>🛡️ Role 4: Subject Matter Expert & PE (Professional Engineer, Quality Lead)</span>
        </div>
        <span class="badge badge-purple">Role: REVIEWER</span>
      </div>
      <p style="font-size: 8.5pt;"><strong>Objective:</strong> Rigorous technical validation, standards compliance verification, and formal digital stamp approval.</p>
      
      <div class="steps-list">
        <div class="step-card">
          <strong>1. Open Review Queue</strong>
          Access assigned draft in Desktop QA Studio or Mobile Review Swipe App.
        </div>
        <div class="step-card">
          <strong>2. Check Fact Matrix</strong>
          Verify engineering equations, operating thresholds, and ISO/ASME citations.
        </div>
        <div class="step-card">
          <strong>3. Delta Section Regen</strong>
          Target and regenerate individual subsections without disturbing approved text.
        </div>
        <div class="step-card">
          <strong>4. PE Sign-Off</strong>
          Approve with verified credentials (attaches E-E-A-T schema) or request changes.
        </div>
      </div>
    </div>

    <!-- ROLE 5: MEMBER -->
    <div class="role-box avoid-break" id="role-member">
      <div class="role-header-row">
        <div class="role-title">
          <span>🤝 Role 5: Commercial, Sales & Channel Partner (Sales Engineer, Distributor)</span>
        </div>
        <span class="badge badge-warning">Role: MEMBER</span>
      </div>
      <p style="font-size: 8.5pt;"><strong>Objective:</strong> Inbound RFQ handling, checking real-time ERP inventory badges, and dealer content syndication.</p>
      
      <div class="steps-list">
        <div class="step-card">
          <strong>1. Inbound RFQ Review</strong>
          View incoming quote requests with equipment model & originating article.
        </div>
        <div class="step-card">
          <strong>2. Push to CRM</strong>
          One-click route qualified engineering leads into Salesforce or HubSpot CRM.
        </div>
        <div class="step-card">
          <strong>3. ERP Stock Badges</strong>
          Confirm live SAP/NetSuite stock availability displays on published pages.
        </div>
        <div class="step-card">
          <strong>4. Co-Op Syndication</strong>
          Export canonical-safe content packages to regional distribution networks.
        </div>
      </div>
    </div>

    <div class="doc-footer">
      <span>ForgeFlow Enterprise Operating Manual • Confidential</span>
      <span>Page 2 of 3</span>
    </div>

    <!-- PAGE 3: CONTENT LIFECYCLE & CHEAT SHEETS -->
    <div class="page-break"></div>

    <div class="doc-header" style="margin-top: 18px;">
      <div class="doc-badge-row">
        <span class="badge badge-primary">Governance Matrix</span>
        <span class="badge badge-enterprise">Content Lifecycle & Technical Reference</span>
      </div>
      <h1 class="title" style="font-size: 16pt;" id="lifecycle">4. Content Lifecycle State Machine & Reference</h1>
      <div class="subtitle">Deterministic progression states from initial authoring to live AEO indexing.</div>
    </div>

    <h2>Content Lifecycle State Machine</h2>
    <div class="state-chain avoid-break">
      <div class="state-node draft">DRAFT</div>
      <div class="state-arrow">➔</div>
      <div class="state-node in-review">IN_REVIEW</div>
      <div class="state-arrow">➔</div>
      <div class="state-node approved">APPROVED</div>
      <div class="state-arrow">➔</div>
      <div class="state-node published">PUBLISHED</div>
      <div class="state-arrow">➔</div>
      <div class="state-node draft">ARCHIVED</div>
    </div>

    <div class="table-responsive avoid-break">
      <table>
        <thead>
          <tr>
            <th style="width: 18%;">Lifecycle State</th>
            <th style="width: 25%;">Permitted User Roles</th>
            <th style="width: 32%;">Allowed Actions</th>
            <th style="width: 25%;">System Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>DRAFT</strong></td>
            <td>Owner, Admin, Author</td>
            <td>CAD extraction, draft synthesis, auto-patch fixes, headline tests.</td>
            <td>Private to workspace; no public schema.</td>
          </tr>
          <tr>
            <td><strong>IN_REVIEW</strong></td>
            <td>Owner, Admin, Reviewer</td>
            <td>Fact-check formulas, section delta regeneration, request changes.</td>
            <td>Locked for author edits; audit trail logged.</td>
          </tr>
          <tr>
            <td><strong>CHANGES_REQUESTED</strong></td>
            <td>Author, Reviewer, Admin</td>
            <td>Author remediates reviewer comments, re-runs QA, and re-submits.</td>
            <td>Returned to author queue.</td>
          </tr>
          <tr>
            <td><strong>APPROVED</strong></td>
            <td>Owner, Admin</td>
            <td>Trigger immediate CMS publish or queue for scheduled release.</td>
            <td>Full JSON-LD attached with PE credentials.</td>
          </tr>
          <tr>
            <td><strong>PUBLISHED</strong></td>
            <td>All Roles (Read-Only)</td>
            <td>Monitor GSC clicks, AI citations, live ERP stock, and RFQ conversions.</td>
            <td>Live on website; crawled by search & AI engines.</td>
          </tr>
          <tr>
            <td><strong>ARCHIVED</strong></td>
            <td>Owner, Admin</td>
            <td>Retire obsolete equipment guides or restore to draft for full refresh.</td>
            <td>Propagates 301 redirect or 410 gone to CMS.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2>5. Command Palette Cheat Sheet (Instant Navigation)</h2>
    <p>Press <strong>Ctrl + K</strong> (Windows) or <strong>Cmd + K</strong> (Mac) from any screen to instantly jump across modules:</p>
    
    <div class="shortcuts-grid avoid-break">
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px; font-size: 8pt;">
        <strong>Ctrl+K ➔ Mission</strong>
        <div style="color: #64748b;">Jump to Mission Control</div>
      </div>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px; font-size: 8pt;">
        <strong>Ctrl+K ➔ CAD</strong>
        <div style="color: #64748b;">Open STEP CAD Extractor</div>
      </div>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px; font-size: 8pt;">
        <strong>Ctrl+K ➔ Review</strong>
        <div style="color: #64748b;">Open QA Review Studio</div>
      </div>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px; font-size: 8pt;">
        <strong>Ctrl+K ➔ Schema</strong>
        <div style="color: #64748b;">Open AEO JSON-LD Hub</div>
      </div>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px; font-size: 8pt;">
        <strong>Ctrl+K ➔ ROI</strong>
        <div style="color: #64748b;">Generate Executive PDF</div>
      </div>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px; font-size: 8pt;">
        <strong>Ctrl+K ➔ Pipeline</strong>
        <div style="color: #64748b;">Open Publishing Pipeline</div>
      </div>
    </div>

    <h2>6. Rules for Securing Primary AEO Citations (AI Engine Optimization)</h2>
    <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px; font-size: 8.5pt; color: #166534;" class="avoid-break">
      <ul style="margin: 0; padding-left: 18px; line-height: 1.5;">
        <li><strong>Mandatory Diagnostic Q&A:</strong> Generative models (Perplexity, ChatGPT, Gemini) prioritize direct problem-solving query answers with root-cause explanations.</li>
        <li><strong>Concrete Engineering Tolerances:</strong> Generic advice is ignored. Specify exact values (e.g., <em>“maintain ISO VG 220 oil at 12–15 µm film thickness at 75°C”</em>).</li>
        <li><strong>Nested Entity JSON-LD:</strong> Ensure <code>TechArticle</code>, <code>DefinedTerm</code>, and <code>HowTo</code> schemas are injected with direct links to ISO/ASME standards.</li>
        <li><strong>Verified E-E-A-T Author Sign-Off:</strong> Attach accredited Professional Engineer (PE) credentials to establish verifiable authority.</li>
      </ul>
    </div>

    <div class="doc-footer">
      <span>ForgeFlow Enterprise Operating Manual • Confidential</span>
      <span>Page 3 of 3</span>
    </div>

  </div>

</body>
</html>
`;

// Paths
const rootDir = path.resolve(__dirname, '..');
const htmlPath = path.join(rootDir, 'ForgeFlow_User_Workflow_Guide.html');
const outputPdfRoot = path.join(rootDir, 'ForgeFlow_User_Workflow_Guide.pdf');
const outputPdfPublic = path.join(rootDir, 'public', 'ForgeFlow_User_Workflow_Guide.pdf');
const outputHtmlPublic = path.join(rootDir, 'public', 'ForgeFlow_User_Workflow_Guide.html');

fs.writeFileSync(htmlPath, htmlContent, 'utf8');
fs.writeFileSync(outputHtmlPublic, htmlContent, 'utf8');
console.log('Saved responsive HTML to root and public directories!');

const edgePaths = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
];

let browserExe = null;
for (const p of edgePaths) {
  if (fs.existsSync(p)) {
    browserExe = p;
    break;
  }
}

if (!browserExe) {
  console.error('No suitable browser found for PDF generation.');
  process.exit(1);
}

const tempDir = path.join(require('os').tmpdir(), 'edge_workflow_pdf_' + Date.now());
fs.mkdirSync(tempDir, { recursive: true });

console.log('Browser binary selected:', browserExe);
console.log('Rendering visual PDF to:', outputPdfRoot);

const cmd = '"' + browserExe + '" --headless=new --user-data-dir="' + tempDir + '" --no-sandbox --disable-gpu --no-pdf-header-footer --print-to-pdf="' + outputPdfRoot + '" "file:///' + htmlPath.replace(/\\/g, '/') + '"';

try {
  execSync(cmd, { stdio: 'inherit' });
  console.log('Visual PDF rendered successfully in root directory!');

  // Copy to public directory so it can be served/downloaded via URL
  fs.copyFileSync(outputPdfRoot, outputPdfPublic);
  console.log('Copied downloadable PDF to public folder:', outputPdfPublic);

  const stats = fs.statSync(outputPdfRoot);
  console.log('PDF Generated File Size:', stats.size, 'bytes');
} catch (e) {
  console.error('PDF Generation failed:', e.message);
  process.exit(1);
} finally {
  try {
    fs.rmSync(tempDir, { recursive: true, force: true });
  } catch {}
}
