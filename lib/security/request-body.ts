export class RequestBodyError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = "RequestBodyError"
  }
}

export async function readBoundedBody(req: Request, maxBytes: number): Promise<ArrayBuffer> {
  const length = req.headers.get("content-length")
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > maxBytes)) {
    throw new RequestBodyError("Слишком большой запрос", 413)
  }
  const reader = req.body?.getReader()
  if (!reader) return new ArrayBuffer(0)
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        void reader.cancel().catch(() => undefined)
        throw new RequestBodyError("Слишком большой запрос", 413)
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return bytes.buffer
}

export async function readBoundedJson(req: Request, maxBytes = 256 * 1024): Promise<unknown> {
  const body = await readBoundedBody(req, maxBytes)
  try {
    return JSON.parse(new TextDecoder().decode(body))
  } catch {
    throw new RequestBodyError("Некорректный JSON", 400)
  }
}

export async function readBoundedForm(req: Request, maxBytes: number): Promise<FormData> {
  const body = await readBoundedBody(req, maxBytes)
  try {
    return await new Response(body, { headers: { "content-type": req.headers.get("content-type") || "" } }).formData()
  } catch {
    throw new RequestBodyError("Некорректная форма загрузки", 400)
  }
}
