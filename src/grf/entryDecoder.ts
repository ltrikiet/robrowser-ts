import { assertEntryEncryptionSupported } from './decrypt'
import { inflateBytes } from './inflate'
import { GRF_HEADER_SIZE, GrfError } from './types'
import type { DecodeResult, GrfArchive, GrfEntry } from './types'

async function readEntrySlice(file: File, entry: GrfEntry): Promise<Uint8Array> {
  const start = entry.offset + GRF_HEADER_SIZE
  const end = start + entry.lengthAligned

  if (start < 0 || end > file.size || end < start) {
    throw new GrfError('INVALID_ENTRY', `Entry offset/size is outside file bounds for ${entry.path}.`)
  }

  const buffer = await file.slice(start, end).arrayBuffer()
  return new Uint8Array(buffer)
}

export async function decodeEntry(archive: GrfArchive, entry: GrfEntry): Promise<DecodeResult> {
  assertEntryEncryptionSupported(entry)

  const alignedBytes = await readEntrySlice(archive.file, entry)
  const decodedBytes = inflateBytes(alignedBytes, entry.realSize)

  return {
    entry,
    bytes: decodedBytes,
  }
}
