import '../../assets/css/main.css'

const Desc = ({ locale }) => {
  return (
    <div className="header__content" id="top">
      <div className="hero__inner">
        <span className="eyebrow">{locale.hero.eyebrow}</span>
        <h1>Производство одежды оптом под вашим брендом</h1>
        <p>Шьём партии для брендов, магазинов и оптовых заказчиков — от образца до контроля качества и отправки.</p>
        <p className="hero__benefits">Собственное производство · Оптовые партии · Private Label · Контроль качества</p>
        <div className="hero__actions">
          <a href="#quote" className="button button--primary">Рассчитать стоимость партии</a>
          <a href="#collection" className="button button--ghost">{locale.hero.primaryBtn}</a>
        </div>
      </div>
    </div>
  )
}

export default Desc
