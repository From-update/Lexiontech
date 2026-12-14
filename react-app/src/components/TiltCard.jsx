import { useEffect, useRef } from 'react'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

export default function TiltCard({ children, className = '' }) {
  const ref = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const card = ref.current
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (reducedMotion || !finePointer) return undefined

    const onMove = (event) => {
      if (event.pointerType === 'touch') return
      const rect = card.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      card.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`)
      card.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`)
      card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-6px)`
    }
    const reset = () => {
      card.style.transform = ''
      card.style.removeProperty('--mx')
      card.style.removeProperty('--my')
    }
    card.addEventListener('pointermove', onMove)
    card.addEventListener('pointerleave', reset)
    card.addEventListener('pointercancel', reset)
    return () => {
      card.removeEventListener('pointermove', onMove)
      card.removeEventListener('pointerleave', reset)
      card.removeEventListener('pointercancel', reset)
      reset()
    }
  }, [reducedMotion])

  return <article className={className} ref={ref}>{children}</article>
}
