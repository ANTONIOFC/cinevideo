import { screen } from '@testing-library/react'
import App from './App'
import { renderWithProviders } from './test/render'

test('mostra a marca cine-video como link', () => {
  renderWithProviders(<App />)
  expect(screen.getByRole('link', { name: 'cine-video' })).toBeInTheDocument()
})

test('rota desconhecida mostra página não encontrada', () => {
  renderWithProviders(<App />, { route: '/xyz' })
  expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
})
