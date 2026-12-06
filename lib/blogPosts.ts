export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  author: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "what-is-aeo-for-manufacturing",
    title: "What is Answer Engine Optimization (AEO) for Manufacturing?",
    excerpt:
      "How engineers and procurement officers are bypassing Google ten-blue-links in favor of generative LLM engines like Perplexity, ChatGPT, and Google SGE.",
    date: "Nov 18, 2026",
    readTime: "4 min read",
    category: "Architecture & AEO",
    author: "Industrial Search Lab",
  },
  {
    slug: "how-industrial-companies-rank-perplexity-chatgpt",
    title: "How Industrial Companies Can Rank in Perplexity and ChatGPT",
    excerpt:
      "A technical walkthrough of deterministic JSON-LD schema graphs, TechArticle structuring, and entity grounding required to become a cited citation source.",
    date: "Nov 12, 2026",
    readTime: "4 min read",
    category: "AI Search Engineering",
    author: "Alexei Petrov, Lead Architect",
  },
  {
    slug: "din-jis-standards-crosswalk-technical-seo",
    title: "DIN vs JIS Standards: Why Multilingual Content Matters for Industrial SEO",
    excerpt:
      "Why European and Asian manufacturing buyers fail to find US spec sheets, and how 1-click alloy equivalence tables unlock global technical discoverability.",
    date: "Nov 04, 2026",
    readTime: "4 min read",
    category: "Global Standards",
    author: "Engineering Standards Group",
  },
  {
    slug: "death-of-industrial-pdf-spec-sheets",
    title: "The Death of the Industrial PDF: Why AEO is Replacing Document SEO",
    excerpt:
      "82% of technical spec sheets are locked inside unindexed 40-page PDF catalogs. Here is how modern OEMs convert raw CAD metadata into high-ranking schema graphs.",
    date: "Oct 27, 2026",
    readTime: "4 min read",
    category: "Content Strategy",
    author: "Sarah Lindqvist",
  },
  {
    slug: "hvac-commercial-refrigeration-aeo-playbook",
    title: "HVAC & Commercial Refrigeration: The 2026 Answer Engine Playbook",
    excerpt:
      "Capturing mechanical engineering intent during the EPA A2L refrigerant transition. Strategies for SEER2 ratings, compressor failure modes, and ASHRAE compliance.",
    date: "Oct 19, 2026",
    readTime: "4 min read",
    category: "HVAC Vertical",
    author: "HVAC Domain Specialist",
  },
  {
    slug: "cad-step-schema-extraction-manufacturing",
    title: "Automated STEP CAD Schema Extraction: From 3D Model to Google Knowledge Graph",
    excerpt:
      "How WebGL exploded subassemblies and STEP boundary representation files are parsed into JSON-LD TechArticle nodes without human hallucination risk.",
    date: "Oct 08, 2026",
    readTime: "4 min read",
    category: "CAD & Engineering",
    author: "Core Systems Team",
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

/** ISO-8601 date for sitemaps & Article schema (dates above are display strings). */
export function blogPostIsoDate(post: BlogPost): string {
  const parsed = new Date(post.date);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}
