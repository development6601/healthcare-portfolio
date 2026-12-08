import '@testing-library/jest-dom/vitest'
import { installMatchMedia } from './matchMedia'

// jsdom does not implement layout APIs that Radix and our listboxes call.
Element.prototype.scrollIntoView = () => undefined
Element.prototype.hasPointerCapture = () => false
Element.prototype.setPointerCapture = () => undefined
Element.prototype.releasePointerCapture = () => undefined

// A fresh desktop-sized virtual device for every test; tests can call installMatchMedia() to change it.
beforeEach(() => {
  installMatchMedia()
})
