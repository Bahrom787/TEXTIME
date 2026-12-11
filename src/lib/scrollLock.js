// Counts open overlays (catalog, product card, mobile menu) so closing one
// does not unlock the page while another is still open. The page scrolls on
// <html> (it has overflow-x set), so the lock goes on both <html> and <body>.
let locks = 0

const setLocked = locked => {
  document.documentElement.classList.toggle('no-scroll', locked)
  document.body.classList.toggle('no-scroll', locked)
}

export function lockScroll() {
  locks += 1
  setLocked(true)
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks === 0) setLocked(false)
}
