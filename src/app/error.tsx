"use client";
import Link from "next/link";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
    <h1 className="text-3xl font-bold">Something went wrong</h1>
    <p className="text-white/60">Please try again. Your saved reports stay in this browser.</p>
    <button onClick={retry} className="rounded-lg bg-indigo-500 px-6 py-3">Try again</button>
    <Link href="/">Back to Shortlist</Link>
  </main>;
}
