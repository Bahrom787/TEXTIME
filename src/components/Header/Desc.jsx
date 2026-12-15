import { lazy, Suspense, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { heroImage as configuredHeroImage } from '../../config/contacts'
import BlurText from '../ui/BlurText'
import Marquee from '../ui/Marquee'
import usePauseOffscreen from '../ui/usePauseOffscreen'
import GraphicsBoundary from '../Visual/GraphicsBoundary'
import { supportsWebGL } from '../../lib/graphics/capabilities'

// three.js and the shader only download on devices that can run them, after the first paint.
const HeroShader = lazy(() => import('../Visual/HeroShader'))
const LiquidGlassLayer = lazy(() => import('../Visual/LiquidGlassLayer'))

const Desc = ({ locale, heroImage = configuredHeroImage, theme = 'dark', graphics = 'off' }) => {
  const { hero } = locale
  const heroRef = useRef(null)
  usePauseOffscreen(heroRef)
  const imageSrc = heroImage ? `${import.meta.env.BASE_URL}${heroImage.src.replace(/^\//, '')}` : ''
  const benefits = String(hero.benefits || '').split(/\s*[·•|]\s*/).filter(Boolean)
  // The WebGL shader (three.js, ~300 KB gzip) only runs on desktop-class devices.
  // Phones get the CSS silk with a slow drift; 'off' keeps it still.
  const liveShader = graphics === 'full' && !heroImage
  const liquidGlass = liveShader
  const [graphicsError, setGraphicsError] = useState('')
  // With ?graphics= in the address, screen readers and test tools get a one-line status of the effects.
  const debugGraphics = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('graphics')

  return (
    <div
      ref={heroRef}
      className={`header__content hero ${heroImage ? 'header__content--with-photo' : ''} ${liveShader ? 'hero--live' : ''}`}
      id="top"
      data-graphics={graphics}
    >
      <div className="hero__backdrop" aria-hidden="true">
        <div className="hero__silk" />
        {liveShader && (
          <div className="hero-shader">
            <GraphicsBoundary onError={error => setGraphicsError(String(error?.message || error))}>
              <Suspense fallback={null}>
                <HeroShader theme={theme} tier={graphics} preserveDrawingBuffer={liquidGlass} />
              </Suspense>
            </GraphicsBoundary>
          </div>
        )}
        <div className="hero__scrim" />
      </div>
      {liquidGlass && (
        <GraphicsBoundary>
          <Suspense fallback={null}>
            <LiquidGlassLayer areaRef={heroRef} sourceSelector=".hero-shader canvas" theme={theme} />
          </Suspense>
        </GraphicsBoundary>
      )}
      {debugGraphics && (
        <span className="visually-hidden" role="status">
          {`Graphics: ${graphics}; WebGL: ${supportsWebGL() ? 'yes' : 'no'}; shader: ${graphicsError ? `failed (${graphicsError})` : liveShader ? 'on' : 'off'}`}
        </span>
      )}
      <div className="hero__inner">
        <span className="eyebrow hero__badge glass-surface" data-liquid-glass><span className="hero__badge-dot" />{hero.eyebrow}</span>
        <BlurText as="h1" text={hero.title} highlightLast={2} />
        <p className="hero__lead">{hero.description}</p>
        <div className="hero__actions">
          <a href="#quote" className="button button--primary button--shimmer">
            <span>{hero.quoteBtn}</span>
            <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
          </a>
          <a href="#collection" className="button button--ghost glass-surface" data-liquid-glass>{hero.primaryBtn}</a>
        </div>
        {benefits.length > 0 && (
          <div className="hero__rail glass-surface" data-liquid-glass>
            <Marquee className="hero__benefits" duration={26}>
              {benefits.map(item => <span className="hero__chip" key={item}>{item}</span>)}
            </Marquee>
          </div>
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
