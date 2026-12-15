import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getSiteCopy } from '../../i18n/siteCopy'
import { lockScroll, unlockScroll } from '../../lib/scrollLock'
import { ChevronDown, Moon, Sun } from 'lucide-react'
import LiquidLogo from '../Visual/LiquidLogo'

const Navbar = ({ locale, theme, onToggleTheme, language, onLanguageChange, graphics = 'off' }) => {
  const [isLangOpen, setIsLangOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const langButtonRef = useRef(null)
  const burgerRef = useRef(null)
  const uiCopy = getSiteCopy(language).ui

  const languages = [
    { code: 'ru', label: 'RU', name: 'Русский' },
    { code: 'en', label: 'EN', name: 'English' },
    { code: 'zh', label: 'ZH', name: '中文' },
    { code: 'uz', label: 'UZ', name: 'O\'zbek' },
    { code: 'tr', label: 'TR', name: 'Türkçe' }
  ]

  const currentLang = languages.find(lang => lang.code === language)

  useEffect(() => {
    if (!isMobileMenuOpen) return
    lockScroll()
    const onKeyDown = event => {
      if (event.key !== 'Escape') return
      setIsMobileMenuOpen(false)
      burgerRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      unlockScroll()
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (!isMobileMenuOpen) return
    const desktop = window.matchMedia?.('(min-width: 961px)')
    if (!desktop) return
    const onChange = event => {
      if (event.matches) setIsMobileMenuOpen(false)
    }
    desktop.addEventListener?.('change', onChange)
    return () => desktop.removeEventListener?.('change', onChange)
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (!isLangOpen) return
    const onKeyDown = event => {
      if (event.key !== 'Escape') return
      setIsLangOpen(false)
      langButtonRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isLangOpen])

  const closeMobileMenu = () => setIsMobileMenuOpen(false)

  return (
    <nav className="nav">
      <div className='container nav__wrapper'>
        <LiquidLogo as="a" href="#top" className="logo" mode="hover" enabled={graphics === 'full'} theme={theme} />
        <ul className="menu">
          <li><a href="#about">{locale.nav.about}</a></li>
          <li><a href="#collection">{locale.nav.collection}</a></li>
          <li><a href="#contact">{locale.nav.contact}</a></li>
        </ul>
        <div className="nav__tools">
          <button
            type="button"
            className="theme-button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? locale.nav.light : locale.nav.dark}
          >
            <span className="theme-icon" aria-hidden="true">{theme === 'dark' ? <Sun size={16} strokeWidth={2} /> : <Moon size={16} strokeWidth={2} />}</span>
            <span className="theme-label">{theme === 'dark' ? locale.nav.light : locale.nav.dark}</span>
          </button>
          <div className="lang-dropdown">
            <button
              ref={langButtonRef}
              type="button"
              className="lang-button"
              aria-label={`${uiCopy.chooseLanguage}: ${currentLang.name}`}
              onClick={() => setIsLangOpen(!isLangOpen)}
              aria-expanded={isLangOpen}
              aria-haspopup="listbox"
            >
              <span className="lang-label">{currentLang.label}</span>
              <span className={`lang-arrow ${isLangOpen ? 'is-open' : ''}`} aria-hidden="true"><ChevronDown size={14} strokeWidth={2.2} /></span>
            </button>
            {isLangOpen && (
              <ul className="lang-menu" role="listbox">
                {languages.map((lang) => (
                  <li key={lang.code} role="option" aria-selected={lang.code === language}>
                    <button
                      type="button"
                      className={`lang-option ${lang.code === language ? 'active' : ''}`}
                      onClick={() => {
                        onLanguageChange(lang.code)
                        setIsLangOpen(false)
                      }}
                    >
                      <span className="lang-code">{lang.label}</span>
                      <span className="lang-name">{lang.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button
            ref={burgerRef}
            type="button"
            className={`nav__burger ${isMobileMenuOpen ? 'is-open' : ''}`}
            onClick={() => setIsMobileMenuOpen(open => !open)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? uiCopy.closeMenu : uiCopy.openMenu}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
      {isLangOpen && <div className="lang-overlay" onClick={() => setIsLangOpen(false)} />}

      <div
        id="mobile-menu"
        className={`mobile-menu ${isMobileMenuOpen ? 'is-open' : ''}`}
        aria-hidden={!isMobileMenuOpen}
        inert={!isMobileMenuOpen}
      >
        <ul className="mobile-menu__list">
          <li><a href="#about" onClick={closeMobileMenu}>{locale.nav.about}</a></li>
          <li><a href="#collection" onClick={closeMobileMenu}>{locale.nav.collection}</a></li>
          <li><a href="#contact" onClick={closeMobileMenu}>{locale.nav.contact}</a></li>
        </ul>
      </div>
      {/* The nav has a backdrop filter, which would trap a fixed overlay inside the
          nav bar, so the dimming layer is rendered straight into <body>. */}
      {createPortal(
        <div
          className={`mobile-menu-overlay ${isMobileMenuOpen ? 'is-open' : ''}`}
          onClick={closeMobileMenu}
          aria-hidden="true"
        />,
        document.body,
      )}
    </nav>
  )
}

export default Navbar
