import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { ShareButtons } from "@/components/blog/ShareButtons";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { BLOG_POSTS, blogPostIsoDate, getBlogPost, type BlogPost } from "@/lib/blogPosts";
import { getBlogContent } from "@/lib/blogContent";
import { absoluteUrl } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

function relatedPosts(post: BlogPost, count = 3): BlogPost[] {
  const others = BLOG_POSTS.filter((p) => p.slug !== post.slug);
  const sameCategory = others.filter((p) => p.category === post.category);
  const rest = others.filter((p) => p.category !== post.category);
  return [...sameCategory, ...rest].slice(0, count);
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  const content = getBlogContent(slug);
  if (!post || !content) notFound();

  const canonicalUrl = absoluteUrl(`/blog/${post.slug}`);
  const tocItems = [
    ...content.sections.map((s) => ({ id: s.id, heading: s.heading })),
    { id: "faq", heading: "Frequently asked questions" },
  ];
  const related = relatedPosts(post);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-humanist">
      <ReadingProgress />
      <PublicNavbar />

      <main className="flex-1 py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="text-xs font-mono text-slate-400">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-slate-200">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/blog" className="hover:text-slate-200">
                  Blog
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-cyan-400 font-bold truncate max-w-[200px] sm:max-w-none">
                {post.title}
              </li>
            </ol>
          </nav>

          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12">
            <article className="min-w-0 space-y-10">
              {/* Article Header */}
              <header className="space-y-4 border-b border-slate-800 pb-8">
                <span className="text-[11px] font-mono uppercase font-bold tracking-widest text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-3 py-1 rounded-full">
                  {post.category}
                </span>
                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">{post.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-2">
                  <time dateTime={blogPostIsoDate(post)}>Published: {post.date}</time>
                  <span aria-hidden="true">•</span>
                  <span>{post.readTime}</span>
                  <span aria-hidden="true">•</span>
                  <span>Author: {post.author}</span>
                </div>
                <div className="pt-2">
                  <ShareButtons url={canonicalUrl} title={post.title} />
                </div>
              </header>

              <p className="text-lg text-slate-100 font-semibold leading-relaxed border-l-4 border-cyan-500 pl-4">
                {content.intro}
              </p>

              {/* Key takeaways */}
              <aside
                aria-labelledby="key-takeaways-heading"
                className="bg-slate-900/70 border border-cyan-800/40 rounded-xl p-6 space-y-3"
              >
                <h2
                  id="key-takeaways-heading"
                  className="text-xs font-mono uppercase font-bold tracking-widest text-cyan-400"
                >
                  Key takeaways
                </h2>
                <ul className="space-y-2 text-sm sm:text-base text-slate-200">
                  {content.keyTakeaways.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span aria-hidden="true" className="text-cyan-400 font-bold">
                        &#10003;
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </aside>

              {/* Mobile table of contents */}
              <details className="lg:hidden group bg-slate-900 border border-slate-800 rounded-xl">
                <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between text-sm font-bold text-white">
                  <span>On this page</span>
                  <span aria-hidden="true" className="text-cyan-400 transition-transform group-open:rotate-180">
                    &#9662;
                  </span>
                </summary>
                <nav aria-label="Table of contents" className="px-2 pb-4">
                  <TableOfContents items={tocItems} />
                </nav>
              </details>

              {/* Body */}
              <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-10">
                {content.sections.map((section, index) => (
                  <section key={section.id} aria-labelledby={section.id} className="space-y-4">
                    <h2 id={section.id} className="scroll-mt-24 text-xl sm:text-2xl font-bold text-white">
                      <span className="text-cyan-500 font-mono mr-2">{index + 1}.</span>
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="list-disc pl-5 space-y-2 text-slate-400 marker:text-cyan-500">
                        {section.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                    {section.callout && (
                      <div className="bg-slate-900 border border-slate-800 border-l-4 border-l-cyan-500 rounded-xl p-4 text-sm text-cyan-100">
                        {section.callout}
                      </div>
                    )}
                  </section>
                ))}

                {/* FAQ */}
                <section aria-labelledby="faq" className="space-y-4">
                  <h2 id="faq" className="scroll-mt-24 text-xl sm:text-2xl font-bold text-white">
                    Frequently asked questions
                  </h2>
                  <div className="space-y-3">
                    {content.faq.map((item) => (
                      <details
                        key={item.q}
                        className="group bg-slate-900 border border-slate-800 rounded-xl open:border-cyan-800/60"
                      >
                        <summary className="cursor-pointer list-none px-5 py-4 flex items-start justify-between gap-4 font-semibold text-white">
                          <span>{item.q}</span>
                          <span
                            aria-hidden="true"
                            className="text-cyan-400 font-mono transition-transform group-open:rotate-45"
                          >
                            +
                          </span>
                        </summary>
                        <p className="px-5 pb-5 text-slate-300">{item.a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              </div>

              <div className="border-t border-slate-800 pt-6">
                <ShareButtons url={canonicalUrl} title={post.title} />
              </div>

              {/* CTA */}
              <div className="bg-gradient-to-r from-slate-900 to-cyan-950/40 border border-cyan-800/40 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-white">How visible is your catalog to AI answer engines?</h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Get a free audit of how your product pages, structured data and spec content perform in search
                  and AI answers, or book a walkthrough of the ForgeFlow platform with our team.
                </p>
                <div className="pt-2 flex flex-wrap gap-4">
                  <Link
                    href="/audit"
                    className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition"
                  >
                    Get a Free AEO Audit &rarr;
                  </Link>
                  <Link
                    href="/demo"
                    className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider transition"
                  >
                    Book a Live Demo
                  </Link>
                </div>
              </div>
            </article>

            {/* Desktop sticky table of contents */}
            <aside className="hidden lg:block">
              <nav aria-label="Table of contents" className="sticky top-24 space-y-3">
                <p className="text-[11px] font-mono uppercase font-bold tracking-widest text-slate-500 px-3">
                  On this page
                </p>
                <TableOfContents items={tocItems} />
              </nav>
            </aside>
          </div>

          {/* Related articles */}
          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="border-t border-slate-800 pt-10 space-y-6">
              <h2 id="related-heading" className="text-xl sm:text-2xl font-bold text-white">
                Related articles
              </h2>
              <ul className="grid gap-6 md:grid-cols-3">
                {related.map((rp) => (
                  <li key={rp.slug}>
                    <Link
                      href={`/blog/${rp.slug}`}
                      className="group block h-full bg-slate-900 border border-slate-800 hover:border-cyan-800/60 rounded-xl p-5 space-y-3 transition"
                    >
                      <span className="text-[10px] font-mono uppercase font-bold tracking-widest text-cyan-400">
                        {rp.category}
                      </span>
                      <h3 className="font-bold text-white group-hover:text-cyan-300 transition">{rp.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{rp.excerpt}</p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {rp.date} • {rp.readTime}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
