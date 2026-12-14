import { render, screen } from '@testing-library/react'
import Footer from './Footer'

test('traz as atribuições obrigatórias do TMDB e do JustWatch', () => {
  render(<Footer />)
  expect(screen.getByText(/Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB/)).toBeInTheDocument()
  expect(screen.getByText(/Disponibilidade nos serviços fornecida por JustWatch/)).toBeInTheDocument()
})
