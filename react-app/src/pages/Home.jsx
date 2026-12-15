import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import usePageMeta from '../hooks/usePageMeta.js'
import CallToAction from '../sections/CallToAction.jsx'
import ClientLogoCarousel from '../sections/ClientLogoCarousel.jsx'
import Founders from '../sections/Founders.jsx'
import Hero from '../sections/Hero.jsx'
import Intro from '../sections/Intro.jsx'
import ServicesGrid from '../sections/ServicesGrid.jsx'
import TechnologyEcosystem from '../sections/TechnologyEcosystem.jsx'
import Timeline from '../sections/Timeline.jsx'
import WhyChooseUs from '../sections/WhyChooseUs.jsx'

export default function Home() {
  const location = useLocation()
  usePageMeta(
    'LexionTech Solution — Branding | Marketing | Growing',
    'LexionTech Solution — your trusted partner for web, app, software, server and digital solutions.',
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
      <ClientLogoCarousel />
      <ServicesGrid />
      <WhyChooseUs />
      <TechnologyEcosystem />
      <Timeline />
      <Founders />
      <CallToAction />
    </div>
  )
}
