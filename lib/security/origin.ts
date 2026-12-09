export const SAME_ORIGIN_REQUEST_HEADER = "x-cleaning-same-origin"
export const SAME_ORIGIN_REQUEST_VALUE = "1"

export function hasSameOrigin(req: Request) {
  const origin = req.headers.get("origin")
  const fetchSite = req.headers.get("sec-fetch-site")
  if (fetchSite === "cross-site" || fetchSite === "same-site") return false
  if (!origin) {
    return fetchSite === "same-origin" || req.headers.get(SAME_ORIGIN_REQUEST_HEADER) === SAME_ORIGIN_REQUEST_VALUE
  }
  try {
    const publicHost = req.headers.get("host")
    return Boolean(publicHost && new URL(origin).host === publicHost && new URL(origin).protocol === new URL(req.url).protocol)
  } catch {
    return false
  }
}
