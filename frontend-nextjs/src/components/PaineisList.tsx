"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import Pagination from "@/src/components/Pagination";
import { SpotlightSurface } from "@/src/components/SpotlightSurface";
import { Reveal } from "@/src/components/motion/Reveal";
import { normalizeText } from "@/src/lib/format";
import type { Painel } from "@/src/types/strapi";

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 250;

export default function PaineisList({ paineis }: { paineis: Painel[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const setor = searchParams.get("setor") ?? "";
  const requestedPage = Number.parseInt(searchParams.get("page") ?? "1", 10);

  // O input tem estado próprio para não "travar" a digitação; a URL é atualizada com debounce.
  const [text, setText] = useState(query);
  useEffect(() => setText(query), [query]);

  const updateUrl = (q: string, page: number, setorValue: string = setor) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (setorValue) params.set("setor", setorValue);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    if (text.trim() === query.trim()) return;
    const t = setTimeout(() => updateUrl(text, 1), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Setores existentes, do que tem mais painéis para o que tem menos.
  const setores = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of paineis) counts.set(p.setor, (counts.get(p.setor) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
  }, [paineis]);
  const activeSetor = setores.some(([name]) => name === setor) ? setor : "";

  const filtered = useMemo(() => {
    const terms = normalizeText(query).split(/\s+/).filter(Boolean);
    return paineis.filter((p) => {
      if (activeSetor && p.setor !== activeSetor) return false;
      if (terms.length === 0) return true;
      const haystack = normalizeText(`${p.setor} ${p.tema} ${p.resumo ?? ""}`);
      return terms.every((term) => haystack.includes(term));
    });
  }, [paineis, query, activeSetor]);
  const hasFilters = Boolean(query.trim() || activeSetor);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Number.isFinite(requestedPage) ? Math.min(Math.max(requestedPage, 1), pageCount) : 1;
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handlePageChange = (page: number) => {
    updateUrl(query, page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 mb-3">
      <div className="relative w-full max-w-[520px]">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-faint)] pointer-events-none" />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Filtrar por setor, tema ou resumo…"
          aria-label="Filtrar os painéis desta lista"
          className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded pl-10 pr-10 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-faint)] focus:border-[var(--color-ink)] [&::-webkit-search-cancel-button]:hidden"
        />
        {text && (
          <button
            type="button"
            onClick={() => {
              setText("");
              updateUrl("", 1);
            }}
            aria-label="Limpar busca"
            className="absolute right-2 top-1/2 -translate-y-1/2 grid place-items-center w-7 h-7 rounded text-[var(--color-faint)] hover:text-[var(--color-ink)] hover:bg-[var(--color-hover)]"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm text-[var(--color-ink-soft)]">
        <span className="font-semibold">Setor</span>
        <select
          value={activeSetor}
          onChange={(e) => updateUrl(query, 1, e.target.value)}
          className="bg-[var(--color-surface)] border border-[var(--color-border-strong)] rounded px-3 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)] max-w-[260px]"
        >
          <option value="">Todos ({paineis.length})</option>
          {setores.map(([name, count]) => (
            <option key={name} value={name}>
              {name} ({count})
            </option>
          ))}
        </select>
      </label>
      </div>

      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-faint)] mt-0 mb-5" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "painel" : "painéis"}
        {query.trim() && ` para "${query.trim()}"`}
        {activeSetor && ` · ${activeSetor}`}
      </p>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-[var(--color-muted)]">
          {hasFilters ? (
            <>
              <p className="m-0 mb-4">Nenhum painel encontrado com esses filtros.</p>
              <button
                type="button"
                onClick={() => {
                  setText("");
                  updateUrl("", 1, "");
                }}
                className="border border-[var(--color-border-strong-2)] rounded px-4 py-2.5 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white"
              >
                Limpar filtros
              </button>
            </>
          ) : (
            "Nenhum painel cadastrado no momento."
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-4.5 mb-10" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))" }}>
            {visible.map((p) => (
              <Reveal key={p.id} className="min-w-0">
              <SpotlightSurface className="h-full p-5.5! text-[var(--color-ink)] flex flex-col gap-2.5 min-w-0">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-faint-2)]">
                  {p.setor}
                </span>
                <h2 className="font-[family-name:var(--font-display)] font-bold text-lg leading-tight tracking-[-0.4px] m-0">
                  {p.tema}
                </h2>
                {p.resumo && <p className="text-sm leading-relaxed text-[var(--color-muted)] m-0">{p.resumo}</p>}
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir painel ${p.tema} (abre em nova aba)`}
                  className="mt-auto self-start inline-flex items-center gap-2 bg-[var(--color-ink)] text-white px-4 py-2.5 rounded text-[13px] font-semibold no-underline hover:bg-[var(--color-accent-strong)] hover:text-white"
                >
                  Abrir painel <span aria-hidden="true">↗</span>
                </a>
              </SpotlightSurface>
              </Reveal>
            ))}
          </div>

          <Pagination currentPage={currentPage} pageCount={pageCount} basePath={pathname} onPageChange={handlePageChange} />
        </>
      )}
    </>
  );
}
