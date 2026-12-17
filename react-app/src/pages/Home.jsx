import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import usePageMeta from '../hooks/usePageMeta.js'
import CallToAction from '../sections/CallToAction.jsx'
import Founders from '../sections/Founders.jsx'
import Hero from '../sections/Hero.jsx'
import Intro from '../sections/Intro.jsx'
import LocalFocusTags from '../sections/LocalFocusTags.jsx'
import ServicesGrid from '../sections/ServicesGrid.jsx'
import TechnologyEcosystem from '../sections/TechnologyEcosystem.jsx'
import Timeline from '../sections/Timeline.jsx'
import WhyChooseUs from '../sections/WhyChooseUs.jsx'

export default function Home() {
  const location = useLocation()
  usePageMeta(
    'LexionTech Solution — Best IT Company in Pollachi & Coimbatore | Software, AI & Web Solutions',
    'LexionTech Solution is a trusted IT, software development, AI, SaaS, ERP & CRM, cloud hosting, and digital marketing company based in Pollachi, serving Coimbatore and businesses worldwide.',
  )

  useEffect(() => {
    if (!location.hash) return undefined
    const frame = requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [location.hash])

  return (
    <div className="page active" id="route-home">
      <Hero />
      <Intro />
      <ServicesGrid />
      <WhyChooseUs />
      <TechnologyEcosystem />
      <Timeline />
      <Founders />
      <LocalFocusTags />
      <CallToAction />
    </div>
  )
}
