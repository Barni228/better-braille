import { describe, expect, it } from 'vitest'
import { exportText, importText } from './export'
import { layout } from './layout'

const opts = { cellsPerLine: 10, linesPerPage: 3, pageBreaks: true, tabWidth: 4 }
const doc = '⠠⠁⠁⠁ ⠃⠃⠃⠃ ⠉⠉⠉\n⠙\f\t⠼⠁⠃'
const formats = ['unicode', 'ascii'] as const

const copy = (text: string, format: (typeof formats)[number], keepLayout: boolean, keepTabs = true) =>
  exportText(text, layout(text, opts), { format, keepLayout, keepTabs })

describe('importText', () => {
  it('pastes back text copied without layout exactly', () => {
    for (const format of formats) {
      expect(importText(copy(doc, format, false))).toEqual({ doc, format, skipped: 0 })
    }
  })

  it('pastes back text copied with layout, or with tabs as spaces, so it looks the same', () => {
    const shown = copy(doc, 'unicode', true)
    for (const format of formats) {
      for (const pasted of [importText(copy(doc, format, true)).doc, importText(copy(doc, format, false, false)).doc]) {
        expect(copy(pasted, 'unicode', true)).toBe(shown)
      }
    }
  })

  it('reads lowercase Braille ASCII and NABCC', () => {
    expect(importText('hello `{|}~').doc).toBe('⠓⠑⠇⠇⠕ ⠈⠪⠳⠻⠘')
  })

  it('reads Windows line breaks and blank cells', () => {
    expect(importText('⠁⠀⠃\r\n⠉').doc).toBe('⠁ ⠃\n⠉')
  })

  it('skips characters that are not braille', () => {
    expect(importText('Page 1: ⠁⠃ ✓')).toEqual({ doc: '  ⠁⠃ ', format: 'unicode', skipped: 7 })
    expect(importText('ab✓').skipped).toBe(1)
  })
})
