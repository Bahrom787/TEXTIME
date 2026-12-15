import { contacts } from '../../config/contacts'
import { facebook, instagram, mail, telegram, whatsapp } from '../../assets/image'
import LiquidLogo from '../Visual/LiquidLogo'

const Footer = ({ locale, theme = 'dark', graphics = 'off' }) => {
  const socialLinks = [
    { href: contacts.facebook, icon: facebook, label: 'Facebook' },
    { href: contacts.instagram, icon: instagram, label: 'Instagram' },
    { href: contacts.telegram, icon: telegram, label: 'Telegram' },
    { href: contacts.email ? `mailto:${contacts.email}` : '', icon: mail, label: 'Email', internal: true },
    { href: contacts.whatsapp, icon: whatsapp, label: 'WhatsApp' },
  ].filter(link => link.href)

  return (
    <footer id="contact">
      <div className="container footer__wrapper">
        <div className="footer__info">
          <h2>{locale.footer.title}</h2>
          <p>{locale.footer.description}</p>
        </div>
        <div className="footer__contacts">
          <a href={`mailto:${locale.footer.email}`} className="footer__link">{locale.footer.email}</a>
          {locale.footer.phones.map(phone => (
            <a key={phone} href={`tel:+${phone.replace(/\D/g, '')}`} className="footer__link">{phone}</a>
          ))}
          <p className="footer__address">{locale.footer.address}</p>
        </div>
        <ul className="contact">
          {socialLinks.map(link => (
            <li key={link.label}>
              <a href={link.href} {...(link.internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })} aria-label={link.label}>
                <img src={link.icon} alt="" loading="lazy" decoding="async" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="container footer__brand" aria-hidden="true">
        <LiquidLogo className="footer__wordmark" mode="ambient" enabled={graphics === 'full'} theme={theme} />
      </div>
      <p className="footer__copy">{locale.footer.copyright}</p>
    </footer>
  )
}

export default Footer
