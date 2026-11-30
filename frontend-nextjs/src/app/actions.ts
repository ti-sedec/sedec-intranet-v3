"use server";

import { fetchArticles, fetchSearchIndex, type SearchEntry, type SearchKind } from "@/src/lib/strapi";
import { normalizeText } from "@/src/lib/format";

export async function getLatestArticles(page: number, excludeIds: number[], pageSize: number) {
  return fetchArticles({ page, pageSize, excludeIds });
}

const MIN_QUERY_LENGTH = 2;
const MAX_PER_KIND = 5;
const KIND_ORDER: SearchKind[] = ["noticia", "tutorial", "painel", "link"];

/** Nome de cada seção e para onde "Ver todos" leva. */
const KIND_SECTION: Record<SearchKind, { label: string; href: string }> = {
  noticia: { label: "Notícias", href: "/noticias" },
  tutorial: { label: "Tutoriais", href: "/tutoriais" },
  painel: { label: "Painéis", href: "/paineis" },
  link: { label: "Links úteis", href: "/links-uteis" },
};

/**
 * Palavras que o servidor usa para falar da seção ("painel", "tutorial"…).
 * Sem elas, digitar o nome da própria seção não acharia nada, porque o título
 * de cada item raramente repete esse nome.
 */
const KIND_KEYWORDS: Record<SearchKind, string> = {
  noticia: "noticia noticias comunicado comunicados artigo artigos",
  tutorial: "tutorial tutoriais passo a passo ajuda",
  painel: "painel paineis indicador indicadores dashboard",
  link: "link links util uteis sistema sistemas",
};

type Ranked = { entry: SearchEntry; rank: number };

/**
 * Busca global em notícias, tutoriais, painéis e links úteis. Ignora acentos e
 * maiúsculas; todos os termos precisam aparecer. Casa no título, no setor/grupo,
 * na descrição e no nome da seção. Título vem primeiro; depois setor/grupo;
 * depois o resto. Mostra até MAX_PER_KIND por seção, e uma linha "Ver todos" quando há mais.
 */
export async function searchSite(query: string): Promise<SearchEntry[]> {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.join("").length < MIN_QUERY_LENGTH) return [];

  const index = await fetchSearchIndex();

  const ranked: Ranked[] = [];
  for (const entry of index) {
    const title = normalizeText(entry.title);
    const hint = normalizeText(entry.hint ?? "");
    const extra = normalizeText(entry.extra ?? "");
    const all = `${title} ${hint} ${extra} ${KIND_KEYWORDS[entry.kind]}`;
    if (!terms.every((t) => all.includes(t))) continue;

    const inTitle = terms.every((t) => title.includes(t));
    const inTitleOrHint = terms.every((t) => `${title} ${hint}`.includes(t));
    ranked.push({ entry, rank: inTitle ? 0 : inTitleOrHint ? 1 : 2 });
  }

  return KIND_ORDER.flatMap((kind) => {
    const hits = ranked.filter((r) => r.entry.kind === kind).sort((a, b) => a.rank - b.rank);
    const shown = hits.slice(0, MAX_PER_KIND).map((r) => r.entry);
    if (hits.length <= MAX_PER_KIND) return shown;

    // A lista de painéis filtra por setor/tema/resumo; só leva a busca junto se ela valer lá.
    const keepQuery = kind === "painel" && hits.every((h) => h.rank < 2);
    const { label, href } = KIND_SECTION[kind];
    const more: SearchEntry = {
      kind,
      title: `Ver todos os ${hits.length} resultados em ${label}`,
      hint: null,
      href: keepQuery ? `${href}?q=${encodeURIComponent(query.trim())}` : href,
      external: false,
      isMore: true,
    };
    return [...shown, more];
  });
}
