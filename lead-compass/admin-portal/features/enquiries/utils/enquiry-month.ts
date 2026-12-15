/** Return the current calendar month in the API's YYYY-MM format. */
export function formatEnquiryMonth(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}
