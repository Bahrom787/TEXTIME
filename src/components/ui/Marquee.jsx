// Pattern adapted from Magic UI "Marquee": the row is drawn twice and slides by
// one copy's width; the second copy is hidden from screen readers.
const Marquee = ({ children, className = '', reverse = false, duration = 32, label }) => (
  <div
    className={`marquee ${reverse ? 'marquee--reverse' : ''} ${className}`}
    style={{ '--marquee-duration': `${duration}s` }}
    role={label ? 'region' : undefined}
    aria-label={label}
  >
    <div className="marquee__track">{children}</div>
    <div className="marquee__track" aria-hidden="true" inert>{children}</div>
  </div>
)

export default Marquee
