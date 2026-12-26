export function parsePreviousPeriod(startDate: string, endDate: string): { startDate: string; endDate: string } {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const prevEnd = new Date(start);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevStart.getDate() - days);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { startDate: fmt(prevStart), endDate: fmt(prevEnd) };
}

export function parseDateRange(range: string): { startDate: string; endDate: string } {
  const today = new Date();
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  if (range.includes(":")) {
    const [start, end] = range.split(":");
    return { startDate: start, endDate: end };
  }

  const daysMap: Record<string, number> = {
    last_7d: 7,
    last_30d: 30,
    last_90d: 90,
    last_180d: 180,
    last_365d: 365,
  };

  const days = daysMap[range];
  if (!days) throw new Error(`Invalid date range '${range}'. Use last_7d, last_30d, last_90d, or YYYY-MM-DD:YYYY-MM-DD`);

  const start = new Date(today);
  start.setDate(start.getDate() - days);

  return { startDate: fmt(start), endDate: fmt(today) };
}
