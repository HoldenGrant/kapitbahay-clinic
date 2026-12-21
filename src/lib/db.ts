/** Fail loudly instead of showing an empty list when a query breaks. */
export function must<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) {
    console.error("Database query failed:", result.error.message);
    throw new Error("Could not load data");
  }
  return result.data as T;
}
