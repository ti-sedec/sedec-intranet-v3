"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import { searchSite } from "@/src/app/actions";
import type { SearchEntry, SearchKind } from "@/src/lib/strapi";

const DEBOUNCE_MS = 200;
const MIN_LENGTH = 2;

const KIND_LABEL: Record<SearchKind, string> = {
  noticia: "Notícias",
  tutorial: "Tutoriais",
  painel: "Painéis",
  link: "Links úteis",
};

type Status = "idle" | "loading" | "done" | "error";

interface SiteSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * Busca global por título. O botão fica na barra do cabeçalho; o painel desce
 * logo abaixo dela. Atalhos: "/" ou Ctrl/⌘+K abrem; setas navegam; Enter abre
 * o resultado ativo; Esc fecha e devolve o foco ao botão.
 */
export function SiteSearch({ open, onOpenChange }: SiteSearchProps) {
  const uid = useId();
  const listId = `${uid}-results`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const requestRef = useRef(0);

  const [text, setText] = useState("");
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [active, setActive] = useState(0);

  const query = text.trim();
  const searchable = query.length >= MIN_LENGTH;

  const close = (returnFocus: boolean) => {
    onOpenChange(false);
    setText("");
    setResults([]);
    setStatus("idle");
    setActive(0);
    if (returnFocus) triggerRef.current?.focus();
  };

  // Busca com debounce; respostas atrasadas são descartadas.
  useEffect(() => {
    if (!open || !searchable) return;
    const request = ++requestRef.current;
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        const found = await searchSite(query);
        if (request !== requestRef.current) return;
        setResults(found);
        setActive(0);
        setStatus("done");
      } catch {
        if (request !== requestRef.current) return;
        setStatus("error");
      }
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [open, searchable, query]);

  // Atalhos globais para abrir a busca.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isSlash = e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !isTypingTarget(e.target);
      const isCtrlK = e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey);
      if (!isSlash && !isCtrlK) return;
      e.preventDefault();
      onOpenChange(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onOpenChange]);

  // Fecha ao clicar fora.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const visibleResults = searchable ? results : [];
  const optionId = (i: number) => `${uid}-opt-${i}`;

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "ArrowDown" && visibleResults.length > 0) {
      e.preventDefault();
      setActive((i) => (i + 1) % visibleResults.length);
    } else if (e.key === "ArrowUp" && visibleResults.length > 0) {
      e.preventDefault();
      setActive((i) => (i - 1 + visibleResults.length) % visibleResults.length);
    } else if (e.key === "Enter" && visibleResults.length > 0) {
      e.preventDefault();
      document.getElementById(optionId(active))?.click();
    }
  };

  // Linha de feedback do estado atual (uma só, para leitores de tela e para a vista).
  let feedback: string | null = null;
  if (!query) feedback = "Busque por título, setor ou assunto em notícias, tutoriais, painéis e links úteis.";
  else if (!searchable) feedback = `Digite ao menos ${MIN_LENGTH} letras.`;
  else if (status === "error") feedback = "Não foi possível buscar agora. Tente de novo em instantes.";
  else if (status === "loading" && visibleResults.length === 0) feedback = "Buscando…";

  const noResults = searchable && status === "done" && visibleResults.length === 0;

  let lastKind: SearchKind | null = null;

  return (
    <div ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close(false) : onOpenChange(true))}
        aria-label="Buscar no portal"
        aria-expanded={open}
        aria-controls={`${uid}-panel`}
        aria-keyshortcuts="/"
        className={`inline-flex items-center justify-center gap-2 h-10 w-10 lg:w-auto lg:px-3.5 rounded border text-sm font-medium transition-colors duration-150 hover:bg-[var(--color-hover)] ${
          open
            ? "border-[var(--color-ink)] text-[var(--color-ink)]"
            : "border-[var(--color-border-strong)] text-[var(--color-ink-soft)]"
        }`}
      >
        <Search size={17} aria-hidden="true" />
        <span className="hidden lg:inline">Buscar</span>
        <kbd className="hidden xl:inline font-mono text-[11px] leading-none px-1.5 py-1 rounded-[3px] border border-[var(--color-border-strong)] text-[var(--color-muted)]">
          /
        </kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={`${uid}-panel`}
            role="search"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 top-full bg-[var(--color-bg)] border-b border-[var(--color-border-strong)]"
          >
            <div className="max-w-[1280px] mx-auto px-6 pt-5 pb-4">
              <div className="relative max-w-[640px]">
                <Search
                  size={18}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
                />
                <input
                  id={`${uid}-input`}
                  autoFocus
                  type="text"
                  role="combobox"
                  aria-label="Buscar por título, setor ou assunto em notícias, tutoriais, painéis e links úteis"
                  aria-expanded={visibleResults.length > 0}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={visibleResults.length > 0 ? optionId(active) : undefined}
                  autoComplete="off"
                  spellCheck={false}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={onInputKeyDown}
                  placeholder="O que você procura?"
                  className="w-full h-12 pl-11 pr-11 rounded border border-[var(--color-border-strong-2)] bg-[var(--color-surface)] text-base text-[var(--color-ink)] placeholder:text-[var(--color-muted)] outline-none focus:border-[var(--color-ink)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]"
                />
                {text && (
                  <button
                    type="button"
                    onClick={() => {
                      setText("");
                      document.getElementById(`${uid}-input`)?.focus();
                    }}
                    aria-label="Limpar busca"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-9 h-9 rounded text-[var(--color-muted)] hover:bg-[var(--color-hover)] hover:text-[var(--color-ink)]"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div aria-live="polite" className="sr-only">
                {noResults
                  ? "Nenhum resultado."
                  : visibleResults.length > 0
                    ? `${visibleResults.length} ${visibleResults.length === 1 ? "resultado" : "resultados"}.`
                    : ""}
              </div>

              {feedback && <p className="text-sm text-[var(--color-muted)] m-0 mt-4">{feedback}</p>}

              {noResults && (
                <p className="text-sm text-[var(--color-ink-soft)] m-0 mt-4">
                  Nada encontrado para “{query}”. Confira a grafia ou veja{" "}
                  <Link href="/noticias" onClick={() => close(false)} className="font-semibold underline underline-offset-2">
                    todas as notícias
                  </Link>
                  .
                </p>
              )}

              {visibleResults.length > 0 && (
                <ul
                  id={listId}
                  role="listbox"
                  aria-label="Resultados da busca"
                  className={`list-none p-0 m-0 mt-3 max-w-[640px] max-h-[min(55vh,440px)] overflow-y-auto transition-opacity ${
                    status === "loading" ? "opacity-60" : ""
                  }`}
                >
                  {visibleResults.map((r, i) => {
                    const showHeading = r.kind !== lastKind;
                    lastKind = r.kind;
                    const isActive = i === active;
                    const rowClass = `flex items-baseline gap-3 px-3 py-2.5 rounded no-underline text-[var(--color-ink)] ${
                      isActive ? "bg-[var(--color-hover)]" : ""
                    }`;
                    const content = r.isMore ? (
                      <span className="min-w-0 flex-1 text-sm font-semibold" style={{ color: "var(--color-accent-strong)" }}>
                        {r.title} <span aria-hidden="true">→</span>
                      </span>
                    ) : (
                      <>
                        <span className="min-w-0 flex-1 text-[15px] font-medium leading-snug">{r.title}</span>
                        {r.hint && <span className="hidden sm:block flex-none text-xs text-[var(--color-muted)]">{r.hint}</span>}
                        {r.external && (
                          <ArrowUpRight size={14} aria-label="abre em nova aba" className="flex-none self-center text-[var(--color-muted)]" />
                        )}
                      </>
                    );
                    return (
                      <li key={`${r.kind}-${r.isMore ? "more" : r.href}`} role="presentation">
                        {showHeading && (
                          <div
                            role="presentation"
                            className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)] px-3 pt-3 pb-1"
                          >
                            {KIND_LABEL[r.kind]}
                          </div>
                        )}
                        {r.external ? (
                          <a
                            id={optionId(i)}
                            role="option"
                            aria-selected={isActive}
                            href={r.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onMouseMove={() => setActive(i)}
                            onClick={() => close(false)}
                            className={rowClass}
                          >
                            {content}
                          </a>
                        ) : (
                          <Link
                            id={optionId(i)}
                            role="option"
                            aria-selected={isActive}
                            href={r.href}
                            onMouseMove={() => setActive(i)}
                            onClick={() => close(false)}
                            className={rowClass}
                          >
                            {content}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              <p className="hidden md:block text-xs text-[var(--color-muted)] m-0 mt-3">
                Setas para navegar · Enter para abrir · Esc para fechar
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
