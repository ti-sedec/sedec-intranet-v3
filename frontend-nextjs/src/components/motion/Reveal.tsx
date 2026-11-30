/**
 * Fade + leve subida quando o elemento entra na viewport, feito só em CSS
 * (`animation-timeline: view()`, ver globals.css). O conteúdo já nasce visível
 * no HTML do servidor: navegadores sem suporte, JS ainda carregando e quem
 * prefere menos movimento veem tudo normalmente, sem cartões em branco.
 */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`reveal ${className ?? ""}`.trim()}>{children}</div>;
}
