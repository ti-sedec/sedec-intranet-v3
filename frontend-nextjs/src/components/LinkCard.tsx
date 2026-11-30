import type { LinkUtil } from "@/src/types/strapi";
import { hostFromUrl } from "@/src/lib/format";
import { SpotlightSurface } from "@/src/components/SpotlightSurface";

export function LinkCard({ link }: { link: LinkUtil }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="no-underline block h-full min-w-0 text-[var(--color-ink)] rounded-md"
    >
      <SpotlightSurface className="h-full p-5.5! flex flex-col gap-2.5 min-w-0">
      <div className="flex items-center gap-2.5">
        {link.grupo && (
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-faint-2)]">
            {link.grupo}
          </span>
        )}
        <span aria-hidden="true" className="ml-auto text-[15px]" style={{ color: "var(--color-accent-strong)" }}>↗</span>
      </div>
      <h2 className="font-[family-name:var(--font-display)] font-bold text-lg leading-tight tracking-[-0.4px] m-0">
        {link.titulo}
      </h2>
      {link.descricao && <p className="text-sm leading-relaxed text-[var(--color-muted)] m-0">{link.descricao}</p>}
      <span className="font-mono text-[11px] break-all" style={{ color: "var(--color-link)" }}>
        {hostFromUrl(link.url)}
      </span>
      </SpotlightSurface>
    </a>
  );
}
