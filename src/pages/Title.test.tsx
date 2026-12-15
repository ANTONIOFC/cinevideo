import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import Title from './Title'
import { renderWithProviders } from '../test/render'
import * as client from '../api/client'
import type { TitleDetail } from '../../shared/types'

vi.mock('../api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/client')>()),
  getTitle: vi.fn(),
}))
const api = vi.mocked(client)

const detail = (over: Partial<TitleDetail> = {}): TitleDetail => ({
  id: 1, kind: 'movie', title: 'Ainda Estou Aqui', year: '2024', rating: 8.1, posterPath: null, backdropPath: null,
  overview: 'Uma família no Rio de Janeiro.', genres: [{ id: 18, name: 'Drama' }], runtimeMinutes: 137, seasons: null,
  watch: {
    subscription: [{ id: 1899, name: 'Max', logoPath: '/m.png' }], free: [], rent: [], buy: [], tmdbLink: 'https://tmdb/l',
  },
  trailerKey: null, cast: [], similar: [], ...over,
})

function renderTitle(path: string, kind: 'movie' | 'tv' = 'movie') {
  return renderWithProviders(
    <Routes>
      <Route path={kind === 'movie' ? '/filme/:id' : '/serie/:id'} element={<Title kind={kind} />} />
    </Routes>,
    { route: path },
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  api.getTitle.mockResolvedValue(detail())
})

describe('Title', () => {
  it('id não numérico mostra título não encontrado sem chamar a API', async () => {
    renderTitle('/filme/abc')
    expect(await screen.findByText('Título não encontrado')).toBeInTheDocument()
    expect(api.getTitle).not.toHaveBeenCalled()
  })

  it('404 da API mostra título não encontrado', async () => {
    api.getTitle.mockRejectedValue(new client.ApiRequestError(404, 'Não encontrado'))
    renderTitle('/filme/999')
    expect(await screen.findByText('Título não encontrado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/')
  })

  it('erro de rede mostra Tentar de novo', async () => {
    api.getTitle.mockRejectedValue(new Error('rede'))
    renderTitle('/filme/1')
    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
  })

  it('mostra duração do filme e define o título da aba', async () => {
    renderTitle('/filme/1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Ainda Estou Aqui' })).toBeInTheDocument()
    expect(screen.getByText(/2h17/)).toBeInTheDocument()
    expect(screen.getByText(/Drama/)).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Ainda Estou Aqui — cine-video'))
  })

  it('série: singular e plural de temporadas', async () => {
    api.getTitle.mockResolvedValue(detail({ kind: 'tv', runtimeMinutes: null, seasons: 1 }))
    const first = renderTitle('/serie/1', 'tv')
    expect(await screen.findByText(/1 temporada(?!s)/)).toBeInTheDocument()
    first.unmount()
    api.getTitle.mockResolvedValue(detail({ kind: 'tv', runtimeMinutes: null, seasons: 3 }))
    renderTitle('/serie/2', 'tv')
    expect(await screen.findByText(/3 temporadas/)).toBeInTheDocument()
  })

  it('só aluguel: avisa que saiu do streaming, mostra aluguel e o crédito ao JustWatch', async () => {
    api.getTitle.mockResolvedValue(detail({
      watch: { subscription: [], free: [], rent: [{ id: 2, name: 'Apple TV', logoPath: null }], buy: [], tmdbLink: null },
    }))
    renderTitle('/filme/1')
    expect(await screen.findByText('Não está mais disponível em streaming no Brasil')).toBeInTheDocument()
    expect(screen.getByText('Para alugar')).toBeInTheDocument()
    expect(screen.queryByText('Na assinatura')).not.toBeInTheDocument()
    expect(screen.getByText(/Disponibilidade fornecida por JustWatch/)).toBeInTheDocument()
  })

  it('com assinatura mostra o serviço e não tem link para o TMDB', async () => {
    renderTitle('/filme/1')
    expect(await screen.findByText('Na assinatura')).toBeInTheDocument()
    expect(screen.getByText('Max')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ver no TMDB' })).not.toBeInTheDocument()
  })

  it('serviço com url vira link; sem url continua só o nome', async () => {
    api.getTitle.mockResolvedValue(detail({
      watch: {
        subscription: [{ id: 8, name: 'Netflix', logoPath: null, url: 'https://www.netflix.com/search?q=Ainda' }],
        free: [], rent: [{ id: 2, name: 'Apple TV', logoPath: null }], buy: [], tmdbLink: null,
      },
    }))
    renderTitle('/filme/1')
    expect(await screen.findByRole('link', { name: 'Netflix' })).toHaveAttribute('href', 'https://www.netflix.com/search?q=Ainda')
    expect(screen.getByText('Apple TV')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Apple TV' })).not.toBeInTheDocument()
  })

  it('trailer: sem chave não há seção; com chave o player só entra ao clicar', async () => {
    const first = renderTitle('/filme/1')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('heading', { name: 'Trailer' })).not.toBeInTheDocument()
    first.unmount()

    api.getTitle.mockResolvedValue(detail({ trailerKey: 'abc123' }))
    renderTitle('/filme/1')
    expect(await screen.findByRole('heading', { name: 'Trailer' })).toBeInTheDocument()
    expect(screen.queryByTitle('Trailer')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Assistir trailer' }))
    expect(screen.getByTitle('Trailer').getAttribute('src')).toContain('youtube-nocookie.com/embed/abc123')
  })

  it('elenco leva para a página do ator', async () => {
    api.getTitle.mockResolvedValue(detail({ cast: [{ id: 55, name: 'Fernanda Torres', character: 'Eunice', profilePath: null }] }))
    renderTitle('/filme/1')
    expect(await screen.findByRole('link', { name: /Fernanda Torres/ })).toHaveAttribute('href', '/ator/55')
  })

  it('sem parecidos não mostra a seção', async () => {
    renderTitle('/filme/1')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('heading', { name: 'Parecidos nos streamings' })).not.toBeInTheDocument()
  })

  it('sem nota, ano, duração, sinopse e gêneros não mostra null/NaN/undefined', async () => {
    api.getTitle.mockResolvedValue(detail({ rating: null, year: null, runtimeMinutes: null, overview: '', genres: [] }))
    const { container } = renderTitle('/filme/1')
    await screen.findByRole('heading', { level: 1 })
    expect(container.textContent).not.toMatch(/null|NaN|undefined/)
  })
})
