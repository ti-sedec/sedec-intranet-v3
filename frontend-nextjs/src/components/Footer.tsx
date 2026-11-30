import Link from "next/link";
import { fetchGlobal } from "@/src/lib/strapi";
import { portalToday } from "@/src/lib/date";
import { SUPPORT_EMAIL } from "@/src/lib/constants";
import { isChristmasSeason } from "@/src/lib/season";
import { ChristmasSnow } from "@/src/components/ChristmasSnow";

export default async function Footer({ showAbout = false }: { showAbout?: boolean }) {
  const global = await fetchGlobal();
  const year = portalToday().getFullYear();
  // Sem a URL pública configurada não há para onde apontar: melhor omitir o link do que enviar para localhost.
  const adminUrl = process.env.NEXT_PUBLIC_STRAPI_URL ? `${process.env.NEXT_PUBLIC_STRAPI_URL}/admin` : null;

  return (
    <footer data-surface="dark" className="relative overflow-hidden bg-[var(--color-ink)] text-white mt-auto">
      {isChristmasSeason() && <ChristmasSnow count={500} opacity={0.7} />}
      <div className="relative max-w-[1280px] mx-auto px-6 py-12 grid gap-9 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0 md:col-span-2">
          <div className="flex items-center gap-3 mb-3.5">
            <span className="w-9 h-9 rounded-[3px] bg-[var(--color-accent)] text-white grid place-items-center font-mono font-semibold text-xs">
              S.N
            </span>
            <span className="font-[family-name:var(--font-display)] font-extrabold text-[19px] tracking-[-0.4px]">
              SEDEC.NEWS
            </span>
          </div>
          <p className="text-base leading-relaxed text-[var(--color-dark-muted)] max-w-[44ch] m-0">
            {global?.siteDescription ||
              "Canal oficial de notícias, comunicados e conhecimento interno da Secretaria de Estado de Desenvolvimento Econômico."}
          </p>
        </div>

        <div className="min-w-0">
          <div className="font-mono text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--color-dark-faint)] mb-3.5">
            Navegar
          </div>
          <div className="flex flex-col items-start">
            <Link href="/noticias" className="no-underline text-[var(--color-dark-text)] text-sm py-2.5 hover:text-[var(--color-accent-soft)]">Notícias</Link>
            <Link href="/tutoriais" className="no-underline text-[var(--color-dark-text)] text-sm py-2.5 hover:text-[var(--color-accent-soft)]">Tutoriais</Link>
            <Link href="/paineis" className="no-underline text-[var(--color-dark-text)] text-sm py-2.5 hover:text-[var(--color-accent-soft)]">Painéis</Link>
            <Link href="/links-uteis" className="no-underline text-[var(--color-dark-text)] text-sm py-2.5 hover:text-[var(--color-accent-soft)]">Links úteis</Link>
            <Link href="/eventos" className="no-underline text-[var(--color-dark-text)] text-sm py-2.5 hover:text-[var(--color-accent-soft)]">Agenda</Link>
            {showAbout && (
              <Link href="/sobre" className="no-underline text-[var(--color-dark-text)] text-sm py-2.5 hover:text-[var(--color-accent-soft)]">Sobre</Link>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <div className="font-mono text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--color-dark-faint)] mb-3.5">
            Institucional
          </div>
          <div className="flex flex-col items-start text-sm text-[var(--color-dark-muted)]">
            {adminUrl && (
              <a href={adminUrl} className="no-underline text-[var(--color-dark-text)] py-2.5">
                Login (área restrita) ↗
              </a>
            )}
            {global?.contatoRamal && <span className="py-1">Ramal da Comunicação: {global.contatoRamal}</span>}
            <span className="py-1">{global?.contatoEmail || SUPPORT_EMAIL}</span>
          </div>
        </div>
      </div>
      <div className="relative border-t border-[var(--color-navy-border)]">
        <div className="max-w-[1280px] mx-auto px-6 py-4.5 flex gap-4 flex-wrap font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--color-dark-faint)]">
          <span>© {year} SEDEC · Uso interno</span>
          <span className="ml-auto">Desenvolvido pela TI SEDEC</span>
        </div>
      </div>
    </footer>
  );
}
