import { inflate } from 'pako'

import { GrfError } from './types'

export function inflateBytes(input: Uint8Array, expectedSize: number): Uint8Array {
  try {
    const result = inflate(input)

    if (expectedSize > 0 && result.byteLength !== expectedSize) {
      return result
    }

    return result
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    throw new GrfError('DECODE_FAILED', `Failed to inflate data: ${reason}`)
  }
}
