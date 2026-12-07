export const storeColorKeys = ['primary', 'secondary', 'text'] as const
export type StoreProfileColors = Record<typeof storeColorKeys[number], string>

const hexColor = /^#[\da-f]{6}$/i

// Resolved values of the profile's default tokens in src/index.css.
export const defaultStoreProfileColors = {
  light: { primary: '#863a00', secondary: '#fff9f0', text: '#2a211c' },
  dark: { primary: '#ffb77d', secondary: '#201f22', text: '#e6e1e5' },
} satisfies Record<'light' | 'dark', StoreProfileColors>

function luminance(color: string) {
  const rgb = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
  const [red, green, blue] = rgb.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )
  return red * 0.2126 + green * 0.7152 + blue * 0.0722
}

function readable(ink: string, background: string) {
  const foreground = luminance(ink)
  const surface = luminance(background)
  return (Math.max(foreground, surface) + 0.05) / (Math.min(foreground, surface) + 0.05) >= 4.5
}

export function storePaletteError(colors: StoreProfileColors) {
  if (storeColorKeys.some((key) => colors[key] && !hexColor.test(colors[key]))) {
    return 'Use cores no formato #RRGGBB ou deixe o campo em branco.'
  }
  const hasContrast = Object.values(defaultStoreProfileColors).every((fallback) => {
    const surface = colors.secondary || fallback.secondary
    return readable(colors.text || fallback.text, surface) && readable(colors.primary || fallback.primary, surface)
  })
  return hasContrast ? undefined : 'O texto e a cor dos links precisam de contraste de 4,5:1 com o fundo nos dois temas.'
}
