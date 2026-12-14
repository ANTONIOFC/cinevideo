import { Outlet } from 'react-router'
import BottomNav from './BottomNav'
import Footer from './Footer'
import Header from './Header'
import styles from './Layout.module.css'

export default function Layout() {
  return (
    <div className={styles.shell}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  )
}
