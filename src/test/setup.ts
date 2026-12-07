import '@testing-library/jest-dom/vitest'
import { installMatchMedia } from './matchMedia'

// A fresh desktop-sized virtual device for every test; tests can call installMatchMedia() to change it.
beforeEach(() => {
  installMatchMedia()
})
