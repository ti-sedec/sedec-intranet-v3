import React, { Suspense } from "react";
import { PageHeading } from "@/src/components/PageHeading";
import { fetchGlobal } from "@/src/lib/strapi";

export const metadata = {
  title: "Agenda | SEDEC.NEWS",
  description: "Reuniões executivas, workshops e eventos da Secretaria de Desenvolvimento Econômico.",
};

export const dynamic = "force-dynamic";

function CalendarSkeleton() {
  return (
    <div className="w-full h-full min-h-[600px] flex flex-col items-center justify-center gap-3 bg-[var(--color-surface-alt)]">
      <div
        className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
        style={{ borderColor: "var(--color-accent)", borderTopColor: "transparent" }}
      />
      <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--color-faint)]">
        Carregando agenda…
      </p>
    </div>
  );
}

/** O embed do Google Agenda abre no idioma do navegador/conta; o portal é em português. */
function withPortuguese(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith("google.com") && !u.searchParams.has("hl")) u.searchParams.set("hl", "pt_BR");
    return u.toString();
  } catch {
    return url;
  }
}

async function CalendarWidget() {
  const global = await fetchGlobal();
  const agendaUrl = global?.agendaUrl ? withPortuguese(global.agendaUrl) : null;

  if (!agendaUrl) {
    return (
      <div className="w-full h-full min-h-[600px] flex flex-col items-center justify-center gap-2 p-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-faint)]">Aviso</p>
        <h2 className="font-[family-name:var(--font-display)] font-bold text-2xl m-0">Agenda não configurada</h2>
        <p className="text-[var(--color-muted)] max-w-md">
          A URL da agenda ainda não foi configurada no painel global do Strapi.
        </p>
      </div>
    );
  }

  return (
    <>
      <iframe
        src={agendaUrl}
        style={{ border: 0 }}
        className="absolute top-0 left-0 w-full h-full hidden md:block"
        title="Agenda de eventos (mês)"
      />
      <iframe
        src={`${agendaUrl}&mode=AGENDA`}
        style={{ border: 0 }}
        className="absolute top-0 left-0 w-full h-full block md:hidden"
        title="Agenda de eventos (programação)"
      />
    </>
  );
}

/**
 * O calendário é um iframe do Google: em redes com proxy ou bloqueio de conteúdo
 * de terceiros ele pode aparecer vazio, e o navegador não avisa. O link abaixo
 * garante um caminho até a agenda.
 */
async function AgendaFallbackLink() {
  const global = await fetchGlobal();
  if (!global?.agendaUrl) return null;
  return (
    <p className="text-sm text-[var(--color-muted)] mt-3 mb-0">
      O calendário não apareceu? Algumas redes bloqueiam conteúdo do Google.{" "}
      <a href={withPortuguese(global.agendaUrl)} target="_blank" rel="noopener noreferrer" className="font-semibold">
        Abrir a agenda em nova aba ↗
      </a>
    </p>
  );
}

export default function EventosPage() {
  return (
    <main className="flex-1 flex flex-col">

      <section className="max-w-[1280px] mx-auto w-full px-6 pt-11 pb-8">
        <PageHeading
          title="Agenda"
          dek="Reuniões executivas, workshops e eventos da Secretaria de Desenvolvimento Econômico."
        />
      </section>

      <div className="max-w-[1280px] w-full mx-auto px-6 pb-16 flex-1">
        <div className="w-full relative min-h-[600px] rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
          <Suspense fallback={<CalendarSkeleton />}>
            <CalendarWidget />
          </Suspense>
        </div>
        <AgendaFallbackLink />
      </div>

    </main>
  );
}
