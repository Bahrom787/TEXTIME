import { useState } from 'react'
import { createPortal } from 'react-dom'
import ProductCard from './ProductCard'
import Products from './Products'
import { getCatalogProducts } from '../../data/productGroups'
import { getCatalogCopy } from '../../data/catalogTranslations'
import useDialogFocus from './useDialogFocus'
import useModalPresence from './useModalPresence'

const Collection = ({ language = 'ru', onQuoteRequest = () => {} }) => {
  const [showFullCatalog, setShowFullCatalog] = useState(false)
  const collectionProducts = getCatalogProducts().slice(0, 6)
  const catalogCopy = getCatalogCopy(language)
  const dialogRef = useDialogFocus(showFullCatalog, () => setShowFullCatalog(false))
  const { isRendered, isClosing } = useModalPresence(showFullCatalog)

  const requestQuote = selection => {
    setShowFullCatalog(false)
    onQuoteRequest(selection)
  }

  return (
    <>
      <section className="collection-section" id="collection">
        <div className="container">
          <div className="collection-header">
            <h2>{catalogCopy.featuredTitle}</h2>
            <p className="collection-subtitle">{catalogCopy.featuredSubtitle}</p>
          </div>

          <div className="collection-grid">
            {collectionProducts.map(product => (
              <ProductCard key={product.id} product={product} language={language} onQuoteRequest={requestQuote} />
            ))}
          </div>

          <div className="catalog-footer">
            <button
              type="button"
              className="catalog-button"
              onClick={() => setShowFullCatalog(true)}
            >
              <span>{catalogCopy.fullCatalog}</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M7 9l5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {isRendered && createPortal(
        <div className={`modal-overlay ${isClosing ? 'is-closing' : ''}`} onClick={() => setShowFullCatalog(false)} aria-hidden={isClosing || undefined} inert={isClosing}>
          <div className="modal-frame" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="catalog-title" tabIndex="-1" onClick={event => event.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowFullCatalog(false)}
              aria-label={catalogCopy.close}
            />
            <div className="modal-content">
              <Products language={language} onQuoteRequest={requestQuote} />
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

export default Collection
