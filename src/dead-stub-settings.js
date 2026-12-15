export const deadStubDefaults = Object.freeze({
  amount: 0.5,
  low: 0.1,
  high: 1,
  length: 0.35,
  thickness: 0.25,
  taper: 0.5,
  variation: 0.5,
})
export const deadStubLimits = {
  amount: [0, 1],
  low: [0, 1],
  high: [0, 1],
  length: [0, 1],
  thickness: [0.05, 1],
  taper: [0, 1],
  variation: [0, 1],
}
export function deadStubSettings(input) {
  if (input !== true && (!input || typeof input !== 'object' || Array.isArray(input)))
    throw TypeError('Invalid dead stub settings')
  const settings = { ...deadStubDefaults }
  const raw = input === true ? {} : { ...input }
  // Older recipes used scale for size; map it onto length once.
  if (raw.length == null && Number.isFinite(raw.scale)) {
    raw.length = Math.max(0, Math.min(1, (raw.scale - 0.25) / 2.75))
    delete raw.scale
  } else delete raw.scale
  for (const [k, v] of Object.entries(raw)) {
    if (Object.hasOwn(deadStubLimits, k) && Number.isFinite(v)) {
      const [min, max] = deadStubLimits[k]
      settings[k] = Math.max(min, Math.min(max, v))
    } else throw RangeError('Invalid dead stub ' + k)
  }
  if (settings.low > settings.high) {
    const swap = settings.low
    settings.low = settings.high
    settings.high = swap
  }
  return settings
}
