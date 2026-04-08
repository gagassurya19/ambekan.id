import Link from "next/link";

import { Card, CardTitle } from "@/components/ui/Card";

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <Card className="w-full max-w-md">
        <CardTitle>Login</CardTitle>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Halaman autentikasi opsional — hubungkan provider (mis. Supabase Auth) sesuai kebutuhan.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-block text-sm font-medium text-sky-600 hover:underline dark:text-sky-400"
        >
          ← Kembali ke dashboard
        </Link>
      </Card>
    </div>
  );
}
