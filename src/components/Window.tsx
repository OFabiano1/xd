import type { ReactNode } from 'react'

// janela de sistema antigo: barra listrada com o título e corpo sólido.
// labelledBy: o título da barra vira só rótulo visual e a seção usa esse id
// (no sobre, o h1 de dentro; assim o primeiro heading da página é o h1)
export default function Window({
  id,
  title,
  children,
  className,
  labelledBy,
}: {
  id: string
  title: string
  children: ReactNode
  className?: string
  labelledBy?: string
}) {
  return (
    <section
      id={id}
      className={className ? `win ${className}` : 'win'}
      aria-labelledby={labelledBy ?? `${id}-t`}
    >
      <div className="win-bar">
        {labelledBy ? (
          <span className="win-title">{title}</span>
        ) : (
          <h2 id={`${id}-t`}>{title}</h2>
        )}
      </div>
      <div className="win-body">{children}</div>
    </section>
  )
}
