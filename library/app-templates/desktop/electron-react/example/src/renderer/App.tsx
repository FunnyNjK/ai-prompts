// Renderer — plain React. No Node, no Electron. It reaches the main process
// only through the typed `window.app` bridge, with loading and error states.
import { useState } from 'react';
import type { GreetResponse } from '../shared/ipc';

export default function App() {
  const [name, setName] = useState('world');
  const [result, setResult] = useState<GreetResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onGreet() {
    setLoading(true);
    setError(null);
    try {
      // Calls main via the preload bridge; main validates `name`.
      const response = await window.app.greet({ name });
      setResult(response);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem', maxWidth: 480 }}>
      <h1>Electron + React</h1>
      <p>Type a name and call the main process over the typed IPC bridge.</p>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="name"
          aria-label="name"
          style={{ flex: 1, padding: '0.5rem' }}
        />
        <button onClick={() => void onGreet()} disabled={loading}>
          {loading ? 'Greeting…' : 'Greet'}
        </button>
      </div>

      {error && (
        <p role="alert" style={{ color: 'crimson' }}>
          {error}
        </p>
      )}
      {result && (
        <p>
          {result.message} <small>(handled at {new Date(result.at).toLocaleTimeString()})</small>
        </p>
      )}
    </main>
  );
}
