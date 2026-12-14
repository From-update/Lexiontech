import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bot,
  ChartNoAxesCombined,
  CircleHelp,
  Cloud,
  Code2,
  Database,
  Globe,
  Lightbulb,
  Layers3,
  Megaphone,
  Server,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'

const groups = [
  { name: 'Products', items: [
    ['SaaS Products', Cloud, 'Ready-to-use cloud software'],
    ['AI Solutions', Bot, 'Automation, chatbots & ML models'],
    ['ERP & CRM Development', ChartNoAxesCombined, 'Custom business platforms'],
  ] },
  { name: 'Development', items: [
    ['Software Development', Code2, 'Custom web & desktop software'],
    ['Mobile App Development', Smartphone, 'iOS & Android apps'],
  ] },
  { name: 'Infrastructure', items: [
    ['Cloud Hosting', Globe, 'Scalable, high-uptime servers'],
    ['Web Hosting', Server, 'Fast, secure website hosting'],
    ['Backup & Disaster Recovery', Database, 'Keep your data safe & recoverable'],
  ] },
  { name: 'Security & Data', items: [
    ['Cybersecurity', ShieldCheck, 'Audits, monitoring & protection'],
    ['Data Management', Database, 'Storage, pipelines & analytics'],
  ] },
  { name: 'Marketing', items: [
    ['Digital Marketing', Megaphone, 'SEO, social media & paid campaigns'],
  ] },
  { name: 'Advice', items: [
    ['IT Consulting', Lightbulb, 'Strategy and technology planning'],
    ['Not sure yet', CircleHelp, "We'll help you figure it out"],
  ] },
]

const options = groups.flatMap((group) => group.items.map(([name, icon, description]) => ({
  name,
  icon,
  description,
  group: group.name,
})))

export default function ServicePicker({ value, onChange, labelId = 'serviceLabel' }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const searchRef = useRef(null)
  const triggerRef = useRef(null)
  const containerRef = useRef(null)
  const focusTimerRef = useRef(0)
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return options.filter((option) => (
      !needle || `${option.name} ${option.description} ${option.group}`.toLowerCase().includes(needle)
    ))
  }, [query])
  const selected = options.find((option) => option.name === value)
  const SelectedIcon = selected?.icon || Layers3

  useEffect(() => {
    if (!open) return undefined
    const closeOnOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [open])

  useEffect(() => {
    if (open) {
      document.getElementById(`service-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex, open])

  useEffect(() => () => window.clearTimeout(focusTimerRef.current), [])

  const selectOption = (option) => {
    onChange(option.name)
    setOpen(false)
    setQuery('')
    triggerRef.current?.focus()
  }
  const openMenu = () => {
    setOpen(true)
    setQuery('')
    setActiveIndex(Math.max(0, options.findIndex((option) => option.name === value)))
    focusTimerRef.current = window.setTimeout(() => {
      if (window.innerWidth > 520) searchRef.current?.focus()
    }, 0)
  }
  const handleKeyDown = (event) => {
    if (!open && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      openMenu()
      return
    }
    if (!open) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % Math.max(1, shown.length))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + shown.length) % Math.max(1, shown.length))
    } else if (event.key === 'Enter' && shown[activeIndex]) {
      event.preventDefault()
      selectOption(shown[activeIndex])
    } else if (event.key === 'Escape') {
      setOpen(false)
      triggerRef.current?.focus()
    }
  }
  let lastGroup = ''

  return (
    <div className={`dd${open ? ' open' : ''}`} onKeyDown={handleKeyDown} ref={containerRef}>
      <div className={`picker-control${selected ? ' has-value' : ''}`}>
        <button
          type="button"
          ref={triggerRef}
          className="trigger"
          aria-labelledby={labelId}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls="service-options"
          onClick={() => (open ? setOpen(false) : openMenu())}
        >
          <span className="badge" aria-hidden="true"><SelectedIcon size={17} /></span>
          <span className={`tx${selected ? '' : ' ph'}`}>
            <span className="t">{selected?.name || 'Select a service'}</span>
            <span className="d">{selected?.description || "Choose what you're looking for"}</span>
          </span>
          <svg className="chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 8l5 5 5-5" />
          </svg>
        </button>
        {selected && (
          <button
            type="button"
            className="clear"
            aria-label="Clear selected service"
            onClick={() => onChange('')}
          >
            ✕
          </button>
        )}
      </div>
      <div className="menu" aria-hidden={!open} inert={!open}>
        <div className="searchrow">
          <input
            ref={searchRef}
            className="search"
            type="search"
            placeholder="Search services…"
            autoComplete="off"
            aria-label="Search services"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls="service-options"
            aria-activedescendant={shown[activeIndex] ? `service-option-${activeIndex}` : undefined}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
          />
        </div>
        <div className="scroll" id="service-options" role="listbox" aria-label="Available services" data-lenis-prevent>
          {shown.length === 0 && (
            <div className="empty">No services match “{query.trim()}”.<br />Try “hosting” or “security”.</div>
          )}
          {shown.map((option, index) => {
            const showGroup = option.group !== lastGroup
            const OptionIcon = option.icon
            lastGroup = option.group
            return (
              <div key={option.name}>
                {showGroup && <div className="grp" role="presentation">{option.group}</div>}
                <button
                  type="button"
                  id={`service-option-${index}`}
                  className={`opt${index === activeIndex ? ' active' : ''}`}
                  role="option"
                  aria-selected={value === option.name}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => selectOption(option)}
                >
                  <span className="badge" aria-hidden="true"><OptionIcon size={16} /></span>
                  <span>
                    <span className="t">{option.name}</span>
                    <span className="d">{option.description}</span>
                  </span>
                </button>
              </div>
            )
          })}
        </div>
        <div className="foot" aria-hidden="true">
          <span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span>
          <span><kbd>Enter</kbd> select</span>
          <span><kbd>Esc</kbd> close</span>
        </div>
      </div>
      {open && <button className="scrim" aria-label="Close service list" onClick={() => setOpen(false)} />}
    </div>
  )
}
