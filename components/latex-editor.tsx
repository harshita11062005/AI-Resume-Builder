"use client"

import * as React from "react"
import CodeMirror from "@uiw/react-codemirror"
import { StreamLanguage } from "@codemirror/language"
import { stex } from "@codemirror/legacy-modes/mode/stex"
import { EditorView } from "@codemirror/view"

const latexLanguage = StreamLanguage.define(stex)

// Make the editor stretch to fill its parent pane and scroll internally.
const fillHeight = EditorView.theme({
  "&": { height: "100%", fontSize: "13px" },
  ".cm-scroller": {
    fontFamily:
      "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)",
    overflow: "auto",
  },
  ".cm-content": { paddingBlock: "12px" },
  ".cm-gutters": { border: "none" },
})

interface LatexEditorProps {
  value: string
  onChange: (value: string) => void
  theme?: "light" | "dark"
}

export function LatexEditor({ value, onChange, theme = "light" }: LatexEditorProps) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={theme}
      height="100%"
      extensions={[latexLanguage, fillHeight, EditorView.lineWrapping]}
      basicSetup={{
        lineNumbers: true,
        highlightActiveLine: true,
        highlightActiveLineGutter: true,
        bracketMatching: true,
        closeBrackets: true,
        foldGutter: false,
        autocompletion: false,
      }}
      className="h-full text-left"
    />
  )
}
