import { useEffect, useState } from 'react'
import ProductCard from './ProductCard'
import Products from './Products'
import { getCatalogProducts } from '../../data/productGroups'
import { getCatalogCopy } from '../../data/catalogTranslations'
import useDialogFocus from './useDialogFocus'

const Collection = ({ language = 'ru', onQuoteRequest = () => {} }) => {
  const [showFullCatalog, setShowFullCatalog] = useState(false)
  const collectionProducts = getCatalogProducts().slice(0, 6)
  const catalogCopy = getCatalogCopy(language)
  const dialogRef = useDialogFocus(showFullCatalog, () => setShowFullCatalog(false))

  const requestQuote = model => {
    setShowFullCatalog(false)
    onQuoteRequest(model)
  }

  useEffect(() => {
    document.body.classList.toggle('no-scroll', showFullCatalog)
    return () => document.body.classList.remove('no-scroll')
  }, [showFullCatalog])

  useEffect(() => {
    if (!showFullCatalog) return
    const onKeyDown = event => {
      if (event.key === 'Escape') setShowFullCatalog(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [showFullCatalog])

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

      {showFullCatalog && (
        <div className="modal-overlay" onClick={() => setShowFullCatalog(false)}>
          <div className="modal-content" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="catalog-title" tabIndex="-1" onClick={event => event.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setShowFullCatalog(false)}
              aria-label={catalogCopy.close}
            >
              ×
            </button>
            <Products language={language} onQuoteRequest={requestQuote} />
          </div>
        </div>
      )}
    </>
  )
}

export default Collection
