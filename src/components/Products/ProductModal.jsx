import { useEffect } from 'react'
import ProductSpecs from './ProductSpecs'
import { getColorName } from './productQuote'
import { getCatalogCopy, translateProductName, translateType } from '../../data/catalogTranslations'
import { getSiteCopy } from '../../i18n/siteCopy'
import useDialogFocus from './useDialogFocus'

const ProductModal = ({
  product,
  isOpen,
  onClose,
  selectedVariantIndex = 0,
  onVariantChange = () => {},
  onQuoteRequest = () => {},
  language = 'ru',
}) => {
  const catalogCopy = getCatalogCopy(language)
  const copy = getSiteCopy(language).catalog
  const hasVariants = product && product.variants && product.variants.length > 1
  const selectedVariant = hasVariants ? product.variants[selectedVariantIndex] : null
  const displayImage = selectedVariant ? selectedVariant.image : product?.image
  const displayType = selectedVariant ? selectedVariant.type : product?.type
  const displayName = product ? translateProductName(product, language) : ''
  const selectedColor = product ? getColorName(product, selectedVariantIndex, language) : ''
  const dialogRef = useDialogFocus(isOpen, onClose)

  useEffect(() => {
    if (!isOpen) return

    document.body.classList.add('no-scroll')

    return () => {
      const hasAnyOverlay = document.querySelector('.modal-overlay, .product-modal-overlay')
      if (!hasAnyOverlay) {
        document.body.classList.remove('no-scroll')
      }
    }
  }, [isOpen])

  const goToVariant = direction => {
    if (!hasVariants) return
    const total = product.variants.length
    onVariantChange((selectedVariantIndex + direction + total) % total)
  }

  useEffect(() => {
    if (!isOpen || !hasVariants) return
    const onKeyDown = event => {
      if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select')) return
      if (event.key === 'ArrowLeft') goToVariant(-1)
      if (event.key === 'ArrowRight') goToVariant(1)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  if (!isOpen || !product) return null

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-modal-content" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={`product-title-${product.id}`} tabIndex="-1" onClick={event => event.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label={catalogCopy.close}>×</button>

        <div className="product-modal-body">
          <div className="product-modal-image">
            {hasVariants && (
              <button type="button" className="modal-nav prev" onClick={() => goToVariant(-1)} aria-label={catalogCopy.color}>‹</button>
            )}
            <img src={displayImage} alt={displayName} decoding="async" />
            {hasVariants && (
              <button type="button" className="modal-nav next" onClick={() => goToVariant(1)} aria-label={catalogCopy.color}>›</button>
            )}
          </div>

          <div className="product-modal-info">
            <h2 id={`product-title-${product.id}`}>{displayName}</h2>

            <p className="product-modal-category">{translateType(displayType, language)}</p>

            {hasVariants && (
              <div className="product-modal-section">
                <strong>{catalogCopy.color}</strong>
                <p>{selectedColor}</p>
                <div className="modal-color-options" role="group" aria-label={catalogCopy.color}>
                  {product.variants.map((variant, index) => {
                    const colorLabel = getColorName(product, index, language)

                    return (
                      <button
                        key={variant.id}
                        type="button"
                        className={`color-option ${index === selectedVariantIndex ? 'active' : ''}`}
                        onClick={() => onVariantChange(index)}
                        aria-label={colorLabel}
                        aria-pressed={index === selectedVariantIndex}
                        title={colorLabel}
                      >
                        <img src={variant.image} alt="" loading="lazy" decoding="async" />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <ProductSpecs product={product} language={language} detailed className="product-spec-list product-modal-section" />

            <button type="button" className="modal-price-button" onClick={onQuoteRequest}>
              {copy.requestQuote}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductModal
