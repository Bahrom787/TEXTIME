import { getCatalogCopy, translateProductName } from '../../data/catalogTranslations'

export const getColorName = (product, index, language) => {
  const confirmedName = product.colorNames?.[index]
  if (confirmedName) return confirmedName
  return product.variants?.length > 1 ? getCatalogCopy(language).colorLabel(index) : ''
}

export const getQuoteSelection = (product, variantIndex, language) => ({
  model: translateProductName(product, language),
  article: product.article || '',
  photo: (product.variants?.length > 1 && product.variants[variantIndex]?.image) || product.image || '',
  color: getColorName(product, variantIndex, language),
})
