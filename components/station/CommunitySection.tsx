"use client"

import { useState } from "react"
import { MessageSquare, Send } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"

const VOTE_OPTIONS = [
  { label: "Segar", emoji: "🌿" },
  { label: "Berdebu", emoji: "💨" },
  { label: "Bau Asap", emoji: "🔥" },
]

export function CommunitySection() {
  const [selected, setSelected] = useState<string | null>(null)
  const [comment, setComment] = useState("")
  const [comments, setComments] = useState<{ text: string; time: string }[]>([])

  function submitComment(e: any) {
    e.preventDefault()
    const text = comment.trim()
    if (!text) return
    setComments((prev) => [
      { text, time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) },
      ...prev,
    ])
    setComment("")
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Kondisi udara di sekitarmu?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {VOTE_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                onClick={() => setSelected(selected === opt.label ? null : opt.label)}
                className={`flex flex-col items-center gap-1.5 rounded-lg border py-3 text-xs font-medium transition-all ${selected === opt.label
                    ? "border-zinc-400 bg-zinc-100 text-zinc-900 dark:border-zinc-500 dark:bg-zinc-800 dark:text-zinc-50"
                    : "border-zinc-100 dark:border-zinc-800 text-zinc-500 hover:border-zinc-200 dark:hover:border-zinc-700 hover:text-zinc-700 dark:hover:text-zinc-300"
                  }`}
              >
                <span className="text-lg">{opt.emoji}</span>
                {opt.label}
              </button>
            ))}
          </div>
          {selected && (
            <p className="text-xs text-zinc-400 text-center">
              Kamu melaporkan: <span className="font-medium text-zinc-600 dark:text-zinc-300">{selected}</span>
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            Laporan komunitas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={submitComment} className="flex gap-2">
            <Input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tulis laporan singkat..."
              className="h-9 text-sm bg-white dark:bg-zinc-950"
            />
            <Button type="submit" variant="default" className="h-9 px-3 shrink-0">
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
          {comments.length === 0 ? (
            <p className="text-xs text-zinc-400 text-center py-6 border border-dashed border-zinc-100 dark:border-zinc-800 rounded-lg">
              Belum ada laporan dari komunitas untuk lokasi ini.
            </p>
          ) : (
            <div className="space-y-2">
              {comments.map((c, i) => (
                <div
                  key={i}
                  className="rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 px-3 py-2"
                >
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">{c.text}</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">{c.time}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
