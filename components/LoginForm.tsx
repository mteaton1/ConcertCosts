"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/ThemeSelector";
import { Music2 } from "lucide-react";

export function LoginForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      setError(
        "Supabase keys are missing. In Vercel → Project Settings → Environment Variables, add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then Redeploy."
      );
      setLoading(false);
      return;
    }

    const supabase = createClient();

    try {
      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;
        setMessage(
          "Account created! If email confirmation is on, check your inbox. Otherwise you can log in now."
        );
        setMode("login");
        setLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) throw signInError;

      // Full page load so auth cookies are definitely sent to middleware.
      window.location.assign("/dashboard");
      return;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div className="login-hero min-h-screen flex flex-col">
      <div className="navbar px-4 sm:px-8">
        <div className="flex-1" />
        <ThemeSelector />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 text-primary mb-4">
              <Music2 className="w-8 h-8" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-primary-content drop-shadow-sm">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                Concert Cost Tracker
              </span>
            </h1>
            <p className="mt-3 text-base-content/80 text-lg">
              Track what you spend and how much fun you have at every show.
            </p>
          </div>

          <div className="card bg-base-100/90 shadow-2xl border border-base-content/10 backdrop-blur">
            <div className="card-body gap-5">
              <div className="tabs tabs-boxed bg-base-200 self-center">
                <button
                  type="button"
                  className={`tab ${mode === "login" ? "tab-active" : ""}`}
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setMessage(null);
                  }}
                >
                  Log in
                </button>
                <button
                  type="button"
                  className={`tab ${mode === "signup" ? "tab-active" : ""}`}
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                    setMessage(null);
                  }}
                >
                  Sign up
                </button>
              </div>

              <p className="text-sm text-center text-base-content/70">
                {mode === "login"
                  ? "Welcome back — jump into your concert dashboard."
                  : "Create a free account to start logging concerts."}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
                  <label htmlFor="email" className="text-sm font-medium text-right">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="input input-bordered w-full"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                </div>

                <div className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
                  <label htmlFor="password" className="text-sm font-medium text-right">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    className="input input-bordered w-full"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder="At least 6 characters"
                  />
                </div>

                {error && (
                  <div className="alert alert-error text-sm py-2">
                    <span>{error}</span>
                  </div>
                )}
                {message && (
                  <div className="alert alert-success text-sm py-2">
                    <span>{message}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : mode === "login" ? (
                    "Log in"
                  ) : (
                    "Create account"
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
