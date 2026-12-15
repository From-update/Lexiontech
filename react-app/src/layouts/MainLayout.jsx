import { createElement, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Lenis from 'lenis'
import { useLocation, useOutlet } from 'react-router-dom'
import BackToTop from '../components/BackToTop.jsx'
import CustomCursor from '../components/CustomCursor.jsx'
import EntryPortal from '../components/EntryPortal.jsx'
import Footer from '../components/Footer.jsx'
import HeroBackground from '../components/HeroBackground.jsx'
import Navbar from '../components/Navbar.jsx'
import ParallaxEffects from '../components/ParallaxEffects.jsx'
import Preloader from '../components/Preloader.jsx'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

export default function MainLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const reducedMotion = usePrefersReducedMotion()
  const lenisRef = useRef(null)
  const [loadingComplete, setLoadingComplete] = useState(false)
  const [portalVisible, setPortalVisible] = useState(false)
  const [entered, setEntered] = useState(reducedMotion)

  const finishLoading = useCallback(() => {
    setLoadingComplete(true)
    if (!reducedMotion) setPortalVisible(true)
    else setEntered(true)
  }, [reducedMotion])

  const enterSite = useCallback(() => {
    setEntered(true)
    lenisRef.current?.start()
    window.dispatchEvent(new CustomEvent('portal:enter'))
  }, [])

  const finishPortal = useCallback(() => setPortalVisible(false), [])

  useEffect(() => {
    if (reducedMotion) return undefined

    const lenis = new Lenis({
      duration: 1.15,
      easing: (value) => Math.min(1, 1.001 - Math.pow(2, -10 * value)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    })
    lenisRef.current = lenis
    lenis.stop()
    let frame = 0

    const raf = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    const onVisibilityChange = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      } else if (!document.hidden && !frame) {
        frame = requestAnimationFrame(raf)
      }
    }

    frame = requestAnimationFrame(raf)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!lenisRef.current) return
    if (entered) lenisRef.current.start()
    else lenisRef.current.stop()
  }, [entered, reducedMotion])

  useEffect(() => {
    let frame = 0
    let fallbackTimer
    let observer
    const targetId = location.hash ? decodeURIComponent(location.hash.slice(1)) : null
    const scrollToTarget = () => {
      const target = targetId ? document.getElementById(targetId) : null
      if (targetId && !target) return false

      const top = target
        ? Math.max(0, window.scrollY + target.getBoundingClientRect().top - 80)
        : 0
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' })
      if (observer) observer.disconnect()
      window.clearTimeout(fallbackTimer)
      return true
    }

    frame = requestAnimationFrame(() => {
      if (scrollToTarget()) {
        window.dispatchEvent(new CustomEvent('route:changed', {
          detail: { route: location.pathname },
        }))
        return
      }

      observer = new MutationObserver(() => {
        scrollToTarget()
      })
      observer.observe(document.getElementById('main-content') || document.body, {
        childList: true,
        subtree: true,
      })
      fallbackTimer = window.setTimeout(() => {
        if (observer) observer.disconnect()
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
      }, 5000)
      window.dispatchEvent(new CustomEvent('route:changed', {
        detail: { route: location.pathname },
      }))
    })
    return () => {
      cancelAnimationFrame(frame)
      if (observer) observer.disconnect()
      window.clearTimeout(fallbackTimer)
    }
  }, [location.pathname, location.hash, entered, reducedMotion])

  const scrollToTop = useCallback(() => {
    if (lenisRef.current && !reducedMotion) {
      lenisRef.current.scrollTo(0, { duration: 1.1 })
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }, [reducedMotion])
  const transitionContent = createElement(
    motion.div,
    {
      className: 'page-transition',
      key: location.pathname,
      initial: reducedMotion ? false : { opacity: 0, y: 8 },
      animate: { opacity: 1, y: 0 },
      exit: reducedMotion ? undefined : { opacity: 0, y: -8 },
      transition: { duration: reducedMotion ? 0 : 0.28, ease: 'easeOut' },
    },
    createElement(
      Suspense,
      { fallback: <div className="section" aria-live="polite">Loading page…</div> },
      outlet,
    ),
  )

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      {!loadingComplete && <Preloader onComplete={finishLoading} />}
      {portalVisible && <EntryPortal onEnter={enterSite} onComplete={finishPortal} />}
      <HeroBackground reducedMotion={reducedMotion} entered={entered} />
      <CustomCursor />
      <ParallaxEffects />
      <Navbar />
      <main id="app" className="route-frame">
        <div id="main-content" tabIndex="-1">
          <AnimatePresence mode="wait" initial={false}>
            {transitionContent}
          </AnimatePresence>
        </div>
      </main>
      <Footer />
      <BackToTop scrollToTop={scrollToTop} />
    </>
  )
}
