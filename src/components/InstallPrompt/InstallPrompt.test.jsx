import { act, fireEvent, render, screen } from '@testing-library/react'
import InstallPrompt, { dismissKey } from './InstallPrompt'
import { getSiteCopy } from '../../i18n/siteCopy'
import { isIosSafari } from '../../lib/pwa'

const copy = getSiteCopy('ru').install

const fireBeforeInstall = () => {
  const event = new Event('beforeinstallprompt', { cancelable: true })
  event.prompt = vi.fn()
  event.userChoice = Promise.resolve({ outcome: 'accepted' })
  act(() => { window.dispatchEvent(event) })
  return event
}

describe('InstallPrompt', () => {
  beforeEach(() => localStorage.clear())

  it('offers the browser install dialog on Android/Chrome and hides afterwards', async () => {
    render(<InstallPrompt language="ru" delayMs={0} />)
    expect(screen.queryByText(copy.title)).not.toBeInTheDocument()
    const event = fireBeforeInstall()
    expect(event.defaultPrevented).toBe(true)
    fireEvent.click(await screen.findByRole('button', { name: copy.button }))
    expect(event.prompt).toHaveBeenCalledTimes(1)
    await act(async () => { await event.userChoice })
    expect(screen.queryByText(copy.title)).not.toBeInTheDocument()
  })

  it('remembers "not now" and stays hidden on the next visit', async () => {
    const { unmount } = render(<InstallPrompt language="ru" delayMs={0} />)
    fireBeforeInstall()
    fireEvent.click(await screen.findByRole('button', { name: copy.close }))
    expect(localStorage.getItem(dismissKey)).toBeTruthy()
    unmount()
    render(<InstallPrompt language="ru" delayMs={0} />)
    fireBeforeInstall()
    await act(async () => {})
    expect(screen.queryByText(copy.title)).not.toBeInTheDocument()
  })

  it('recognises iPhone Safari but not other iPhone browsers', () => {
    const safari = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
    const chrome = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1'
    const ipad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
    expect(isIosSafari(safari, 5)).toBe(true)
    expect(isIosSafari(chrome, 5)).toBe(false)
    expect(isIosSafari(ipad, 5)).toBe(true)
    expect(isIosSafari(ipad, 0)).toBe(false)
  })
})
