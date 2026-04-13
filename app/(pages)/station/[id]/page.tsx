import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { StationOverview } from "@/components/station/StationOverview"
import { AqiHistoryCard } from "@/components/station/AqiHistoryCard"
import { CommunitySection } from "@/components/station/CommunitySection"

export default async function StationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <div className="max-w-4xl mx-auto px-4 py-3 space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
        <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Dashboard
      </Link>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <StationOverview id={id} />
          <AqiHistoryCard id={id} />
        </div>
        <div>
          <CommunitySection />
        </div>
      </div>
    </div>
  )
}
