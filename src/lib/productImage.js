// Product photos ship as the original JPG plus WebP copies in three widths
// (img/products/w480|w720|w960/N.webp) and a small swatch (thumb/N.webp).
// The browser picks the smallest file that is sharp enough for the screen.
const PRODUCT_PHOTO = /^(.*img\/products\/)([^/]+)\.jpg$/

const variant = (path, folder) => {
  const match = PRODUCT_PHOTO.exec(path || '')
  return match ? `${match[1]}${folder}/${match[2]}.webp` : null
}

export const CARD_SIZES = '(max-width: 640px) calc(100vw - 40px), (max-width: 1000px) 46vw, 380px'
export const MODAL_SIZES = '(max-width: 760px) 92vw, 540px'

export const productPhoto = (path, sizes = CARD_SIZES) => {
  if (!variant(path, 'w480')) return { src: path }
  return {
    src: path,
    srcSet: ['w480 480w', 'w720 720w', 'w960 960w']
      .map(entry => {
        const [folder, width] = entry.split(' ')
        return `${variant(path, folder)} ${width}`
      })
      .join(', '),
    sizes,
  }
}

export const productThumb = path => variant(path, 'thumb') || path
