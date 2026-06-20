'use client';

// Client Component: the "use client" directive opts this (and its imports) into
// the browser bundle. Required because it uses state / event handlers.
import { useState } from 'react';

export function Counter({ initial = 0 }: { initial?: number }) {
  const [count, setCount] = useState(initial);

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => setCount((c) => c - 1)}
        className="rounded border px-3 py-1 hover:bg-gray-100"
        aria-label="decrement"
      >
        −
      </button>
      <span className="min-w-8 text-center tabular-nums" data-testid="count">
        {count}
      </span>
      <button
        type="button"
        onClick={() => setCount((c) => c + 1)}
        className="rounded border px-3 py-1 hover:bg-gray-100"
        aria-label="increment"
      >
        +
      </button>
    </div>
  );
}
