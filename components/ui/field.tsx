"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const inputClasses =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-600"

const labelVariants = {
  strong:
    "text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400",
  subtle: "text-xs text-slate-500 dark:text-slate-400",
} as const

interface FieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label: string
  onChange: (value: string) => void
  labelVariant?: keyof typeof labelVariants
}

export function Field({
  label,
  onChange,
  labelVariant = "strong",
  className,
  ...props
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className={labelVariants[labelVariant]}>{label}</label>
      <input
        {...props}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputClasses, className)}
      />
    </div>
  )
}

interface TextAreaFieldProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  label: string
  onChange: (value: string) => void
  labelVariant?: keyof typeof labelVariants
}

export function TextAreaField({
  label,
  onChange,
  labelVariant = "strong",
  className,
  ...props
}: TextAreaFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className={labelVariants[labelVariant]}>{label}</label>
      <textarea
        {...props}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputClasses, "resize-none", className)}
      />
    </div>
  )
}
