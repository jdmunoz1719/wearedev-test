import { effect, Signal, untracked } from '@angular/core';

export function safeEffect<T extends readonly Signal<unknown>[]>(
  fn: (
    ...values: { [K in keyof T]: T[K] extends Signal<infer V> ? V : never }
  ) => void,
  signals: T,
  isUntracked = true,
) {
  effect(() => {
    const values = signals.map((s) => s()) as unknown as {
      [K in keyof T]: T[K] extends Signal<infer V> ? V : never;
    };
    if (isUntracked) untracked(() => fn(...values));
    else fn(...values);
  });
}
