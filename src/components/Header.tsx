import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import styles from './Header.module.css'

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? styles.navActive : styles.nav)
const homeClass = (state: { isActive: boolean }) => `${navClass(state)} ${styles.homeLink}`

export default function Header() {
  const navigate = useNavigate()
  const [term, setTerm] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const q = term.trim()
    navigate(q ? `/buscar?q=${encodeURIComponent(q)}` : '/buscar')
  }

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        cine-video
      </Link>
      <nav className={styles.links}>
        <NavLink to="/" end className={homeClass}>
          Início
        </NavLink>
        <NavLink to="/filmes" className={navClass}>
          Filmes
        </NavLink>
        <NavLink to="/series" className={navClass}>
          Séries
        </NavLink>
      </nav>
      <form role="search" className={styles.search} onSubmit={onSubmit}>
        <label className={styles.label} htmlFor="header-search">
          Buscar
        </label>
        <input
          id="header-search"
          type="search"
          className={styles.input}
          placeholder="Título, ator ou gênero"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
      </form>
    </header>
  )
}
