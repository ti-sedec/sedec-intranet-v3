import Link from "next/link";

export const metadata = {
  title: "Página não encontrada | SEDEC.NEWS",
};

const DESTINATIONS = [
  { href: "/noticias", label: "Notícias", hint: "Tudo que a comunicação interna publicou" },
  { href: "/tutoriais", label: "Tutoriais", hint: "Passo a passo dos sistemas internos" },
  { href: "/paineis", label: "Painéis", hint: "Indicadores e acompanhamento dos setores" },
  { href: "/links-uteis", label: "Links úteis", hint: "Atalhos para os sistemas do dia a dia" },
];

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col">
      <section className="max-w-[1280px] mx-auto w-full px-6 pt-16 pb-24">
        <h1
          className="font-[family-name:var(--font-display)] font-extrabold m-0"
          style={{ fontSize: "clamp(30px, 4.4vw, 52px)", letterSpacing: "-1.4px", lineHeight: 1 }}
        >
          Página não encontrada
        </h1>
        <p className="text-[17px] text-[var(--color-muted)] max-w-[60ch] mt-3 mb-0">
          O endereço não existe ou o conteúdo foi movido. Escolha um destino abaixo ou use a busca no topo da página
          (atalho: tecla <kbd className="font-mono text-sm px-1.5 py-0.5 rounded-[3px] border border-[var(--color-border-strong)]">/</kbd>).
        </p>

        <ul className="list-none p-0 mt-10 mb-10 grid gap-4 max-w-[1120px]" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
          {DESTINATIONS.map((d) => (
            <li key={d.href}>
              <Link
                href={d.href}
                className="no-underline block h-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md px-5 py-4 transition-colors duration-200 hover:border-[var(--color-accent-soft)] hover:no-underline"
              >
                <span className="block font-[family-name:var(--font-display)] font-bold text-lg text-[var(--color-ink)]">{d.label}</span>
                <span className="block text-sm text-[var(--color-muted)] mt-1">{d.hint}</span>
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/"
          className="no-underline inline-block bg-[var(--color-ink)] text-white rounded px-5 py-3 text-sm font-semibold hover:bg-[var(--color-accent-strong)] hover:text-white hover:no-underline"
        >
          Voltar ao início
        </Link>
      </section>
    </main>
  );
}
