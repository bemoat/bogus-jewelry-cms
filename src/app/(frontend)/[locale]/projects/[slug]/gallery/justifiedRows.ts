export type JustifiedRow = { start: number; end: number; height: number }

// Choose breaks across the entire gallery so the last row stays close to the
// target height too. A single image is capped and centered when necessary.
export function justifiedRows(ratios: number[], width: number, gap: number): JustifiedRow[] {
  if (!ratios.length || width <= 0) return []
  const target = Math.min(380, Math.max(220, width / 3.5))
  const costs = Array<number>(ratios.length + 1).fill(Infinity)
  const breaks = Array<number>(ratios.length).fill(0)
  const heights = Array<number>(ratios.length).fill(0)
  costs[ratios.length] = 0
  for (let start = ratios.length - 1; start >= 0; start--) {
    let sum = 0
    for (let end = start + 1; end <= ratios.length; end++) {
      sum += ratios[end - 1]
      const available = width - gap * (end - start - 1)
      if (available <= 0) break
      const height = available / sum
      const count = end - start
      const cost = Math.log(height / target) ** 2 * count
        + (count === 1 && ratios.length > 1 ? 1.5 : 0) + costs[end]
      if (cost < costs[start]) {
        costs[start] = cost
        breaks[start] = end
        heights[start] = height
      }
    }
  }
  const rows: JustifiedRow[] = []
  for (let start = 0; start < ratios.length;) {
    const end = breaks[start]
    const height = ratios.length === 1 ? Math.min(heights[start], 480) : heights[start]
    rows.push({ start, end, height })
    start = end
  }
  return rows
}
