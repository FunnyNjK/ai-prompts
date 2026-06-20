// Server Component (the App Router default — note there is NO "use client" here).
// Runs only on the server: it can read env vars / a database / secrets directly,
// and that code is never shipped to the browser. It renders the client island below.
import { Counter } from '@/components/counter';

// Stand-in for real server-side data access (DB query, fetch, etc.).
async function getGreeting(): Promise<string> {
  return `Hello from the server — ${process.env.NEXT_PUBLIC_APP_NAME ?? 'My App'}`;
}

export default async function HomePage() {
  const greeting = await getGreeting();

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-2xl font-semibold" data-testid="greeting">
        {greeting}
      </h1>
      <p className="text-sm text-gray-500">
        This text was rendered on the server. The counter below is a client island.
      </p>

      {/* Interactivity lives in a small "use client" component. */}
      <Counter />
    </main>
  );
}
