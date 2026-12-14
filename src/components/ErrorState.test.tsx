import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ErrorState from './ErrorState'
import { renderWithProviders } from '../test/render'

test('clicar em Tentar de novo chama onRetry', async () => {
  const onRetry = vi.fn()
  renderWithProviders(<ErrorState onRetry={onRetry} />)
  expect(screen.getByText(/Não foi possível carregar/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
  expect(onRetry).toHaveBeenCalledTimes(1)
})
