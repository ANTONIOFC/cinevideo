import { render, screen } from '@testing-library/react'
import App from './App'

test('mostra a marca cine-video como link', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'cine-video' })).toBeInTheDocument()
})
