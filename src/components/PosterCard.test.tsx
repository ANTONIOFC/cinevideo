import { screen } from '@testing-library/react'
import PosterCard from './PosterCard'
import { renderWithProviders } from '../test/render'
import type { TitleSummary } from '../../shared/types'

const base: TitleSummary = {
  id: 7, kind: 'tv', title: 'Cangaço Novo', year: null, rating: null, posterPath: null, backdropPath: null, overview: '',
}

describe('PosterCard', () => {
  it('sem pôster, ano e nota: mostra o título e nada de null/NaN/undefined', () => {
    const { container } = renderWithProviders(<PosterCard title={base} />)
    expect(screen.getByText('Cangaço Novo')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).not.toMatch(/null|NaN|undefined/)
  })

  it('com pôster usa w342 e o link vai para /serie/7', () => {
    const { container } = renderWithProviders(<PosterCard title={{ ...base, posterPath: '/p.jpg', year: '2023', rating: 7.5 }} />)
    expect(container.querySelector('img')!.getAttribute('src')).toMatch(/\/w342\/p\.jpg$/)
    expect(screen.getByRole('link', { name: /Cangaço Novo/ })).toHaveAttribute('href', '/serie/7')
    expect(container.textContent).toContain('2023')
    expect(container.textContent).toContain('7,5')
  })
})
