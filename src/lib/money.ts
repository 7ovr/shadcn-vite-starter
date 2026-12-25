// Each line is rounded to the cent before adding, so a total always matches the lines above it.
const lineCents = (hours: number, rate: number) =>
  Math.round(Number((hours * rate * 100).toFixed(4))) || 0

export const lineAmount = (hours: number, rate: number) => lineCents(hours, rate) / 100

export const linesAmount = (lines: { hours: number; rate: number }[]) =>
  lines.reduce((cents, { hours, rate }) => cents + lineCents(hours, rate), 0) / 100
