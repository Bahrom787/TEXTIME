import { createElement, Fragment } from 'react'

// Pattern adapted from Eldora UI "Blur In" / Magic UI "Blur Fade": each word
// fades in from a blur, one after another. The text stays one readable string.
const BlurText = ({ text = '', as = 'span', className = '', highlightLast = 0 }) => {
  const words = text.split(/\s+/).filter(Boolean)
  const highlightFrom = highlightLast > 0 && words.length > highlightLast ? words.length - highlightLast : Infinity

  return (
    createElement(as, { className: `blur-text ${className}` },
      // The space between words is a direct child of the heading, not inside a word's span:
      // accessible-name algorithms drop whitespace at the edge of an inline element, so a
      // nested space can glue the words together for screen readers ("ПроизводствоОдежды").
      words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="blur-text__word" style={{ '--i': index }}>
            {index >= highlightFrom ? <span className="text-gradient">{word}</span> : word}
          </span>
          {index < words.length - 1 ? ' ' : ''}
        </Fragment>
      )))
  )
}

export default BlurText
