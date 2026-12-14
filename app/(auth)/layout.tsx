import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/layout/brand";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4">
      <Link href="/">
        <Brand />
      </Link>
      <div className="w-full max-w-sm rounded-lg border p-8 text-center">{children}</div>
    </main>
  );
}
