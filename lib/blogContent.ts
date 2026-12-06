/**
 * Long-form article bodies for /blog/[slug]. Metadata (title, date, author...)
 * lives in `lib/blogPosts.ts`; this file holds the unique body for each slug.
 *
 * Plain strings only: everything is rendered as React text nodes, so no HTML
 * sanitisation or dangerouslySetInnerHTML is ever needed.
 */

export interface BlogSection {
  /** Anchor id used by the table of contents (must be unique per post). */
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
}

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogContent {
  intro: string;
  sections: BlogSection[];
  keyTakeaways: string[];
  faq: BlogFaq[];
}

export const BLOG_CONTENT: Record<string, BlogContent> = {
  // ---------------------------------------------------------------------------
  "what-is-aeo-for-manufacturing": {
    intro:
      "Answer Engine Optimization (AEO) is the practice of structuring content so that AI-driven answer systems such as ChatGPT, Perplexity, Google AI Overviews and Microsoft Copilot can understand it, trust it and cite it when they compose a direct answer. For equipment manufacturers, AEO is less about chasing keywords and more about making engineering facts machine-readable: operating envelopes, materials, standards, failure modes and application limits. This article explains what AEO means in an industrial context, how it differs from classic SEO, and where a manufacturer should start.",
    sections: [
      {
        id: "how-buyers-search-now",
        heading: "How technical buyers search now",
        paragraphs: [
          "Engineers, maintenance planners and procurement teams have always researched heavily before contacting a supplier. What has changed is the interface. Instead of typing a short phrase and opening several tabs, many now describe the whole problem in a sentence or two and expect a synthesised answer: the duty point, the medium, the temperature range, the constraint they are fighting.",
          "These long, specific questions often have little or no measurable search volume in traditional keyword tools, yet they carry very strong purchase intent. A question that names a flow rate, a fluid and a seal material is usually asked by someone close to specifying a part. Answer engines respond by pulling facts from sources they consider reliable and, increasingly, by linking to those sources.",
        ],
        callout:
          "A useful mental model: classic SEO competes for a position in a list of links; AEO competes to be one of the few sources an answer is built from.",
      },
      {
        id: "aeo-vs-seo",
        heading: "AEO versus traditional SEO",
        paragraphs: [
          "AEO does not replace SEO. Crawlability, fast pages, sensible internal linking and genuine authority still matter, because most answer engines rely on a search index somewhere in their retrieval pipeline. The difference is in what gets rewarded once a page has been found.",
          "Language models extract claims. They favour content that states facts plainly, attaches units and conditions to numbers, and keeps related facts close together. Marketing copy that says a pump is 'best in class' gives a model nothing to extract; a sentence that states the maximum discharge pressure at a given speed and temperature does.",
        ],
        bullets: [
          "SEO focus: rankings for query strings; AEO focus: being cited for answers to questions.",
          "SEO unit of work: the page; AEO unit of work: the individual fact or claim and its context.",
          "SEO signals: links, relevance, user engagement; AEO adds clarity, consistency across sources and explicit structure.",
          "SEO output: a click; AEO output may be a citation, a brand mention, or a click from a more qualified visitor.",
        ],
      },
      {
        id: "what-answer-engines-reward",
        heading: "What answer engines appear to reward",
        paragraphs: [
          "No vendor publishes a full ranking formula for AI answers, so any honest description is based on observed behaviour and on how retrieval-augmented generation generally works. A few patterns are consistent enough to plan around.",
          "First, content that can be chunked cleanly tends to be retrieved more reliably. Short sections with descriptive headings, each answering one question, map well onto how retrieval systems split documents. Second, consistency matters: if your website, distributor listings and data sheets disagree about a rating, a model has reason to trust none of them. Third, structured data such as schema.org markup helps search engines resolve which product, organisation and standard a page is about, which supports the entity understanding that answer engines build on.",
        ],
      },
      {
        id: "industrial-specifics",
        heading: "Why manufacturing is a special case",
        paragraphs: [
          "Industrial content has characteristics that make AEO both harder and more valuable than in consumer markets. Product data is dense and conditional: a rating is only true at a stated temperature, pressure or duty cycle. Many specifications live in PDF catalogues, CAD files or ERP records rather than on HTML pages. And errors have consequences; a misquoted pressure rating is a safety and liability issue, not just an embarrassing typo.",
          "That last point is why human engineering review should stay in the loop. Automation can draft, structure and mark up content quickly, but a qualified engineer should approve any statement about tolerances, compatibility or compliance before it is published and syndicated.",
        ],
      },
      {
        id: "getting-started",
        heading: "A practical starting point",
        paragraphs: [
          "Most manufacturers do not need to rebuild their website to begin. A focused programme on a handful of high-value product families usually reveals the process and the gaps quickly.",
        ],
        bullets: [
          "List the twenty or thirty questions your application engineers answer most often, in the words customers actually use.",
          "Check whether each answer exists on an indexable HTML page, not only in a PDF or a sales deck.",
          "Rewrite key pages so every important number carries units and test conditions.",
          "Add Product, Organization, TechArticle and FAQPage structured data where it genuinely reflects page content.",
          "Ask several answer engines your target questions periodically and record which sources they cite.",
        ],
      },
    ],
    keyTakeaways: [
      "AEO structures content so AI answer engines can extract, trust and cite it.",
      "It builds on SEO fundamentals rather than replacing them.",
      "Plain, conditional, unit-bearing facts beat promotional language.",
      "Industrial claims need engineering sign-off before publication.",
      "Start with the questions your application engineers already answer every week.",
    ],
    faq: [
      {
        q: "Is AEO just a new name for SEO?",
        a: "No. AEO depends on SEO fundamentals such as crawlability and authority, but it optimises for being cited inside generated answers rather than only for ranking in a list of links. That shifts the emphasis toward clear, extractable facts and structured data.",
      },
      {
        q: "Do I need to stop publishing PDF catalogues?",
        a: "Not necessarily. PDFs remain useful for offline and procurement workflows. The key is that the important facts also exist on well-structured HTML pages that crawlers and answer engines can parse reliably.",
      },
      {
        q: "How do I know whether AEO is working?",
        a: "Track a fixed set of buyer questions across several answer engines over time, noting whether your brand or pages are cited. Combine that with referral traffic from AI assistants in your analytics and the quality of inbound enquiries.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  "how-industrial-companies-rank-perplexity-chatgpt": {
    intro:
      "Being cited by Perplexity or ChatGPT is not a matter of luck or of a secret trick. Both products retrieve web content, decide which passages answer the user, and attribute some of those passages to sources. Industrial companies that want to be among those sources need three things working together: content that is easy to retrieve and quote, structured data that removes ambiguity about entities, and a consistent footprint across the web. This walkthrough covers each layer in technical terms.",
    sections: [
      {
        id: "how-retrieval-works",
        heading: "How AI search retrieval works, in brief",
        paragraphs: [
          "Most AI search experiences follow a retrieval-augmented pattern. The user's question is rewritten into one or more search queries, results are fetched from a web index, pages are split into passages, the most relevant passages are selected, and a language model writes an answer grounded in them. Citations usually point to the pages those passages came from.",
          "This has practical implications. If your page is not in the underlying index, it cannot be cited. If the relevant fact is buried in a long paragraph alongside unrelated material, the passage containing it may score poorly. And if the fact is only present in an image, an un-crawlable PDF or a client-side widget that renders after load, it may never be seen at all.",
        ],
      },
      {
        id: "crawl-and-index",
        heading: "Layer 1: be crawlable by the right agents",
        paragraphs: [
          "Start with access. Review robots.txt and any bot-management or CDN rules to confirm you are not unintentionally blocking the crawlers that feed AI products. Each vendor documents its own user agents and controls, and policies change, so check current documentation rather than relying on a list copied from a forum post.",
          "Make sure important content is present in the server-rendered HTML. Specification tables that are injected by JavaScript after an API call are a common failure point. Submit an XML sitemap, keep canonical tags accurate, and avoid duplicate pages that split signals between near-identical URLs.",
        ],
        bullets: [
          "Allow reputable AI and search crawlers you want to be cited by, deliberately and on purpose.",
          "Render spec tables and key facts in HTML, not only in images or PDFs.",
          "Keep one canonical URL per product or topic.",
          "Monitor server logs to see which agents actually fetch your pages.",
        ],
      },
      {
        id: "quotable-content",
        heading: "Layer 2: write passages that can be quoted",
        paragraphs: [
          "Think in passages, not pages. Each section should open with a direct answer to the question its heading implies, followed by the supporting detail. A heading such as 'Maximum operating temperature' followed immediately by the value, its unit and the conditions under which it applies is far easier to retrieve than the same number hidden in a narrative paragraph.",
          "Use consistent terminology. If a product family is called three different things across your site, a model has to guess whether they are the same entity. Define abbreviations once, keep model numbers formatted identically, and cite the standards you test against by their full designation.",
        ],
        callout:
          "A quick test: copy a single section of your page into a blank document. If it still answers a clear question without the rest of the page, it is probably a good retrieval unit.",
      },
      {
        id: "structured-data",
        heading: "Layer 3: JSON-LD that grounds your entities",
        paragraphs: [
          "Structured data does not guarantee citations, but it helps search systems resolve what a page is about and how entities relate. For industrial sites, a connected graph is more useful than isolated snippets. An Organization node with a stable identifier can be referenced as the manufacturer of each Product; each Product can carry additionalProperty values for key specifications; technical guides can be marked up as TechArticle with an about property pointing to the relevant product or concept.",
          "Keep markup truthful and aligned with visible content. Search engines may ignore or penalise structured data that describes things the user cannot see on the page. Validate with the Schema Markup Validator and Google's Rich Results Test, and generate markup from the same source of truth as the page so the two cannot drift apart.",
        ],
        bullets: [
          "Organization with @id, logo, sameAs links to official profiles.",
          "Product with manufacturer, model, mpn or sku, and additionalProperty for ratings.",
          "TechArticle for application notes and engineering guides.",
          "FAQPage only where the page genuinely shows those questions and answers.",
          "BreadcrumbList to make site hierarchy explicit.",
        ],
      },
      {
        id: "off-site-consistency",
        heading: "Consistency beyond your own domain",
        paragraphs: [
          "Answer engines read more than your website. Distributor listings, industry directories, standards-body registries and trade publications all contribute to how a model understands your products. If those sources contradict your site, the model may hedge, choose a competitor's clearer data, or omit you entirely.",
          "Audit the places your product data is syndicated, correct outdated ratings, and give distributors a structured feed rather than a PDF to retype. Earning mentions in reputable engineering publications remains valuable for the same reasons it always has for SEO: it signals that real experts consider you a credible source.",
        ],
      },
    ],
    keyTakeaways: [
      "AI search engines retrieve passages from a web index, so indexability comes first.",
      "Put key facts in server-rendered HTML with units and conditions.",
      "Structure pages so each section answers one question directly.",
      "Use a connected, truthful JSON-LD graph generated from your source of truth.",
      "Keep distributor and directory data consistent with your own site.",
    ],
    faq: [
      {
        q: "Can I pay to be cited in ChatGPT or Perplexity answers?",
        a: "Organic citations are not sold. Some platforms experiment with advertising formats, but those are separate from the sources an answer is grounded in. Being cited organically depends on content quality, accessibility and authority.",
      },
      {
        q: "Does schema markup directly cause AI citations?",
        a: "There is no public evidence that markup alone triggers citations. Its value is in helping search systems understand entities and relationships accurately, which supports the retrieval and ranking steps that citations depend on.",
      },
      {
        q: "Should I block AI crawlers to protect my content?",
        a: "That is a business decision. Blocking a crawler generally means content cannot be used by that product, which also removes the chance of being cited there. Many manufacturers allow access to public marketing and technical pages while protecting gated or proprietary material.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  "din-jis-standards-crosswalk-technical-seo": {
    intro:
      "A buyer in Stuttgart searches for a material by its EN number. A buyer in Osaka uses the JIS designation. A buyer in Ohio uses the ASTM or AISI grade. If your product page only mentions one of those, two of the three may never find it, and an answer engine asked about the other designations may not connect your product to their question. Standards crosswalks are one of the most underused levers in industrial SEO, and this article explains why and how to implement them responsibly.",
    sections: [
      {
        id: "same-material-many-names",
        heading: "The same material, many names",
        paragraphs: [
          "Engineering materials and components are specified under regional standards systems that grew up independently. A common austenitic stainless steel is known as AISI 316L or UNS S31603 in North America, as 1.4404 or X2CrNiMo17-12-2 under European EN standards, and as SUS316L under JIS. Similar multiplicity exists for carbon steels, aluminium alloys, fastener specifications, flange ratings and pipe schedules.",
          "To a human expert these are recognisably related. To a search engine or language model, they are different strings unless something on the page explicitly connects them. A product page that says only '316L' is invisible to a search for '1.4404 valve body' unless the engine has independently learned the equivalence and chooses to apply it.",
        ],
      },
      {
        id: "equivalent-is-not-identical",
        heading: "Equivalent is not the same as identical",
        paragraphs: [
          "This is where care is essential. Cross-referenced grades are usually close rather than interchangeable. Chemical composition limits, mechanical property minimums, heat-treatment conditions and testing requirements can differ between standards. A grade may be a suitable substitute in one application and unacceptable in another, for example where a pressure equipment directive or a customer specification calls out a particular standard explicitly.",
          "Good crosswalk content says this plainly. Label tables as 'nearest equivalent' or 'comparable grades', note significant differences, and point readers to the governing standard for final selection. This is both the responsible engineering position and, increasingly, what answer engines reward: hedged, precise statements are easier to trust than blanket claims of equivalence.",
        ],
        callout:
          "Never present a crosswalk as a substitution approval. Treat it as a discovery and orientation aid, and make the governing standard the final authority.",
      },
      {
        id: "why-it-matters-for-search",
        heading: "Why crosswalks matter for search and AEO",
        paragraphs: [
          "Including regional designations widens the set of queries a page can legitimately match, without resorting to keyword stuffing, because the designations are genuinely relevant facts about the product. It also helps answer engines answer comparison questions such as 'what is the JIS equivalent of 1.4404 and who makes valves in it?' by giving them a single source that states both facts together.",
          "For multilingual sites, crosswalks complement translation. A translated page that still uses only the US designation misses much of the local search vocabulary. Conversely, a well-built crosswalk on the English page can attract international engineers who search in English but think in their local standards.",
        ],
      },
      {
        id: "implementation",
        heading: "Implementing a crosswalk properly",
        paragraphs: [
          "The most robust approach is to maintain crosswalk data centrally, as structured records rather than as text pasted into individual pages, and render it consistently wherever a material or specification appears.",
        ],
        bullets: [
          "Store each designation with its standard body, standard number and edition where relevant.",
          "Render an HTML comparison table on the product or material page, not only in a downloadable PDF.",
          "Add short notes on significant differences such as carbon limits or required test certificates.",
          "Use hreflang correctly on translated pages and localise units as well as language.",
          "Expose designations in structured data, for example as additionalProperty values on a Product.",
          "Have a materials or standards engineer review the table before publication and after standard revisions.",
        ],
      },
      {
        id: "maintenance",
        heading: "Keeping the data trustworthy over time",
        paragraphs: [
          "Standards are revised, withdrawn and superseded. A crosswalk that was accurate when written can drift out of date, and stale designations undermine trust with both buyers and search systems. Schedule periodic reviews, record which edition of each standard a row refers to, and display a last-reviewed date on the page.",
          "Licensing also matters. Standards documents are copyrighted; summarise and reference them rather than reproducing substantial portions of their text or tables.",
        ],
      },
    ],
    keyTakeaways: [
      "International buyers search by their regional standard designations.",
      "Explicitly listing EN, JIS, ASTM, UNS and similar designations widens legitimate query coverage.",
      "Label cross-references as comparable, not identical, and note key differences.",
      "Manage crosswalk data centrally and render it as HTML and structured data.",
      "Review against current standard editions and show a last-reviewed date.",
    ],
    faq: [
      {
        q: "Is AISI 316L exactly the same as EN 1.4404 and JIS SUS316L?",
        a: "They are generally regarded as comparable grades, but composition limits and testing requirements are defined by different standards and can differ in detail. Always check the governing standard and any customer or regulatory requirements before substituting.",
      },
      {
        q: "Will adding many designations look like keyword stuffing?",
        a: "Not if they are presented as a genuine reference table that helps engineers. Problems arise when designations are repeated unnaturally in prose or added without relevance. A clear, accurate comparison table is useful content.",
      },
      {
        q: "Should crosswalk tables be on every product page?",
        a: "Include them wherever material or specification choice is a meaningful buying factor. A central materials reference page linked from product pages also works well and avoids duplicating large tables across the site.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  "death-of-industrial-pdf-spec-sheets": {
    intro:
      "For decades the PDF data sheet has been the default container for industrial product information. It prints well, looks consistent, and is easy for marketing and engineering to approve as a single file. But as discovery shifts toward search engines that parse HTML and answer engines that extract individual facts, the PDF has become a bottleneck. The PDF is not literally dead, but its role as the primary home for specification data is ending. This article explains why and outlines a practical migration path.",
    sections: [
      {
        id: "why-pdfs-underperform",
        heading: "Why PDFs underperform in modern search",
        paragraphs: [
          "Search engines can index many PDFs, so the problem is not total invisibility. It is quality of understanding. A multi-page catalogue mixes dozens of products, so a single URL is relevant to many queries but strongly relevant to none. Tables are often rendered as positioned text fragments, making it hard to know which value belongs to which column. Scanned or image-based PDFs may carry little machine-readable text at all.",
          "PDFs also lack the signals that help a page rank and get cited: descriptive titles per product, internal links, structured data, and a clear canonical URL. When a buyer does land on one, there is no navigation, no related products, and usually no route to request a quote, so even successful visits are hard to convert or measure.",
        ],
        bullets: [
          "One file covering many products dilutes topical relevance.",
          "Table structure is frequently lost when text is extracted.",
          "No schema.org markup, breadcrumbs or internal linking.",
          "Old versions linger in the index long after products change.",
          "Weak analytics and no obvious next step for the visitor.",
        ],
      },
      {
        id: "what-answer-engines-need",
        heading: "What answer engines need instead",
        paragraphs: [
          "Answer engines work at the level of facts and passages. They do best when each product has its own URL, each specification is a labelled row with a unit and test condition, and the page states plainly what the product is, what it is for and what limits apply. That is a description of a well-built HTML product page, not of a catalogue.",
          "The shift is therefore from 'document SEO', where the goal was to get the catalogue indexed, to entity-level content, where each product, material and application becomes an addressable, structured object.",
        ],
        callout:
          "Keep the PDF as an output, not the source. Generate it from the same structured data that drives the web page, so both always agree.",
      },
      {
        id: "single-source-of-truth",
        heading: "Move to a single source of truth",
        paragraphs: [
          "The technical foundation is a structured product data store, often a PIM system, an ERP extension or a well-designed database. Each product record holds its attributes with units, tolerances and the conditions under which they apply. Web pages, PDFs, distributor feeds and structured data are then all rendered from that record.",
          "Engineering metadata already exists in many organisations, scattered across CAD properties, PLM systems and spreadsheets. Consolidating it is usually the hardest part of the project, and the part that delivers the most lasting value, because it fixes inconsistency at the source rather than page by page.",
        ],
      },
      {
        id: "migration-plan",
        heading: "A pragmatic migration plan",
        paragraphs: [
          "Few manufacturers can convert an entire catalogue at once. A phased approach reduces risk and lets you measure results before scaling.",
        ],
        bullets: [
          "Identify product families with the highest revenue or enquiry volume.",
          "Extract specifications into structured records and have engineering verify them.",
          "Build one HTML template per product type with spec tables, applications and related products.",
          "Add Product and BreadcrumbList structured data generated from the same record.",
          "Keep a downloadable PDF on the page, generated from the record, for offline use.",
          "Redirect or update links that pointed to retired catalogue PDFs where appropriate.",
          "Compare indexed pages, impressions and qualified enquiries before and after.",
        ],
      },
      {
        id: "governance",
        heading: "Governance and accuracy",
        paragraphs: [
          "Moving data out of a signed-off PDF and into a dynamic system raises a fair concern: how do you keep control over what is published? The answer is workflow. Changes to safety-relevant attributes should require engineering approval, every published value should be traceable to a record and a reviewer, and version history should be retained.",
          "Done well, this improves control compared with PDFs, where outdated copies circulate indefinitely and nobody can be sure which version a customer saw.",
        ],
      },
    ],
    keyTakeaways: [
      "PDFs can be indexed but are understood poorly compared with structured HTML.",
      "Answer engines favour one URL per product with labelled, unit-bearing specs.",
      "Build web pages, PDFs and feeds from one structured product record.",
      "Migrate in phases, starting with the highest-value product families.",
      "Approval workflows and version history keep dynamic data under engineering control.",
    ],
    faq: [
      {
        q: "Should we delete our PDF catalogues?",
        a: "Usually not. Keep them available for buyers who need offline or printable documents, but make HTML product pages the primary, canonical home for specifications, and generate PDFs from the same data so they stay consistent.",
      },
      {
        q: "Can Google read the text inside our PDFs?",
        a: "Google can index text-based PDFs, but table structure and context are often lost, and scanned PDFs may contain little extractable text. Structured HTML pages give search engines far clearer signals.",
      },
      {
        q: "Where does product data usually come from in a migration?",
        a: "Typically a mix of ERP records, PLM or CAD metadata, existing PDFs and engineers' spreadsheets. Consolidating and verifying these sources into one structured record is the core of the work.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  "hvac-commercial-refrigeration-aeo-playbook": {
    intro:
      "The HVAC and commercial refrigeration industry is working through overlapping transitions: the move to lower-GWP refrigerants under the US AIM Act and EPA rules, updated efficiency metrics such as SEER2, and evolving safety standards for mildly flammable A2L refrigerants. Each transition generates a wave of detailed technical questions from contractors, consulting engineers and facility managers. Manufacturers who answer those questions clearly and accurately are well placed to be the sources answer engines cite. This playbook outlines where to focus.",
    sections: [
      {
        id: "regulatory-context",
        heading: "The regulatory context driving questions",
        paragraphs: [
          "Under the AIM Act, the EPA is phasing down HFC production and consumption and has introduced sector-based restrictions on high-GWP refrigerants in new equipment. In practice this is pushing many product lines from refrigerants such as R-410A and R-404A toward options like R-454B, R-32, R-454C, R-455A, CO2 (R-744) and hydrocarbons, depending on the application and system size.",
          "Compliance dates, GWP thresholds and permitted refrigerants vary by equipment category and can be revised, so content should cite the specific rule and be dated. Avoid paraphrasing regulations loosely; link to EPA's own pages and state clearly which product categories your guidance covers.",
        ],
        callout:
          "Regulatory content ages quickly. Put a visible 'last reviewed' date on every compliance page and assign an owner to update it.",
      },
      {
        id: "a2l-safety",
        heading: "A2L safety: the questions installers ask",
        paragraphs: [
          "A2L refrigerants are classified as lower toxicity and lower flammability. That classification brings requirements that were unfamiliar to many installers: refrigerant charge limits relative to room size, leak detection and mitigation in some configurations, ventilation, and the use of tools and recovery equipment rated for A2L service. Relevant references include ASHRAE Standard 15 and 34, UL 60335-2-40 and local adoption of model codes.",
          "These are exactly the questions installers put to search and AI assistants: whether a given unit needs a refrigerant detection sensor, what the minimum room area is for a specific charge, which recovery machines are suitable. Product pages and installation guides that answer them precisely, with references to the governing standard, are highly citable.",
        ],
        bullets: [
          "Publish charge amounts and any minimum conditioned-area requirements per model.",
          "State whether a leak detection system is integrated, required or optional.",
          "List approved tools, service practices and training resources.",
          "Reference the specific edition of the standard each statement relies on.",
        ],
      },
      {
        id: "efficiency-metrics",
        heading: "SEER2, EER2 and HSPF2 explained clearly",
        paragraphs: [
          "The DOE's updated test procedure, M1, increased the external static pressure used in testing to better reflect real ductwork, producing the SEER2, EER2 and HSPF2 metrics. Values under the new procedure are typically lower than legacy ratings for the same equipment, which causes confusion when buyers compare older and newer data sheets.",
          "Content that explains this clearly, publishes both metrics where appropriate with labels, and links to the AHRI certificate for each model directly addresses a common source of buyer uncertainty. Make sure efficiency figures on your site match the certified directory listings exactly; discrepancies are easy for anyone, human or machine, to spot.",
        ],
      },
      {
        id: "failure-modes",
        heading: "Diagnostic and failure-mode content",
        paragraphs: [
          "Service technicians frequently search for symptoms: high discharge temperature, short cycling, oil logging, flood-back, compressor overheating after a retrofit. Manufacturers hold the deepest knowledge about how their equipment behaves in these conditions, yet much of it sits in internal service bulletins.",
          "Publishing structured troubleshooting guides, organised by symptom with likely causes, checks and corrective actions, serves technicians and creates passages answer engines can retrieve. Include appropriate safety warnings and make clear when work must be carried out by certified personnel.",
        ],
      },
      {
        id: "content-architecture",
        heading: "Content architecture for an HVAC manufacturer",
        paragraphs: [
          "Bringing these strands together, a strong HVAC content architecture links regulation, product and service content so that each question has an obvious, authoritative page.",
        ],
        bullets: [
          "Refrigerant transition hub: rules by category, timelines and your product roadmap.",
          "Model pages: refrigerant, charge, certified efficiency metrics, sound levels and dimensions.",
          "Installation and A2L safety guides tied to specific model families.",
          "Symptom-based troubleshooting library with safety notes.",
          "Glossary of metrics and terms with consistent definitions across the site.",
          "Structured data: Product, TechArticle, HowTo where appropriate, and FAQPage on genuine FAQ content.",
        ],
      },
    ],
    keyTakeaways: [
      "Refrigerant, efficiency and safety transitions generate high-intent technical questions.",
      "Cite specific EPA rules and standard editions, and date compliance content.",
      "Publish per-model A2L charge and leak-detection details clearly.",
      "Explain SEER2 versus legacy SEER and match certified directory values exactly.",
      "Turn internal service knowledge into symptom-based troubleshooting guides.",
    ],
    faq: [
      {
        q: "Why are SEER2 numbers lower than SEER numbers for the same unit?",
        a: "SEER2 is measured under the DOE's M1 test procedure, which uses higher external static pressure to better represent real duct systems. The same equipment therefore usually shows a somewhat lower SEER2 value than its legacy SEER rating.",
      },
      {
        q: "Do all A2L systems require a refrigerant leak detector?",
        a: "Not always. Requirements depend on factors such as refrigerant charge, the space served and the applicable safety standard and local code. Manufacturers should state clearly for each model whether detection and mitigation are integrated or required.",
      },
      {
        q: "How often should refrigerant compliance pages be updated?",
        a: "Review them whenever relevant rules or standards change and on a regular schedule, such as quarterly. Display a last-reviewed date so readers and search systems can judge how current the information is.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  "cad-step-schema-extraction-manufacturing": {
    intro:
      "Most manufacturers already own an enormous amount of precise product data: their CAD models. STEP files, the ISO 10303 neutral format, carry geometry, assembly structure and often product metadata such as part numbers, descriptions and materials. Extracting that information into structured web content and schema.org markup can produce product pages grounded in engineering source data rather than retyped marketing copy. This article explains what STEP actually contains, what can and cannot be extracted reliably, and how to keep a human engineer in control.",
    sections: [
      {
        id: "what-step-contains",
        heading: "What a STEP file actually contains",
        paragraphs: [
          "STEP is a family of application protocols. AP203 and AP214 have long been used for mechanical design exchange, and AP242 unifies and extends them, adding richer support for product manufacturing information. A typical STEP file describes boundary-representation (B-rep) geometry: faces, edges and vertices that define solid bodies precisely.",
          "Alongside geometry, a STEP file can include the product structure of an assembly, part identifiers and names, units, and in AP242 semantic PMI such as dimensions, tolerances and datums. How much of this is present depends entirely on the authoring CAD system and export settings; many files contain little beyond geometry and part names.",
        ],
      },
      {
        id: "what-can-be-extracted",
        heading: "What can be extracted reliably",
        paragraphs: [
          "Some properties can be computed deterministically from the geometry and structure, which means they are derived by calculation rather than guessed. Others depend on metadata that may or may not be present.",
        ],
        bullets: [
          "Bounding-box dimensions and overall envelope, computed from geometry.",
          "Volume and surface area of solids, and mass when a density is assigned.",
          "Assembly hierarchy: which parts and subassemblies make up a product, and their quantities.",
          "Part numbers, names and descriptions, when populated in the source CAD.",
          "Material assignments and semantic PMI, when exported, most commonly via AP242.",
        ],
        callout:
          "Deterministic extraction removes guesswork for geometric facts, but it cannot invent metadata that was never authored. Missing data should be flagged for review, not filled in by a language model.",
      },
      {
        id: "pipeline",
        heading: "From model to structured data: a pipeline",
        paragraphs: [
          "A robust pipeline parses the STEP file with an established geometry kernel or library, computes derived properties, reads the product structure and metadata, and writes the results to a structured product record. From that record the system can render an HTML specification table, generate Product JSON-LD with additionalProperty entries, and produce lightweight visual assets such as rendered views or a web-friendly 3D preview.",
          "Interactive viewers, including exploded views of subassemblies, can help buyers understand a product, but they should complement rather than replace text. Search engines and answer engines read text and markup; a WebGL canvas on its own offers them very little. Every important fact shown visually should also appear in HTML.",
        ],
      },
      {
        id: "where-ai-fits",
        heading: "Where generative AI fits, and where it should not",
        paragraphs: [
          "Language models are useful for drafting readable descriptions, summarising applications and suggesting how to group products, provided they work from verified structured data. They should not be the source of dimensions, tolerances, ratings or material claims. The risk of a model producing a plausible but wrong number is precisely what industrial content cannot tolerate.",
          "A sound architecture keeps a clear boundary: numeric and compliance facts flow from deterministic extraction and engineering records; generated prose references those facts; and an engineer reviews and approves the result before publication.",
        ],
      },
      {
        id: "practical-concerns",
        heading: "Practical concerns: IP, accuracy and scale",
        paragraphs: [
          "Publishing data derived from CAD raises legitimate intellectual property questions. Decide which attributes are appropriate to publish; overall dimensions and interface geometry are often already public, while internal geometry is not. Never expose full-resolution source files publicly unless that is a deliberate business decision.",
          "Accuracy depends on clean source data. Inconsistent units, unpopulated properties and outdated revisions in the CAD vault will surface immediately once the data is published. Many teams treat extraction as a prompt to improve data hygiene in their PLM system, which pays dividends well beyond search.",
        ],
      },
    ],
    keyTakeaways: [
      "STEP files carry precise geometry and often useful product metadata.",
      "Dimensions, volume and assembly structure can be computed deterministically.",
      "Metadata such as material and PMI is only available if it was authored and exported.",
      "Generate HTML and JSON-LD from the extracted record; do not rely on 3D viewers alone.",
      "Keep language models away from numeric facts and require engineering approval.",
    ],
    faq: [
      {
        q: "Which STEP version is best for metadata extraction?",
        a: "AP242 offers the richest support for product manufacturing information such as tolerances and datums. AP203 and AP214 files are still common and work well for geometry and assembly structure, but usually carry less semantic metadata.",
      },
      {
        q: "Can search engines read 3D models directly?",
        a: "Not in any meaningful way for ranking or answers. Search and answer engines rely on text and structured data, so key facts derived from a model must be published as HTML and JSON-LD.",
      },
      {
        q: "Is it safe to publish data extracted from our CAD files?",
        a: "It can be, with a deliberate policy. Publish only attributes appropriate for customers, such as envelope dimensions and interfaces, keep source files private, and have engineering approve what is released.",
      },
    ],
  },
};

export function getBlogContent(slug: string): BlogContent | undefined {
  return BLOG_CONTENT[slug];
}
