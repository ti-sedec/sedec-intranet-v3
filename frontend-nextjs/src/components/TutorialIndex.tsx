import type { HeadingItem } from "@/src/lib/format";
import { headingId } from "@/src/lib/format";

export function TutorialIndex({ items }: { items: HeadingItem[] }) {
  if (items.length === 0) return null;

  return (
    <aside className="min-w-0 lg:sticky lg:top-[110px]">
      <nav aria-labelledby="tutorial-index-title">
        <div
          id="tutorial-index-title"
          className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--color-faint-2)] pb-2.5 border-b border-[var(--color-border-strong)] mb-3"
        >
          Neste tutorial
        </div>
        <ol className="m-0 p-0 list-none flex flex-col">
          {items.map((item) => (
            <li key={item.n}>
              <a
                href={`#${headingId(item.label)}`}
                className="flex gap-2.5 py-2 text-sm leading-tight text-[var(--color-ink-soft)] no-underline hover:text-[var(--color-ink)] hover:underline"
              >
                <span className="font-mono text-[11px] flex-none pt-0.5" style={{ color: "var(--color-accent-strong)" }}>
                  {item.n}
                </span>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </aside>
  );
}
