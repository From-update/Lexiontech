import { useEffect } from 'react'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

export default function ParallaxEffects() {
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const clearOffsets = () => {
      document.querySelectorAll('[data-parallax]').forEach((element) => {
        element.style.removeProperty('transform')
        delete element.dataset.parallaxOffset
      })
    }
    if (reducedMotion) {
      clearOffsets()
      return undefined
    }

    let frame = 0
    const update = () => {
      frame = 0
      if (window.innerWidth <= 760) {
        document.querySelectorAll('[data-parallax]').forEach((element) => {
          element.style.transform = ''
          delete element.dataset.parallaxOffset
        })
        return
      }
      const viewportHeight = window.innerHeight
      document.querySelectorAll('[data-parallax]').forEach((element) => {
        const rect = element.getBoundingClientRect()
        if (rect.bottom < -200 || rect.top > viewportHeight + 200) return
        const factor = Number.parseFloat(element.getAttribute('data-parallax')) || 0
        const horizontal = element.getAttribute('data-parallax-axis') === 'x'
        const previousOffset = Number.parseFloat(element.dataset.parallaxOffset) || 0
        const center = rect.top + rect.height / 2 - viewportHeight / 2 - (horizontal ? 0 : previousOffset)
        const offset = center * factor
        element.dataset.parallaxOffset = offset.toFixed(1)
        const transform = horizontal
          ? `translate3d(${offset.toFixed(1)}px,0,0)`
          : `translate3d(0,${offset.toFixed(1)}px,0)`
        element.style.transform = transform
      })
    }
    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onVisibilityChange = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      } else if (!document.hidden) {
        requestUpdate()
      }
    }
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    window.addEventListener('route:changed', requestUpdate)
    document.addEventListener('visibilitychange', onVisibilityChange)
    requestUpdate()
    return () => {
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
      window.removeEventListener('route:changed', requestUpdate)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (frame) cancelAnimationFrame(frame)
      clearOffsets()
    }
  }, [reducedMotion])

  return null
}
