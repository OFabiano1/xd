import type { ReactNode } from 'react'

// janela de sistema antigo: barra listrada com o título e corpo sólido
export default function Window({
  id,
  title,
  children,
  className,
}: {
  id: string
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={className ? `win ${className}` : 'win'} aria-labelledby={`${id}-t`}>
      <div className="win-bar">
        <h2 id={`${id}-t`}>{title}</h2>
      </div>
      <div className="win-body">{children}</div>
    </section>
  )
}
