export const MAX_RETRIES = 3;

export function shouldRetry(retryCount: number) {
  return retryCount < MAX_RETRIES;
}
