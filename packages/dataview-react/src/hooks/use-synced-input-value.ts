"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Local input value that stays responsive while the parent value lags
 * (debounced or URL-backed state).
 *
 * `setValue` updates the local value and calls `onChange`. The local value
 * re-syncs from `value` only on external changes (navigation, a clear from
 * elsewhere), not on the echo of its own edits.
 *
 * @returns `[localValue, setValue]`
 */
export function useSyncedInputValue(
  value: string,
  onChange: (value: string) => void
): [string, (value: string) => void] {
  const [localValue, setLocalValue] = useState(value);
  // Set when this input caused the change, so the echo doesn't overwrite typing
  const isInternalChange = useRef(false);

  useEffect(() => {
    if (!isInternalChange.current) {
      setLocalValue(value);
    }
    isInternalChange.current = false;
  }, [value]);

  const setValue = useCallback(
    (next: string) => {
      setLocalValue(next);
      isInternalChange.current = true;
      onChange(next);
    },
    [onChange]
  );

  return [localValue, setValue];
}
