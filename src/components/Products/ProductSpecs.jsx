import { getCatalogCopy } from '../../data/catalogTranslations'
import { getSiteCopy } from '../../i18n/siteCopy'

const ProductSpecs = ({ product, language = 'ru', detailed = false, className = 'product-spec-list' }) => {
  const catalogCopy = getCatalogCopy(language)
  const copy = getSiteCopy(language).catalog
  const rows = [
    [copy.article, product.article],
    detailed && [copy.composition, product.composition],
    detailed && [copy.density, product.density],
    detailed && product.sizes?.length > 0 && [catalogCopy.sizes, product.sizes.join(', ')],
    [copy.moq, product.moq || copy.moqPending],
  ].filter(row => row && row[1])

  return <dl className={className}>
    {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
}

export default ProductSpecs
