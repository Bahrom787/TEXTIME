import { useEffect, useState } from 'react'

const materials = [
  ['Cotton Jersey', 'Хлопковый трикотаж для футболок и лёгких изделий'],
  ['French Terry', 'Петельчатый трикотаж для свитшотов и худи'],
  ['Fleece', 'Тёплый материал для худи и спортивных костюмов'],
  ['Rib', 'Эластичный трикотаж для манжет, горловин и топов'],
  ['Interlock', 'Плотное гладкое полотно для базовой и детской одежды'],
]
const steps = ['Заявка', 'Расчёт', 'Создание образца', 'Согласование', 'Производство партии', 'Контроль качества и отправка']
const faqs = [
  ['Какой минимальный заказ?', 'Минимальная партия зависит от модели и материала. Укажите изделие и количество — менеджер подтвердит MOQ.'],
  ['Можно изготовить тестовый образец?', 'Да, образец создаётся и согласовывается до запуска основной партии.'],
  ['Вы работаете по фотографии или техпаку?', 'Да. Для точного расчёта лучше приложить техпак, эскиз или фотографию образца.'],
  ['Какие виды брендирования доступны?', 'Вышивка, печать, собственные бирки, маркировка и индивидуальная упаковка.'],
  ['Как определяется срок производства?', 'Срок зависит от модели, ткани, объёма и брендирования и подтверждается после согласования образца.'],
]

const B2BSections = () => {
  const [model, setModel] = useState('')
  useEffect(() => {
    const selectModel = event => {
      setModel(event.detail || '')
      document.querySelector('#quote')?.scrollIntoView({ behavior: 'smooth' })
    }
    document.addEventListener('textime:quote', selectModel)
    return () => document.removeEventListener('textime:quote', selectModel)
  }, [])

  const submit = event => {
    event.preventDefault()
    const body = [...new FormData(event.currentTarget)].map(([key, value]) => `${key}: ${value}`).join('\n')
    window.location.href = `mailto:textime.info@gmail.com?subject=${encodeURIComponent('Расчёт партии TEXTIME')}&body=${encodeURIComponent(body)}`
  }

  return <>
    <section className="b2b-section" id="materials"><div className="container"><span className="section-label">Материалы</span><h2>Подберём ткань под изделие и бюджет</h2><div className="b2b-grid">{materials.map(([title, text]) => <article className="b2b-card" key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
    <section className="b2b-section b2b-section--muted" id="process"><div className="container"><span className="section-label">Прозрачный процесс</span><h2>Как мы работаем</h2><ol className="process-list">{steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}</ol></div></section>
    <section className="b2b-section"><div className="container private-label"><div><span className="section-label">Private Label</span><h2>Ваш бренд — наше производство</h2><p>Нанесём логотип, выполним вышивку или печать, добавим собственные бирки, маркировку и упаковку.</p></div><a className="button button--primary" href="#quote">Получить расчёт</a></div></section>
    <section className="b2b-section b2b-section--muted" id="faq"><div className="container"><span className="section-label">FAQ</span><h2>Частые вопросы</h2><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></section>
    <section className="b2b-section quote-section" id="quote"><div className="container quote-layout"><div><span className="section-label">Заявка</span><h2>Рассчитать стоимость партии</h2><p>Заполните основные параметры. Менеджер уточнит детали и подготовит расчёт.</p></div><form className="quote-form" onSubmit={submit}>
      <label>Модель<input name="Модель" value={model} onChange={event => setModel(event.target.value)} required /></label><label>Количество<input name="Количество" type="number" min="1" required /></label><label>Размеры<input name="Размеры" placeholder="XS–XXL" /></label><label>Цвет<input name="Цвет" /></label><label>Материал / плотность<input name="Материал" placeholder="Например, French Terry 340 GSM" /></label><label>Брендирование<select name="Брендирование"><option>Не требуется</option><option>Вышивка</option><option>Печать</option><option>Бирки и упаковка</option><option>Нужна консультация</option></select></label><label>Страна доставки<input name="Доставка" required /></label><label>Имя и компания<input name="Клиент" required /></label><label className="quote-form__wide">Телефон или email<input name="Контакт" required /></label><label className="quote-form__wide">Комментарий<textarea name="Комментарий" rows="4" /></label><button className="button button--primary quote-form__wide" type="submit">Отправить заявку</button>
    </form></div></section>
  </>
}
export default B2BSections
