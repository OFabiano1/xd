import { useRef, useState } from 'react'

/** O adesivo da primeira tela. Com mouse dá pra arrastar; no toque fica quieto, pra não atrapalhar a rolagem. */
export default function Sticker({ src }: { src: string }) {
  const [at, setAt] = useState({ x: 0, y: 0 })
  const grab = useRef<{ x: number; y: number } | null>(null)
  return (
    <img
      className="bomb"
      src={src}
      alt=""
      width={440}
      height={403}
      draggable={false}
      style={{ translate: `${at.x}px ${at.y}px` }}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return
        grab.current = { x: e.clientX - at.x, y: e.clientY - at.y }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => grab.current && setAt({ x: e.clientX - grab.current.x, y: e.clientY - grab.current.y })}
      onPointerUp={() => (grab.current = null)}
      onPointerCancel={() => (grab.current = null)}
    />
  )
}
