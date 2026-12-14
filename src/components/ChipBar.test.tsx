import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ChipBar from './ChipBar'
import { renderWithProviders } from '../test/render'

const providers = [
  { id: 8, name: 'Netflix', logoPath: null },
  { id: 119, name: 'Prime Video', logoPath: null },
]

test('marca o selecionado e avisa o clique', async () => {
  const onToggle = vi.fn()
  renderWithProviders(<ChipBar providers={providers} selected={[8]} onToggle={onToggle} />)
  expect(screen.getByRole('button', { name: 'Netflix' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'Prime Video' })).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(screen.getByRole('button', { name: 'Netflix' }))
  expect(onToggle).toHaveBeenCalledWith(8)
})
