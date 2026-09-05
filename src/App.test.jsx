import { render, screen } from '@testing-library/react'
import App from './App'
import translations from './translations'

describe('App', () => {
  const locale = translations.ru

  it('renders the brand logo link', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /TEXTIME/i })).toBeInTheDocument()
  })

  it('renders navigation links (desktop and mobile duplicates)', () => {
    render(<App />)
    expect(screen.getAllByRole('link', { name: locale.nav.about }).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByRole('link', { name: locale.nav.collection }).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByRole('link', { name: locale.nav.contact }).length).toBeGreaterThanOrEqual(1)
  })

  it('renders hero section with CTA buttons', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: locale.hero.title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: locale.hero.quoteBtn })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: locale.hero.primaryBtn })).toBeInTheDocument()
  })

  it('renders footer contact email and phones', () => {
    render(<App />)
    expect(screen.getAllByRole('link', { name: locale.footer.email }).length).toBeGreaterThan(0)
    locale.footer.phones.forEach(phone => {
      expect(screen.getByRole('link', { name: phone })).toBeInTheDocument()
    })
    expect(screen.getByText(locale.footer.copyright)).toBeInTheDocument()
  })
})
