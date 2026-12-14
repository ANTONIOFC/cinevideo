import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import Search from './Search'
import { renderWithProviders } from '../test/render'
import * as client from '../api/client'
import type { SearchResult } from '../../shared/types'

vi.mock('../api/client')
const api = vi.mocked(client)

const result = (over: Partial<SearchResult> = {}): SearchResult => ({
  query: 'x', page: 1, totalPages: 1, titles: [], people: [], ...over,
})

const title = (id: number, name: string) => ({
  id, kind: 'movie' as const, title: name, year: '2024', rating: 7, posterPath: null, backdropPath: null, overview: '',
})

function renderSearch(route = '/buscar') {
  return renderWithProviders(
    <Routes>
      <Route path="/buscar" element={<Search />} />
    </Routes>,
    { route },
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  ;(globalThis as any).__lastIO = undefined
  api.search.mockResolvedValue(result())
})

describe('Search', () => {
  it('menos de 2 letras mostra a dica e não chama a API', async () => {
    renderSearch()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar por título ou ator' }), 'a')
    await new Promise((r) => setTimeout(r, 500)) // passa do debounce de 350 ms
    expect(screen.getByText('Digite pelo menos 2 letras.')).toBeInTheDocument()
    expect(api.search).not.toHaveBeenCalled()
  })

  it('termo da URL com acento e & chega inteiro à API', async () => {
    renderSearch('/buscar?q=' + encodeURIComponent('ação & cia'))
    await screen.findByText(/Nada encontrado/)
    expect(api.search).toHaveBeenCalledWith('ação & cia', 1)
  })

  it('mostra pessoas e títulos em seções separadas', async () => {
    api.search.mockResolvedValue(
      result({
        people: [{ id: 3, name: 'Fernanda Torres', profilePath: null, knownFor: ['Ainda Estou Aqui', 'Casa de Areia'] }],
        titles: [title(1, 'Filme Um'), title(2, 'Filme Dois')],
      }),
    )
    renderSearch('/buscar?q=fernanda')
    expect(await screen.findByRole('heading', { name: 'Pessoas' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Títulos' })).toBeInTheDocument()
    const person = screen.getByRole('link', { name: /Fernanda Torres/ })
    expect(person).toHaveAttribute('href', '/ator/3')
    expect(person).toHaveTextContent('Ainda Estou Aqui, Casa de Areia')
    expect(screen.getByRole('link', { name: 'Filme Um' })).toHaveAttribute('href', '/filme/1')
  })

  it('sem resultados mostra a mensagem com o termo', async () => {
    renderSearch('/buscar?q=xyz')
    expect(await screen.findByText('Nada encontrado nos streamings do Brasil para “xyz”.')).toBeInTheDocument()
  })

  it('erro mostra Tentar de novo', async () => {
    api.search.mockRejectedValue(new Error('rede'))
    renderSearch('/buscar?q=duna')
    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
  })

  it('primeira página sem títulos disponíveis, mas com mais páginas: não diz "Nada encontrado"', async () => {
    api.search
      .mockResolvedValueOnce(result({ page: 1, totalPages: 2 }))
      .mockResolvedValueOnce(result({ page: 2, totalPages: 2, titles: [title(5, 'Filme Cinco')] }))
    renderSearch('/buscar?q=cinco')
    await waitFor(() => expect((globalThis as any).__lastIO).toBeDefined())
    expect(screen.queryByText(/Nada encontrado/)).not.toBeInTheDocument()
    await act(async () => (globalThis as any).__lastIO.trigger())
    expect(await screen.findByText('Filme Cinco')).toBeInTheDocument()
  })
})
