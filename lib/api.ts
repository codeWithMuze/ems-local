export function apiUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001"
  return `${base}${path}`
}

export async function apiGet<T>(path: string): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("ems_token") : null
  const res = await fetch(apiUrl(path), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) throw new Error((await res.json()).error || "Request failed")
  return res.json()
}

export async function apiPost<T>(path: string, body: any, isFormData = false): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("ems_token") : null
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}
  if (!isFormData) headers["Content-Type"] = "application/json"
  const res = await fetch(apiUrl(path), {
    method: "POST",
    headers,
    body: isFormData ? body : JSON.stringify(body),
  })
  if (!res.ok) throw new Error((await res.json()).error || "Request failed")
  return res.json()
}

export async function apiPatch<T>(path: string, body: any): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("ems_token") : null
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(apiUrl(path), {
    method: "PATCH",
    headers,
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error((await res.json()).error || "Request failed")
  return res.json()
}
