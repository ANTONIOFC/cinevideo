const PALETTE = ['#2B3A55', '#5A2E33', '#2E4A3F', '#4A3B5C', '#6B4E2A', '#1F4E5F', '#3F3A33', '#55304A']

/** Cor de fundo estável para o cartaz tipográfico de um título sem pôster. */
export const posterColor = (id: number): string => PALETTE[id % PALETTE.length]
