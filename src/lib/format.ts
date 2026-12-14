export function formatRating(rating: number | null): string | null {
  return rating === null ? null : rating.toFixed(1).replace('.', ',')
}

export function formatRuntime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null
  if (minutes < 60) return `${minutes}min`
  return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`
}

/** ['Max', 'Globoplay'] → 'no Max e no Globoplay' */
export function joinProviders(names: string[]): string {
  const withArticle = names.map((n) => `no ${n}`)
  if (withArticle.length <= 1) return withArticle.join('')
  return `${withArticle.slice(0, -1).join(', ')} e ${withArticle[withArticle.length - 1]}`
}

/** 'Fernanda Torres' → 'FT' */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}
