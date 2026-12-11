import { useMemo, useState } from 'react'
import ProductCard from './ProductCard'
import { getCatalogProducts } from '../../data/productGroups'
import {
  getCatalogCopy,
  translateGender,
  translateProductName,
  translateType,
} from '../../data/catalogTranslations'
import { getSiteCopy } from '../../i18n/siteCopy'

const Products = ({ language = 'ru', onQuoteRequest = () => {} }) => {
  const [selectedGender, setSelectedGender] = useState('all')
  const [selectedType, setSelectedType] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const catalogCopy = getCatalogCopy(language)
  const siteCopy = getSiteCopy(language).catalog
  const groupedProducts = useMemo(() => getCatalogProducts(), [])
  const genders = useMemo(
    () =>
      Array.from(
        new Set(groupedProducts.flatMap(product => product.genderOptions || [product.gender])),
      ).filter(Boolean),
    [groupedProducts],
  )
  // Several source types can share one translated name (e.g. «Легинсы» and «Лосины»
  // are both "Leggings" in English), so the select lists each name once.
  const types = useMemo(() => {
    const seen = new Set()
    return Array.from(
      new Set(groupedProducts.flatMap(product => product.typeOptions || [product.type])),
    )
      .filter(Boolean)
      .filter(type => {
        const label = translateType(type, language)
        if (seen.has(label)) return false
        seen.add(label)
        return true
      })
  }, [groupedProducts, language])
  const selectedTypeLabel = selectedType === 'all' ? null : translateType(selectedType, language)
  const selectedTypeValue = types.find(type => translateType(type, language) === selectedTypeLabel) ?? 'all'

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    return groupedProducts.filter(product => {
      const productGenders = product.genderOptions || [product.gender]
      const productTypes = product.typeOptions || [product.type]
      const translatedName = translateProductName(product, language).toLowerCase()
      const translatedTypes = productTypes.map(type => translateType(type, language).toLowerCase())
      const article = (product.article || '').toLowerCase()
      const genderMatch = selectedGender === 'all' || productGenders.includes(selectedGender)
      const typeMatch = !selectedTypeLabel || productTypes.some(type => translateType(type, language) === selectedTypeLabel)
      const searchMatch =
        !normalizedSearch ||
        translatedName.includes(normalizedSearch) ||
        translatedTypes.some(type => type.includes(normalizedSearch)) ||
        (article && article.replace(/[\s-]/g, '').includes(normalizedSearch.replace(/[\s-]/g, '')))

      return genderMatch && typeMatch && searchMatch
    })
  }, [groupedProducts, language, selectedGender, selectedTypeLabel, searchTerm])

  return (
    <section className="products-section">
      <div className="container">
        <h2 id="catalog-title">{catalogCopy.catalogTitle}</h2>

        <div className="products-filters">
          <div className="filter-group">
            <label htmlFor="catalog-category">{catalogCopy.category}</label>
            <select
              id="catalog-category"
              value={selectedGender}
              onChange={event => setSelectedGender(event.target.value)}
            >
              <option value="all">{catalogCopy.allCategories}</option>
              {genders.map(gender => (
                <option key={gender} value={gender}>
                  {translateGender(gender, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="catalog-type">{catalogCopy.productType}</label>
            <select
              id="catalog-type"
              value={selectedTypeValue}
              onChange={event => setSelectedType(event.target.value)}
            >
              <option value="all">{catalogCopy.allTypes}</option>
              {types.map(type => (
                <option key={type} value={type}>
                  {translateType(type, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="catalog-search">{catalogCopy.search}</label>
            <input
              id="catalog-search"
              type="search"
              placeholder={siteCopy.searchPlaceholder}
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        <div className="products-count" aria-live="polite">
          {catalogCopy.found} {filteredProducts.length}
        </div>

        <div className="products-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                selectedType={selectedType}
                language={language}
                onQuoteRequest={onQuoteRequest}
              />
            ))
          ) : (
            <div className="no-products">
              <p>{catalogCopy.notFound}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Products
