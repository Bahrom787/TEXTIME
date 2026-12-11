import QuoteForm from '../Quote/QuoteForm'

const B2BSections = ({ locale, language = 'ru', quote, onQuoteChange = () => {} }) => {
  const { b2b } = locale

  return <>
    <section className="b2b-section" id="materials">
      <div className="container">
        <span className="section-label">{b2b.materials.sectionLabel}</span>
        <h2>{b2b.materials.title}</h2>
        <div className="b2b-grid">
          {b2b.materials.items.map(item => <article className="b2b-card" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}
        </div>
      </div>
    </section>

    <section className="b2b-section b2b-section--muted" id="process">
      <div className="container">
        <span className="section-label">{b2b.process.sectionLabel}</span>
        <h2>{b2b.process.title}</h2>
        <ol className="process-list">{b2b.process.steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}</ol>
      </div>
    </section>

    <section className="b2b-section">
      <div className="container private-label">
        <div>
          <span className="section-label">{b2b.privateLabel.sectionLabel}</span>
          <h2>{b2b.privateLabel.title}</h2>
          <p>{b2b.privateLabel.description}</p>
        </div>
        <a className="button button--primary" href="#quote">{b2b.privateLabel.button}</a>
      </div>
    </section>

    <section className="b2b-section b2b-section--muted" id="faq">
      <div className="container">
        <span className="section-label">{b2b.faq.sectionLabel}</span>
        <h2>{b2b.faq.title}</h2>
        <div className="faq-list">
          {b2b.faq.items.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
        </div>
      </div>
    </section>

    <section className="b2b-section quote-section" id="quote">
      <div className="container quote-layout">
        <div>
          <span className="section-label">{b2b.quote.sectionLabel}</span>
          <h2>{b2b.quote.title}</h2>
          <p>{b2b.quote.description}</p>
        </div>
        <QuoteForm locale={locale} language={language} quote={quote} onQuoteChange={onQuoteChange} />
      </div>
    </section>
  </>
}

export default B2BSections
