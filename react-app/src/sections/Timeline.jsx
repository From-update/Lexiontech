import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROCESS_STEPS } from '../data/siteData.js'
import Reveal from '../components/Reveal.jsx'
import useTimelineCelebration from '../hooks/useTimelineCelebration.js'

gsap.registerPlugin(ScrollTrigger)

export default function Timeline() {
  const sectionRef = useRef(null)
  const fillRef = useRef(null)
  const pointerRef = useRef(null)
  const stepRefs = useRef([])
  const [showLottie, setShowLottie] = useState(false)
  const { burstElement, launchFullScreen, reducedMotion } = useTimelineCelebration()

  useEffect(() => {
    const section = sectionRef.current
    const fill = fillRef.current
    const pointer = pointerRef.current
    const steps = stepRefs.current
    if (!section || !fill || !pointer || !steps.length) return undefined

    const progress = { value: 0 }
    const activated = new Set()
    const activate = (index) => {
      if (activated.has(index)) return
      activated.add(index)
      const step = steps[index]
      step?.classList.add('lit')
      if (index < steps.length - 1) {
        burstElement(step?.querySelector('.tl-dot'), {
          count: index === 0 ? 42 : 18,
          speedMin: index === 0 ? 3 : 2,
          speedMax: index === 0 ? 8.5 : 5.5,
          ringMax: index === 0 ? 72 : 48,
        })
      }
    }
    const update = () => {
      const value = progress.value
      const stacked = window.innerWidth <= 760
      const endPercent = stacked ? 100 : 92
      fill.style.width = `${(value * endPercent).toFixed(2)}%`
      pointer.style.left = `${(value * endPercent).toFixed(2)}%`
      pointer.style.opacity = value > 0.01 ? '1' : '0'
      steps.forEach((_, index) => {
        const threshold = stacked
          ? (index === 0 ? 0.01 : (index + 0.5) / steps.length)
          : (index === 0 ? 0.01 : index / (steps.length - 1))
        if (value >= threshold) activate(index)
      })
    }
    const animation = gsap.timeline({
      paused: true,
      onUpdate: update,
      onComplete: () => {
        const growStep = steps[steps.length - 1]
        growStep?.classList.add('grow-pop')
        launchFullScreen(growStep?.querySelector('.tl-dot'))
        setShowLottie(true)
      },
    })

    if (reducedMotion) {
      steps.forEach((step) => step.classList.add('lit'))
      fill.style.width = '100%'
      pointer.style.opacity = '0'
      return () => animation.kill()
    }

    animation.to(progress, { value: 1, duration: 4.2, ease: 'power2.inOut' })
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        import('@lottiefiles/dotlottie-wc').catch(() => {})
        activate(0)
        animation.play()
      },
    })
    return () => {
      trigger.kill()
      animation.kill()
    }
  }, [burstElement, launchFullScreen, reducedMotion])

  return (
    <section className="section process-section" ref={sectionRef}>
      <div className="container">
        <Reveal as="p" className="eyebrow center">HOW WE WORK</Reveal>
        <Reveal as="h2" className="section-title center">OUR WORK PROCESS</Reveal>
        <div className="timeline">
          <div className="timeline-progress-fill" ref={fillRef} />
          <div className="timeline-pointer" ref={pointerRef} />
          {PROCESS_STEPS.map((step, index) => {
            const isGrow = index === PROCESS_STEPS.length - 1
            return (
              <article
                className={`tl-step${isGrow ? ' tl-step-grow' : ''}`}
                key={step.num}
                ref={(element) => { stepRefs.current[index] = element }}
              >
                <div className="tl-ripple" aria-hidden="true" />
                <div className="tl-dot" aria-hidden="true" />
                {isGrow && showLottie && (
                  <div className="tl-confetti-wrap" aria-hidden="true">
                    <dotlottie-wc src="/assets/confetti.lottie" autoplay />
                  </div>
                )}
                <h3>{step.num} — {step.title}</h3>
                <p>{step.desc}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
