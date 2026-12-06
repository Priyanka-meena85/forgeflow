"use client";

import { useEffect, useState } from "react";

export interface TocItem {
  id: string;
  heading: string;
}

/** Table of contents with active-section highlighting via IntersectionObserver. */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
          else visible.delete(entry.target.id);
        }
        if (visible.size > 0) {
          // Pick the visible heading closest to the top of the viewport.
          const [first] = [...visible.entries()].sort((a, b) => a[1] - b[1]);
          setActive(first[0]);
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  return (
    <ol className="space-y-1 text-sm">
      {items.map((item, index) => {
        const isActive = item.id === active;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              className={`flex gap-2 rounded-md border-l-2 px-3 py-1.5 transition-colors ${
                isActive
                  ? "border-cyan-400 bg-cyan-950/40 text-cyan-300"
                  : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600"
              }`}
            >
              <span className="font-mono text-xs text-slate-500 pt-0.5">{String(index + 1).padStart(2, "0")}</span>
              <span>{item.heading}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
