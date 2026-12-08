/** Mask characters: `#` digit, `A` letter, `*` letter or digit. Anything else is a literal. */
const SLOT_TESTS: Record<string, RegExp> = {
  '#': /\d/,
  A: /[a-z]/i,
  '*': /[a-z\d]/i,
}

const isSlot = (char: string | undefined): char is string =>
  char !== undefined && char in SLOT_TESTS

/** Pulls the characters the user actually typed out of a formatted value. */
export function unmask(value: string, mask: string): string {
  let maskIndex = 0
  let raw = ''
  for (const char of value) {
    while (maskIndex < mask.length && !isSlot(mask[maskIndex])) {
      const literal = mask[maskIndex]
      maskIndex += 1
      if (literal === char) break
    }
    const slot = mask[maskIndex]
    if (isSlot(slot) && SLOT_TESTS[slot]?.test(char)) {
      raw += char
      maskIndex += 1
    }
  }
  return raw
}

/** Formats raw characters into the mask. Literals appear only once there is a character after them. */
export function applyMask(raw: string, mask: string): string {
  let output = ''
  let rawIndex = 0
  for (const slot of mask) {
    if (rawIndex >= raw.length) break
    if (isSlot(slot)) {
      output += raw[rawIndex]
      rawIndex += 1
    } else {
      output += slot
    }
  }
  return output
}
