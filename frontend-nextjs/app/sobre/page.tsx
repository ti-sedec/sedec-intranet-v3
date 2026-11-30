import { notFound } from "next/navigation";
import { fetchAbout, fetchAboutVisible, fetchArticles, fetchAniversariantesDoMes, orFallback } from "@/src/lib/strapi";
import { Blocks } from "@/src/components/Blocks";
import { DetailHeader } from "@/src/components/DetailHeader";
import { FeaturedArticlesAside } from "@/src/components/FeaturedArticlesAside";
import { BirthdaysAside } from "@/src/components/BirthdaysAside";

export const metadata = {
  title: "Sobre | SEDEC.NEWS",
  description: "Missão, visão e valores da Secretaria de Estado de Desenvolvimento Econômico de Mato Grosso.",
};

export const dynamic = "force-dynamic";

export default async function SobrePage() {
  // A página fica escondida (404) até a equipe marcar "Exibir no portal" no Strapi.
  if (!(await fetchAboutVisible())) {
    notFound();
  }

  const [about, articles, birthdays] = await Promise.all([
    fetchAbout(),
    orFallback(fetchArticles({ page: 1, pageSize: 3 }).then((r) => r.data), []),
    fetchAniversariantesDoMes(),
  ]);

  if (!about) {
    notFound();
  }

  return (
    <main className="flex-1 flex flex-col">
      <article className="flex-1">
        <DetailHeader
          backHref="/"
          backLabel="Início"
          title={about.title || "Sobre a SEDEC"}
          dek="Missão, visão e valores da Secretaria de Estado de Desenvolvimento Econômico de Mato Grosso."
        />

        <div className="max-w-[1280px] mx-auto px-6 pt-11 pb-6 grid gap-10 items-start lg:grid-cols-[minmax(0,720px)_minmax(300px,1fr)]">
          <div className="min-w-0">
            {about.blocks && about.blocks.length > 0 ? (
              <Blocks blocks={about.blocks} />
            ) : (
              <div className="py-12 text-center text-[var(--color-muted)]">
                Conteúdo institucional em breve.
              </div>
            )}
          </div>

          <aside className="min-w-0 flex flex-col gap-8">
            <FeaturedArticlesAside articles={articles} />
            <BirthdaysAside birthdays={birthdays} />
          </aside>
        </div>
      </article>
    </main>
  );
}
