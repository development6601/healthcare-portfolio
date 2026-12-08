/** Shared look of text-like controls (40px, 48px on phones where 16px type is required). */
export const controlClass =
  'h-control-md w-full min-w-0 rounded-md border border-ink-200 bg-ink-0 px-3 text-body text-ink-900 placeholder:text-ink-400 transition focus-visible:border-primary-700 disabled:cursor-not-allowed disabled:bg-ink-50 disabled:text-ink-500 aria-[invalid=true]:border-primary-700 max-md:h-control-lg'

/** Wrapper for controls that carry prefix, suffix, or buttons inside the border. */
export const shellClass =
  'flex h-control-md w-full min-w-0 items-center gap-2 rounded-md border border-ink-200 bg-ink-0 px-3 text-body text-ink-900 transition focus-within:border-primary-700 focus-within:shadow-focus aria-[invalid=true]:border-primary-700 max-md:h-control-lg data-[disabled=true]:cursor-not-allowed data-[disabled=true]:bg-ink-50 data-[disabled=true]:text-ink-500'

/** Bare input inside a shell. */
export const bareInputClass =
  'h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-body text-ink-900 outline-none placeholder:text-ink-400 focus-visible:shadow-none disabled:cursor-not-allowed'

export const affixClass = 'shrink-0 text-small text-ink-500'
