import Link from "next/link";

export default function NotFound() {
  return (
    <main className="px-4 py-12 md:px-12">
      <h1 className="font-display text-5xl font-bold tracking-[-0.02em]">Page not found.</h1>
      <p className="mt-4 text-muted-foreground">That page does not exist.</p>
      <Link href="/" className="mt-6 inline-block underline">
        Back to the sheets
      </Link>
    </main>
  );
}