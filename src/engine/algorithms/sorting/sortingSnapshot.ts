/**
 * Helper to produce an immutable step snapshot array with non-enumerable domain properties.
 *
 * This ensures:
 * 1. Array.isArray(snapshot) is true.
 * 2. [...snapshot] spreads elements identically for multiset and equality assertions.
 * 3. snapshot.array refers to the underlying array.
 * 4. Vitest / Jest expect(snapshot).toEqual(expected) compares only enumerable elements.
 * 5. Specialized visualizers can directly access snapshot[domainField] (e.g., gap, buckets, runs).
 */
export function createSortingSnapshot<T extends Record<string, any>>(
  arr: number[],
  extraProps?: T
): number[] & T {
  const snapshot = [...arr] as number[] & T;

  Object.defineProperty(snapshot, 'array', {
    value: [...arr],
    enumerable: false,
    writable: true,
    configurable: true,
  });

  if (extraProps) {
    for (const [key, val] of Object.entries(extraProps)) {
      Object.defineProperty(snapshot, key, {
        value: val,
        enumerable: false,
        writable: true,
        configurable: true,
      });
    }
  }

  return snapshot;
}
