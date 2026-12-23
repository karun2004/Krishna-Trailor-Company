export function Card({ id, title, sub, children, className = '' }: { id: string; title: string; sub: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={`rounded-3xl bg-white p-5 ${className}`}>
      <h2 id={id} className="text-base">{title}</h2>
      <p className="text-xs text-black/70">{sub}</p>
      {children}
    </section>
  )
}
