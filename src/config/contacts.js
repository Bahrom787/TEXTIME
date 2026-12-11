// Contacts of TEXTIME shown on the site and used by the quote form.
// Leave a social link empty ('') to hide its icon.
export const contacts = {
  email: 'bakhriddin.r@gmail.com',
  phones: ['+998 97 750 00 55', '+998 91 132 00 55'],
  telegram: 'https://t.me/BakhriddinB',
  whatsapp: 'https://wa.me/998977500055',
  facebook: '',
  instagram: '',
}

// Where quote requests are posted from the browser.
// Default: FormSubmit AJAX endpoint that forwards the request to contacts.email.
// Override with VITE_QUOTE_ENDPOINT (for example a FormSubmit alias or another form-to-email service).
export const quoteEndpoint = import.meta.env.VITE_QUOTE_ENDPOINT || `https://formsubmit.co/ajax/${contacts.email}`

// Photo for the first screen. Put an owner-approved photo of TEXTIME products or production
// into public/img/ and set it here, for example { src: 'img/hero.jpg', alt: 'Цех TEXTIME' }.
// null keeps the first screen without a photo.
export const heroImage = null
