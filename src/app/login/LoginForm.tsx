"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { useLoginMutation } from "@/lib/api";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading, reset }] = useLoginMutation();
  const [loginError, setLoginError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    try {
      await login(password).unwrap();
      reset();
      setPassword("");
      router.replace("/manage");
      router.refresh();
    } catch {
      setLoginError(
        "Invalid admin key or login is unavailable. Please try again.",
      );
      reset();
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(160deg,#eef3fb,#f8edf3_55%,#fff5f2)] px-5 font-sans text-[#52263a]">
      <div data-aos="zoom-in" className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-[0_20px_60px_rgba(98,48,72,0.13)]">
        <Link href="/" className="text-sm font-semibold text-[#359ca9]">
          ← Campaign home
        </Link>
        <p className="mt-8 text-xs font-bold tracking-[0.16em] text-[#42aeba]">
          ADMIN ACCESS
        </p>
        <h1 className="mt-2 text-3xl font-bold">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-[#8a6f7a]">
          Enter your admin key to manage campaign supporters.
        </p>
        <form onSubmit={submit} className="mt-8 grid gap-4">
          <label htmlFor="password" className="text-sm font-semibold">
            Admin key
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#e8d4dd] px-4 pr-12 outline-none focus:border-[#42aeba]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide admin key" : "Show admin key"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-1 grid w-11 place-items-center rounded-lg text-[#8a6f7a] hover:text-[#52263a] focus-visible:outline-2 focus-visible:outline-[#42aeba]"
            >
              {showPassword ? <EyeSlash size={21} aria-hidden="true" /> : <Eye size={21} aria-hidden="true" />}
            </button>
          </div>
          {loginError && (
            <p role="alert" className="text-sm text-[#bf315b]">
              {loginError}
            </p>
          )}
          <button
            disabled={isLoading}
            className="min-h-12 rounded-xl bg-[#d84368] font-bold text-white hover:bg-[#b93054] disabled:opacity-50"
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
