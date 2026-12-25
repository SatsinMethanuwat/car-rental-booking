"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
            <h1 className="text-2xl font-serif">We could not load this page</h1>
            <p className="text-gray-400">The booking service may be down. Please try again in a moment.</p>
            <button className="rounded-lg bg-gray-700 px-4 py-2 hover:bg-gray-600" onClick={reset}>Try again</button>
        </main>
    );
}
