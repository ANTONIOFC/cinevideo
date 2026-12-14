import { screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useLocation } from 'react-router'
import Home from './Home'
import { renderWithProviders } from '../test/render'
import * as client from '../api/client'
import type { TitleDetail, TitleSummary } from '../../shared/types'

vi.mock('../api/client')
const api = vi.mocked(client)

const summary = (id: number, over: Partial<TitleSummary> = {}): TitleSummary => ({
  id, kind: 'movie', title: id === 100 ? 'A' : `T${id}`, year: '2024', rating: 8.1,
  posterPath: null, backdropPath: null, overview: 'Uma sinopse.', ...over,
})

const detail = (s: TitleSummary, over: Partial<TitleDetail> = {}): TitleDetail => ({
  ...s, genres: [{ id: 1, name: 'Drama' }], runtimeMinutes: 137, seasons: null,
  watch: {
    subscription: [{ id: 1899, name: 'Max', logoPath: null }, { id: 307, name: 'Globoplay', logoPath: null }],
    free: [], rent: [], buy: [], tmdbLink: null,
  },
  trailerKey: null, cast: [], similar: [], ...over,
})

function Where() {
  const l = useLocation()
  return <p data-testid="where">{l.pathname + l.search}</p>
}

function renderHome() {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={<Where />} />
    </Routes>,
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  api.getTrending.mockResolvedValue([summary(100), summary(101)])
  api.getTitle.mockImplementation(async (_k, id) => detail(summary(id)))
  api.getProviders.mockResolvedValue([{ id: 8, name: 'Netflix', logoPath: null }, { id: 119, name: 'Prime Video', logoPath: null }])
  api.getDiscover.mockResolvedValue({ page: 1, totalPages: 1, results: [summary(200)] })
})

describe('Home', () => {
  it('mostra o destaque com onde assistir e o link de detalhes', async () => {
    renderHome()
    expect(await screen.findByRole('heading', { level: 1, name: 'A' })).toBeInTheDocument()
    expect(await screen.findByText('Disponível no Max e no Globoplay')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver detalhes' })).toHaveAttribute('href', '/filme/100')
  })

  it('"Ver tudo" de Séries na Netflix aponta para o catálogo filtrado', async () => {
    renderHome()
    const heading = await screen.findByRole('heading', { name: 'Séries na Netflix' })
    const link = within(heading.closest('section')!).getByRole('link', { name: 'Ver tudo' })
    expect(link).toHaveAttribute('href', '/series?servicos=8')
  })

  it('tocar no chip Netflix abre o catálogo de filmes filtrado', async () => {
    renderHome()
    await userEvent.click(await screen.findByRole('button', { name: 'Netflix' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/filmes?servicos=8')
  })

  it('erro no trending mostra Tentar de novo e refaz a chamada', async () => {
    // o hook tenta 1 vez sozinho; só a 2ª falha mostra o erro
    api.getTrending
      .mockRejectedValueOnce(new Error('falhou'))
      .mockRejectedValueOnce(new Error('falhou'))
      .mockResolvedValue([summary(100)])
    renderHome()
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(api.getTrending).toHaveBeenCalledTimes(3))
    expect(await screen.findByRole('heading', { level: 1, name: 'A' })).toBeInTheDocument()
  })

  it('título sem sinopse, nota, ano e duração não mostra null/NaN/undefined', async () => {
    const bare = summary(100, { overview: '', rating: null, year: null })
    api.getTrending.mockResolvedValue([bare])
    api.getTitle.mockResolvedValue(detail(bare, { runtimeMinutes: null, genres: [], watch: { subscription: [], free: [], rent: [], buy: [], tmdbLink: null } }))
    const { container } = renderHome()
    await screen.findByRole('heading', { level: 1, name: 'A' })
    await waitFor(() => expect(api.getTitle).toHaveBeenCalled())
    expect(container.textContent).not.toMatch(/null|NaN|undefined/)
  })
})
