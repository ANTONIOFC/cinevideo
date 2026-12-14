import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useLocation } from 'react-router'
import Header from './Header'
import { renderWithProviders } from '../test/render'

function Where() {
  const l = useLocation()
  return <p data-testid="where">{l.pathname + l.search}</p>
}

test('enviar a busca navega para /buscar?q=', async () => {
  renderWithProviders(
    <>
      <Header />
      <Routes>
        <Route path="*" element={<Where />} />
      </Routes>
    </>,
  )
  await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'duna{Enter}')
  expect(screen.getByTestId('where')).toHaveTextContent('/buscar?q=duna')
})

test('marca o link ativo com aria-current', () => {
  renderWithProviders(<Header />, { route: '/filmes' })
  expect(screen.getByRole('link', { name: 'Filmes' })).toHaveAttribute('aria-current', 'page')
})

test('os links do topo recebem classes de verdade (nada de função virando texto)', () => {
  renderWithProviders(<Header />, { route: '/filmes' })
  for (const name of ['Início', 'Filmes', 'Séries']) {
    expect(screen.getByRole('link', { name }).className).not.toMatch(/=>|function/)
  }
})
