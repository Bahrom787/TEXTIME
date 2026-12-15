import { act, render, screen } from '@testing-library/react'
import LiquidLogo from './LiquidLogo'

describe('liquid logo', () => {
  it('keeps the plain wordmark when WebGL is missing', async () => {
    const { container } = render(<LiquidLogo enabled />)
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })
    expect(screen.getByText('TEXTIME')).toBeInTheDocument()
    expect(container.firstChild).not.toHaveClass('is-live')
  })

  it('renders no canvas when the effect is off', () => {
    const { container } = render(<LiquidLogo as="a" href="#top" className="logo" />)
    expect(container.querySelector('canvas')).toBeNull()
    expect(screen.getByRole('link', { name: 'TEXTIME' })).toHaveAttribute('href', '#top')
  })
})
