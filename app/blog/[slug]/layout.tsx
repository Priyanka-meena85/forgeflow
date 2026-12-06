import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { blogPostIsoDate, getBlogPost } from "@/lib/blogPosts";
import { getBlogContent } from "@/lib/blogContent";
import { articleJsonLd, breadcrumbJsonLd, buildMetadata, faqJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Article Not Found | ForgeFlow", robots: { index: false } };

  return buildMetadata({
    title: `${post.title} | ForgeFlow Blog`,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: blogPostIsoDate(post),
    authors: [post.author],
    keywords: [post.category, "industrial SEO", "answer engine optimization"],
  });
}

export default async function BlogPostLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();
  const content = getBlogContent(post.slug);

  return (
    <>
      <JsonLd
        data={[
          articleJsonLd({
            title: post.title,
            description: post.excerpt,
            path: `/blog/${post.slug}`,
            datePublished: blogPostIsoDate(post),
            author: post.author,
            section: post.category,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
          ...(content && content.faq.length > 0
            ? [faqJsonLd(content.faq, `/blog/${post.slug}`)]
            : []),
        ]}
      />
      {children}
    </>
  );
}
