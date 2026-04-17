import type { GrfVersion } from './version'

export const GRF_SIGNATURE = 'Master of Magic'
export const GRF_HEADER_SIZE = 46
export const GRF_TABLE_INFO_SIZE = 8

export const GRF_ENTRY_FILE_FLAG = 0x01
export const GRF_ENTRY_ENCRYPT_MIXED_FLAG = 0x02
export const GRF_ENTRY_ENCRYPT_HEADER_FLAG = 0x04

export interface GrfHeader {
  signature: string
  fileTableOffset: number
  skip: number
  fileCountRaw: number
  fileCount: number
  versionValue: number
  version: GrfVersion
}

export interface GrfTableInfo {
  packedSize: number
  realSize: number
}

export interface GrfEntry {
  path: string
  packedSize: number
  lengthAligned: number
  realSize: number
  type: number
  offset: number
}

export interface GrfArchive {
  file: File
  header: GrfHeader
  tableInfo: GrfTableInfo
  entries: GrfEntry[]
}

export interface DecodeResult {
  entry: GrfEntry
  bytes: Uint8Array
}

export class GrfError extends Error {
  readonly code:
    | 'INVALID_HEADER'
    | 'UNSUPPORTED_VERSION'
    | 'INVALID_TABLE'
    | 'INVALID_ENTRY'
    | 'DECODE_FAILED'
    | 'UNSUPPORTED_ENCRYPTION'

  constructor(
    code:
      | 'INVALID_HEADER'
      | 'UNSUPPORTED_VERSION'
      | 'INVALID_TABLE'
      | 'INVALID_ENTRY'
      | 'DECODE_FAILED'
      | 'UNSUPPORTED_ENCRYPTION',
    message: string,
  ) {
    super(message)
    this.code = code
  }
}
