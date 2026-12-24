/** The text of a thrown value, for the description of an error toast. */
export function errorMessage(error: unknown): string | undefined {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return message || undefined;
}
