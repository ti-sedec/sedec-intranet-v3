"use client";

import "./globals.css";

/**
 * Último recurso: só aparece se o próprio layout falhar. Precisa trazer seu
 * próprio <html> e <body>, e não depende de nenhum componente do portal.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body className="bg-[var(--color-bg)] text-[var(--color-ink)] min-h-screen grid place-items-center px-6">
        <main className="max-w-[520px]" role="alert">
          <h1 className="text-3xl font-extrabold m-0">O portal está indisponível no momento</h1>
          <p className="text-[var(--color-muted)] mt-3">
            Não foi possível carregar o SEDEC.NEWS. Tente de novo em instantes; se persistir, avise a TI pelo e-mail
            cpd@sedec.gov.br.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 bg-[var(--color-ink)] text-white rounded px-5 py-3 text-sm font-semibold"
          >
            Tentar de novo
          </button>
        </main>
      </body>
    </html>
  );
}
