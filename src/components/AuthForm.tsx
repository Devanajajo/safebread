"use client";

import { useEffect } from "react";
import { useFormState, useFormStatus } from "react-dom";
import type { State } from "@/app/actions";

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary w-full" disabled={pending}>
      {pending ? "Memproses..." : children}
    </button>
  );
}

export function AuthForm({
  action,
  mode,
  next,
}: {
  action: (s: State, fd: FormData) => Promise<State>;
  mode: "login" | "daftar";
  next?: string;
}) {
  const [state, formAction] = useFormState(action, {} as State);

  // Setelah masuk/daftar berhasil, muat ulang halaman penuh agar cookie sesi terkirim dan navbar langsung benar.
  useEffect(() => {
    if (state.redirectTo) window.location.assign(state.redirectTo);
  }, [state.redirectTo]);
  return (
    <form action={formAction} className="card space-y-4 p-5">
      {next && <input type="hidden" name="next" value={next} />}
      {mode === "daftar" && (
        <>
          <div>
            <label className="label" htmlFor="name">Nama lengkap</label>
            <input id="name" name="name" required className="input" autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="phone">Nomor WhatsApp</label>
            <input id="phone" name="phone" inputMode="tel" placeholder="0812xxxxxxx" className="input" autoComplete="tel" />
          </div>
        </>
      )}
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className="input"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </div>
      {state.error && <p role="alert" className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-berry">{state.error}</p>}
      <Submit>{mode === "login" ? "Masuk" : "Buat akun"}</Submit>
    </form>
  );
}
