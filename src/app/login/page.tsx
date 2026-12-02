import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { loginAction } from "../actions";

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-3xl font-extrabold">Masuk</h1>
      <AuthForm action={loginAction} mode="login" next={searchParams.next} />
      <p className="text-sm text-stone-600">
        Belum punya akun? <Link href="/daftar" className="font-semibold text-toast-deep underline">Daftar dulu</Link>
      </p>
    </div>
  );
}
