// Several layers (catalog, product card, mobile menu) can lock page scroll at once.
// Count the locks so closing the top layer never unlocks the page under another open layer.
let locks = 0

export function lockScroll() {
  locks += 1
  document.body.classList.add('no-scroll')
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks === 0) document.body.classList.remove('no-scroll')
}
