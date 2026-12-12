import { productPhoto, productThumb, MODAL_SIZES } from './productImage'

describe('product photo variants', () => {
  it('offers WebP widths for a catalog photo and keeps the JPG as fallback', () => {
    const photo = productPhoto('img/products/12.jpg')
    expect(photo.src).toBe('img/products/12.jpg')
    expect(photo.srcSet).toBe('img/products/w480/12.webp 480w, img/products/w720/12.webp 720w, img/products/w960/12.webp 960w')
    expect(productPhoto('img/products/12.jpg', MODAL_SIZES).sizes).toBe(MODAL_SIZES)
  })

  it('uses a small swatch for colour buttons', () => {
    expect(productThumb('img/products/3.jpg')).toBe('img/products/thumb/3.webp')
  })

  it('leaves other images untouched', () => {
    expect(productPhoto('img/hero.png')).toEqual({ src: 'img/hero.png' })
    expect(productThumb('/x/logo.svg')).toBe('/x/logo.svg')
  })
})
