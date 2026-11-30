import { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchTutorialBySlug } from "@/src/lib/strapi";
import { readingTime, headings } from "@/src/lib/format";
import { Blocks } from "@/src/components/Blocks";
import { DetailHeader } from "@/src/components/DetailHeader";
import { TutorialIndex } from "@/src/components/TutorialIndex";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const tutorial = await fetchTutorialBySlug(resolvedParams.slug);
  if (!tutorial) return { title: "Não encontrado" };

  return {
    title: `${tutorial.titulo} | SEDEC.NEWS`,
    description: tutorial.descricao,
  };
}

export default async function TutorialPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const tutorial = await fetchTutorialBySlug(resolvedParams.slug);

  if (!tutorial) {
    notFound();
  }

  const index = headings(tutorial.conteudo);

  return (
    <main className="flex-1 flex flex-col">
      <article className="flex-1">
        <DetailHeader
          backHref="/tutoriais"
          backLabel="Tutoriais"
          kicker={`Tutorial${tutorial.grupo ? ` · ${tutorial.grupo}` : ""}`}
          title={tutorial.titulo}
          dek={tutorial.descricao}
        />

        <div className="max-w-[1280px] mx-auto px-6 pt-11 pb-6 grid gap-10 items-start lg:grid-cols-[240px_minmax(0,720px)]">
          <TutorialIndex items={index} />
          <div className="min-w-0">
            {tutorial.conteudo && tutorial.conteudo.length > 0 ? (
              <Blocks blocks={tutorial.conteudo} />
            ) : (
              <div className="py-12 text-center text-[var(--color-muted)]">
                Nenhum conteúdo disponível para este tutorial.
              </div>
            )}
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] mt-8" style={{ color: "var(--color-accent-strong)" }}>
              {readingTime(tutorial.conteudo)} de leitura
            </p>
          </div>
        </div>
      </article>
    </main>
  );
}
