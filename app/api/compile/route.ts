import { NextResponse } from "next/server"

const TEXLIVE_ENDPOINT = "https://texlive.net/cgi-bin/latexcgi"
const REQUEST_TIMEOUT_MS = 45_000 // texlive.net can be slow under load; give it room
const MAX_ATTEMPTS = 3 // retry transient/overload failures before giving up

// Give the LaTeX text a chance to compile. Returns a discriminated result so the
// caller can tell three outcomes apart:
//   - ok:    a real PDF came back
//   - latex: the service ran pdflatex but it errored (the user's LaTeX is broken)
//   - retry: a transient problem (network, timeout, 5xx, rate-limit, busy server)
type CompileResult =
  | { kind: "ok"; buffer: Buffer }
  | { kind: "latex"; log: string }
  | { kind: "retry"; reason: string }

async function tryCompile(latex: string): Promise<CompileResult> {
  const formData = new FormData()
  formData.append("filecontents[]", latex)
  formData.append("filename[]", "document.tex")
  formData.append("engine", "pdflatex")
  formData.append("return", "pdf")

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  let response: Response
  try {
    response = await fetch(TEXLIVE_ENDPOINT, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    })
  } catch (err: unknown) {
    // Network error, DNS failure, connection reset, or our own timeout abort.
    const reason =
      err instanceof Error && err.name === "AbortError"
        ? "The compilation service timed out."
        : "Could not reach the compilation service."
    return { kind: "retry", reason }
  } finally {
    clearTimeout(timeout)
  }

  // 5xx and 429 (too many requests) are transient — worth retrying.
  if (response.status >= 500 || response.status === 429) {
    return { kind: "retry", reason: `Compilation service returned HTTP ${response.status}.` }
  }

  const contentType = response.headers.get("content-type") || ""
  if (contentType.includes("application/pdf")) {
    const arrayBuffer = await response.arrayBuffer()
    return { kind: "ok", buffer: Buffer.from(arrayBuffer) }
  }

  // Non-PDF response: usually the pdflatex log for a failed compile, but can also
  // be a short "server busy" style message. Only treat it as a real LaTeX error
  // when the log actually contains pdflatex error markers; otherwise retry.
  const text = await response.text()
  const looksLikeLatexLog =
    /^! /m.test(text) ||
    text.includes("Emergency stop") ||
    text.includes("Fatal error occurred") ||
    text.includes("no output PDF file produced")

  if (looksLikeLatexLog) {
    return { kind: "latex", log: text }
  }

  return {
    kind: "retry",
    reason: text.trim().slice(0, 300) || "Compilation service returned an unexpected response.",
  }
}

export async function POST(request: Request) {
  let latex: unknown
  try {
    ;({ latex } = await request.json())
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  if (!latex || typeof latex !== "string") {
    return NextResponse.json({ error: "LaTeX code is required" }, { status: 400 })
  }

  let lastRetryReason = "The compilation service is currently unavailable."

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let result: CompileResult
    try {
      result = await tryCompile(latex)
    } catch (error: unknown) {
      console.error("LaTeX compilation error:", error)
      lastRetryReason =
        error instanceof Error ? error.message : "Unexpected error during compilation."
      result = { kind: "retry", reason: lastRetryReason }
    }

    if (result.kind === "ok") {
      return new Response(new Uint8Array(result.buffer), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'inline; filename="resume.pdf"',
        },
      })
    }

    if (result.kind === "latex") {
      // A real LaTeX error — retrying will not help. Return the log so the user
      // can see and fix what is wrong in their document.
      return NextResponse.json(
        { error: "LaTeX compilation failed", log: result.log, isServiceError: false },
        { status: 422 }
      )
    }

    // Transient failure: back off briefly and try again (unless out of attempts).
    lastRetryReason = result.reason
    if (attempt < MAX_ATTEMPTS) {
      await new Promise((r) => setTimeout(r, attempt * 1500))
    }
  }

  // All attempts exhausted on transient failures — this is a service problem,
  // not a problem with the user's LaTeX. Flag it so the UI can say so clearly.
  return NextResponse.json(
    {
      error: `${lastRetryReason} This is a problem with the online PDF service, not your resume. Please wait a moment and try compiling again.`,
      isServiceError: true,
    },
    { status: 503 }
  )
}
