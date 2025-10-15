"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase-client";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    const { error: err } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + "/cases" } });
    if (err) {
      setError(err.message);
      setStatus("error");
      return;
    }
    setStatus("sent");
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-black/10 dark:border-white/15 rounded-lg p-6 shadow-sm bg-white dark:bg-neutral-900">
        <h1 className="text-2xl font-semibold mb-2">Sign in</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-300 mb-6">Magic link via email. No passwords.</p>
        <form onSubmit={handleSend} className="space-y-4">
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-black/10 dark:border-white/15 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20 bg-white dark:bg-neutral-800"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full inline-flex items-center justify-center rounded-md bg-black text-white h-10 px-4 hover:bg-black/90 disabled:opacity-60"
          >
            {status === "sending" ? "Sending..." : "Send magic link"}
          </button>
        </form>
        {status === "sent" && (
          <p className="mt-4 text-sm text-green-700">Check your inbox for the link.</p>
        )}
        {error && (
          <p className="mt-4 text-sm text-red-700">{error}</p>
        )}
      </div>
    </div>
  );
}


