import { BinaryReader } from './binaryReader'
import { inflateBytes } from './inflate'
import {
  GRF_ENTRY_FILE_FLAG,
  GRF_HEADER_SIZE,
  GRF_SIGNATURE,
  GRF_TABLE_INFO_SIZE,
  GrfError,
} from './types'
import type { GrfArchive, GrfEntry, GrfHeader, GrfTableInfo } from './types'
import { detectGrfVersion, formatGrfVersion, GrfVersion } from './version'

async function readFileSlice(file: File, start: number, end: number): Promise<ArrayBuffer> {
  return file.slice(start, end).arrayBuffer()
}

function parseHeader(buffer: ArrayBuffer): GrfHeader {
  const reader = new BinaryReader(buffer)
  const signature = reader.readAscii(15)
  reader.skip(15)

  const fileTableOffset = reader.readUInt32LE()
  const skip = reader.readUInt32LE()
  const fileCountRaw = reader.readUInt32LE()
  const versionValue = reader.readUInt32LE()
  const version = detectGrfVersion(versionValue)

  if (signature !== GRF_SIGNATURE) {
    throw new GrfError(
      'INVALID_HEADER',
      `Invalid GRF signature: "${signature}". Expected "${GRF_SIGNATURE}".`,
    )
  }

  if (version !== GrfVersion.V200) {
    throw new GrfError(
      'UNSUPPORTED_VERSION',
      `Unsupported GRF version ${formatGrfVersion(versionValue)}. Only 0x200 is enabled in this version.`,
    )
  }

  const fileCount = fileCountRaw - skip - 7
  if (fileCount < 0) {
    throw new GrfError('INVALID_HEADER', 'GRF header reported a negative file count after normalization.')
  }

  return {
    signature,
    fileTableOffset,
    skip,
    fileCountRaw,
    fileCount,
    versionValue,
    version,
  }
}

function parseTableInfo(buffer: ArrayBuffer): GrfTableInfo {
  const reader = new BinaryReader(buffer)

  return {
    packedSize: reader.readUInt32LE(),
    realSize: reader.readUInt32LE(),
  }
}

function parseEntries(buffer: Uint8Array, count: number): GrfEntry[] {
  const reader = new BinaryReader(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength))
  const entries: GrfEntry[] = new Array(count)

  for (let i = 0; i < count; i += 1) {
    const path = reader.readCString().toLowerCase()
    const packedSize = reader.readUInt32LE()
    const lengthAligned = reader.readUInt32LE()
    const realSize = reader.readUInt32LE()
    const type = reader.readUInt8()
    const offset = reader.readUInt32LE()

    entries[i] = {
      path,
      packedSize,
      lengthAligned,
      realSize,
      type,
      offset,
    }
  }

  return entries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
}

export async function parseGrfV200(file: File): Promise<GrfArchive> {
  if (file.size < GRF_HEADER_SIZE) {
    throw new GrfError('INVALID_HEADER', 'File is too small to be a valid GRF archive.')
  }

  const headerBuffer = await readFileSlice(file, 0, GRF_HEADER_SIZE)
  const header = parseHeader(headerBuffer)

  const tableInfoOffset = header.fileTableOffset + GRF_HEADER_SIZE
  if (tableInfoOffset + GRF_TABLE_INFO_SIZE > file.size || tableInfoOffset < 0) {
    throw new GrfError('INVALID_TABLE', 'GRF table info offset is outside file bounds.')
  }

  const tableInfoBuffer = await readFileSlice(file, tableInfoOffset, tableInfoOffset + GRF_TABLE_INFO_SIZE)
  const tableInfo = parseTableInfo(tableInfoBuffer)

  if (tableInfo.packedSize <= 0 || tableInfo.realSize <= 0) {
    throw new GrfError('INVALID_TABLE', 'GRF table info has invalid packed/real size values.')
  }

  const tableDataStart = tableInfoOffset + GRF_TABLE_INFO_SIZE
  const tableDataEnd = tableDataStart + tableInfo.packedSize

  if (tableDataEnd > file.size) {
    throw new GrfError('INVALID_TABLE', 'GRF table block exceeds file size.')
  }

  const tablePackedBuffer = await readFileSlice(file, tableDataStart, tableDataEnd)
  const tableUnpacked = inflateBytes(new Uint8Array(tablePackedBuffer), tableInfo.realSize)
  const entries = parseEntries(tableUnpacked, header.fileCount)

  const fileEntries = entries.filter((entry) => (entry.type & GRF_ENTRY_FILE_FLAG) !== 0)

  return {
    file,
    header,
    tableInfo,
    entries: fileEntries,
  }
}
