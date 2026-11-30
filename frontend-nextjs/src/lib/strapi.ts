import type {
  About,
  Aniversariante,
  Article,
  Category,
  GlobalSettings,
  LinkUtil,
  Painel,
  StrapiResponse,
  Tutorial,
} from '@/src/types/strapi';
import { portalToday } from '@/src/lib/date';

export const STRAPI_URL = process.env.STRAPI_INTERNAL_URL || process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';

/** Tempo máximo de espera por resposta do Strapi; passado disso a página mostra o erro com "tentar de novo". */
const STRAPI_TIMEOUT_MS = 8000;

function strapiFetch(url: string, init: RequestInit & { next?: { revalidate?: number } } = {}) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(STRAPI_TIMEOUT_MS) });
}

/**
 * Para conteúdo secundário (barras laterais, rodapé…): se a busca falhar, a
 * página segue sem ele em vez de cair inteira.
 */
export async function orFallback<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

const BLOCKS_POPULATE = {
  'populate[blocks][on][shared.rich-text][populate]': '*',
  'populate[blocks][on][shared.quote][populate]': '*',
  'populate[blocks][on][shared.media][populate]': '*',
  'populate[blocks][on][shared.slider][populate]': '*',
};

export function getStrapiMedia(url: string | null | undefined) {
  if (url == null) {
    return null;
  }

  if (url.startsWith('http') || url.startsWith('//')) {
    return url;
  }

  const publicUrl = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';
  return `${publicUrl}${url}`;
}

