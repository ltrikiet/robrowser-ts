import type { DecodeResult } from './types'

const textExtensions = new Set(['txt', 'xml', 'lua', 'lub', 'ini', 'conf', 'json'])

export function getFileExtension(path: string): string {
  const parts = path.toLowerCase().split('.')
  return parts.length > 1 ? parts[parts.length - 1] : ''
}

export function canPreviewAsText(path: string): boolean {
  return textExtensions.has(getFileExtension(path))
}

export function decodeBytesToText(bytes: Uint8Array): string {
  const utf8Decoder = new TextDecoder('utf-8', { fatal: false })
  const decoded = utf8Decoder.decode(bytes)

  const zeroIndex = decoded.indexOf('\u0000')
  if (zeroIndex >= 0) {
    return decoded.slice(0, zeroIndex)
  }

  return decoded
}

export function bytesToHexPreview(bytes: Uint8Array, maxBytes = 512): string {
  const length = Math.min(bytes.length, maxBytes)
  const lines: string[] = []

  for (let i = 0; i < length; i += 16) {
    const slice = bytes.slice(i, i + 16)
    const hex = Array.from(slice)
      .map((value) => value.toString(16).padStart(2, '0'))
      .join(' ')
    lines.push(`${i.toString(16).padStart(6, '0')}: ${hex}`)
  }

  if (bytes.length > maxBytes) {
    lines.push('...')
  }

  return lines.join('\n')
}

export function formatPreview(result: DecodeResult): { mode: 'text' | 'hex'; content: string } {
  if (canPreviewAsText(result.entry.path)) {
    return {
      mode: 'text',
      content: decodeBytesToText(result.bytes),
    }
  }

  return {
    mode: 'hex',
    content: bytesToHexPreview(result.bytes),
  }
}
