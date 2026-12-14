import { useEffect, useRef } from 'react'

interface Props {
  onVisible: () => void
  disabled: boolean
}

/** Elemento invisível no fim da lista: quando aparece na tela, pede a próxima página. */
export default function InfiniteSentinel({ onVisible, disabled }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const callback = useRef(onVisible)
  callback.current = onVisible

  useEffect(() => {
    if (disabled || !ref.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) callback.current()
      },
      { rootMargin: '600px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [disabled])

  return <div ref={ref} aria-hidden="true" style={{ height: 1 }} />
}
