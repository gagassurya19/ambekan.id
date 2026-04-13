import ManagementClient from "@/components/management/ManagementClient";

export const dynamic = "force-dynamic";

export default function ManagementPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Manajemen data
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Kelola CRUD stasiun, sinkron WAQI, dan audit log sinkronisasi.
        </p>
      </div>
      <ManagementClient />
    </div>
  );
}
