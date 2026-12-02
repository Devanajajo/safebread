import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { registerAction } from "../actions";

export default function DaftarPage() {
  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-3xl font-extrabold">Buat akun</h1>
      <AuthForm action={registerAction} mode="daftar" />
      <p className="text-sm text-stone-600">
        Sudah punya akun? <Link href="/login" className="font-semibold text-toast-deep underline">Masuk</Link>
      </p>
    </div>
  );
}
