import { screen } from '@testing-library/react'
import Row from './Row'
import { renderWithProviders } from '../test/render'

const item = { id: 1, kind: 'movie' as const, title: 'Filme', year: null, rating: null, posterPath: null, backdropPath: null, overview: '' }

describe('Row', () => {
  it('sem itens, sem carregar e sem erro: não renderiza nada', () => {
    const { container } = renderWithProviders(<Row title="Vazia" items={[]} loading={false} error={null} onRetry={() => {}} />)
    expect(container.querySelector('section')).toBeNull()
  })

  it('com erro mostra Tentar de novo', () => {
    renderWithProviders(<Row title="Erro" items={[]} loading={false} error={new Error('x')} onRetry={() => {}} />)
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
  })

  it('mostra título, itens e link Ver tudo', () => {
    renderWithProviders(<Row title="Em alta" seeAllHref="/filmes" items={[item]} loading={false} error={null} onRetry={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Em alta' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver tudo' })).toHaveAttribute('href', '/filmes')
    expect(screen.getByRole('link', { name: /Filme/ })).toHaveAttribute('href', '/filme/1')
  })
})
