import '../../assets/css/main.css'

const Desc = ({ locale }) => {
  const { hero } = locale

  return (
    <div className="header__content" id="top">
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
    </div>
  )
}

export default Desc
