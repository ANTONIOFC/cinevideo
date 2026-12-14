import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div style={{ padding: '48px 4%' }}>
      <h1>Página não encontrada</h1>
      <p>
        <Link to="/">Voltar ao início</Link>
      </p>
    </div>
  )
}
