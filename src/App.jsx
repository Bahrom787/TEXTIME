import { useEffect, useMemo, useState } from 'react'
import Navbar from './components/Header/Navbar'
import Main from './components/Main/Main'
import Footer from './components/Footer/Footer'
import Desc from './components/Header/Desc'
import Collection from './components/Products/Collection'
import BackToTop from './components/BackToTop/BackToTop'
import AiAssistant from './components/AiAssistant/AiAssistant'
import translations from './translations'
import B2BSections from './components/Main/B2BSections'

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

const App = () => {
  const [theme, setTheme] = useState(getStoredTheme)
  const [language, setLanguage] = useState(getStoredLanguage)
  const [quoteModel, setQuoteModel] = useState('')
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
      '.about__text-block, .about__item, .collection-header, .product-card, .footer__wrapper',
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
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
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

  const requestQuote = model => {
    setQuoteModel(model)

    requestAnimationFrame(() => {
      const quoteSection = document.getElementById('quote')
      quoteSection?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <div className={`app theme-${theme}`}>
      <Navbar
        locale={locale}
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onLanguageChange={setLanguage}
      />
      <Desc locale={locale} />
      <Main locale={locale} />
      <Collection language={language} onQuoteRequest={requestQuote} />
      <B2BSections locale={locale} selectedModel={quoteModel} onModelChange={setQuoteModel} />
      <Footer locale={locale} />
      <BackToTop />
      <AiAssistant language={language} />
    </div>
  )
}

export default App
