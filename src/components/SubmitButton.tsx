"use client";

import { useFormStatus } from "react-dom";

// Tombol submit yang nonaktif selama form diproses, supaya tidak terklik dua kali.
export function SubmitButton({
  children,
  className,
  pendingText = "Memproses...",
}: {
  children: React.ReactNode;
  className?: string;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}
