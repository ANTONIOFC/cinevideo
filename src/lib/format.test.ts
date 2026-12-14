import { formatRating, formatRuntime, initials, joinProviders } from './format'

describe('formatRating', () => {
  it('usa vírgula decimal', () => expect(formatRating(8.1)).toBe('8,1'))
  it('nulo → null', () => expect(formatRating(null)).toBeNull())
})

describe('formatRuntime', () => {
  it('horas e minutos', () => expect(formatRuntime(137)).toBe('2h17'))
  it('minutos com zero à esquerda', () => expect(formatRuntime(125)).toBe('2h05'))
  it('menos de uma hora', () => expect(formatRuntime(45)).toBe('45min'))
  it('nulo ou zero → null', () => {
    expect(formatRuntime(null)).toBeNull()
    expect(formatRuntime(0)).toBeNull()
  })
})

describe('joinProviders', () => {
  it('um, dois, três e nenhum', () => {
    expect(joinProviders(['Max'])).toBe('no Max')
    expect(joinProviders(['Max', 'Globoplay'])).toBe('no Max e no Globoplay')
    expect(joinProviders(['A', 'B', 'C'])).toBe('no A, no B e no C')
    expect(joinProviders([])).toBe('')
  })
})

describe('initials', () => {
  it('duas primeiras iniciais em maiúsculas', () => {
    expect(initials('Fernanda Torres')).toBe('FT')
    expect(initials('Selton Mello Jr')).toBe('SM')
    expect(initials('Madonna')).toBe('M')
    expect(initials('')).toBe('')
  })
})
