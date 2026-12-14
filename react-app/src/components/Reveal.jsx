import { createElement, useEffect, useRef } from 'react'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

export default function Reveal({ as = 'div', className = '', children, ...props }) {
  const ref = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const element = ref.current
    const staggered = element.matches('.pillars, .services-grid, .portfolio-grid, .why-list, .founders-grid, .about-values-grid')
    if (staggered) {
      Array.from(element.children).forEach((child, index) => {
        child.style.transitionDelay = `${Math.min(index * 55, 330)}ms`
      })
    }
    if (reducedMotion || !('IntersectionObserver' in window)) {
      element.classList.add('in-view')
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.classList.add('in-view')
        observer.unobserve(element)
      }
    }, { threshold: 0.15 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [reducedMotion])

  return createElement(as, {
    ref,
    className: `reveal ${className}`.trim(),
    ...props,
  }, children)
}
