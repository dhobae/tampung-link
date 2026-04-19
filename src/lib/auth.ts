const AUTH_KEY = 'tampung_link_auth'

export interface AuthState {
  isAuthenticated: boolean
  token: string | null
}

export function login(username: string, password: string): boolean {
  if (username === 'ridho' && password === 'user') {
    const token = btoa(`${username}:${Date.now()}`)
    localStorage.setItem(AUTH_KEY, token)
    return true
  }
  return false
}

export function logout(): void {
  localStorage.removeItem(AUTH_KEY)
}

export function isAuthenticated(): boolean {
  return localStorage.getItem(AUTH_KEY) !== null
}

export function getToken(): string | null {
  return localStorage.getItem(AUTH_KEY)
}
