"use client";

import { useEffect, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SUPPORT_EMAIL } from "@/src/lib/constants";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  // Refaz a busca no servidor antes de redesenhar; só `reset()` reaproveitaria o resultado com erro.
  const retry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <main className="flex-1 flex flex-col">
      <section className="max-w-[1280px] mx-auto w-full px-6 pt-16 pb-24" role="alert">
        <h1
          className="font-[family-name:var(--font-display)] font-extrabold m-0"
          style={{ fontSize: "clamp(30px, 4.4vw, 52px)", letterSpacing: "-1.4px", lineHeight: 1 }}
        >
          Não foi possível carregar esta página
        </h1>
        <p className="text-[17px] text-[var(--color-muted)] max-w-[60ch] mt-3 mb-0">
          O portal não conseguiu buscar o conteúdo agora. Costuma passar em instantes: tente de novo.
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-8">
          <button
            type="button"
            onClick={retry}
            disabled={isPending}
            className="bg-[var(--color-ink)] text-white rounded px-5 py-3 text-sm font-semibold hover:bg-[var(--color-accent-strong)] disabled:opacity-60 disabled:cursor-wait"
          >
            {isPending ? "Tentando…" : "Tentar de novo"}
          </button>
          <Link
            href="/"
            className="no-underline border border-[var(--color-border-strong-2)] rounded px-5 py-3 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white hover:no-underline"
          >
            Voltar ao início
          </Link>
        </div>

        <p className="text-sm text-[var(--color-muted)] max-w-[60ch] mt-8 mb-0">
          Se o problema continuar, avise a TI em{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold">
            {SUPPORT_EMAIL}
          </a>
          {error.digest ? <>, informando o código {error.digest}</> : null}.
        </p>
      </section>
    </main>
  );
}
