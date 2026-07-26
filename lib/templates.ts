export interface PersonalDetails {
  fullName: string
  jobTitle: string
  email: string
  phone: string
  location: string
  website: string
  github: string
  linkedin: string
  summary: string
}

export interface Education {
  id: string
  institution: string
  degree: string
  fieldOfStudy: string
  location: string
  startDate: string
  endDate: string
  gpa: string
  coursework: string
}

export interface WorkExperience {
  id: string
  company: string
  position: string
  location: string
  startDate: string
  endDate: string
  current: boolean
  highlights: string[]
}

export interface Project {
  id: string
  name: string
  technologies: string
  link: string
  startDate: string
  endDate: string
  highlights: string[]
}

export interface SkillGroup {
  id: string
  category: string
  skills: string
}

// A user-defined section (e.g. "Positions of Responsibility", "Certifications",
// "Awards"). Each entry mirrors the experience/project shape: an optional
// bold heading + italic subheading + right-aligned date, plus bullet points.
// Any field may be blank — a section can be just a heading, just bullets, etc.
export interface CustomEntry {
  id: string
  heading: string
  subheading: string
  date: string
  bullets: string[]
}

export interface CustomSection {
  id: string
  title: string
  entries: CustomEntry[]
}

export interface ResumeData {
  personalDetails: PersonalDetails
  education: Education[]
  workExperience: WorkExperience[]
  projects: Project[]
  skills: SkillGroup[]
  customSections: CustomSection[]
  template: "jake" | "classic" | "minimalist"
}

// Remove characters that pdflatex cannot typeset (emoji, pictographs, dingbats,
// variation selectors). Left unsanitized these cause a fatal
// "Unicode character not set up for use with LaTeX" error that aborts the whole
// compile. Normal text, accented Latin letters, and common punctuation
// (smart quotes, en/em dashes, bullets, arrows) render fine and are preserved.
function stripUnsupportedUnicode(text: string): string {
  return text
    .replace(/[\u{10000}-\u{10FFFF}]/gu, "") // all astral-plane chars: emoji & pictographs
    .replace(/[\u{2600}-\u{27BF}]/gu, "") // Misc Symbols + Dingbats (star, phone, check...)
    .replace(/[\u{2B00}-\u{2BFF}]/gu, "") // Misc Symbols & Arrows
    .replace(/[\u{FE00}-\u{FE0F}\u{200D}]/gu, "") // emoji variation selectors + zero-width joiner
}

