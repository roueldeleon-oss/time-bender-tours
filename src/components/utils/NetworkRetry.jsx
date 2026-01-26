// Network retry wrapper with exponential backoff
export async function fetchWithRetry(fetchFn, options = {}) {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    timeout = 30000,
    onRetry = () => {}
  } = options;

  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      // Add timeout to the fetch
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const result = await Promise.race([
        fetchFn({ signal: controller.signal }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), timeout)
        )
      ]);

      clearTimeout(timeoutId);
      return result;

    } catch (error) {
      lastError = error;

      // Don't retry on these errors
      if (
        error.name === 'AbortError' ||
        error.message?.includes('401') ||
        error.message?.includes('403') ||
        error.message?.includes('400')
      ) {
        throw error;
      }

      // Don't retry on last attempt
      if (attempt === maxRetries) {
        break;
      }

      // Calculate delay with exponential backoff and jitter
      const delay = Math.min(
        initialDelay * Math.pow(2, attempt) + Math.random() * 1000,
        maxDelay
      );

      onRetry(attempt + 1, delay);

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

// Check if device is online
export function isOnline() {
  return navigator.onLine;
}

// Wait for network to be available
export async function waitForNetwork(maxWait = 30000) {
  if (isOnline()) return true;

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      window.removeEventListener('online', handleOnline);
      resolve(false);
    }, maxWait);

    const handleOnline = () => {
      clearTimeout(timeout);
      window.removeEventListener('online', handleOnline);
      resolve(true);
    };

    window.addEventListener('online', handleOnline);
  });
}