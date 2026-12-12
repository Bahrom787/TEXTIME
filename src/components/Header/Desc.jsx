import { useRef } from 'react'
import { heroImage as configuredHeroImage } from '../../config/contacts'
import BlurText from '../ui/BlurText'
import Marquee from '../ui/Marquee'
import { ArrowIcon } from '../ui/icons'
import usePauseOffscreen from '../ui/usePauseOffscreen'

const Desc = ({ locale, heroImage = configuredHeroImage }) => {
  const { hero } = locale
  const heroRef = useRef(null)
  usePauseOffscreen(heroRef)
  const imageSrc = heroImage ? `${import.meta.env.BASE_URL}${heroImage.src.replace(/^\//, '')}` : ''
  const benefits = String(hero.benefits || '').split(/\s*[·•|]\s*/).filter(Boolean)

  return (
    <div ref={heroRef} className={`header__content hero ${heroImage ? 'header__content--with-photo' : ''}`} id="top">
      <div className="hero__backdrop" aria-hidden="true">
        <div className="hero__aurora" />
        <div className="hero__grid" />
      </div>
      <div className="hero__inner">
        <span className="eyebrow hero__badge"><span className="hero__badge-dot" />{hero.eyebrow}</span>
        <BlurText as="h1" text={hero.title} highlightLast={2} />
        <p className="hero__lead">{hero.description}</p>
        <div className="hero__actions">
          <a href="#quote" className="button button--primary button--shimmer">
            <span>{hero.quoteBtn}</span>
            <ArrowIcon />
          </a>
          <a href="#collection" className="button button--ghost">{hero.primaryBtn}</a>
        </div>
        {benefits.length > 0 && (
          <Marquee className="hero__benefits" duration={26}>
            {benefits.map(item => <span className="hero__chip" key={item}>{item}</span>)}
          </Marquee>
        )}
      </div>
      {heroImage && (
        <figure className="hero__photo">
          <img src={imageSrc} alt={heroImage.alt || ''} fetchPriority="high" decoding="async" />
        </figure>
      )}
    </div>
  )
}

export default Desc
