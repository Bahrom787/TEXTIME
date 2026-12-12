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

describe('contacts', () => {
  it('hides social icons the firm has no page for and keeps working contacts', () => {
    render(<App />)
    expect(screen.queryByRole('link', { name: 'Facebook' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Instagram' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Telegram' })).toHaveAttribute('href', 'https://t.me/BakhriddinB')
    expect(screen.getByRole('link', { name: '+998 97 750 00 55' })).toHaveAttribute('href', 'tel:+998977500055')
  })
})

describe('accessibility', () => {
  it('has one main landmark and a skip link that points to it', () => {
    render(<App />)
    const main = screen.getByRole('main')
    expect(main).toHaveAttribute('id', 'main')
    expect(screen.getByRole('link', { name: 'Перейти к содержимому' })).toHaveAttribute('href', '#main')
  })

  it('uses a valid autocomplete token on the contact field', () => {
    render(<App />)
    expect(document.getElementById('quote-contact')).toHaveAttribute('autocomplete', 'tel')
  })
})
