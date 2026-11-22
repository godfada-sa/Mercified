"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Lock, Mail, User } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const [mode, setMode] = useState<"login" | "register">(
    searchParams.get("mode") === "register" ? "register" : "login"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const showDemoAccounts = process.env.NODE_ENV !== "production";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "register" ? { name, email, password } : { email, password }
        ),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        setLoading(false);
        return;
      }
      const destination =
        next ?? (data.user?.role === "ADMIN" ? "/admin" : "/orders/track");
      router.push(destination);
      router.refresh();
    } catch {
      setError("Network error — try again.");
      setLoading(false);
    }
  };

  const fillDemo = (kind: "admin" | "customer") => {
    setMode("login");
    setError(null);
    if (kind === "admin") {
      setEmail("admin@mercified.com");
      setPassword("Admin123!");
    } else {
      setEmail("nurse@mercified.com");
      setPassword("Customer123!");
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="flex border-b border-obsidian/10">
        {(["login", "register"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => {
              setMode(option);
              setError(null);
            }}
            className={cn(
              "flex-1 border-b-2 pb-3 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors",
              mode === option
                ? "border-obsidian text-obsidian"
                : "border-transparent text-obsidian/40 hover:text-obsidian/70"
            )}
          >
            {option === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-7 space-y-4">
        {mode === "register" && (
          <div>
            <label htmlFor="authName" className="eyebrow mb-2 block text-obsidian/45">
              Full name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/30" strokeWidth={1.5} />
              <input
                id="authName"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Amara Osei"
                className="field pl-10"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="authEmail" className="eyebrow mb-2 block text-obsidian/45">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/30" strokeWidth={1.5} />
            <input
              id="authEmail"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@hospital.org"
              className="field pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="authPassword" className="eyebrow mb-2 block text-obsidian/45">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/30" strokeWidth={1.5} />
            <input
              id="authPassword"
              type="password"
              required
              minLength={mode === "register" ? 8 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === "register" ? "At least 8 characters" : "••••••••"}
              className="field pl-10"
            />
          </div>
        </div>

        {error && (
          <p className="border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={cn("btn-primary w-full", loading && "cursor-wait opacity-70")}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Please wait
            </>
          ) : (
            <>
              {mode === "login" ? "Sign in" : "Create account"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {showDemoAccounts && <div className="mt-7 border-t border-obsidian/10 pt-5">
        <p className="eyebrow text-obsidian/35">Demo accounts</p>
        <div className="mt-3 grid gap-2">
          <button
            type="button"
            onClick={() => fillDemo("admin")}
            className="flex items-center justify-between border border-obsidian/15 px-3 py-2.5 text-left text-[11px] transition-colors hover:border-obsidian"
          >
            <span>
              <span className="font-semibold uppercase tracking-[0.12em]">Admin</span>
              <span className="ml-2 text-obsidian/45">admin@mercified.com</span>
            </span>
            <span className="tabular text-obsidian/40">Admin123!</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo("customer")}
            className="flex items-center justify-between border border-obsidian/15 px-3 py-2.5 text-left text-[11px] transition-colors hover:border-obsidian"
          >
            <span>
              <span className="font-semibold uppercase tracking-[0.12em]">Client</span>
              <span className="ml-2 text-obsidian/45">nurse@mercified.com</span>
            </span>
            <span className="tabular text-obsidian/40">Customer123!</span>
          </button>
        </div>
      </div>}

      <p className="mt-6 text-center text-[11px] text-obsidian/40">
        <Link href="/" className="link-underline">
          Return to storefront
        </Link>
      </p>
    </div>
  );
}
