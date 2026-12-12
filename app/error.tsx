"use client";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="px-4 py-12 md:px-12">
      <h1 className="font-display text-5xl font-bold tracking-[-0.02em]">Something went wrong.</h1>
      <p className="mt-4 text-muted-foreground">The kit list could not be loaded. Try again in a moment.</p>
      <Button className="mt-6" onClick={reset}>Try again</Button>
    </main>
  );
}