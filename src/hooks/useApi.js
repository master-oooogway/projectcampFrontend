import { useCallback, useState } from "react";

/**
 * Generic async-call wrapper: tracks loading + error state around any api function.
 * Usage: const { run, loading, error } = useApi(); await run(() => getProjects());
 */
export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async (fn) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fn();
      return result;
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || "Something went wrong. Please try again.";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { run, loading, error, setError };
}
