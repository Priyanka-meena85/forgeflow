# ForgeFlow (ForgeGlow) Enterprise Operating Guide & User Workflow Playbook

> **Document Type:** Production User Manual, Visual Architecture & Multi-Role Workflow Specification  
> **Target Audience:** All Workspace Users (Owners, Administrators, Content Authors, Expert Reviewers, and General Members)  
> **Platform Version:** ForgeFlow 2026.4 (Industrial SEO & AEO Content Engine)  
> **Downloadable PDF:** [ForgeFlow_User_Workflow_Guide.pdf](file:///d:/New%20folder%20(4)/industrial-seo-saas/ForgeFlow_User_Workflow_Guide.pdf)  
> **Web URL (When Dev Server is running):** [http://localhost:3000/ForgeFlow_User_Workflow_Guide.pdf](http://localhost:3000/ForgeFlow_User_Workflow_Guide.pdf)  
> **Interactive Visual HTML:** [ForgeFlow_User_Workflow_Guide.html](file:///d:/New%20folder%20(4)/industrial-seo-saas/ForgeFlow_User_Workflow_Guide.html)

---

## 1. Executive Summary & Platform Foundation

### 1.1 What is ForgeFlow (ForgeGlow)?
ForgeFlow is an enterprise B2B SaaS platform engineered specifically for **industrial equipment manufacturers, automation providers, and reliability engineering enterprises**. Unlike generic consumer content generators, ForgeFlow operates on a deterministic, schema-validated engineering content model designed to capture high-value industrial queries across both traditional search engines (Google Search Console) and generative **Answer Engines (Google AI Overviews, Perplexity, ChatGPT, and Claude)**.

### 1.2 Core Architectural Principles
1. **Deterministic Accuracy Over Hallucination:** Content is generated from ingested OEM CAD/STEP files, equipment spec sheets, and official engineering standards (e.g., ISO, ASME, ASHRAE, ASTM, DIN, 3-A Sanitary).
2. **Closed-Loop QA & Governance:** Every generated asset must pass through an automated 12-point industrial compliance audit, claim guardrail checks, and human Subject Matter Expert (Professional Engineer / PE) sign-off.
3. **Structured AEO Protocols:** Automatic injection of nested JSON-LD schema (`TechArticle`, `HowTo`, `DefinedTerm`, `FAQPage`, and `Product`) to guarantee citation visibility in generative AI answer summaries.
4. **Direct Revenue & RFQ Linkage:** Every technical article directly integrates with live ERP stock routers (SAP, NetSuite, Epicor) and captures Request-for-Quote (RFQ) pipeline metrics tracked back into CRM platforms (Salesforce, HubSpot).

```
   ┌────────────────────────────────────────────────────────────────────────┐
   │                          FORGEFLOW ENGINE                              │
   │                                                                        │
   │   [OEM Spec Sheets]       [STEP / CAD Files]       [Industry Standards]│
   │           │                       │                         │          │
   │           └───────────────────────┼─────────────────────────┘          │
   │                                   ▼                                    │
   │                  ┌─────────────────────────────────┐                   │
   │                  │  Studio & Synthesis Core        │                   │
   │                  │  (Deterministic Generation)     │                   │
   │                  └────────────────┬────────────────┘                   │
   │                                   ▼                                    │
   │                  ┌─────────────────────────────────┐                   │
   │                  │  Governance & Closed-Loop QA    │                   │
   │                  │  (PE Review & Standards Audit)  │                   │
   │                  └────────────────┬────────────────┘                   │
   │                                   ▼                                    │
   │                  ┌─────────────────────────────────┐                   │
   │                  │  AEO Schema & CMS Distribution  │                   │
   │                  │  (Webflow, WordPress, Hubspot)  │                   │
   │                  └────────────────┬────────────────┘                   │
   │                                   ▼                                    │
   │                  ┌─────────────────────────────────┐                   │
   │                  │  Operations & Pipeline Revenue  │                   │
   │                  │  (ERP Stock + CRM RFQ Tracking) │                   │
   │                  └─────────────────────────────────┘                   │
   └────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Platform Access & Authentication Lifecycle

### 2.1 Public & Pre-Login Discovery
Before authenticating, prospective users and enterprise evaluators interact with ForgeFlow's public portal:
- **Hero & Live AI Answer Engine Simulator:** Interactive simulation of how industrial queries (e.g., *“How to prevent commercial RTU compressor flooded starts during ambient temperature drops?”*) are answered by Google AI Overviews vs. Perplexity vs. ChatGPT, demonstrating how ForgeFlow content secures top citations.
- **Interactive Footprint & ROI Calculator:** Allows plant managers and marketing directors to input published page counts, monthly target searches, click-through rates (CTR), lead conversion percentages, and Average Contract Value (ACV) to forecast net new RFQ pipeline revenue.
- **Enterprise Demo & Sales Consultation:** Self-serve booking gateway routing enterprise inquiries directly to technical solutions architects.

### 2.2 Account Creation & Registration
1. Navigate to `/auth/register` (or trigger the modal from the landing navigation).
2. Input **Work Email** (disposable domains are blocked to preserve enterprise security), **Full Name**, **Company/Organization Name**, and a **Secure Password** (minimum 8 characters with alphanumeric complexity).
3. Upon submission:
   - ForgeFlow creates an `Organization` workspace and assigns the initial registrant the `OWNER` role.
   - An enterprise verification token (cryptographic SHA-256 hash) is generated with a 24-hour expiration window.
   - An email is dispatched via Resend (or in offline development environments, printed directly to the secure terminal output).
4. Click the verification link (`/verify-email?token=...`) to activate the tenant.

### 2.3 Enterprise Single Sign-On (SSO / SAML 2.0)
For organizations on Fleet or Enterprise plans:
- Users log in via company Okta, Microsoft Entra ID (Azure AD), or Google Workspace identities.
- Administrators configure SAML XML metadata, ACS endpoints, and entity IDs within the **Enterprise SSO** tab.
- Automated Just-in-Time (JIT) provisioning and SCIM 2.0 user deprovisioning ensure instant, secure team access.

---

## 3. Post-Login Workspace Navigation & Core Engine Modules

Once authenticated, the user enters **ForgeFlow Workspace Mission Control**. The application organizes its comprehensive toolkit into four logical operational sections:

```
  ┌────────────────────────────────────────────────────────────────────────────┐
  │                         FORGEFLOW WORKSPACE                                │
  ├────────────────────────────────────────────────────────────────────────────┤
  │ 1. STUDIO & SYNTHESIS        │ 2. GOVERNANCE & REVIEW                      │
  │  • Mission Control Overview  │  • QA Review Studio (Split-View)            │
  │  • Taxonomy Matrix           │  • Mobile Review Swipe App                  │
  │  • Taxonomy Expander         │  • Section Regenerator Studio               │
  │  • STEP CAD Extractor        │  • Standards Fact-Checker                   │
  │  • Engineering Whitepapers   │  • Pre-Publish Claim Guardrails             │
  │  • Programmatic Matrix       │  • Regional Languages Studio                │
  │  • Brand Voice Knowledgebase │  • Risk & Compliance Audit                  │
  │  • AEO Prompt Simulator      │                                             │
  │  • A/B Headline Tester       │                                             │
  ├──────────────────────────────┼─────────────────────────────────────────────┤
  │ 3. SEARCH & DISTRIBUTION     │ 4. OPERATIONS & REVENUE                     │
  │  • AEO Schema Hub (JSON-LD)  │  • ERP Stock Router (Live Badges)           │
  │  • Publishing Pipeline (CMS) │  • CRM Pipeline ROI & Attribution           │
  │  • Scheduled Queue           │  • Lead Attribution & RFQ Gateway           │
  │  • Competitor Displacer      │  • Client Executive ROI Report              │
  │  • Competitor URL Gaps       │  • 3D CAD Exploded View Inspector           │
  │  • GSC Live Performance      │  • Global Standards Converter (ISO/DIN)     │
  │  • Ahrefs / SEMrush Sync     │  • Buyer Intent (Reverse-IP)                │
  │  • AI Share of Voice (GEO)   │  • Distributor Syndication & Co-Op MDF      │
  │  • Internal Linking Studio   │  • Developer API & Webhooks                 │
  │  • Content Decay Alerts      │  • Workspace Settings & Team RBAC           │
  └──────────────────────────────┴─────────────────────────────────────────────┘
```

---

## 4. Role-Based Workflows & Standard Operating Procedures (SOP)

ForgeFlow implements strict **Role-Based Access Control (RBAC)** across five distinct roles:
1. `OWNER` (Organization Founder, C-Suite, VP Growth)
2. `ADMIN` (Director of Digital Marketing, Technical Operations Lead)
3. `AUTHOR` (Industrial Content Engineer, Technical Copywriter, Application Engineer)
4. `REVIEWER` (Subject Matter Expert, Professional Engineer - PE, Compliance Officer)
5. `MEMBER` (Sales Engineer, Channel Partner, Distributor Representative)

---

### WORKFLOW 1: The Executive / Organization Owner (`OWNER`)
**Primary Objectives:** Strategic revenue visibility, quota oversight, ROI generation, enterprise governance, and compliance.

```
 [Log in to Mission Control] ──▶ [Review High-Ticket RFQ Pipeline & ACV Deals]
             │
             ├──▶ [Generate Client / Board ROI Report (PDF)]
             │
             ├──▶ [Audit Enterprise Quota & Token Consumptions]
             │
             └──▶ [Verify SSO / SCIM Security & Organization Rules]
```

#### Step-by-Step Operating Procedure:
1. **Morning KPI Review in Mission Control:**
   - Log into the dashboard at `/dashboard`.
   - Inspect top-level cards: **Total High-Intent Pages Active**, **AEO Answer Engine Citations**, **Tracked Pipeline Value ($)**, and **Verified RFQ Leads**.
   - Check the **AEO Citation Share of Voice** chart to ensure your brand maintains primary citations in Google AI Overviews and Perplexity against rival OEMs.
2. **Reviewing Pipeline ROI & CRM Attribution:**
   - Navigate to **Operations & Revenue ➔ CRM Pipeline ROI**.
   - Filter attribution by pipeline stage (Lead Generated, Technical Validation, RFQ Submitted, Deal Won).
   - Review closed-loop attribution connecting specific technical articles (e.g., *“Eliminating CIP Unplanned Downtime in Sanitary Rotary Lobe Pumps”*) to multi-thousand-dollar equipment contracts.
3. **Exporting Executive Board & Investor Reports:**
   - Click **Client ROI Report** or open the **Executive Audit Report Modal** (`Cmd/Ctrl + K` ➔ *Executive Audit*).
   - Generate a white-labeled, audit-ready PDF compiling SEO growth, AEO citation indices, RFQ velocity, and cost savings vs. traditional agency retainers.
4. **Subscription & Enterprise Quota Oversight:**
   - Access **Operations & Revenue ➔ Billing & Quotas**.
   - Monitor monthly page generation limits (e.g., 50/100/500 pages used).
   - If nearing capacity, trigger self-serve tier upgrades or generate enterprise purchase orders (`NET_30` invoice requests) via the **Enterprise Invoicing Manager**.

---

### WORKFLOW 2: The Technical Operations & Platform Lead (`ADMIN`)
**Primary Objectives:** System configurations, CMS integrations, team onboarding, AI routing optimization, and brand governance.

```
 [Workspace Setup] ──▶ [Configure CMS & Webhooks (WordPress/Webflow)]
          │
          ├──▶ [Invite Team Members & Set Roles (SAML / SCIM / Email)]
          │
          ├──▶ [Configure AI Router COGS (Sonnet 3.7 / GPT-4o / Haiku)]
          │
          └──▶ [Establish Pre-Publish Claim Guardrails & Brand Knowledgebase]
```

#### Step-by-Step Operating Procedure:
1. **Team Provisioning & RBAC Onboarding:**
   - Navigate to **Operations & Revenue ➔ Workspace & Rules ➔ Team Management**.
   - Click **Invite Team Member**, enter work email, and select exact role (`ADMIN`, `AUTHOR`, `REVIEWER`, or `MEMBER`).
   - For enterprise directory sync, open **Enterprise SSO** and **Enterprise SCIM Provisioning** to enable automated user lifecycle management.
2. **Connecting Publishing Destinations (CMS):**
   - Navigate to **Search & Distribution ➔ Publishing Pipeline ➔ Integrations**.
   - Connect target CMS endpoints: **WordPress** (via REST API + Application Passwords), **Webflow** (API Key + Collection ID), or **HubSpot CMS**.
   - Configure **Auto-Publish on Approved**: when enabled, any draft that receives final PE sign-off automatically deploys to production with structured schema attached.
3. **Optimizing AI Router COGS & Model Tiers:**
   - Navigate to **Operations & Revenue ➔ AI COGS & Router**.
   - ForgeFlow utilizes a Tri-Model architecture:
     - *Tier 1 (Complex Engineering & CAD Analysis):* Claude 3.7 Sonnet / GPT-4o.
     - *Tier 2 (Structured Draft Synthesis):* Claude 3.5 Sonnet / Gemini 1.5 Pro.
     - *Tier 3 (Schema Extraction & Meta Formatting):* Claude 3.5 Haiku / GPT-4o-mini.
   - Adjust model routing weights to maintain maximum technical rigor while optimizing per-page generation cost.
4. **Setting Pre-Publish Claim Guardrails & Brand Voice:**
   - Open **Governance & Review ➔ Claim Guardrails**.
   - Define banned words (e.g., "game-changing", "revolutionary", "best-in-class") and enforce required engineering disclosures (e.g., "MTBF ratings calculated in accordance with MIL-HDBK-217F").
   - Populate the **Brand Voice Knowledgebase** with authorized OEM operating manuals, warranty caveats, and terminology glossaries.

---

### WORKFLOW 3: The Industrial Content Engineer (`AUTHOR`)
**Primary Objectives:** Synthesizing engineering-grade technical content, ingesting CAD/spec sheets, generating programmatic matrices, and perfecting schema.

```
 [Ingest Spec / STEP CAD] ──▶ [Select Taxonomy & Failure Mode]
             │
             ├──▶ [Generate Deterministic Content Draft]
             │
             ├──▶ [Inspect QA Scorecard & Run Auto-Patch Fixes]
             │
             └──▶ [Submit for Subject Matter Expert (PE) Review]
```

#### Step-by-Step Operating Procedure:
1. **Selecting Industrial Vertical & Failure Modes:**
   - Navigate to **Studio & Synthesis ➔ Taxonomy Matrix**.
   - Choose from pre-configured industrial sectors (Food & Beverage Sanitary, Steel & Continuous Casting, Automotive Stamping, Industrial HVAC & Chillers, SCADA & Automation, Oil & Gas Downhole, CNC Precision).
   - Alternatively, open **Taxonomy Expander** to automatically generate specialized sub-niches (e.g., *Cryogenic Liquid Hydrogen Transfer Valves*).
2. **Ingesting Technical Specs & 3D STEP CAD Files:**
   - To build 100% accurate technical breakdowns, open **Studio & Synthesis ➔ STEP CAD Extractor**.
   - Upload STEP (`.stp`, `.step`) or OEM spec PDF files.
   - The engine parses geometric tolerances, material specifications (e.g., 316L Stainless Steel, PEEK seat seals), pressure ratings (ANSI Class 600), and exploded component hierarchies, converting them directly into validated structured text.
3. **Executing Draft Generation:**
   - Configure the article generation parameters:
     - **Primary Keyword:** e.g., *"Preventing Cavitation in High-Viscosity Food Slurry Pumps"*
     - **Target Equipment:** Sanitary Rotary Lobe Pump
     - **Standard:** 3-A Sanitary Standard 02-12 / EHEDG Document 8
     - **Target Audience:** Plant Reliability Engineer / Maintenance Superintendent
   - Click **Generate Technical Architecture**.
   - The engine synthesizes:
     - Executive Problem Overview & Root Cause Analysis (with MTBF/OEE impacts).
     - Component Breakdown & Tolerance Specifications.
     - Step-by-Step Diagnostic & Maintenance Protocol.
     - Engineering Standards Cross-Reference.
     - High-Intent B2B FAQ section designed for direct Answer Engine extraction.
4. **Closed-Loop QA & Deterministic Auto-Patching:**
   - Switch to **Governance & Review ➔ QA Review Studio**.
   - Check the live QA score: word count threshold (min. 1,800 words), zero-fluff filter rating, technical link density, and citation allowlist checks.
   - If QA flags appear (e.g., missing specific standard citations or sub-optimal reading level), click **Apply Auto-Patch Injection** to resolve all defects automatically with zero manual editing friction.
5. **A/B Headline Testing & Prompt Verification:**
   - Open **A/B Headlines** to test high-CTR, engineering-accurate titles.
   - Open **AEO Prompt Tester** to simulate how Perplexity and Google Gemini interpret the new draft against current competitor articles.
6. **Assigning & Submitting to Reviewer:**
   - Select the verified Professional Engineer from the reviewer dropdown.
   - Click **Submit Draft for Expert Peer Review**. Status transitions from `DRAFT` to `IN_REVIEW`.

---

### WORKFLOW 4: The Subject Matter Expert & Professional Engineer (`REVIEWER`)
**Primary Objectives:** Technical fact-checking, tolerance validation, safety & compliance endorsement, and formal approval.

```
 [Notification: Draft Pending Review] ──▶ [Open QA Review Studio / Mobile App]
                 │
                 ├──▶ [Audit Engineering Claims & Tolerances]
                 │
                 ├──▶ [Verify Standards (ISO / ASME / ASTM / 3-A)]
                 │
                 └──▶ [Approve with PE Digital Stamp OR Request Revisions]
```

#### Step-by-Step Operating Procedure:
1. **Accessing the Review Queue:**
   - The reviewer receives an instant Slack or email alert when a draft is assigned.
   - On Desktop: Open **Governance & Review ➔ QA Review Studio**.
   - On Mobile: Open **Governance & Review ➔ Mobile Review App** (optimized for tablets and smartphones with quick-swipe cards).
2. **Reviewing in Split-View Studio:**
   - The left pane displays the synthesized technical guide; the right pane displays the active **Engineering Fact-Checking Matrix**.
   - Verify specific claims against the **Standards Fact-Checker**:
     - Are torque ratings and thermal expansion formulas accurate?
     - Are regulatory standards cited up to date (e.g., ISO 9001:2015, ASME B31.3)?
     - Are safety cautions clearly delineated for high-pressure or high-voltage operations?
3. **Section-Level Delta Revisions:**
   - If a specific subsection requires refinement (e.g., the hydraulic schematic explanation), the reviewer can select the section and open **Section Regenerator Studio**.
   - Add prompt instruction: *"Ensure mention of differential pressure across 25-micron duplex filters"* and click **Regenerate Section Only**. Only that section updates, leaving the remainder of the approved content untouched.
4. **Final Sign-Off & Status Transition:**
   - If changes are needed: Select **Request Changes**, add mandatory revision notes, and return to the author. Status changes to `CHANGES_REQUESTED`.
   - If verified: Complete the **Verification Checklist** (Credentials Verified, Equations Checked, Standards Compliant), add reviewer notes, and click **Approve & Sign Off**.
   - The draft transitions to `APPROVED`, attaching the reviewer’s public credentials (Name, PE License / Job Title, LinkedIn, and Years of Experience) as E-E-A-T metadata in the article schema.

---

### WORKFLOW 5: Commercial, Sales & Channel Member (`MEMBER`)
**Primary Objectives:** Lead monitoring, inventory synchronizations, dealer syndication, and sales enablement.

```
 [Access Mission Control] ──▶ [Inspect RFQ Inbound Leads & Lead Attribution]
            │
            ├──▶ [Verify Real-Time ERP Stock Badges on Active Articles]
            │
            └──▶ [Distribute Syndicated Content to Regional Dealers]
```

#### Step-by-Step Operating Procedure:
1. **Reviewing Inbound RFQs:**
   - Navigate to **Operations & Revenue ➔ Lead Attribution & RFQ Gateway**.
   - View newly submitted engineering quote requests: Equipment model, customer company, designated plant location, and the exact article that originated the inquiry.
   - One-click push lead data into Salesforce or HubSpot CRM for sales follow-up.
2. **Monitoring Live ERP Stock Availability:**
   - Navigate to **Operations & Revenue ➔ ERP Stock Router**.
   - Verify that published articles display active stock status badges (e.g., *"3 Units In Stock - Ships in 48h from Chicago Distribution Center"* vs. *"Custom Build - 6 Week Lead Time"*).
   - This prevents customer friction by ensuring technical buyers know component lead times before initiating procurement.
3. **Distributor Co-Marketing & MDF Syndication:**
   - Access **Operations & Revenue ➔ Distributor Co-Marketing**.
   - Provide regional distributors and authorized dealers with syndicated, canonical-protected copies of technical guides localized to their territory.

---

## 5. End-to-End Content Lifecycle State Machine

ForgeFlow manages content transitions deterministically across six strict lifecycle states:

```
  ┌─────────┐       Author Generates       ┌───────────┐
  │  DRAFT  │ ───────────────────────────▶ │ IN_REVIEW │
  └─────────┘                              └─────┬─────┘
       ▲                                         │
       │               PE Rejects /              │ PE Approves & Signs
       │             Changes Requested           │
       └─────────────────────────────────────────┼──────────────┐
                                                 │              │
                                                 ▼              ▼
                                           ┌───────────┐  ┌───────────────────┐
                                           │ APPROVED  │  │ CHANGES_REQUESTED │
                                           └─────┬─────┘  └───────────────────┘
                                                 │
                                 CMS Publish /   │ Scheduled Queue Trigger
                                                 ▼
                                           ┌───────────┐
                                           │ PUBLISHED │
                                           └─────┬─────┘
                                                 │
                               Decay Threshold / │ Manual Retirement
                                                 ▼
                                           ┌───────────┐
                                           │ ARCHIVED  │
                                           └───────────┘
```

| State | Permitted Roles | Actions Allowed | Schema & Public Status |
|---|---|---|---|
| **DRAFT** | `OWNER`, `ADMIN`, `AUTHOR` | Edit sections, upload specs, run auto-patch, regenerate sections. | Private to workspace; no public schema. |
| **IN_REVIEW** | `OWNER`, `ADMIN`, `REVIEWER` | Inspect claims, run standards fact-check, request changes, sign off. | Locked for author edits; review audit logging active. |
| **CHANGES_REQUESTED**| `AUTHOR`, `ADMIN`, `REVIEWER` | Author updates flagged issues, re-runs QA audit, and re-submits. | Private to workspace. |
| **APPROVED** | `OWNER`, `ADMIN` | Trigger immediate CMS publish, assign scheduled queue date. | Finalized JSON-LD schema generated; PE signature attached. |
| **PUBLISHED** | All Roles (Read-Only) | Track GSC rankings, AEO citations, RFQ conversions, ERP stock badges. | Live on customer website; indexed by search and AI engines. |
| **ARCHIVED** | `OWNER`, `ADMIN` | Restore to draft for major re-write or permanently unpublish. | 301 redirect or 410 gone status propagated to CMS. |

---

## 6. Comprehensive Feature Directory & Keyboard Shortcuts

### 6.1 Power Navigation & Keyboard Shortcuts
ForgeFlow features an instant Command Palette to navigate across all 40+ modules without menu scrolling:
- **`Cmd + K` (Mac) / `Ctrl + K` (Windows):** Open Command Palette.
  - Type `Mission` ➔ Jump to Mission Control.
  - Type `CAD` ➔ Open STEP CAD Extractor or 3D CAD Inspector.
  - Type `Review` ➔ Launch QA Review Studio.
  - Type `Schema` ➔ Open AEO Schema Hub.
  - Type `ROI` ➔ Generate Executive ROI Report.
- **`Esc`:** Close any active modal or search palette.

### 6.2 Key Component Reference Matrix

| Feature Module | Core Functionality | Primary User Role |
|---|---|---|
| **Mission Control** | High-level KPI dashboard, active drafts, AEO citation tracker | All Roles |
| **Taxonomy Matrix** | 7 core verticals with pre-seeded equipment, standards, and failure modes | `AUTHOR`, `ADMIN` |
| **STEP CAD Extractor** | Parses 3D STEP assemblies into engineering parts lists and tolerances | `AUTHOR` |
| **QA Review Studio** | Split-screen desktop review environment with closed-loop QA checks | `REVIEWER`, `AUTHOR` |
| **Mobile Review App** | Fast, touch-friendly swipe review interface for engineers on the go | `REVIEWER` |
| **AEO Schema Hub** | Multi-entity JSON-LD generator with live validation | `ADMIN`, `AUTHOR` |
| **Publishing Pipeline** | Direct push integration for WordPress, Webflow, and HubSpot | `ADMIN`, `OWNER` |
| **Competitor Displacer** | Analyzes rival URLs and generates superior, schema-heavy replacements | `AUTHOR`, `ADMIN` |
| **ERP Stock Router** | Connects live parts inventory to technical documentation | `ADMIN`, `MEMBER` |
| **CRM Pipeline ROI** | Tracks high-ticket deals influenced by specific technical articles | `OWNER`, `ADMIN` |
| **Engineering Whitepapers** | Converts online technical guides into branded PDF whitepapers | `AUTHOR`, `MEMBER` |
| **Team & Rules Manager** | Manages RBAC memberships, cryptographic invitations, and audit logs | `OWNER`, `ADMIN` |

---

## 7. Best Practices for Maximizing Answer Engine (AEO) Citations

To guarantee your equipment documentation is cited in Google AI Overviews, Perplexity, and ChatGPT:
1. **Never Skip the Diagnostic Q&A Section:** Answer engines prioritize explicit question-and-answer pairs that solve immediate troubleshooting problems (e.g., *"What is the permissible vibration threshold for ANSI Class IV blowers?"*).
2. **Embed Precise Numerical Tolerances:** Generic advice (*"ensure adequate lubrication"*) is discarded by AI crawlers. Specific parameters (*"maintain ISO VG 220 synthetic gear oil at a film thickness of 12–15 microns at 75°C"*) receive instant citation priority.
3. **Always Attach Verified Expert (E-E-A-T) Schemas:** Ensure every published page includes a certified `reviewedBy` entity pointing to a licensed Professional Engineer or senior application specialist.
4. **Maintain Freshness with Content Decay Alerts:** Monitor the **Content Decay Alerts** tab monthly. Any page experiencing citation decline can be refreshed in 60 seconds using the **Section Regenerator Studio**.

---

*Document compiled and maintained by the ForgeFlow Technical Documentation Team.*  
*For questions, API documentation, or enterprise support, consult the in-app Developer API Portal or contact support@forgeflow.io.*
