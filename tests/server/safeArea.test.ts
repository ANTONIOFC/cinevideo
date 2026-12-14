import { readFileSync } from 'node:fs'

describe('cabeçalho no PWA instalado (iPhone)', () => {
  it('respeita a área segura do topo (relógio e notch)', () => {
    const css = readFileSync('src/components/Header.module.css', 'utf8')
    expect(css).toContain('env(safe-area-inset-top)')
  })
})
