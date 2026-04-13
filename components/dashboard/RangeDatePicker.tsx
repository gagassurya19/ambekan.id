"use client"

import { useState, useEffect } from "react"
import { format, startOfDay } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { type DateRange } from "react-day-picker"

import { Button } from "@/components/ui/Button"
import { Calendar } from "@/components/ui/calendar"
import { Field } from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  formatDateQueryParam,
  parseDashboardRangeFromSearchParams,
} from "@/lib/helpers"

/** Baca ?from= & ?to= dari URL; kalau tidak valid, pakai default app. */
function readRangeFromUrl(searchParams: URLSearchParams): DateRange {
  const range = parseDashboardRangeFromSearchParams(searchParams)
  return { from: range.from, to: range.to }
}

export function DatePickerWithRange() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const minDate = new Date(2026, 2, 1)
  const maxDate = new Date()

  const [date, setDate] = useState<DateRange | undefined>(() =>
    readRangeFromUrl(searchParams)
  )

  useEffect(() => {
    setDate(readRangeFromUrl(searchParams))
  }, [searchParams])

  function saveRangeToUrl(nextRange: DateRange | undefined) {
    if (nextRange?.from === undefined || nextRange.to === undefined) {
      return
    }

    const query = new URLSearchParams(searchParams.toString())
    query.set("from", formatDateQueryParam(startOfDay(nextRange.from)))
    query.set("to", formatDateQueryParam(startOfDay(nextRange.to)))

    const queryString = query.toString()
    const fullPath = queryString.length > 0 ? `${pathname}?${queryString}` : pathname
    router.replace(fullPath)
  }

  return (
    <Field className="w-auto">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            id="date-picker-range"
            className="justify-start px-2.5 font-normal"
          >
            <CalendarIcon />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={(nextRange) => {
              setDate(nextRange)
              if (nextRange?.from !== undefined && nextRange.to !== undefined) {
                saveRangeToUrl(nextRange)
              }
            }}
            numberOfMonths={2}
            disabled={{
              before: minDate,
              after: maxDate,
            }}
          />
        </PopoverContent>
      </Popover>
    </Field>
  )
}
