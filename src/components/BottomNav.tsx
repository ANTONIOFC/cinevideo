import { NavLink } from 'react-router'
import styles from './BottomNav.module.css'

const cls = ({ isActive }: { isActive: boolean }) => (isActive ? styles.active : styles.item)

export default function BottomNav() {
  return (
    <nav className={styles.bar} aria-label="Navegação principal">
      <NavLink to="/" end className={cls}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z" />
        </svg>
        Início
      </NavLink>
      <NavLink to="/buscar" className={cls}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        Buscar
      </NavLink>
    </nav>
  )
}
