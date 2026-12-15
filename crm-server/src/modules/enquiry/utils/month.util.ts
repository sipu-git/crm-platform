export function getMonthRange(month?: string, now = new Date()) {
  const year = month ? Number(month.slice(0, 4)) : now.getUTCFullYear();
  const monthIndex = month ? Number(month.slice(5, 7)) - 1 : now.getUTCMonth();

  if (!Number.isInteger(year) || year < 1 || !Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) {
    throw new Error("Month must be in YYYY-MM format.");
  }

  return {
    start: new Date(Date.UTC(year, monthIndex, 1)),
    end: new Date(Date.UTC(year, monthIndex + 1, 1)),
  };
}
