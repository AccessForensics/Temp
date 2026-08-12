export interface SessionErrorLike {
  status?: unknown;
  statusCode?: unknown;
}

export function isAuthenticationFailure(
  error: unknown
): boolean {
  if (
    !error ||
    typeof error !== 'object'
  ) {
    return false;
  }

  const candidate =
    error as SessionErrorLike;

  return (
    candidate.status === 401 ||
    candidate.statusCode === 401
  );
}
