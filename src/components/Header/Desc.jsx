import { heroImage as configuredHeroImage } from '../../config/contacts'

const Desc = ({ locale, heroImage = configuredHeroImage }) => {
  const { hero } = locale
  const imageSrc = heroImage ? `${import.meta.env.BASE_URL}${heroImage.src.replace(/^\//, '')}` : ''

  return (
    <div className={`header__content ${heroImage ? 'header__content--with-photo' : ''}`} id="top">
      <div className="hero__inner">
        <span className="eyebrow">{hero.eyebrow}</span>
        <h1>{hero.title}</h1>
        <p>{hero.description}</p>
        <p className="hero__benefits">{hero.benefits}</p>
        <div className="hero__actions">
          <a href="#quote" className="button button--primary">{hero.quoteBtn}</a>
          <a href="#collection" className="button button--ghost">{hero.primaryBtn}</a>
        </div>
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
