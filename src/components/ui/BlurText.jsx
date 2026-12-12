import { createElement } from 'react'

// Pattern adapted from Eldora UI "Blur In" / Magic UI "Blur Fade": each word
// fades in from a blur, one after another. The text stays one readable string.
const BlurText = ({ text = '', as = 'span', className = '', highlightLast = 0 }) => {
  const words = text.split(/\s+/).filter(Boolean)
  const highlightFrom = highlightLast > 0 && words.length > highlightLast ? words.length - highlightLast : Infinity

  return (
    createElement(as, { className: `blur-text ${className}` },
      words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="blur-text__word" style={{ '--i': index }}>
            {index >= highlightFrom ? <span className="text-gradient">{word}</span> : word}
          </span>
          {index < words.length - 1 ? ' ' : ''}
        </span>
      )))
  )
}

export default BlurText
