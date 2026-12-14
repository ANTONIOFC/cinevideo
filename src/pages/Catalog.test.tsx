import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useLocation } from 'react-router'
import Catalog from './Catalog'
import { renderWithProviders } from '../test/render'
import * as client from '../api/client'
import type { Page, TitleSummary } from '../../shared/types'

vi.mock('../api/client')
const api = vi.mocked(client)

const summary = (id: number): TitleSummary => ({
  id, kind: 'movie', title: `Filme ${id}`, year: '2024', rating: 7, posterPath: null, backdropPath: null, overview: '',
})
const page = (over: Partial<Page<TitleSummary>> = {}): Page<TitleSummary> => ({ page: 1, totalPages: 1, results: [summary(1)], ...over })

function Where() {
  const l = useLocation()
  return <p data-testid="where">{l.pathname + l.search}</p>
}

function renderCatalog(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/filmes" element={<><Catalog kind="movie" /><Where /></>} />
      <Route path="/series" element={<><Catalog kind="tv" /><Where /></>} />
    </Routes>,
    { route },
  )
}

const io = () => (globalThis as any).__lastIO

beforeEach(() => {
  vi.resetAllMocks()
  ;(globalThis as any).__lastIO = undefined
  api.getProviders.mockResolvedValue([{ id: 8, name: 'Netflix', logoPath: null }, { id: 119, name: 'Prime Video', logoPath: null }])
  api.getGenres.mockResolvedValue([{ id: 35, name: 'Comédia' }, { id: 18, name: 'Drama' }])
  api.getDiscover.mockResolvedValue(page())
})

describe('Catalog', () => {
  it('lê o serviço da URL, consulta a API e marca o chip', async () => {
    renderCatalog('/filmes?servicos=8')
    expect(await screen.findByRole('button', { name: 'Netflix' })).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() =>
      expect(api.getDiscover).toHaveBeenCalledWith({ kind: 'movie', providers: [8], genre: null, country: null, page: 1 }),
    )
    expect(await screen.findByRole('link', { name: 'Filme 1' })).toBeInTheDocument()
  })

  it('clicar noutro chip soma o serviço na URL e refaz a consulta', async () => {
    renderCatalog('/filmes?servicos=8')
    await userEvent.click(await screen.findByRole('button', { name: 'Prime Video' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/filmes?servicos=8,119')
    await waitFor(() =>
      expect(api.getDiscover).toHaveBeenCalledWith(expect.objectContaining({ providers: [8, 119], page: 1 })),
    )
  })

  it('escolher um gênero filtra a consulta', async () => {
    renderCatalog('/filmes')
    await screen.findByRole('option', { name: 'Comédia' })
    await userEvent.selectOptions(screen.getByLabelText('Gênero'), 'Comédia')
    await waitFor(() => expect(api.getDiscover).toHaveBeenCalledWith(expect.objectContaining({ genre: 35 })))
    expect(screen.getByTestId('where')).toHaveTextContent('/filmes?genero=35')
  })

  it('serviço inválido na URL é ignorado', async () => {
    renderCatalog('/filmes?servicos=foo')
    await waitFor(() => expect(api.getDiscover).toHaveBeenCalledWith(expect.objectContaining({ providers: [] })))
  })

  it('sem resultados mostra a mensagem e Limpar filtros volta ao catálogo', async () => {
    api.getDiscover.mockResolvedValue(page({ totalPages: 0, results: [] }))
    renderCatalog('/filmes?servicos=8')
    expect(await screen.findByText('Nada encontrado com esses filtros')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/filmes$/)
  })

  it('chegar ao fim da lista pede a página 2 quando ela existe', async () => {
    api.getDiscover.mockResolvedValue(page({ totalPages: 2 }))
    renderCatalog('/filmes')
    await screen.findByRole('link', { name: 'Filme 1' })
    await waitFor(() => expect(io()).toBeDefined())
    io().trigger()
    await waitFor(() => expect(api.getDiscover).toHaveBeenCalledWith(expect.objectContaining({ page: 2 })))
  })

  it('na última página não observa o fim da lista nem pede mais', async () => {
    renderCatalog('/filmes')
    await screen.findByRole('link', { name: 'Filme 1' })
    expect(io()).toBeUndefined()
    expect(api.getDiscover).toHaveBeenCalledTimes(1)
  })
})
