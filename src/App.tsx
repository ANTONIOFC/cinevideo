import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import Actor from './pages/Actor'
import Catalog from './pages/Catalog'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Search from './pages/Search'
import Title from './pages/Title'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="filmes" element={<Catalog kind="movie" />} />
        <Route path="series" element={<Catalog kind="tv" />} />
        <Route path="filme/:id" element={<Title kind="movie" />} />
        <Route path="serie/:id" element={<Title kind="tv" />} />
        <Route path="ator/:id" element={<Actor />} />
        <Route path="buscar" element={<Search />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