export async function fetchArticles(options: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  excludeId?: number;
  excludeIds?: number[];
} = {}): Promise<StrapiResponse<Article[]>> {
  const { page = 1, pageSize = 9, categorySlug, excludeId, excludeIds = [] } = options;

  const params: Record<string, string> = {
    'pagination[page]': page.toString(),
    'pagination[pageSize]': pageSize.toString(),
    'fields[0]': 'title',
    'fields[1]': 'slug',
    'fields[2]': 'description',
    'fields[3]': 'publishedAt',
    'populate[cover][fields][0]': 'url',
    'populate[cover][fields][1]': 'formats',
    'populate[cover][fields][2]': 'alternativeText',
    'populate[author][fields][0]': 'name',
    'populate[category][fields][0]': 'name',
    'populate[category][fields][1]': 'slug',
    ...BLOCKS_POPULATE,
    'sort[0]': 'publishedAt:desc',
  };

  if (categorySlug) {
    params['filters[category][slug][$eq]'] = categorySlug;
  }

  const allExcluded = excludeId ? [excludeId, ...excludeIds] : excludeIds;
  allExcluded.forEach((id, i) => {
    params[`filters[id][$notIn][${i}]`] = id.toString();
  });

  const query = new URLSearchParams(params).toString();

  const res = await strapiFetch(`${STRAPI_URL}/api/articles?${query}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch articles');
  }

  return res.json();
}

export async function fetchLatestArticle(): Promise<Article | null> {
  const { data } = await fetchArticles({ page: 1, pageSize: 1 });
  return data.length > 0 ? data[0] : null;
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  const query = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate[cover][populate]': '*',
    'populate[author][populate]': '*',
    'populate[category][populate]': '*',
    ...BLOCKS_POPULATE,
  }).toString();

  const res = await strapiFetch(`${STRAPI_URL}/api/articles?${query}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch article (slug: ${slug})`);
  }

  const json = await res.json();
  const articles: Article[] = json.data;
  return articles.length > 0 ? articles[0] : null;
}

export async function fetchRelatedArticles(categorySlug: string | undefined, excludeId: number, limit = 3): Promise<Article[]> {
  if (!categorySlug) return [];
  const { data } = await fetchArticles({ page: 1, pageSize: limit, categorySlug, excludeId });
  return data;
}

export async function fetchCategories(): Promise<Category[]> {
  const query = new URLSearchParams({
    'fields[0]': 'name',
    'fields[1]': 'slug',
    'pagination[pageSize]': '100',
    'sort[0]': 'name:asc',
  }).toString();

  // Só alimenta os filtros da listagem: sem categorias a página segue com os artigos.
  try {
    const res = await strapiFetch(`${STRAPI_URL}/api/categories?${query}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export async function fetchTutorials(): Promise<Tutorial[]> {
  const query = new URLSearchParams({
    'pagination[pageSize]': '100',
    'sort[0]': 'publishedAt:desc',
    'populate[conteudo][on][shared.rich-text][populate]': '*',
  }).toString();

  const res = await strapiFetch(`${STRAPI_URL}/api/tutoriais?${query}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch tutoriais');
  }

  const json = await res.json();
  return json.data || [];
}

export async function fetchTutorialBySlug(slug: string): Promise<Tutorial | null> {
  const query = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate[conteudo][on][shared.rich-text][populate]': '*',
    'populate[conteudo][on][shared.quote][populate]': '*',
    'populate[conteudo][on][shared.media][populate]': '*',
    'populate[conteudo][on][shared.slider][populate]': '*',
  }).toString();

  const res = await strapiFetch(`${STRAPI_URL}/api/tutoriais?${query}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch tutorial (slug: ${slug})`);
  }

  const json = await res.json();
  const tutorials: Tutorial[] = json.data;
  return tutorials.length > 0 ? tutorials[0] : null;
}

export async function fetchLinksUteis(): Promise<LinkUtil[]> {
  const query = new URLSearchParams({
    'pagination[pageSize]': '100',
    'sort[0]': 'grupo:asc',
    'sort[1]': 'titulo:asc',
  }).toString();

  const res = await strapiFetch(`${STRAPI_URL}/api/links-uteis?${query}`, {
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch links-uteis');
  }

  const json = await res.json();
  return json.data || [];
}

export async function fetchPaineis(): Promise<Painel[]> {
  const query = new URLSearchParams({
    'pagination[pageSize]': '100',
    'sort[0]': 'createdAt:desc',
    'sort[1]': 'id:desc',
  }).toString();

  const res = await strapiFetch(`${STRAPI_URL}/api/paineis?${query}`, {
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch paineis');
  }

  const json = await res.json();
  return json.data || [];
}

export async function fetchAniversariantesDoMes(referenceDate: Date = portalToday()): Promise<Aniversariante[]> {
  const query = new URLSearchParams({
    'pagination[pageSize]': '200',
  }).toString();

  // Conteúdo sempre secundário (mural e barras laterais): falhar vira lista vazia.
  let all: Aniversariante[];
  try {
    const res = await strapiFetch(`${STRAPI_URL}/api/aniversariantes?${query}`, {
      // Sem cache: novos aniversariantes devem aparecer imediatamente
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = await res.json();
    all = json.data || [];
  } catch {
    return [];
  }

  const month = referenceDate.getMonth();

  return all
    .filter((a) => {
      const d = new Date(a.dataAniversario);
      return d.getUTCMonth() === month;
    })
    .sort((a, b) => new Date(a.dataAniversario).getUTCDate() - new Date(b.dataAniversario).getUTCDate());
}

export async function fetchAbout(): Promise<About | null> {
  const query = new URLSearchParams({
    ...BLOCKS_POPULATE,
  }).toString();

  const res = await strapiFetch(`${STRAPI_URL}/api/about?${query}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    // 404: o single type "Sobre" ainda não tem registro. Qualquer outro status é falha real.
    if (res.status === 404) return null;
    throw new Error('Failed to fetch about');
  }

  const json = await res.json();
  return json.data || null;
}

/**
 * A página "Sobre" só aparece quando a equipe marca "Exibir no portal" no
 * Strapi (campo `exibirNoPortal`, desligado por padrão). Usado pelo menu, pelo
 * rodapé e pela própria página; se o Strapi não responder, fica escondida.
 */
export async function fetchAboutVisible(): Promise<boolean> {
  try {
    const res = await strapiFetch(`${STRAPI_URL}/api/about?fields[0]=exibirNoPortal`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return false;
    const json = await res.json();
    return json.data?.exibirNoPortal === true;
  } catch {
    return false;
  }
}

export async function fetchGlobal(): Promise<GlobalSettings | null> {
  const query = new URLSearchParams({
    'fields[0]': 'siteName',
    'fields[1]': 'siteDescription',
    'fields[2]': 'agendaUrl',
    'fields[3]': 'contatoRamal',
    'fields[4]': 'contatoEmail',
    'fields[5]': 'linkGrupoWhatsappOficial',
    'populate[qrcodeGrupoWhatsappOficial][fields][0]': 'url',
    'populate[qrcodeGrupoWhatsappOficial][fields][1]': 'alternativeText',
  }).toString();

  // Alimenta o rodapé de todas as páginas: nunca pode derrubar o layout.
  try {
    const res = await strapiFetch(`${STRAPI_URL}/api/global?${query}`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      // 404 é esperado quando o single type "Global" ainda não tem registro criado no Strapi.
      if (res.status !== 404) {
        console.error('Failed to fetch global settings');
      }
      return null;
    }

    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.error('Failed to fetch global settings', error);
    return null;
  }
}



/* ---------------------------------------------------------------------------
 * Índice de busca global (só títulos)
 * ------------------------------------------------------------------------- */

export type SearchKind = 'noticia' | 'tutorial' | 'painel' | 'link';

export interface SearchEntry {
  kind: SearchKind;
  /** Texto principal; é o que a busca compara. */
  title: string;
  /** Texto de apoio exibido ao lado (setor, grupo, categoria…). Não entra na comparação. */
  hint: string | null;
  /** Texto extra que também entra na busca (resumo, descrição). Não é exibido. */
  extra?: string | null;
  href: string;
  /** Aponta para fora do portal (abre em nova aba). */
  external: boolean;
  /** Linha "Ver todos…" ao fim de um grupo; não é um resultado de verdade. */
  isMore?: boolean;
}

/** Percorre todas as páginas de uma coleção só com os campos pedidos. */
async function fetchAllPages<T>(
  path: string,
  params: Record<string, string>,
  revalidate: number,
): Promise<T[]> {
  const PAGE_SIZE = 100; // maxLimit do Strapi (config/api.ts)
  const MAX_PAGES = 10;
  const all: T[] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const query = new URLSearchParams({
      ...params,
      'pagination[page]': String(page),
      'pagination[pageSize]': String(PAGE_SIZE),
    }).toString();

    const res = await strapiFetch(`${STRAPI_URL}/api/${path}?${query}`, { next: { revalidate } });
    if (!res.ok) break;

    const json = await res.json();
    all.push(...(json.data ?? []));
    if (page >= (json.meta?.pagination?.pageCount ?? 1)) break;
  }

  return all;
}

/**
 * Reúne os títulos de notícias, tutoriais, painéis e links úteis. Cada coleção
 * falha de forma independente: se uma cair, a busca segue com as outras.
 */
export async function fetchSearchIndex(): Promise<SearchEntry[]> {
  const [articles, tutorials, paineis, links] = await Promise.all([
    fetchAllPages<Pick<Article, 'title' | 'slug' | 'category'>>(
      'articles',
      {
        'fields[0]': 'title',
        'fields[1]': 'slug',
        'populate[category][fields][0]': 'name',
        'sort[0]': 'publishedAt:desc',
      },
      60,
    ).catch(() => []),
    fetchAllPages<Pick<Tutorial, 'titulo' | 'slug' | 'grupo' | 'descricao'>>(
      'tutoriais',
      { 'fields[0]': 'titulo', 'fields[1]': 'slug', 'fields[2]': 'grupo', 'fields[3]': 'descricao', 'sort[0]': 'publishedAt:desc' },
      60,
    ).catch(() => []),
    fetchAllPages<Pick<Painel, 'setor' | 'tema' | 'resumo' | 'link'>>(
      'paineis',
      { 'fields[0]': 'setor', 'fields[1]': 'tema', 'fields[2]': 'link', 'fields[3]': 'resumo', 'sort[0]': 'createdAt:desc' },
      300,
    ).catch(() => []),
    fetchAllPages<Pick<LinkUtil, 'titulo' | 'grupo' | 'descricao' | 'url'>>(
      'links-uteis',
      { 'fields[0]': 'titulo', 'fields[1]': 'grupo', 'fields[2]': 'url', 'fields[3]': 'descricao', 'sort[0]': 'titulo:asc' },
      300,
    ).catch(() => []),
  ]);

  return [
    ...articles.map<SearchEntry>((a) => ({
      kind: 'noticia',
      title: a.title,
      hint: a.category?.name ?? null,
      href: `/artigo/${a.slug}`,
      external: false,
    })),
    ...tutorials.map<SearchEntry>((t) => ({
      kind: 'tutorial',
      title: t.titulo,
      hint: t.grupo,
      extra: t.descricao,
      href: `/tutoriais/${t.slug}`,
      external: false,
    })),
    ...paineis
      .filter((p) => p.link)
      .map<SearchEntry>((p) => ({
        kind: 'painel',
        title: p.tema,
        hint: p.setor,
        extra: p.resumo,
        href: p.link,
        external: true,
      })),
    ...links
      .filter((l) => l.url)
      .map<SearchEntry>((l) => ({
        kind: 'link',
        title: l.titulo,
        hint: l.grupo,
        extra: l.descricao,
        href: l.url,
        external: true,
      })),
  ];
}
