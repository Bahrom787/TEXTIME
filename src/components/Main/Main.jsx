import { Factory, Handshake, Layers, ShieldCheck, Shirt, SlidersHorizontal } from 'lucide-react'

const icons = [Factory, Shirt, Layers, ShieldCheck, SlidersHorizontal, Handshake]

// Bento grid adapted from Magic UI "Bento Grid"; each tile is a "Magic Card"
// with a glow that follows the cursor.
const Main = ({ locale }) => {
  return (
    <section className="about" id="about">
      <div className="container about__wrapper">
        <div className="about__text-block">
          <span className="section-label">{locale.about.sectionLabel}</span>
          <h2 className="about__title">{locale.about.title}</h2>
          <p className="about__description">{locale.about.description}</p>

          <div className="about__list bento">
            {locale.about.items.map((item, index) => {
              const Icon = icons[index % icons.length]
              return (
                <div className="about__item bento__item spotlight" key={index} style={{ '--i': index }}>
                  <span className="bento__icon"><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Main
