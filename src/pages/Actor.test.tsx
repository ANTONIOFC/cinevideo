import { screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import Actor from './Actor'
import { renderWithProviders } from '../test/render'
import * as client from '../api/client'
import type { ActorPage, TitleSummary } from '../../shared/types'

vi.mock('../api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/client')>()),
  getActor: vi.fn(),
}))
const api = vi.mocked(client)

const title = (id: number, kind: 'movie' | 'tv', name: string): TitleSummary => ({
  id, kind, title: name, year: '2024', rating: 7, posterPath: null, backdropPath: null, overview: '',
})
const actor = (over: Partial<ActorPage> = {}): ActorPage => ({
  id: 3, name: 'Fernanda Torres', profilePath: null, movies: [], series: [], ...over,
})

function renderActor(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/ator/:id" element={<Actor />} />
    </Routes>,
    { route },
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  api.getActor.mockResolvedValue(actor())
})

describe('Actor', () => {
  it('id inválido mostra pessoa não encontrada sem chamar a API', async () => {
    renderActor('/ator/-3')
    expect(await screen.findByText('Pessoa não encontrada')).toBeInTheDocument()
    expect(api.getActor).not.toHaveBeenCalled()
  })

  it('404 da API mostra pessoa não encontrada', async () => {
    api.getActor.mockRejectedValue(new client.ApiRequestError(404, 'Não encontrado'))
    renderActor('/ator/99')
    expect(await screen.findByText('Pessoa não encontrada')).toBeInTheDocument()
  })

  it('sem filmes nem séries mostra a mensagem de vazio e o nome', async () => {
    renderActor('/ator/3')
    expect(await screen.findByRole('heading', { level: 1, name: 'Fernanda Torres' })).toBeInTheDocument()
    expect(screen.getByText('Nada com este ator nos streamings do Brasil agora')).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Fernanda Torres — cine-video'))
  })

  it('só séries: mostra a seção de séries e esconde a de filmes', async () => {
    api.getActor.mockResolvedValue(actor({ series: [title(8, 'tv', 'Série Boa')] }))
    renderActor('/ator/3')
    expect(await screen.findByRole('heading', { name: 'Séries nos streamings' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Filmes nos streamings' })).not.toBeInTheDocument()
    expect(screen.queryByText(/Nada com este ator/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Série Boa' })).toHaveAttribute('href', '/serie/8')
  })

  it('erro de rede mostra Tentar de novo', async () => {
    api.getActor.mockRejectedValue(new Error('rede'))
    renderActor('/ator/3')
    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
  })
})
