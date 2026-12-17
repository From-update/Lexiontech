import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_ORIGIN = 'https://lexiontech.in'

function setMetaTag(selector, attrName, attrValue, content) {
  let element = document.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attrName, attrValue)
    document.head.appendChild(element)
  }
  const previous = element.getAttribute('content')
  element.setAttribute('content', content)
  return { element, previous }
}

export default function usePageMeta(title, description, options = {}) {
  const { pathname } = useLocation()
  const { noindex = false } = options

  useEffect(() => {
    const previousTitle = document.title
    const canonicalPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`

    document.title = title

    const updates = [
      setMetaTag('meta[name="description"]', 'name', 'description', description),
      setMetaTag('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow'),
      setMetaTag('meta[property="og:title"]', 'property', 'og:title', title),
      setMetaTag('meta[property="og:description"]', 'property', 'og:description', description),
      setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl),
      setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title),
      setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description),
    ]

    let canonicalTag = document.querySelector('link[rel="canonical"]')
    if (!canonicalTag) {
      canonicalTag = document.createElement('link')
      canonicalTag.setAttribute('rel', 'canonical')
      document.head.appendChild(canonicalTag)
    }
    const previousCanonical = canonicalTag.getAttribute('href')
    canonicalTag.setAttribute('href', canonicalUrl)

    return () => {
      document.title = previousTitle
      if (previousCanonical !== null) canonicalTag.setAttribute('href', previousCanonical)
      updates.forEach(({ element, previous }) => {
        if (previous !== null) element.setAttribute('content', previous)
      })
    }
  }, [title, description, pathname, noindex])
}
