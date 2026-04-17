export class BinaryReader {
  private readonly view: DataView
  private readonly bytes: Uint8Array
  private offset = 0

  constructor(buffer: ArrayBufferLike) {
    this.view = new DataView(buffer)
    this.bytes = new Uint8Array(buffer)
  }

  tell(): number {
    return this.offset
  }

  seek(position: number): void {
    this.offset = position
  }

  skip(length: number): void {
    this.offset += length
  }

  readUInt8(): number {
    const value = this.view.getUint8(this.offset)
    this.offset += 1
    return value
  }

  readUInt32LE(): number {
    const value = this.view.getUint32(this.offset, true)
    this.offset += 4
    return value
  }

  readAscii(length: number): string {
    const start = this.offset
    const end = start + length
    this.offset = end

    let text = ''
    for (let i = start; i < end; i += 1) {
      const value = this.bytes[i]
      if (value === 0) {
        break
      }
      text += String.fromCharCode(value)
    }

    return text
  }

  readCString(): string {
    let text = ''

    while (this.offset < this.bytes.length) {
      const value = this.bytes[this.offset]
      this.offset += 1

      if (value === 0) {
        break
      }

      text += String.fromCharCode(value)
    }

    return text
  }

  hasRemaining(): boolean {
    return this.offset < this.bytes.length
  }
}
