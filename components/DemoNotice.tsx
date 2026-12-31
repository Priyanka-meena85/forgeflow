/** Says plainly when a section is not working on the customer's own data. Keep this honest. */

const DEMO: Record<string, string> = {
  "Taxonomy Expander": "The topic list is a fixed example and nothing is added to your library.",
  "Programmatic Matrix": "Pages and search volumes are examples. Deploying a batch creates nothing.",
  "A/B Headlines": "Test results are invented examples. Promoting a winner changes nothing.",
  "Mobile Review App": "This queue is an example. Approving or rejecting here saves nothing; use QA Review Studio.",
  "Section Regenerator": "Rewrites are canned text and are not saved.",
  "Regional Languages": "Translations are templates, not real translation.",
  "Scheduled Queue": "Nothing here is scheduled or published, and changes are lost on reload.",
  "Competitor Displacer": "Competitor gaps are fixed examples and no draft is created.",
  "Competitor URL Gaps": "The address is not visited. Results are examples.",
  "GSC Performance": "Not connected to Google Search Console. All figures are examples.",
  "Ahrefs & SEMrush": "Not connected to either service. Any key is accepted and keywords are examples.",
  "AI Share of Voice": "Shares are examples. No AI engine is queried.",
  "Internal Linking": "Link suggestions are examples and no page is changed.",
  "Content Decay Alerts": "Alerts are examples and refreshing changes nothing.",
  "ERP Stock Router": "Not connected to an ERP. Stock levels are examples and quote requests are not sent.",
  "CRM Pipeline ROI": "Not connected to Salesforce or HubSpot. Deals are examples.",
  "Lead Attribution": "Leads and pipeline values are examples. Real enquiries are under Industrial Analytics.",
  "Client ROI Report": "The client, traffic and revenue figures are invented. Do not send this report to a customer.",
  "3D CAD Inspector": "This assembly is a fixed example, not your CAD file.",
  "Buyer Intent": "Visitors, people and email addresses are invented. Do not contact them.",
  "Distributor Co-Marketing": "Distributors and domains are examples. Nothing is dispatched or verified.",
  "AI COGS & Router": "Costs and provider health are sample records.",
  "OEM MDF Billing": "Claims are not stored or checked against a budget.",
  "White-Label Mode": "Settings are not saved or applied.",
  "Enterprise SSO": "Single sign-on is not available yet. Saving here does not enable it.",
};

const PARTIAL: Record<string, string> = {
  "QA Review Studio": "Drafts, review and publishing are real. The AI search simulator starts with an example answer.",
  "Taxonomy Matrix": "Generated drafts are saved. Search volume, pipeline value, risk scores and \"Commit Slice\" are examples.",
  "STEP CAD Extractor": "Files are read for real, but results are not saved.",
  "Brand Voice": "The text check works, but profile changes and uploaded files are not saved.",
  "AEO Prompt Tester": "Scores are an on-screen estimate, not a live test on any AI engine.",
  "AEO Schema Hub": "Some schema blocks and validation badges are examples. AI citation checks are not live.",
  "Risk & Compliance": "The gauges and status badges are fixed examples, not measurements of your content.",
  "Standards Fact-Checker": "Simple text rules, not an official standards verification.",
  "Claim Guardrails": "Simple text rules. They do not replace legal or engineering review.",
  "Standards Localization": "Reference tables only. Check values against the official standard.",
  "Global Standardizer": "Reference tables only. Check values against the official standard.",
  "Industrial Analytics": "Enquiries under RFQ leads are real. Traffic, citation and savings figures are examples.",
  "Publishing Pipeline": "Publishing and connection tests are real. Delivery history and drip limits are examples.",
  "Workspace & Rules": "Company profile, team and audit log are real. Writing rules stay in this browser and are not enforced.",
};

export function DemoNotice({ tab }: { tab: string }) {
  const demo = DEMO[tab];
  const note = demo ?? PARTIAL[tab];
  if (!note) return null;
  return (
    <div role="note" className="mx-4 mt-4 sm:mx-6 flex flex-wrap items-baseline gap-x-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 print:mx-0">
      <strong className="uppercase tracking-wider">{demo ? "Demo" : "Partly demo"}</strong>
      <span>{note}</span>
    </div>
  );
}
