/**
 * O servidor roda em UTC (Docker, sem TZ), mas o portal é de Mato Grosso
 * (UTC-4). Com `new Date()` direto, das 20h às 23h59 locais a home mostrava a
 * data do dia seguinte e o mural de aniversariantes virava o mês antes da hora.
 */
export const PORTAL_TIMEZONE = process.env.PORTAL_TIMEZONE || "America/Cuiaba";

/**
 * "Hoje" no fuso do portal, como um Date cujos campos locais (ano, mês, dia)
 * são os do relógio do portal. Serve para date-fns, `getMonth()` e `getDate()`.
 * O horário fica fixo ao meio-dia para não cair em borda de horário de verão.
 */
export function portalToday(now: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: PORTAL_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return new Date(get("year"), get("month") - 1, get("day"), 12);
}
