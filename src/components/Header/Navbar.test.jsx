import { fireEvent, render, screen, within } from '@testing-library/react'
import App from '../../App'
import { getSiteCopy } from '../../i18n/siteCopy'
import { getCatalogCopy } from '../../data/catalogTranslations'

describe('navigation, menu and catalog controls', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('keeps the closed mobile menu out of reach and closes it on Escape', () => {
    render(<App />)
    const ui = getSiteCopy('ru').ui
    const burger = screen.getByRole('button', { name: ui.openMenu })
    const menu = document.getElementById('mobile-menu')
    expect(menu).toHaveAttribute('aria-hidden', 'true')
    expect(menu).toHaveAttribute('inert')

    fireEvent.click(burger)
    expect(menu).toHaveAttribute('aria-hidden', 'false')
    expect(menu).not.toHaveAttribute('inert')
    expect(burger).toHaveAccessibleName(ui.closeMenu)
    expect(document.body).toHaveClass('no-scroll')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(menu).toHaveAttribute('aria-hidden', 'true')
    expect(document.body).not.toHaveClass('no-scroll')
    expect(document.activeElement).toBe(burger)
  })

  it('closes the language list on Escape and returns focus to its button', () => {
    render(<App />)
    const button = screen.getByRole('button', { name: new RegExp(getSiteCopy('ru').ui.chooseLanguage) })
    fireEvent.click(button)
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(document.activeElement).toBe(button)
  })

  it('translates the back-to-top button', () => {
    localStorage.setItem('textime-language', 'en')
    render(<App />)
    expect(screen.getByRole('button', { name: getSiteCopy('en').ui.backToTop, hidden: true })).toBeInTheDocument()
  })

  it('lists each translated product type once and opens dialogs outside the page flow', () => {
    localStorage.setItem('textime-language', 'uz')
    render(<App />)
    const catalog = getCatalogCopy('uz')
    fireEvent.click(screen.getByRole('button', { name: catalog.fullCatalog }))
    const dialog = screen.getByRole('dialog', { name: catalog.catalogTitle })
    expect(dialog.closest('.modal-overlay').parentElement).toBe(document.body)
    const options = within(within(dialog).getByLabelText(catalog.productType)).getAllByRole('option')
    const labels = options.map(option => option.textContent)
    expect(labels.filter(label => label === 'Legginslar')).toHaveLength(1)
    expect(document.body).toHaveClass('no-scroll')
  })
})
