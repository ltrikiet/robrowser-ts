import {
  GRF_ENTRY_ENCRYPT_HEADER_FLAG,
  GRF_ENTRY_ENCRYPT_MIXED_FLAG,
  GrfError,
} from './types'
import type { GrfEntry } from './types'

export function assertEntryEncryptionSupported(entry: GrfEntry): void {
  const hasEncryption =
    (entry.type & GRF_ENTRY_ENCRYPT_MIXED_FLAG) !== 0 ||
    (entry.type & GRF_ENTRY_ENCRYPT_HEADER_FLAG) !== 0

  if (hasEncryption) {
    throw new GrfError(
      'UNSUPPORTED_ENCRYPTION',
      'This entry uses GRF encryption flags and is not yet supported in this first version.',
    )
  }
}
