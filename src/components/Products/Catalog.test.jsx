import { fireEvent, render, screen, within } from '@testing-library/react'
import App from '../../App'
import { getSiteCopy } from '../../i18n/siteCopy'
import { getCatalogCopy } from '../../data/catalogTranslations'
import { getCatalogProducts } from '../../data/productGroups'
import { getQuoteSelection } from './productQuote'

vi.mock('../../data/productSpecs', () => ({
  getProductSpecs: id => (id === 29 ? { article: 'TX-2900', composition: '100% хлопок', density: '180 г/м²', colorNames: ['Белый', 'Чёрный'] } : {}),
}))

const site = getSiteCopy('ru')
const catalog = getCatalogCopy('ru')

const openFullCatalog = () => {
  fireEvent.click(screen.getByRole('button', { name: catalog.fullCatalog }))
  return screen.getByRole('dialog', { name: catalog.catalogTitle })
}

describe('what a request says about the model', () => {
  it('is different for every model and color, though names repeat and articles are not set yet', () => {
    const photos = getCatalogProducts().flatMap(product => (
      Array.from({ length: Math.max(product.variants.length, 1) }, (_, index) => getQuoteSelection(product, index, 'ru').photo)
    ))
    expect(photos).toHaveLength(73)
    expect(photos.every(Boolean)).toBe(true)
    expect(new Set(photos).size).toBe(photos.length)
  })
})

describe('catalog', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('finds a model by article and shows "Уточняется при расчёте" when the minimum batch is unknown', () => {
    render(<App />)
    const dialog = openFullCatalog()
    fireEvent.change(within(dialog).getByLabelText(catalog.search), { target: { value: 'tx 2900' } })
    expect(within(dialog).getByText(`${catalog.found} 1`)).toBeInTheDocument()
    expect(within(dialog).getByText('TX-2900')).toBeInTheDocument()
    expect(within(dialog).getByText(site.catalog.moqPending)).toBeInTheDocument()
  })

  it('closes only the product card on Escape, keeps filters and returns focus to its button', () => {
    render(<App />)
    const dialog = openFullCatalog()
    const search = within(dialog).getByLabelText(catalog.search)
    fireEvent.change(search, { target: { value: 'TX-2900' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Чёрный' }))
    const details = within(dialog).getByRole('button', { name: catalog.details })
    details.focus()
    fireEvent.click(details)

    const card = screen.getAllByRole('dialog').at(-1)
    expect(within(card).getByText('100% хлопок')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(screen.getByRole('dialog', { name: catalog.catalogTitle })).toBeInTheDocument()
    expect(search).toHaveValue('TX-2900')
    expect(document.activeElement).toBe(details)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('carries the selected model, article and color into the quote form', () => {
    render(<App />)
    const dialog = openFullCatalog()
    fireEvent.change(within(dialog).getByLabelText(catalog.search), { target: { value: 'TX-2900' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Чёрный' }))
    fireEvent.click(within(dialog).getByRole('button', { name: catalog.details }))
    const card = screen.getAllByRole('dialog').at(-1)
    fireEvent.click(within(card).getByRole('button', { name: site.catalog.requestQuote }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText(new RegExp(`^${site.form.model}`))).toHaveValue('Боксеры')
    expect(screen.getByLabelText(new RegExp(`^${site.form.article}`))).toHaveValue('TX-2900')
    expect(document.getElementById('quote-color')).toHaveValue('Чёрный')
  })
})
