import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { fetchArticleBySlug, fetchArticles, fetchRelatedArticles, fetchAniversariantesDoMes, getStrapiMedia, orFallback } from '@/src/lib/strapi';
import { readingTime, initials, categoryKicker } from '@/src/lib/format';
import { Blocks } from '@/src/components/Blocks';
import { DetailHeader } from '@/src/components/DetailHeader';
import { RelatedArticles } from '@/src/components/RelatedArticles';
import { FeaturedArticlesAside } from '@/src/components/FeaturedArticlesAside';
import { BirthdaysAside } from '@/src/components/BirthdaysAside';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const article = await fetchArticleBySlug(resolvedParams.slug);
  if (!article) return { title: 'Não encontrado' };

  return {
    title: `${article.title} | SEDEC.NEWS`,
    description: article.description,
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const article = await fetchArticleBySlug(resolvedParams.slug);

  if (!article) {
    notFound();
  }

  // Capa em tela cheia, mas por trás de um degradê: o formato `large` (1000px) basta e pesa metade do original.
  const coverUrl = article.cover ? getStrapiMedia(article.cover.formats?.large?.url || article.cover.url) : null;
  const formattedDate = format(new Date(article.publishedAt), 'dd MMM yyyy', { locale: ptBR });
  const [related, { data: latest }, birthdays] = await Promise.all([
    // Leituras sugeridas e lateral são complementares: o artigo abre mesmo se elas falharem.
    orFallback(fetchRelatedArticles(article.category?.slug, article.id, 3), []),
    orFallback(fetchArticles({ page: 1, pageSize: 6, excludeId: article.id }), { data: [], meta: { pagination: { page: 1, pageSize: 6, pageCount: 0, total: 0 } } }),
    fetchAniversariantesDoMes(),
  ]);
  // A lateral não repete o que já aparece em "Leia também".
  const relatedIds = new Set(related.map((r) => r.id));
  const featured = latest.filter((a) => !relatedIds.has(a.id)).slice(0, 3);

  return (
    <main className="flex-1 flex flex-col">
      <article className="flex-1">
        <DetailHeader
          backHref="/noticias"
          backLabel="Notícias"
          kicker={categoryKicker(article.category)}
          title={article.title}
          dek={article.description}
          meta={
            article.author
              ? {
                  authorInitials: initials(article.author.name),
                  author: article.author.name,
                  date: formattedDate,
                  read: readingTime(article.blocks),
                }
              : undefined
          }
          coverUrl={coverUrl}
          coverAlt={article.cover?.alternativeText ?? ""}
        />

        <div className="max-w-[1280px] mx-auto px-6 pt-11 pb-6 grid gap-10 items-start lg:grid-cols-[minmax(0,720px)_minmax(300px,1fr)]">
          <div className="min-w-0">
            {article.blocks && article.blocks.length > 0 ? (
              <Blocks blocks={article.blocks} />
            ) : (
              <div className="py-12 text-center text-[var(--color-muted)]">
                Nenhum conteúdo disponível para este artigo.
              </div>
            )}

            <RelatedArticles articles={related} />
          </div>

          <aside className="min-w-0 flex flex-col gap-8">
            <FeaturedArticlesAside articles={featured} />
            <BirthdaysAside birthdays={birthdays} />
          </aside>
        </div>
      </article>
    </main>
  );
}
