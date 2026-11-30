import Link from "next/link";
import type { Article } from "@/src/types/strapi";
import { categoryKicker } from "@/src/lib/format";

export function RelatedArticles({ articles }: { articles: Article[] }) {
  // Sem artigos da mesma categoria, o bloco some: a lateral já oferece outras leituras.
  if (articles.length === 0) return null;

  return (
    <div className="mt-14 pt-7 border-t-2 border-[var(--color-ink)]">
      <h2 className="font-[family-name:var(--font-display)] font-extrabold text-[22px] m-0 mb-5" style={{ letterSpacing: "-0.5px" }}>
        Leia também
      </h2>
      <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
        {articles.map((a) => (
          <Link key={a.id} href={`/artigo/${a.slug}`} className="no-underline text-inherit min-w-0">
            {categoryKicker(a.category) && (
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--color-accent-strong)" }}>
                {categoryKicker(a.category)}
              </span>
            )}
            <h3 className="font-[family-name:var(--font-display)] font-semibold text-[17px] leading-snug tracking-[-0.3px] m-0 mt-2">
              {a.title}
            </h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
