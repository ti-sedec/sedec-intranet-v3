/**
 * Esqueleto exibido enquanto uma rota busca dados no servidor. Cabeçalho e
 * rodapé continuam no lugar; só a área de conteúdo mostra o carregamento.
 */
export default function Loading() {
  const bar = "rounded bg-[var(--color-border)] motion-safe:animate-pulse";

  return (
    <main className="flex-1 flex flex-col" aria-busy="true">
      <span role="status" className="sr-only">
        Carregando…
      </span>
      <section className="max-w-[1280px] mx-auto w-full px-6 pt-11 pb-18" aria-hidden="true">
        <div className={`${bar} h-11 w-[min(420px,80%)]`} />
        <div className={`${bar} h-4 w-[min(560px,90%)] mt-4`} />
        <div className="mt-10 grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className={`${bar} rounded-none aspect-[16/9]`} />
              <div className="p-5 flex flex-col gap-3">
                <div className={`${bar} h-5 w-4/5`} />
                <div className={`${bar} h-3.5 w-full`} />
                <div className={`${bar} h-3.5 w-2/3`} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
