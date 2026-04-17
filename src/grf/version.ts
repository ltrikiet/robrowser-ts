export const GrfVersion = {
  V200: 0x200,
  Unknown: -1,
} as const

export type GrfVersion = (typeof GrfVersion)[keyof typeof GrfVersion]

export function detectGrfVersion(versionValue: number): GrfVersion {
  if (versionValue === GrfVersion.V200) {
    return GrfVersion.V200
  }

  return GrfVersion.Unknown
}

export function formatGrfVersion(versionValue: number): string {
  return `0x${versionValue.toString(16)}`
}
