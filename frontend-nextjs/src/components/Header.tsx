"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { SiteSearch } from "@/src/components/SiteSearch";

// O logo já leva à home; os destinos que o servidor mais procura ficam todos no
// primeiro nível. Só os dois geradores, de uso eventual, ficam agrupados.
const NAV_LINKS = [
  { href: "/noticias", label: "Notícias" },
  { href: "/tutoriais", label: "Tutoriais" },
  { href: "/paineis", label: "Painéis" },
  { href: "/links-uteis", label: "Links úteis" },
];

/** "Sobre" só entra no menu quando a equipe libera a página no Strapi. */
const ABOUT_LINK = { href: "/sobre", label: "Sobre" };

/** Botão de destaque do menu; ganha estado ativo como os demais itens. */
const AGENDA_LINK = { href: "/eventos", label: "Agenda" };

const TOOLS_LABEL = "Ferramentas";
const TOOLS_LINKS = [
  { href: "/utilidades/qrcode", label: "Gerador de QR Code" },
  { href: "/utilidades/assinatura-email", label: "Assinatura de e-mail" },
];

const DROPDOWN_MOTION = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -4, scale: 0.98 },
  transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const },
};

/** Uma notícia aberta (/artigo/…) pertence à seção Notícias. */
function isActivePath(pathname: string, href: string): boolean {
  if (href === "/noticias") return pathname === href || pathname.startsWith("/artigo/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Sublinhado que desliza entre os itens ativos do menu ao navegar. */
function ActiveUnderline() {
  return (
    <motion.span
      layoutId="nav-underline"
      className="absolute left-[13px] right-[13px] bottom-[3px] h-[2px] rounded-full bg-[var(--color-accent)]"
      transition={{ type: "spring", stiffness: 500, damping: 38 }}
    />
  );
}

export default function Header({ showAbout = false }: { showAbout?: boolean }) {
  const pathname = usePathname();
  const navLinks = showAbout ? [...NAV_LINKS, ABOUT_LINK] : NAV_LINKS;
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);
  const agendaActive = isActivePath(pathname, AGENDA_LINK.href);
  const toolsActive = TOOLS_LINKS.some((l) => isActivePath(pathname, l.href));
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
    setToolsOpen(false);
    setSearchOpen(false);
  }

  // Menu móvel e busca disputam o mesmo espaço sob a barra: abrir um fecha o outro.
  const changeSearchOpen = (next: boolean) => {
    setSearchOpen(next);
    if (next) {
      setOpen(false);
      setToolsOpen(false);
    }
  };

  useEffect(() => {
    if (!toolsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!toolsRef.current?.contains(e.target as Node)) setToolsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setToolsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [toolsOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[var(--color-bg)] border-b border-[var(--color-border)]">
      <div className="max-w-[1280px] mx-auto px-6 py-3.5 flex items-center gap-6">
        <Link href="/" aria-label="SEDEC.NEWS — página inicial" className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-[3px] bg-[var(--color-accent)] text-white grid place-items-center font-mono font-semibold text-[13px] tracking-[-0.5px]">
            S.N
          </span>
          <span className="flex flex-col leading-[1.1]">
            <span className="font-[family-name:var(--font-display)] font-extrabold text-[20px] tracking-[-0.4px] text-[var(--color-ink)]">
              SEDEC<span className="text-[var(--color-accent)]">.NEWS</span>
            </span>
            {/* Na faixa de 1024–1279px o menu completo precisa do espaço do subtítulo. */}
            <span className="hidden sm:block lg:hidden xl:block font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--color-muted)]">
              Secretaria de Estado de Desenvolvimento Econômico
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-1">
          <nav aria-label="Principal" className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative no-underline px-[13px] py-[9px] rounded text-sm font-medium transition-colors duration-150 hover:bg-[var(--color-hover)] ${
                    active ? "text-[var(--color-accent-strong)]" : "text-[var(--color-ink)]"
                  }`}
                >
                  {link.label}
                  {active && <ActiveUnderline />}
                </Link>
              );
            })}
            <div ref={toolsRef} className="relative">
              <button
                type="button"
                onClick={() => setToolsOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={toolsOpen}
                className={`relative inline-flex items-center gap-1 px-[13px] py-[9px] rounded text-sm font-medium transition-colors duration-150 hover:bg-[var(--color-hover)] ${
                  toolsActive || toolsOpen ? "text-[var(--color-accent-strong)]" : "text-[var(--color-ink)]"
                }`}
              >
                {TOOLS_LABEL}
                <ChevronDown size={14} aria-hidden="true" className={`transition-transform duration-200 ${toolsOpen ? "rotate-180" : ""}`} />
                {toolsActive && <ActiveUnderline />}
              </button>
              <AnimatePresence>
                {toolsOpen && (
                  <motion.div
                    {...DROPDOWN_MOTION}
                    role="menu"
                    className="absolute right-0 top-full mt-1 min-w-[200px] bg-[var(--color-bg)] border border-[var(--color-border-strong)] rounded py-1 z-50"
                  >
                    {TOOLS_LINKS.map((link) => {
                      const active = isActivePath(pathname, link.href);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          role="menuitem"
                          aria-current={active ? "page" : undefined}
                          onClick={() => setToolsOpen(false)}
                          className={`block no-underline px-4 py-2.5 text-sm font-medium hover:bg-[var(--color-hover)] ${
                            active ? "text-[var(--color-accent-strong)]" : "text-[var(--color-ink)]"
                          }`}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <SiteSearch open={searchOpen} onOpenChange={changeSearchOpen} />

          <Link
            href={AGENDA_LINK.href}
            aria-current={agendaActive ? "page" : undefined}
            className={`hidden lg:inline-flex ml-1 items-center gap-2 text-white px-4 py-2.5 rounded text-[13px] font-semibold no-underline hover:bg-[var(--color-accent-strong)] hover:text-white ${
              agendaActive ? "bg-[var(--color-accent-strong)]" : "bg-[var(--color-ink)]"
            }`}
          >
            {AGENDA_LINK.label}
          </Link>

          <button
            type="button"
            onClick={() => {
              setOpen((v) => !v);
              setSearchOpen(false);
            }}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="lg:hidden grid place-items-center w-10 h-10 rounded text-[var(--color-ink)] hover:bg-[var(--color-hover)]"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Principal"
            initial={{ height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0 }}
            animate={{ height: "auto", opacity: 1, paddingTop: 12, paddingBottom: 12 }}
            exit={{ height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-[var(--color-border)] px-6 py-3 flex flex-col gap-1"
          >
            <Link
              href={AGENDA_LINK.href}
              aria-current={agendaActive ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`mb-2 inline-flex items-center justify-center gap-2 text-white px-4 py-3 rounded text-[13px] font-semibold no-underline hover:bg-[var(--color-accent-strong)] hover:text-white ${
                agendaActive ? "bg-[var(--color-accent-strong)]" : "bg-[var(--color-ink)]"
              }`}
            >
              {AGENDA_LINK.label}
            </Link>
            {navLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`no-underline px-3 py-3 rounded text-sm font-medium hover:bg-[var(--color-hover)] ${
                    active ? "text-[var(--color-accent-strong)]" : "text-[var(--color-ink)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <details className="group">
              <summary
                className={`list-none cursor-pointer flex items-center justify-between px-3 py-3 rounded text-sm font-medium hover:bg-[var(--color-hover)] ${
                  toolsActive ? "text-[var(--color-accent-strong)]" : "text-[var(--color-ink)]"
                }`}
              >
                {TOOLS_LABEL}
                <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180" />
              </summary>
              <div className="ml-3 pl-3 border-l-2 border-[var(--color-accent)] flex flex-col">
                {TOOLS_LINKS.map((link) => {
                  const active = isActivePath(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={`no-underline px-3 py-3 rounded text-sm font-medium hover:bg-[var(--color-hover)] ${
                        active ? "text-[var(--color-accent-strong)]" : "text-[var(--color-ink)]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </details>
          </motion.nav>
        )}
      </AnimatePresence>

      <div
        className="h-[2px]"
        style={{
          background:
            "linear-gradient(90deg, oklch(0.62 0.17 45) 0%, oklch(0.62 0.17 45) 22%, #171b26 22%, #171b26 46%, #e3ded4 46%)",
        }}
      />
    </header>
  );
}
