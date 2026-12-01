"use client"

export interface UserSession {
  username: string
  name: string
  role: "superadmin" | "admin"
  loggedInAt: number
  lastActivityAt?: number
}

const AUTH_KEY = "qr_inventory_auth_v1"
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000 // 30 menit

export function isSessionExpired(session: UserSession | null): boolean {
  if (!session) return false
  const lastActive = session.lastActivityAt || session.loggedInAt || 0
  return Date.now() - lastActive >= IDLE_TIMEOUT_MS
}

export function touchSessionActivity(): void {
  if (typeof window === "undefined") return
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    if (!raw) return
    const session = JSON.parse(raw) as UserSession
    if (isSessionExpired(session)) {
      logoutAdmin("timeout")
      return
    }
    session.lastActivityAt = Date.now()
    localStorage.setItem(AUTH_KEY, JSON.stringify(session))
  } catch {
    // ignore storage errors
  }
}

export function getStoredSession(): UserSession | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    if (raw) {
      const session = JSON.parse(raw) as UserSession
      if (isSessionExpired(session)) {
        localStorage.removeItem(AUTH_KEY)
        window.dispatchEvent(new CustomEvent("auth_state_changed", { detail: { reason: "timeout" } }))
        return null
      }
      return session
    }
  } catch (e) {
    console.error("Failed to read auth session", e)
  }
  return null
}

export function loginAdmin(usernameInput: string, passwordInput: string): { success: boolean; message?: string; session?: UserSession } {
  const cleanUser = usernameInput.trim().toLowerCase()
  const cleanPass = passwordInput.trim()

  // 1. Super-Admin Access
  if (cleanUser === "superadmin" && cleanPass === "ITYAYASAN1999") {
    const now = Date.now()
    const session: UserSession = {
      username: "superadmin",
      name: "Super Admin Al-Aqsyar",
      role: "superadmin",
      loggedInAt: now,
      lastActivityAt: now,
    }
    if (typeof window !== "undefined") {
      localStorage.setItem(AUTH_KEY, JSON.stringify(session))
      window.dispatchEvent(new Event("auth_state_changed"))
    }
    return { success: true, session }
  }

  // 2. Admin Biasa Access (supports AQSYAR1999 or ITYAYASAN1999 for flexibility, including username 'pakjoko')
  if (
    (cleanUser === "admin" || cleanUser === "pakjoko" || cleanUser === "joko" || cleanUser === "admin@alaqsyar.sch.id") &&
    (cleanPass === "AQSYAR1999" || cleanPass === "ITYAYASAN1999")
  ) {
    const now = Date.now()
    const session: UserSession = {
      username: cleanUser,
      name: cleanUser.includes("joko") ? "Pak Joko (Teknisi IT)" : "Admin Staff IT/GA",
      role: "admin",
      loggedInAt: now,
      lastActivityAt: now,
    }
    if (typeof window !== "undefined") {
      localStorage.setItem(AUTH_KEY, JSON.stringify(session))
      window.dispatchEvent(new Event("auth_state_changed"))
    }
    return { success: true, session }
  }

  return { success: false, message: "Username atau password salah." }
}

export function logoutAdmin(reason?: "manual" | "timeout") {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_KEY)
    window.dispatchEvent(new CustomEvent("auth_state_changed", { detail: { reason: reason || "manual" } }))
    if (reason === "timeout") {
      window.dispatchEvent(new CustomEvent("session_timeout"))
    }
  }
}
