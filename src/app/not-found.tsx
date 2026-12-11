import Link from "next/link";
export default function NotFound() {
  return <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
    <h1 className="text-3xl font-bold">Page not found</h1>
    <p className="text-white/60">This page does not exist.</p>
    <Link href="/" className="rounded-lg bg-indigo-500 px-6 py-3">Back to Shortlist</Link>
  </main>;
}
