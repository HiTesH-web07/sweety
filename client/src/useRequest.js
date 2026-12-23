import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { useReadingActions } from './ReadingActions.jsx';

/**
 * Loads data for a page, and loads it again whenever a reading changes.
 * `request` must come from useCallback, so that it only changes when its inputs do.
 * `data` is null until the answer for the current `request` arrives.
 */
export function useRequest(request) {
  const { handleError } = useAuth();
  const { changeCount } = useReadingActions();
  const [result, setResult] = useState({ request: null, data: null, error: '' });

  useEffect(() => {
    // Ignore an answer that arrives after the user has moved on to something else.
    let isCurrent = true;
    request()
      .then((data) => isCurrent && setResult({ request, data, error: '' }))
      .catch((error) => isCurrent && setResult({ request, data: null, error: handleError(error) }));
    return () => {
      isCurrent = false;
    };
  }, [request, changeCount, handleError]);

  return result.request === request ? result : { data: null, error: '' };
}
