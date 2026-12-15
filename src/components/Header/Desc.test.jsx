import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import Desc from './Desc'
import translations from '../../translations'

vi.mock('../Visual/HeroShader', () => ({
  default: ({ preserveDrawingBuffer }) => <i data-testid="shader" data-pdb={String(preserveDrawingBuffer)} />,
}))
vi.mock('../Visual/LiquidGlassLayer', () => ({ default: () => <i data-testid="glass" /> }))

const locale = translations.ru

describe('hero graphics', () => {
  it.each(['off', 'lite'])('keeps the WebGL shader and glass out on the %s tier', graphics => {
    render(<Desc locale={locale} heroImage={null} graphics={graphics} />)
    expect(screen.queryByTestId('shader')).toBeNull()
    expect(screen.queryByTestId('glass')).toBeNull()
    expect(document.querySelector('.hero__silk')).not.toBeNull()
  })

  it('mounts the shader and liquid glass on the full tier', async () => {
    render(<Desc locale={locale} heroImage={null} graphics="full" />)
    expect((await screen.findByTestId('shader')).dataset.pdb).toBe('true')
    expect(await screen.findByTestId('glass')).toBeInTheDocument()
  })
})
