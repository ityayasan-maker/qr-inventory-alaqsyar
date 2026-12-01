"use client"

import { useEffect, useRef, useState } from "react"
import { Clock, X } from "lucide-react"
import { getStoredSession, logoutAdmin, touchSessionActivity, isSessionExpired } from "@/lib/auth"

export function IdleTimeoutGuard() {
  const [timedOut, setTimedOut] = useState(false)
  const lastTouchRef = useRef<number>(0)

  useEffect(() => {
    // Cek saat pertama kali halaman dibuka (misal tab dibuka kembali setelah > 30 menit)
    const initial = getStoredSession()
    if (initial && isSessionExpired(initial)) {
      logoutAdmin("timeout")
    }

    const handleActivity = () => {
      const now = Date.now()
      if (now - lastTouchRef.current < 10_000) return
      lastTouchRef.current = now
      touchSessionActivity()
    }

    const checkTimeout = () => {
      const sess = getStoredSession()
      if (sess && isSessionExpired(sess)) {
        logoutAdmin("timeout")
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkTimeout()
      }
    }

    const handleTimeoutEvent = () => {
      setTimedOut(true)
    }

    const events: (keyof WindowEventMap)[] = [
      "mousemove",
      "mousedown",
      "keydown",
      "touchstart",
      "scroll",
    ]
    events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }))
    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("session_timeout", handleTimeoutEvent)

    const interval = window.setInterval(checkTimeout, 15_000)

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleActivity))
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("session_timeout", handleTimeoutEvent)
      window.clearInterval(interval)
    }
  }, [])

  if (!timedOut) return null

  return (
    <div className="fixed bottom-4 right-4 z-[9999] max-w-sm rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-lg text-amber-950">
      <div className="flex items-start gap-3">
        <Clock className="size-5 shrink-0 text-amber-600 mt-0.5" />
        <div className="flex-1 text-xs leading-relaxed">
          <p className="font-bold text-amber-900">Sesi Berakhir Otomatis (Timeout 30 Menit)</p>
          <p className="mt-1 text-amber-800">
            Anda otomatis keluar karena tidak ada aktivitas selama 30 menit. Silakan login kembali untuk mengedit atau mencatat perbaikan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTimedOut(false)}
          className="rounded-md p-1 text-amber-700 hover:bg-amber-200/60"
          aria-label="Tutup pemberitahuan"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
