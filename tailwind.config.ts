import containerQueries from '@tailwindcss/container-queries'
import type { Config } from 'tailwindcss'
import viewport from './tailwind-plugins/viewport'
import { SCREENS } from './src/config/breakpoints'
import { cssEase, duration, EXIT_FACTOR, ease, toMs } from './src/motion/tokens'

/**
 * Resolves a CSS variable as a Tailwind color that also supports opacity modifiers
 * (for example `bg-ink-900/55`) through color-mix.
 */
const token = (name: string): string => {
  const resolve = ({ opacityValue }: { opacityValue?: string }) =>
    opacityValue === undefined
      ? `var(--${name})`
      : `color-mix(in srgb, var(--${name}) calc(${opacityValue} * 100%), transparent)`
  // Tailwind accepts color functions at runtime, but its config types only allow strings.
  return resolve as unknown as string
}

const scale = (prefix: string, steps: readonly (number | string)[]) =>
  Object.fromEntries(steps.map((step) => [step, token(`${prefix}-${step}`)]))

const tone = (name: string) => ({
  DEFAULT: token(name),
  bg: token(`${name}-bg`),
  border: token(`${name}-border`),
})

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  corePlugins: {
    // Legacy opacity utilities are replaced by the `/50` modifier syntax.
    backgroundOpacity: false,
    textOpacity: false,
    borderOpacity: false,
    divideOpacity: false,
    placeholderOpacity: false,
    ringOpacity: false,
  },
  theme: {
    screens: {
      ...Object.fromEntries(Object.entries(SCREENS).map(([name, width]) => [name, `${width}px`])),
      // Capability variants: `coarse:` for touch, `fine:` for mouse, `short:` for phones in landscape.
      coarse: { raw: '(pointer: coarse)' },
      fine: { raw: '(pointer: fine)' },
      short: { raw: '(max-height: 599px)' },
    },
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      primary: scale('primary', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]),
      ink: scale('ink', [0, 25, 50, 100, 200, 300, 400, 500, 600, 800, 900]),
      success: tone('success'),
      warning: tone('warning'),
      info: tone('info'),
      neutral: tone('neutral'),
      critical: {
        DEFAULT: token('critical'),
        fg: token('critical-fg'),
        bg: token('critical-bg'),
        border: token('critical-border'),
      },
      viz: scale('viz', [1, 2, 3, 4, 5, 6, 7]),
      risk: scale('risk', [1, 2, 3, 4]),
    },
    fontFamily: {
      sans: 'var(--font-sans)',
      mono: 'var(--font-mono)',
    },
    fontSize: {
      display: [
        'var(--text-display-size)',
        { lineHeight: 'var(--text-display-line)', fontWeight: 'var(--text-display-weight)' },
      ],
      h1: [
        'var(--text-h1-size)',
        { lineHeight: 'var(--text-h1-line)', fontWeight: 'var(--text-h1-weight)' },
      ],
      h2: [
        'var(--text-h2-size)',
        { lineHeight: 'var(--text-h2-line)', fontWeight: 'var(--text-h2-weight)' },
      ],
      h3: [
        'var(--text-h3-size)',
        { lineHeight: 'var(--text-h3-line)', fontWeight: 'var(--text-h3-weight)' },
      ],
      body: [
        'var(--text-body-size)',
        { lineHeight: 'var(--text-body-line)', fontWeight: 'var(--text-body-weight)' },
      ],
      'body-lg': [
        'var(--text-body-lg-size)',
        { lineHeight: 'var(--text-body-lg-line)', fontWeight: 'var(--text-body-lg-weight)' },
      ],
      small: [
        'var(--text-small-size)',
        { lineHeight: 'var(--text-small-line)', fontWeight: 'var(--text-small-weight)' },
      ],
      caption: [
        'var(--text-caption-size)',
        {
          lineHeight: 'var(--text-caption-line)',
          fontWeight: 'var(--text-caption-weight)',
          letterSpacing: 'var(--text-caption-tracking)',
        },
      ],
      kpi: [
        'var(--text-kpi-size)',
        { lineHeight: 'var(--text-kpi-line)', fontWeight: 'var(--text-kpi-weight)' },
      ],
      mono: ['var(--text-mono-size)', { lineHeight: 'var(--text-mono-line)' }],
    },
    spacing: {
      px: '1px',
      0: '0px',
      0.5: 'var(--space-0_5)',
      1: 'var(--space-1)',
      2: 'var(--space-2)',
      3: 'var(--space-3)',
      4: 'var(--space-4)',
      5: 'var(--space-5)',
      6: 'var(--space-6)',
      8: 'var(--space-8)',
      10: 'var(--space-10)',
      12: 'var(--space-12)',
      16: 'var(--space-16)',
    },
    borderRadius: {
      none: '0px',
      sm: 'var(--radius-sm)',
      md: 'var(--radius-md)',
      lg: 'var(--radius-lg)',
      full: 'var(--radius-full)',
    },
    boxShadow: {
      none: 'none',
      xs: 'var(--shadow-xs)',
      md: 'var(--shadow-md)',
      lg: 'var(--shadow-lg)',
      primary: 'var(--shadow-primary)',
      focus: 'var(--focus-ring)',
    },
    // Motion tokens from src/motion/tokens.ts: duration-fast, duration-base, ease-standard, and so on.
    transitionDuration: {
      DEFAULT: `${toMs(duration.fast)}ms`,
      0: '0ms',
      ...Object.fromEntries(
        Object.entries(duration).map(([name, seconds]) => [name, `${toMs(seconds)}ms`]),
      ),
    },
    transitionTimingFunction: {
      DEFAULT: cssEase(ease.standard),
      linear: 'linear',
      standard: cssEase(ease.standard),
      exit: cssEase(ease.exit),
      emphasized: cssEase(ease.emphasized),
    },
    extend: {
      borderColor: { DEFAULT: token('ink-200') },
      width: {
        sidebar: 'var(--sidebar-width)',
        'sidebar-rail': 'var(--sidebar-rail-width)',
        touch: 'var(--touch-target)',
      },
      minWidth: {
        touch: 'var(--touch-target)',
      },
      height: {
        touch: 'var(--touch-target)',
        topbar: 'var(--topbar-height)',
        'topbar-mobile': 'var(--topbar-height-mobile)',
        banner: 'var(--banner-height)',
        'banner-condensed': 'var(--banner-height-condensed)',
        'control-sm': 'var(--control-sm)',
        'control-md': 'var(--control-md)',
        'control-lg': 'var(--control-lg)',
      },
      minHeight: {
        touch: 'var(--touch-target)',
        'control-sm': 'var(--control-sm)',
        'control-md': 'var(--control-md)',
        'control-lg': 'var(--control-lg)',
      },
      maxWidth: {
        staff: 'var(--content-max-staff)',
        portal: 'var(--content-max-portal)',
        'modal-xs': '400px',
        'modal-sm': '480px',
        'modal-md': '640px',
        'modal-lg': '880px',
        'modal-xl': '1120px',
        'drawer-sm': '400px',
        'drawer-md': '560px',
        'drawer-lg': '720px',
        palette: '640px',
      },
      zIndex: {
        sticky: '20',
        overlay: '50',
        popover: '60',
        tooltip: '70',
        toast: '80',
      },
      // Keyframes live in src/styles/animations.css so reduced motion can swap them.
      animation: {
        'fade-in': `fade-in ${toMs(duration.base)}ms ${cssEase(ease.standard)} both`,
        'fade-out': `fade-out ${toMs(duration.base * EXIT_FACTOR)}ms ${cssEase(ease.exit)} both`,
        'tip-in': `fade-in ${toMs(duration.fast)}ms ${cssEase(ease.standard)} both`,
        'pop-in': `pop-in ${toMs(duration.base)}ms ${cssEase(ease.standard)} both`,
        'pop-out': `pop-out ${toMs(duration.fast)}ms ${cssEase(ease.exit)} both`,
        'modal-in': `modal-in ${toMs(duration.moderate)}ms ${cssEase(ease.emphasized)} both`,
        'modal-out': `modal-out ${toMs(duration.moderate * EXIT_FACTOR)}ms ${cssEase(ease.exit)} both`,
        'drawer-in': `drawer-in ${toMs(duration.moderate)}ms ${cssEase(ease.emphasized)} both`,
        'drawer-out': `drawer-out ${toMs(duration.moderate * EXIT_FACTOR)}ms ${cssEase(ease.exit)} both`,
        'drop-in': `drop-in ${toMs(duration.base)}ms ${cssEase(ease.standard)} both`,
        march: 'march 1s linear infinite',
        shimmer: 'shimmer 1.4s linear infinite',
        'bar-grow': `bar-grow 4s ${cssEase(ease.standard)} both`,
      },
    },
  },
  plugins: [containerQueries, viewport],
} satisfies Config
