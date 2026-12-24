/** The text of a thrown value, for the description of an error toast. */
export function errorMessage(error: unknown): string | undefined {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return message || undefined;
}

/** Whether an API answered that the requested thing does not exist, as opposed to any other failure. */
export function isNotFoundError(error: unknown): boolean {
  return error instanceof Error && "statusCode" in error && error.statusCode === 404;
}
