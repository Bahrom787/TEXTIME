import { useEffect, useMemo, useState } from 'react'
import Navbar from './components/Header/Navbar'
import Main from './components/Main/Main'
import Footer from './components/Footer/Footer'
import Desc from './components/Header/Desc'
import Collection from './components/Products/Collection'
import BackToTop from './components/BackToTop/BackToTop'
import AiAssistant from './components/AiAssistant/AiAssistant'
import InstallPrompt from './components/InstallPrompt/InstallPrompt'
import translations from './translations'
import B2BSections from './components/Main/B2BSections'
import { emptyQuote } from './lib/quote'
import ScrollProgress from './components/ui/ScrollProgress'
import usePointerEffects from './components/ui/usePointerEffects'
import { getSiteCopy } from './i18n/siteCopy'
import useGraphicsTier from './lib/graphics/useGraphicsTier'

const titleByLanguage = {
  ru: 'TEXTIME — оптовое производство одежды',
  en: 'TEXTIME — wholesale clothing production',
  uz: 'TEXTIME — ulgurji kiyim ishlab chiqarish',
  zh: 'TEXTIME — 批量服装生产',
  tr: 'TEXTIME — toptan kıyafet üretimi',
}

const ogLocaleByLanguage = { ru: 'ru_RU', en: 'en_US', uz: 'uz_UZ', zh: 'zh_CN', tr: 'tr_TR' }

const getStoredTheme = () => {
  if (typeof window === 'undefined') return 'light'

  const savedTheme = localStorage.getItem('textime-theme')
  if (savedTheme === 'dark' || savedTheme === 'light') {
    return savedTheme
  }

  const prefersDark = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false

  return prefersDark ? 'dark' : 'light'
}

const getStoredLanguage = () => {
  if (typeof window === 'undefined') return 'ru'

  const savedLanguage = localStorage.getItem('textime-language')
  return savedLanguage && translations[savedLanguage] ? savedLanguage : 'ru'
}

const quoteDraftKey = 'textime-quote-draft'

const getStoredQuote = () => {
  const empty = emptyQuote()
  if (typeof window === 'undefined') return empty
  try {
    const saved = JSON.parse(sessionStorage.getItem(quoteDraftKey) || 'null')
    if (!saved || typeof saved !== 'object') return empty
    return Object.fromEntries(Object.keys(empty).map(key => [key, typeof saved[key] === 'string' ? saved[key] : '']))
  } catch {
    return empty
  }
}

const App = () => {
  const [theme, setTheme] = useState(getStoredTheme)
  const [language, setLanguage] = useState(getStoredLanguage)
  const [quote, setQuote] = useState(getStoredQuote)
  usePointerEffects()
  const graphics = useGraphicsTier()
  const locale = useMemo(() => translations[language] ?? translations.ru, [language])

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#05050b' : '#f5f3f0')
    localStorage.setItem('textime-theme', theme)
  }, [theme])

  useEffect(() => {
    const title = titleByLanguage[language] || titleByLanguage.ru
    const description = locale?.hero?.description || ''

    document.documentElement.lang = language
    document.title = title

    const metaDescription = document.querySelector('meta[name="description"]')
    const metaOgTitle = document.querySelector('meta[property="og:title"]')
    const metaOgDescription = document.querySelector('meta[property="og:description"]')
    const metaOgLocale = document.querySelector('meta[property="og:locale"]')

    metaDescription?.setAttribute('content', description)
    metaOgTitle?.setAttribute('content', title)
    metaOgDescription?.setAttribute('content', description)
    metaOgLocale?.setAttribute('content', ogLocaleByLanguage[language] || 'ru_RU')

    localStorage.setItem('textime-language', language)
  }, [language, locale])

  useEffect(() => {
    const revealItems = document.querySelectorAll(
      '.about__text-block, .about__item, .collection-header, .product-card, .footer__wrapper, .b2b-section .section-label, .b2b-section h2, .process-list, .private-label, .faq-list details, .quote-layout > *',
    )

    if (!revealItems.length) return

    if (!('IntersectionObserver' in window)) {
      revealItems.forEach(item => item.classList.add('is-revealed'))
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return

          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0, rootMargin: '0px 0px -8% 0px' },
    )

    revealItems.forEach(item => {
      item.classList.add('reveal-on-scroll')
      observer.observe(item)
    })

    return () => observer.disconnect()
  }, [])

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
  }

  useEffect(() => {
    try {
      sessionStorage.setItem(quoteDraftKey, JSON.stringify(quote))
    } catch {
      // Storage can be unavailable in private mode; the form still works.
    }
  }, [quote])

  const requestQuote = ({ model = '', article = '', color = '', photo = '' } = {}) => {
    setQuote(prev => ({ ...prev, model, article, color, photo }))

    requestAnimationFrame(() => {
      const quoteSection = document.getElementById('quote')
      quoteSection?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      document.getElementById('quote-quantity')?.focus({ preventScroll: true })
    })
  }

  return (
    <div className={`app theme-${theme}`}>
      <a className="skip-link" href="#main">{getSiteCopy(language).skipToContent}</a>
      <ScrollProgress />
      <Navbar
        locale={locale}
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onLanguageChange={setLanguage}
        graphics={graphics}
      />
      <main id="main" tabIndex="-1">
        <Desc locale={locale} theme={theme} graphics={graphics} />
        <Main locale={locale} />
        <Collection language={language} onQuoteRequest={requestQuote} />
        <B2BSections locale={locale} language={language} quote={quote} onQuoteChange={setQuote} />
      </main>
      <Footer locale={locale} language={language} theme={theme} graphics={graphics} />
      <BackToTop language={language} />
      <AiAssistant language={language} locale={locale} />
      <InstallPrompt language={language} />
    </div>
  )
}

export default App
