import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { latex } = await request.json()

    if (!latex) {
      return NextResponse.json({ error: "LaTeX code is required" }, { status: 400 })
    }

    // Build the request body using FormData
    const formData = new FormData()
    formData.append("filecontents[]", latex)
    formData.append("filename[]", "document.tex")
    formData.append("engine", "pdflatex")
    formData.append("return", "pdf")

    // Compile using TeXLive.net API
    const response = await fetch("https://texlive.net/cgi-bin/latexcgi", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json({ error: `Compilation API error: ${errorText}` }, { status: 500 })
    }

    const contentType = response.headers.get("content-type") || ""

    if (contentType.includes("application/pdf")) {
      const arrayBuffer = await response.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)

      return new Response(buffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'inline; filename="resume.pdf"',
        },
      })
    } else {
      // If compilation failed, TeXLive.net returns the logs as plain text
      const logText = await response.text()
      return NextResponse.json(
        {
          error: "LaTeX compilation failed",
          log: logText,
        },
        { status: 422 }
      )
    }
  } catch (error: unknown) {
    console.error("LaTeX compilation error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error during compilation" },
      { status: 500 }
    )
  }
}
