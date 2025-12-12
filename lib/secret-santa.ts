// Seeded random number generator (Mulberry32)
export function seededRandom(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Fisher-Yates shuffle with seed
function shuffleWithSeed<T>(array: T[], seed: number): T[] {
  const result = [...array]
  const random = seededRandom(seed)
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Generate a derangement (no one gets themselves)
export function generateDerangement(participants: string[], seed: number): number[] {
  const n = participants.length
  const random = seededRandom(seed)

  // Try to create a valid derangement
  for (let attempt = 0; attempt < 1000; attempt++) {
    const indices = Array.from({ length: n }, (_, i) => i)
    const result: number[] = new Array(n).fill(-1)
    const available = [...indices]

    // Shuffle indices based on seed + attempt
    const shuffledOrder = shuffleWithSeed(indices, seed + attempt)

    let valid = true
    for (const i of shuffledOrder) {
      // Filter out self and already used
      const validTargets = available.filter((j) => j !== i)

      if (validTargets.length === 0) {
        valid = false
        break
      }

      // Pick a random valid target
      const targetIdx = Math.floor(random() * validTargets.length)
      const target = validTargets[targetIdx]
      result[i] = target
      available.splice(available.indexOf(target), 1)
    }

    if (valid && result.every((v, i) => v !== i && v !== -1)) {
      return result
    }
  }

  // Fallback: simple rotation
  return Array.from({ length: n }, (_, i) => (i + 1) % n)
}

// Generate a random seed
export function generateSeed(): number {
  return Math.floor(Math.random() * 1000000)
}

// Encode data to URL-safe base64
export function encodeData(data: {
  seed: number
  participants: string[]
  playerIndex: number
}): string {
  const json = JSON.stringify(data)
  const base64 = btoa(unescape(encodeURIComponent(json)))
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")
}

// Decode data from URL-safe base64
export function decodeData(encoded: string): {
  seed: number
  participants: string[]
  playerIndex: number
} | null {
  try {
    let base64 = encoded.replace(/-/g, "+").replace(/_/g, "/")
    while (base64.length % 4) {
      base64 += "="
    }
    const json = decodeURIComponent(escape(atob(base64)))
    return JSON.parse(json)
  } catch {
    return null
  }
}
