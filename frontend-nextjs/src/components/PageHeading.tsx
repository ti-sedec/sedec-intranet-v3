export function PageHeading({ title, dek }: { title: string; dek?: string }) {
  return (
    <div>
      <h1
        className="font-[family-name:var(--font-display)] font-extrabold m-0 mb-2"
        style={{ fontSize: "clamp(30px, 4.4vw, 52px)", letterSpacing: "-1.4px", lineHeight: 1 }}
      >
        {title}
      </h1>
      {dek && <p className="text-[17px] text-[var(--color-muted)] max-w-[60ch] mt-0 mb-7">{dek}</p>}
    </div>
  );
}
