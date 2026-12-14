import { imageUrl } from './images'

describe('imageUrl', () => {
  it('monta a URL do TMDB', () => {
    expect(imageUrl('/p.jpg', 'w342')).toBe('https://image.tmdb.org/t/p/w342/p.jpg')
  })
  it('sem caminho → null', () => expect(imageUrl(null, 'w342')).toBeNull())
})
