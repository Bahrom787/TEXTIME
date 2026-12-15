import { useCallback, useEffect, useState } from 'react'
import ProductModal from './ProductModal'
import ProductSpecs from './ProductSpecs'
import { getColorName, getQuoteSelection } from './productQuote'
import { getCatalogCopy, translateProductName, translateType } from '../../data/catalogTranslations'
import { getSiteCopy } from '../../i18n/siteCopy'
import { productPhoto, productThumb } from '../../lib/productImage'

const ProductCard = ({ product, selectedType = 'all', language = 'ru', onQuoteRequest = () => {} }) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0)

  const catalogCopy = getCatalogCopy(language)
  const copy = getSiteCopy(language).catalog
  const hasVariants = product.variants && product.variants.length > 1
  const selectedVariant = hasVariants ? product.variants[selectedVariantIndex] : null
  const displayImage = selectedVariant ? selectedVariant.image : product.image
  const displayType = selectedVariant ? selectedVariant.type : product.type
  const displayName = translateProductName(product, language)
  const selectedColor = getColorName(product, selectedVariantIndex, language)
  const [loadedImage, setLoadedImage] = useState('')
  const imageLoaded = loadedImage === displayImage
  const markLoaded = () => setLoadedImage(displayImage)
  // A cached image can finish before React attaches onLoad, so check on mount too.
  const imageRef = useCallback(node => {
    if (node?.complete && node.naturalWidth > 0) setLoadedImage(displayImage)
  }, [displayImage])

  useEffect(() => {
    if (!hasVariants || selectedType === 'all') return

    const selectedLabel = translateType(selectedType, language)
    const matchingVariantIndex = product.variants.findIndex(
      variant => variant.type === selectedType || translateType(variant.type, language) === selectedLabel,
    )

    if (matchingVariantIndex >= 0) {
      setSelectedVariantIndex(matchingVariantIndex)
    }
  }, [hasVariants, product.variants, selectedType, language])

  const requestQuote = () => {
    setIsModalOpen(false)
    onQuoteRequest(getQuoteSelection(product, selectedVariantIndex, language))
  }

  return (
    <>
      <div className="product-card spotlight tilt">
        <div className={`product-image ${imageLoaded ? 'is-loaded' : ''}`}>
          <img ref={imageRef} {...productPhoto(displayImage)} alt={displayName} width="960" height="1280" loading="lazy" decoding="async" onLoad={markLoaded} onError={markLoaded} />
        </div>

        <div className="product-info">
          <h3>{displayName}</h3>
          <p className="category">{translateType(displayType, language)}</p>

          {hasVariants && (
            <div className="product-color-options" role="group" aria-label={catalogCopy.color}>
              {product.variants.map((variant, index) => {
                const colorLabel = getColorName(product, index, language)

                return (
                  <button
                    key={variant.id}
                    type="button"
                    className={`color-option ${index === selectedVariantIndex ? 'active' : ''}`}
                    onClick={() => setSelectedVariantIndex(index)}
                    aria-label={colorLabel}
                    aria-pressed={index === selectedVariantIndex}
                    title={colorLabel}
                  >
                    <img src={productThumb(variant.image)} alt="" width="160" height="213" loading="lazy" decoding="async" />
                  </button>
                )
              })}
            </div>
          )}
          {!hasVariants && <div className="product-card__slot" aria-hidden="true" />}

          {selectedColor ? (
            <p className="colors">
              <strong>{catalogCopy.color}</strong> {selectedColor}
            </p>
          ) : (
            <div className="product-card__slot" aria-hidden="true" />
          )}

          {product.sizes && product.sizes.length > 0 ? (
            <p className="sizes">
              <strong>{catalogCopy.sizes}</strong> {product.sizes.join(', ')}
            </p>
          ) : (
            <div className="product-card__slot" aria-hidden="true" />
          )}

          <ProductSpecs product={product} language={language} />

          <div className="product-card__actions">
            <button type="button" className="button button--primary product-quote-button" onClick={requestQuote}>
              {copy.requestQuote}
            </button>
            <button type="button" className="price-button" onClick={() => setIsModalOpen(true)}>
              {catalogCopy.details}
            </button>
          </div>
        </div>
      </div>

      <ProductModal
        product={product}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedVariantIndex={selectedVariantIndex}
        onVariantChange={setSelectedVariantIndex}
        onQuoteRequest={requestQuote}
        language={language}
      />
    </>
  )
}

export default ProductCard