// Utility to escape LaTeX special characters to prevent compilation failures.
//
// Users type/paste details in *any* format — multi-line blobs, extra blank
// lines, tabs, stray control characters. We normalize all of that to safe,
// single-line text before escaping so nothing they enter can abort the compile:
//   - A blank line becomes a `\par` inside a macro argument (\resumeHeading{...})
//     and triggers a fatal "Paragraph ended before ... was complete."
//     Collapsing whitespace runs to a single space removes it.
//   - Non-whitespace control characters have no LaTeX glyph and are dropped.
export function escapeLatex(text: string | undefined): string {
  if (!text) return ""
  return stripUnsupportedUnicode(text)
    .replace(/\s+/g, " ") // collapse newlines/tabs/blank lines -> single space
    .replace(/\p{Cc}/gu, "") // drop any remaining (non-whitespace) control chars
    .trim()
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/([&%$#_{}])/g, "\\$1")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/</g, "\\textless{}")
    .replace(/>/g, "\\textgreater{}")
}

// Helper to strip URLs for visual presentation in links
function cleanUrl(url: string): string {
  if (!url) return ""
  return url.replace(/https?:\/\/(www\.)?/, "").replace(/\/$/, "")
}

// Make a URL safe to place inside the *target* argument of \href{...}.
//
// A raw URL dropped into \href aborts the whole compile in two ways:
//   - `#` is read as a macro-parameter token  -> "Illegal parameter number"
//   - `%` starts a comment that eats the closing brace -> "File ended while
//     scanning use of ..."
// Fix: hand hyperref backslash-escaped forms it knows how to decode. `\#`, `\%`
// and `\&` keep their URL meaning; the remaining macro-hostile characters are
// written as `\%XX` so hyperref decodes `\%` -> `%`. Distinct from escapeLatex(),
// which is for *visible text*, not URL targets.
function sanitizeUrl(url: string | undefined): string {
  if (!url) return ""
  return url
    .trim()
    .replace(/\\/g, "/") // stray backslash in a URL -> forward slash
    .replace(/%/g, "\\%") // literal percent sign
    .replace(/#/g, "\\#") // fragment delimiter, stays a real #
    .replace(/&/g, "\\&") // query separator, stays a real &
    .replace(/ /g, "\\%20")
    .replace(/~/g, "\\%7E")
    .replace(/\^/g, "\\%5E")
    .replace(/\{/g, "\\%7B")
    .replace(/\}/g, "\\%7D")
}

// --- Content-aware spacing --------------------------------------------------
//
// A resume with two bullet points and one with fifteen should not use the same
// margins and gaps. We estimate how many *rendered lines* the data will occupy,
// bucket that into a density tier, and scale spacing from the tier. Sparse
// resumes get wider margins + generous spacing so the page fills intentionally;
// dense resumes get tight spacing so they stay on one page.

type DensityTier = "relaxed" | "standard" | "compact"

interface LayoutTokens {
  fontPt: number // documentclass base font size
  margin: string // geometry margin
  secBefore: string // \titlespacing space above a section title
  secAfter: string // \titlespacing space below a section title
  listTopSep: string // topsep above bullet lists
  entryGap: string // vertical gap after each entry / block
  parskip: string // paragraph spacing
}

// Rough estimate of how many lines the finished resume will take. Long text
// fields wrap, so we divide their length by an approximate characters-per-line.
function estimateResumeLines(data: ResumeData): number {
  const pd = data.personalDetails
  const wrap = (t: string | undefined, perLine: number) =>
    t && t.trim() ? Math.max(1, Math.ceil(t.trim().length / perLine)) : 0

  let n = 2 // name + job title / first contact row
  if (pd.website || pd.github || pd.linkedin) n += 1
  if (pd.summary && pd.summary.trim()) n += wrap(pd.summary, 95) + 1

  if (data.education.length) {
    n += 1.6
    data.education.forEach((e) => {
      n += 2
      n += wrap(e.coursework, 95)
    })
  }
  if (data.workExperience.length) {
    n += 1.6
    data.workExperience.forEach((w) => {
      n += 2
      ;(w.highlights || []).forEach((h) => (n += wrap(h, 95)))
    })
  }
  if (data.projects.length) {
    n += 1.6
    data.projects.forEach((p) => {
      n += 1.4
      ;(p.highlights || []).forEach((h) => (n += wrap(h, 95)))
    })
  }
  if (data.skills.length) {
    n += 1.6
    data.skills.forEach((s) => (n += wrap(s.skills, 90)))
  }
  ;(data.customSections || []).forEach((sec) => {
    n += 1.6
    ;(sec.entries || []).forEach((e) => {
      if (e.heading || e.subheading || e.date) n += 2
      ;(e.bullets || []).forEach((b) => (n += wrap(b, 95)))
    })
  })
  return n
}

// A US-letter page at 10-11pt with ~0.5in margins holds roughly 50 lines.
function densityTier(data: ResumeData): DensityTier {
  const lines = estimateResumeLines(data)
  if (lines < 30) return "relaxed" // under ~60% of a page -> spread out
  if (lines <= 52) return "standard" // about one full page
  return "compact" // overflowing -> tighten to keep it to one page
}

// Spacing values per tier. Structure is shared across templates now, so these
// are template-independent; the visual identity lives in the Theme instead.
function layoutFor(tier: DensityTier): LayoutTokens {
  const table: Record<DensityTier, LayoutTokens> = {
    relaxed: { fontPt: 11, margin: "0.9in", secBefore: "14pt", secAfter: "6pt", listTopSep: "3pt", entryGap: "7pt", parskip: "3pt" },
    standard: { fontPt: 11, margin: "0.55in", secBefore: "9pt", secAfter: "4pt", listTopSep: "2pt", entryGap: "4pt", parskip: "2pt" },
    compact: { fontPt: 10, margin: "0.45in", secBefore: "6pt", secAfter: "3pt", listTopSep: "1pt", entryGap: "2pt", parskip: "1.5pt" },
  }
  return table[tier]
}

// --- Themes -----------------------------------------------------------------
//
// Every template shares the same Rishav-style structure (left-aligned header,
// \titlerule sections, \hfill two-line headings, compact noitemsep lists). Only
// these visual tokens differ, keeping three distinct looks.

interface Theme {
  fontPreamble: string // extra \usepackage lines for fonts ("" = Computer Modern)
  colorDefs: string // \definecolor lines ("" = none)
  accent: string // xcolor name for name + section titles ("" = default black)
  ruleColor: string // xcolor name for the section \titlerule
  linkColor: string // xcolor name for \href text ("" = plain underline, ATS-safe)
  sansHeaders: boolean // render name + section titles with \sffamily
}

const THEMES: Record<ResumeData["template"], Theme> = {
  // Jake: classic black & white, ATS-first. No color, plain underlined links.
  jake: { fontPreamble: "", colorDefs: "", accent: "", ruleColor: "black", linkColor: "", sansHeaders: false },
  // Classic: Charter serif with soft gray rules.
  classic: { fontPreamble: "\\usepackage{charter}", colorDefs: "", accent: "", ruleColor: "gray", linkColor: "", sansHeaders: false },
  // Minimalist: Roboto sans with indigo accents throughout.
  minimalist: {
    fontPreamble: "\\usepackage[sfdefault]{roboto}",
    colorDefs: "\\definecolor{accent}{HTML}{4F46E5}",
    accent: "accent",
    ruleColor: "accent",
    linkColor: "accent",
    sansHeaders: true,
  },
}

// Render a hyperlink: colored+underlined for themes with an accent link color,
// plain underlined (no color) for ATS-safe themes.
function renderLink(theme: Theme, target: string, label: string): string {
  const href = sanitizeUrl(target)
  const text = escapeLatex(label)
  return theme.linkColor
    ? `\\href{${href}}{\\color{${theme.linkColor}}\\underline{${text}}}`
    : `\\href{${href}}{\\underline{${text}}}`
}

export function generateLatex(data: ResumeData): string {
  const { personalDetails, education, workExperience, projects, skills, template } = data
  const customSections = data.customSections || []
  const L = layoutFor(densityTier(data))
  const theme = THEMES[template] ?? THEMES.minimalist

  const colorPrefix = theme.accent ? `\\color{${theme.accent}}` : ""
  const sans = theme.sansHeaders ? "\\sffamily" : ""

  const name = escapeLatex(personalDetails.fullName) || "Your Name"
  const jobTitle = escapeLatex(personalDetails.jobTitle)

  // Contact details, left-aligned across up to two lines.
  const sep = " $|$ "
  const line1: string[] = []
  const line2: string[] = []
  if (personalDetails.location) line1.push(escapeLatex(personalDetails.location))
  if (personalDetails.phone) line1.push(escapeLatex(personalDetails.phone))
  if (personalDetails.email) line1.push(renderLink(theme, `mailto:${personalDetails.email}`, personalDetails.email))
  if (personalDetails.linkedin) line2.push(renderLink(theme, personalDetails.linkedin, cleanUrl(personalDetails.linkedin)))
  if (personalDetails.github) line2.push(renderLink(theme, personalDetails.github, cleanUrl(personalDetails.github)))
  if (personalDetails.website) line2.push(renderLink(theme, personalDetails.website, cleanUrl(personalDetails.website)))

  // Two-line heading used by education / experience / custom entries.
  //   #1 bold (left)   #2 (right)
  //   #3 italic (left) #4 italic (right)
  const heading = (a: string, b: string, c: string, d: string) =>
    `\\resumeHeading{${a}}{${b}}{${c}}{${d}}\n`

  const bulletList = (items: string[]) => {
    const clean = items.filter((h) => h && h.trim())
    if (!clean.length) return ""
    return `\\begin{itemize}\n${clean.map((h) => `  \\item ${escapeLatex(h)}`).join("\n")}\n\\end{itemize}\n`
  }
  const gap = `\\vspace{${L.entryGap}}\n`

  // Name gets extra lead below it; the remaining header rows sit closer together.
  let header = `{\\LARGE\\bfseries ${sans}${colorPrefix}${name}}`
  const headerRest: string[] = []
  if (jobTitle) headerRest.push(`{\\large\\itshape ${colorPrefix}${jobTitle}}`)
  if (line1.length) headerRest.push(`\\small ${line1.join(sep)}`)
  if (line2.length) headerRest.push(`\\small ${line2.join(sep)}`)
  if (headerRest.length) header += ` \\\\[6pt]\n` + headerRest.join(" \\\\[2pt]\n")

  let latex = `%-------------------------
% Resume (${template}) — generated
%-------------------------
\\documentclass[letterpaper,${L.fontPt}pt]{article}

\\usepackage[margin=${L.margin}]{geometry}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage[usenames,dvipsnames]{xcolor}
\\usepackage[hidelinks]{hyperref}
\\usepackage{microtype}
\\usepackage[english]{babel}
${theme.fontPreamble ? theme.fontPreamble + "\n" : ""}\\input{glyphtounicode}
\\pdfgentounicode=1
${theme.colorDefs ? theme.colorDefs + "\n" : ""}
\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\setlength{\\parskip}{${L.parskip}}
\\linespread{0.99}

% Compact bullet lists (Rishav-style)
\\setlist[itemize]{noitemsep, topsep=${L.listTopSep}, leftmargin=16pt}

% Section titles with an underline rule
\\titleformat{\\section}{\\large\\bfseries${sans}${colorPrefix}}{}{0em}{}[{\\color{${theme.ruleColor}}\\titlerule}]
\\titlespacing*{\\section}{0pt}{${L.secBefore}}{${L.secAfter}}

% Two-line heading: bold + right detail, italic subtitle + right detail
\\newcommand{\\resumeHeading}[4]{\\textbf{#1} \\hfill #2 \\\\ \\textit{#3} \\hfill \\textit{#4}\\par}

\\begin{document}

${header}
\\vspace{4pt}
`

  // About / Summary
  if (personalDetails.summary && personalDetails.summary.trim()) {
    latex += `\n\\section*{About}\n${escapeLatex(personalDetails.summary)}\\par\n`
  }

  // Education
  if (education.length > 0) {
    latex += `\n\\section*{Education}\n`
    education.forEach((edu) => {
      const inst = escapeLatex(edu.institution)
      const loc = escapeLatex(edu.location)
      const start = escapeLatex(edu.startDate)
      const end = escapeLatex(edu.endDate)
      let degreeLine = escapeLatex(edu.degree)
      const field = escapeLatex(edu.fieldOfStudy)
      const gpa = escapeLatex(edu.gpa)
      if (field) degreeLine += degreeLine ? ` in ${field}` : field
      if (gpa) degreeLine += ` (GPA: ${gpa})`
      const dates = start && end ? `${start} -- ${end}` : start || end || ""
      latex += heading(inst, loc, degreeLine, dates)
      const courses = escapeLatex(edu.coursework)
      if (courses) latex += `\\vspace{1pt}{\\small \\textbf{Relevant Coursework:} ${courses}}\\par\n`
      latex += gap
    })
  }

  // Skills
  if (skills.length > 0) {
    latex += `\n\\section*{Skills}\n`
    const lines = skills
      .filter((s) => s.category.trim() || s.skills.trim())
      .map((s) => `\\textbf{${escapeLatex(s.category)}:} ${escapeLatex(s.skills)}`)
    latex += lines.join(" \\\\[2pt]\n") + "\\par\n"
  }

  // Projects
  if (projects.length > 0) {
    latex += `\n\\section*{Projects}\n`
    projects.forEach((proj) => {
      let title = `\\textbf{${escapeLatex(proj.name)}}`
      const tech = escapeLatex(proj.technologies)
      if (tech) title += ` $|$ \\textit{${tech}}`
      if (proj.link) title += ` $|$ ${renderLink(theme, proj.link, cleanUrl(proj.link))}`
      const start = escapeLatex(proj.startDate)
      const end = escapeLatex(proj.endDate)
      const dates = start && end ? `${start} -- ${end}` : start || end || ""
      latex += `${title} \\hfill ${dates}\\par\n`
      latex += bulletList(proj.highlights || [])
      latex += gap
    })
  }

  // Experience
  if (workExperience.length > 0) {
    latex += `\n\\section*{Experience}\n`
    workExperience.forEach((job) => {
      const pos = escapeLatex(job.position)
      const comp = escapeLatex(job.company)
      const loc = escapeLatex(job.location)
      const start = escapeLatex(job.startDate)
      const end = job.current ? "Present" : escapeLatex(job.endDate)
      const dates = start && end ? `${start} -- ${end}` : start || end || ""
      latex += heading(pos, dates, comp, loc)
      latex += bulletList(job.highlights || [])
      latex += gap
    })
  }

  // Custom sections (Positions of Responsibility, Certifications, Awards, ...)
  customSections.forEach((sec) => {
    const title = escapeLatex(sec.title)
    const entries = (sec.entries || []).filter(
      (e) => e.heading.trim() || e.subheading.trim() || e.date.trim() || (e.bullets || []).some((b) => b.trim())
    )
    if (!title && !entries.length) return
    latex += `\n\\section*{${title || "Section"}}\n`
    entries.forEach((en) => {
      const h = escapeLatex(en.heading)
      const sub = escapeLatex(en.subheading)
      const date = escapeLatex(en.date)
      if (h || sub || date) latex += heading(h, date, sub, "")
      latex += bulletList(en.bullets || [])
      latex += gap
    })
  })

  latex += `\n\\end{document}\n`
  return latex
}
