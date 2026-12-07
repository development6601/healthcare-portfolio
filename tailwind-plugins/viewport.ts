import plugin from 'tailwindcss/plugin'

type Side = 'top' | 'right' | 'bottom' | 'left'

const inset = (side: Side) => `env(safe-area-inset-${side}, 0px)`

/**
 * Safe-area utilities for notches and home indicators (08-responsive-design.md section 6).
 * `pb-safe` is the inset alone; `pb-safe-4` is the inset plus the spacing token (16px).
 * Also `pt/pr/pb/pl`, `px/py`, `mt/mb`, and `top/bottom/left/right` variants.
 *
 * Keyboard utilities use `--keyboard-inset`, which `useViewportSync` keeps current:
 * `bottom-keyboard` and `pb-keyboard` lift sticky footers above the on-screen keyboard.
 */
export default plugin(({ matchUtilities, addUtilities, theme }) => {
  const values = { DEFAULT: '0px', ...(theme('spacing') as Record<string, string>) }

  const safe: Record<string, { properties: string[]; sides: Side[] }> = {
    'pt-safe': { properties: ['padding-top'], sides: ['top'] },
    'pr-safe': { properties: ['padding-right'], sides: ['right'] },
    'pb-safe': { properties: ['padding-bottom'], sides: ['bottom'] },
    'pl-safe': { properties: ['padding-left'], sides: ['left'] },
    'px-safe': { properties: ['padding-left', 'padding-right'], sides: ['left', 'right'] },
    'py-safe': { properties: ['padding-top', 'padding-bottom'], sides: ['top', 'bottom'] },
    'mt-safe': { properties: ['margin-top'], sides: ['top'] },
    'mb-safe': { properties: ['margin-bottom'], sides: ['bottom'] },
    'top-safe': { properties: ['top'], sides: ['top'] },
    'bottom-safe': { properties: ['bottom'], sides: ['bottom'] },
    'left-safe': { properties: ['left'], sides: ['left'] },
    'right-safe': { properties: ['right'], sides: ['right'] },
  }

  for (const [name, { properties, sides }] of Object.entries(safe)) {
    matchUtilities(
      {
        [name]: (value: string) =>
          Object.fromEntries(
            properties.map((property, index) => [
              property,
              `calc(${inset(sides[index] ?? sides[0] ?? 'bottom')} + ${value})`,
            ]),
          ),
      },
      { values },
    )
  }

  addUtilities({
    '.bottom-keyboard': { bottom: 'var(--keyboard-inset, 0px)' },
    '.pb-keyboard': { 'padding-bottom': 'var(--keyboard-inset, 0px)' },
  })
})
