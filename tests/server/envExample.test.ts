import { readFileSync } from 'node:fs'

describe('.env.example', () => {
  it('não carrega um token de verdade (só o nome da variável, vazio)', () => {
    const text = readFileSync('.env.example', 'utf8')
    expect(text).toMatch(/^TMDB_TOKEN=\s*$/m)
    expect(text).not.toMatch(/eyJ/)
  })
})
