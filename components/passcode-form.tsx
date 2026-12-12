"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { login } from "@/app/tags/actions";

export function PasscodeForm() {
  const [error, formAction, pending] = useActionState(login, null);

  return (
    <form action={formAction} className="max-w-sm">
        <label htmlFor="passcode" className="text-[11px] uppercase tracking-[0.08em]">
            Passcode
        </label>
        <input
            id="passcode"
            type="password"
            name="passcode"
            required
            autoComplete="off"
            className="mb-6 mt-2 block w-full border-b-2 border-foreground bg-transparent py-2 text-2xl outline-none"
        />
        {error && (
            <p role="alert" className="mb-4 text-sm">
            {error}
            </p>
        )}
        <Button type="submit" disabled={pending}>
            {pending ? "Checking…" : "Enter"}
        </Button>
    </form>
  );
}