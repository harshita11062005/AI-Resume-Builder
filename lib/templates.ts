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

export interface ResumeData {
  personalDetails: PersonalDetails
  education: Education[]
  workExperience: WorkExperience[]
  projects: Project[]
  skills: SkillGroup[]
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
    .replace(/[\u{2600}-\u{27BF}]/gu, "")    // Misc Symbols + Dingbats (star, phone, check...)
    .replace(/[\u{2B00}-\u{2BFF}]/gu, "")    // Misc Symbols & Arrows
    .replace(/[\u{FE00}-\u{FE0F}\u{200D}]/gu, "") // emoji variation selectors + zero-width joiner
}

// Utility to escape LaTeX special characters to prevent compilation failures
export function escapeLatex(text: string | undefined): string {
  if (!text) return ""
  return stripUnsupportedUnicode(text)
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
  return url
    .replace(/https?:\/\/(www\.)?/, "")
    .replace(/\/$/, "")
}

export function generateLatex(data: ResumeData): string {
  const { personalDetails, education, workExperience, projects, skills, template } = data

  const name = escapeLatex(personalDetails.fullName) || "Your Name"
  const jobTitle = escapeLatex(personalDetails.jobTitle)
  const email = escapeLatex(personalDetails.email)
  const phone = escapeLatex(personalDetails.phone)
  const location = escapeLatex(personalDetails.location)
  const website = personalDetails.website
  const github = personalDetails.github
  const linkedin = personalDetails.linkedin
  const summary = escapeLatex(personalDetails.summary)

  // 1. Generate Header Info links (distributed into two lines to avoid overflow/overlap and maintain uniform margin formatting)
  const contactLine1Parts: string[] = []
  const contactLine2Parts: string[] = []

  if (location) contactLine1Parts.push(location)
  if (phone) contactLine1Parts.push(phone)
  if (email) {
    contactLine1Parts.push(`\\href{mailto:${email}}{\\underline{${email}}}`)
  }
  if (linkedin) {
    const cleanLinkedin = cleanUrl(linkedin)
    contactLine2Parts.push(`\\href{${linkedin}}{\\underline{${escapeLatex(cleanLinkedin)}}}`)
  }
  if (github) {
    const cleanGithub = cleanUrl(github)
    contactLine2Parts.push(`\\href{${github}}{\\underline{${escapeLatex(cleanGithub)}}}`)
  }
  if (website) {
    const cleanWeb = cleanUrl(website)
    contactLine2Parts.push(`\\href{${website}}{\\underline{${escapeLatex(cleanWeb)}}}`)
  }

  const contactLine1 = contactLine1Parts.join(" $|$ ")
  const contactLine2 = contactLine2Parts.join(" $|$ ")

  // --- TEMPLATE 1: JAKE'S RESUME (Standard Developer Template) ---
  if (template === "jake") {
    let latex = `%-------------------------
% Jake's Resume Template (Modified)
%------------------------

\\documentclass[letterpaper,11pt]{article}

\\usepackage{latexsym}
\\usepackage[margin=0.5in]{geometry}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{xcolor}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

% Empty header/footer with no extra head height, keeping the top margin symmetric.
\\pagestyle{empty}

\\urlstyle{same}

\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

% Sections formatting (using standard titlespacing to avoid overlapping)
\\titleformat{\\section}{
  \\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule]
\\titlespacing*{\\section}{0pt}{8pt}{4pt}

% Ensure that generate pdf is machine readable/ATS parsable
\\pdfgentounicode=1

% Custom commands
\\newcommand{\\resumeItem}[1]{
  \\item\\small{
    {#1}
  }
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabularx}{\\linewidth}[t]{@{}X r@{}}
      \\textbf{#1} & #2 \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabularx}\\vspace{-7pt}
}

\\newcommand{\\resumeSubSubheading}[2]{
    \\item
    \\begin{tabularx}{\\linewidth}{@{}X r@{}}
      \\textit{\\small#1} & \\textit{\\small #2} \\\\
    \\end{tabularx}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabularx}{\\linewidth}{@{}X r@{}}
      \\small#1 & #2 \\\\
    \\end{tabularx}\\vspace{-7pt}
}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}, noitemsep, topsep=0pt, parsep=0pt, partopsep=0pt]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}[noitemsep, topsep=0pt, parsep=0pt, partopsep=0pt]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}}

%-------------------------------------------
\\begin{document}

%----------HEADING----------
\\begin{center}
    \\textbf{\\Huge \\scshape ${name}} \\\\ \\vspace{1pt}
    ${jobTitle ? `\\small \\textit{${jobTitle}} \\\\ \\vspace{3pt}` : ""}
    \\small ${contactLine1} ${contactLine2 ? `\\\\ \\vspace{1pt} \\small ${contactLine2}` : ""}
\\end{center}
`

    // Summary Section
    if (summary) {
      latex += `
%----------SUMMARY----------
\\section{Professional Summary}
\\vspace{3pt}
\\small{${summary}}
\\vspace{-2pt}
`
    }

    // Education Section
    if (education.length > 0) {
      latex += `
%-----------EDUCATION-----------
\\section{Education}
  \\resumeSubHeadingListStart
`
      education.forEach((edu) => {
        const inst = escapeLatex(edu.institution)
        const deg = escapeLatex(edu.degree)
        const field = escapeLatex(edu.fieldOfStudy)
        const loc = escapeLatex(edu.location)
        const start = escapeLatex(edu.startDate)
        const end = escapeLatex(edu.endDate)
        const gpa = escapeLatex(edu.gpa)
        const courses = escapeLatex(edu.coursework)

        let degreeLine = deg
        if (field) degreeLine += ` in ${field}`
        if (gpa) degreeLine += ` (GPA: ${gpa})`

        latex += `    \\resumeSubheading{
      ${inst}}{${loc}}{
      ${degreeLine}}{${start} -- ${end}}
`
        if (courses) {
          latex += `    \\vspace{1pt}\\small{\\textbf{Relevant Coursework:} ${courses}} \\\\
`
        }
      })
      latex += `  \\resumeSubHeadingListEnd
`
    }

    // Work Experience Section
    if (workExperience.length > 0) {
      latex += `
%-----------EXPERIENCE-----------
\\section{Experience}
  \\resumeSubHeadingListStart
`
      workExperience.forEach((job) => {
        const comp = escapeLatex(job.company)
        const pos = escapeLatex(job.position)
        const loc = escapeLatex(job.location)
        const start = escapeLatex(job.startDate)
        const end = job.current ? "Present" : escapeLatex(job.endDate)

        latex += `    \\resumeSubheading{
      ${pos}}{${start} -- ${end}}{
      ${comp}}{${loc}}
`
        if (job.highlights && job.highlights.length > 0) {
          latex += `    \\resumeItemListStart
`
          job.highlights.forEach((h) => {
            if (h.trim()) {
              latex += `      \\resumeItem{${escapeLatex(h)}}
`
            }
          })
          latex += `    \\resumeItemListEnd
`
        }
      })
      latex += `  \\resumeSubHeadingListEnd
`
    }

    // Projects Section
    if (projects.length > 0) {
      latex += `
%-----------PROJECTS-----------
\\section{Projects}
  \\resumeSubHeadingListStart
`
      projects.forEach((proj) => {
        const pName = escapeLatex(proj.name)
        const tech = escapeLatex(proj.technologies)
        const pUrl = proj.link
        const start = escapeLatex(proj.startDate)
        const end = escapeLatex(proj.endDate)

        let titleString = `\\textbf{${pName}}`
        if (tech) titleString += ` $|$ \\emph{${tech}}`
        if (pUrl) {
          const cleanPUrl = cleanUrl(pUrl)
          titleString += ` $|$ \\href{${pUrl}}{\\underline{${escapeLatex(cleanPUrl)}}}`
        }

        const dateRange = start && end ? `${start} -- ${end}` : (start || end || "")

        latex += `    \\resumeProjectHeading{
      ${titleString}}{${dateRange}}
`
        if (proj.highlights && proj.highlights.length > 0) {
          latex += `    \\resumeItemListStart
`
          proj.highlights.forEach((h) => {
            if (h.trim()) {
              latex += `      \\resumeItem{${escapeLatex(h)}}
`
            }
          })
          latex += `    \\resumeItemListEnd
`
        }
      })
      latex += `  \\resumeSubHeadingListEnd
`
    }

    // Skills Section
    if (skills.length > 0) {
      latex += `
%-----------TECHNICAL SKILLS-----------
\\section{Technical Skills}
 \\begin{itemize}[leftmargin=0.15in, label={}]
    \\small{\\item{
`
      const skillsLines = skills.map((s) => {
        const cat = escapeLatex(s.category)
        const list = escapeLatex(s.skills)
        return `     \\textbf{${cat}}{: ${list}}`
      })

      latex += skillsLines.join(" \\\\\n")

      latex += `
    }}
 \\end{itemize}
`
    }

    latex += `
\\end{document}
`
    return latex
  }

  // --- TEMPLATE 2: CLASSIC / ELEGANT (Serif Charter Font) ---
  if (template === "classic") {
    let latex = `%-------------------------
% Classic/Elegant Resume Template
%------------------------

\\documentclass[letterpaper,10pt]{article}

\\usepackage{latexsym}
\\usepackage[margin=0.6in]{geometry}
\\usepackage{titlesec}
\\usepackage{charter} % Premium Serif Font
\\usepackage[usenames,dvipsnames]{xcolor}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

% Empty header/footer with no extra head height, keeping the top margin symmetric.
\\pagestyle{empty}

\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

% Sections formatting (using standard titlespacing to avoid overlapping)
\\titleformat{\\section}{
  \\bfseries\\large
}{}{0em}{}[\\color{gray}\\titlerule]
\\titlespacing*{\\section}{0pt}{10pt}{6pt}

\\pdfgentounicode=1

% Helper macros
\\newcommand{\\itemBullet}{\\item\\small}

\\begin{document}

%----------HEADING----------
\\begin{center}
    {\\Huge \\textbf{${name}}} \\\\ \\vspace{2pt}
    ${jobTitle ? `{\\large \\color{gray} ${jobTitle}} \\\\ \\vspace{4pt}` : ""}
    \\small ${contactLine1Parts.join(" $\\cdot$ ")} ${contactLine2Parts.length > 0 ? `\\\\ \\vspace{2pt} \\small ${contactLine2Parts.join(" $\\cdot$ ")}` : ""}
\\end{center}
`

    // Summary Section
    if (summary) {
      latex += `
\\section{About Me}
\\vspace{2pt}
\\small{${summary}}
\\vspace{2pt}
`
    }

    // Education Section
    if (education.length > 0) {
      latex += `
\\section{Education}
`
      education.forEach((edu) => {
        const inst = escapeLatex(edu.institution)
        const deg = escapeLatex(edu.degree)
        const field = escapeLatex(edu.fieldOfStudy)
        const loc = escapeLatex(edu.location)
        const start = escapeLatex(edu.startDate)
        const end = escapeLatex(edu.endDate)
        const gpa = escapeLatex(edu.gpa)
        const courses = escapeLatex(edu.coursework)

        let degreeLine = deg
        if (field) degreeLine += ` in ${field}`
        if (gpa) degreeLine += ` (GPA: ${gpa})`

        latex += `\\noindent
\\begin{tabularx}{\\textwidth}{@{}X r@{}}
  \\textbf{${inst}} & ${loc} \\\\
  \\textit{${degreeLine}} & \\textit{${start} -- ${end}} \\\\
\\end{tabularx}
`
        if (courses) {
          latex += `\\vspace{-2pt}\\small{\\textbf{Relevant Courses:} ${courses}} \\\\
`
        }
        latex += `\\vspace{4pt}
`
      })
    }

    // Work Experience Section
    if (workExperience.length > 0) {
      latex += `
\\section{Professional Experience}
`
      workExperience.forEach((job) => {
        const comp = escapeLatex(job.company)
        const pos = escapeLatex(job.position)
        const loc = escapeLatex(job.location)
        const start = escapeLatex(job.startDate)
        const end = job.current ? "Present" : escapeLatex(job.endDate)

        latex += `\\noindent
\\begin{tabularx}{\\textwidth}{@{}X r@{}}
  \\textbf{${pos}} & ${start} -- ${end} \\\\
  \\textit{${comp}} & \\textit{${loc}} \\\\
\\end{tabularx}\\vspace{-4pt}
`
        if (job.highlights && job.highlights.length > 0) {
          latex += `\\begin{itemize}[leftmargin=0.2in, topsep=2pt, itemsep=1pt]
`
          job.highlights.forEach((h) => {
            if (h.trim()) {
              latex += `  \\itemBullet{${escapeLatex(h)}}
`
            }
          })
          latex += `\\end{itemize}\\vspace{4pt}
`
        } else {
          latex += `\\vspace{6pt}
`
        }
      })
    }

    // Projects Section
    if (projects.length > 0) {
      latex += `
\\section{Key Projects}
`
      projects.forEach((proj) => {
        const pName = escapeLatex(proj.name)
        const tech = escapeLatex(proj.technologies)
        const pUrl = proj.link
        const start = escapeLatex(proj.startDate)
        const end = escapeLatex(proj.endDate)

        let titleString = `\\textbf{${pName}}`
        if (tech) titleString += ` (${tech})`
        if (pUrl) {
          const cleanPUrl = cleanUrl(pUrl)
          titleString += ` -- \\href{${pUrl}}{\\underline{${escapeLatex(cleanPUrl)}}}`
        }

        const dateRange = start && end ? `${start} -- ${end}` : (start || end || "")

        latex += `\\noindent
\\begin{tabularx}{\\textwidth}{@{}X r@{}}
  ${titleString} & ${dateRange} \\\\
\\end{tabularx}\\vspace{-4pt}
`
        if (proj.highlights && proj.highlights.length > 0) {
          latex += `\\begin{itemize}[leftmargin=0.2in, topsep=2pt, itemsep=1pt]
`
          proj.highlights.forEach((h) => {
            if (h.trim()) {
              latex += `  \\itemBullet{${escapeLatex(h)}}
`
            }
          })
          latex += `\\end{itemize}\\vspace{4pt}
`
        } else {
          latex += `\\vspace{6pt}
`
        }
      })
    }

    // Skills Section
    if (skills.length > 0) {
      latex += `
\\section{Skills \\& Expertise}
\\begin{itemize}[leftmargin=0.15in, label={}, itemsep=2pt]
`
      skills.forEach((s) => {
        const cat = escapeLatex(s.category)
        const list = escapeLatex(s.skills)
        latex += `  \\item \\small{\\textbf{${cat}:} ${list}}
`
      })
      latex += `\\end{itemize}
`
    }

    latex += `\\end{document}
`
    return latex
  }

  // --- TEMPLATE 3: MINIMALIST (Left-Aligned Modern layout) ---
  // Default fallback if unknown, also serves as the third template
  let latex = `%-------------------------
% Minimalist / Modern Left-Aligned Template
%------------------------

\\documentclass[letterpaper,10pt]{article}

\\usepackage{latexsym}
\\usepackage[margin=0.55in]{geometry}
\\usepackage{titlesec}
\\usepackage[usenames,dvipsnames]{xcolor}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

% Use Helvetica/Sans default font
\\usepackage[sfdefault]{roboto}

% Empty header/footer with no extra head height, keeping the top margin symmetric.
\\pagestyle{empty}

\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

% Sections formatting (No lines, clean bold colored headers, using titlespacing)
\\definecolor{primaryTheme}{HTML}{4F46E5} % Indigo-600
\\titleformat{\\section}{
  \\color{primaryTheme}\\bfseries\\large\\sffamily
}{}{0em}{}
\\titlespacing*{\\section}{0pt}{10pt}{6pt}

\\pdfgentounicode=1

\\newcommand{\\minItem}[1]{
  \\item[\\small\\color{primaryTheme}$\\bullet$]\\small #1
}

\\begin{document}

%----------LEFT ALIGNED HEADING----------
{\\Huge \\textbf{\\color{primaryTheme} ${name}}} \\\\
${jobTitle ? `\\vspace{2pt}{\\large \\color{gray} ${jobTitle}} \\\\` : ""}
\\vspace{4pt}
\\small ${contactLine1Parts.join(" \\quad|\\quad ")} ${contactLine2Parts.length > 0 ? `\\\\ \\vspace{2pt} \\small ${contactLine2Parts.join(" \\quad|\\quad ")}` : ""}
\\vspace{4pt}
`

  // Summary Section
  if (summary) {
    latex += `
\\section{Profile}
\\small{${summary}}
`
  }

  // Education Section
  if (education.length > 0) {
    latex += `
\\section{Education}
`
    education.forEach((edu) => {
      const inst = escapeLatex(edu.institution)
      const deg = escapeLatex(edu.degree)
      const field = escapeLatex(edu.fieldOfStudy)
      const loc = escapeLatex(edu.location)
      const start = escapeLatex(edu.startDate)
      const end = escapeLatex(edu.endDate)
      const gpa = escapeLatex(edu.gpa)
      const courses = escapeLatex(edu.coursework)

      let degreeLine = deg
      if (field) degreeLine += ` in ${field}`
      if (gpa) degreeLine += ` (GPA: ${gpa})`

      latex += `\\noindent
\\begin{tabularx}{\\textwidth}{@{}X r@{}}
  \\textbf{${inst}} & {\\small \\color{gray} ${start} -- ${end}} \\\\
  {\\small ${degreeLine}} & {\\small \\color{gray} \\textit{${loc}}} \\\\
\\end{tabularx}\\vspace{2pt}
`
      if (courses) {
        latex += `{\\small \\color{gray} \\textbf{Relevant Coursework:} ${courses}} \\\\
`
      }
      latex += `\\vspace{4pt}
`
    })
  }

  // Work Experience Section
  if (workExperience.length > 0) {
    latex += `
\\section{Professional Experience}
`
    workExperience.forEach((job) => {
      const comp = escapeLatex(job.company)
      const pos = escapeLatex(job.position)
      const loc = escapeLatex(job.location)
      const start = escapeLatex(job.startDate)
      const end = job.current ? "Present" : escapeLatex(job.endDate)

      latex += `\\noindent
\\begin{tabularx}{\\textwidth}{@{}X r@{}}
  \\textbf{${pos}} & {\\small \\color{gray} ${start} -- ${end}} \\\\
  {\\small \\textbf{${comp}}} & {\\small \\color{gray} \\textit{${loc}}} \\\\
\\end{tabularx}\\vspace{2pt}
`
      if (job.highlights && job.highlights.length > 0) {
        latex += `\\begin{itemize}[leftmargin=0.15in, topsep=1pt, itemsep=0.5pt]
`
        job.highlights.forEach((h) => {
          if (h.trim()) {
            latex += `  \\minItem{${escapeLatex(h)}}
`
          }
        })
        latex += `\\end{itemize}\\vspace{2pt}
`
      } else {
        latex += `\\vspace{4pt}
`
      }
    })
  }

  // Projects Section
  if (projects.length > 0) {
    latex += `
\\section{Projects}
`
    projects.forEach((proj) => {
      const pName = escapeLatex(proj.name)
      const tech = escapeLatex(proj.technologies)
      const pUrl = proj.link
      const start = escapeLatex(proj.startDate)
      const end = escapeLatex(proj.endDate)

      let titleString = `\\textbf{${pName}}`
      if (tech) titleString += ` -- \\textit{${tech}}`
      if (pUrl) {
        const cleanPUrl = cleanUrl(pUrl)
        titleString += ` \\quad \\href{${pUrl}}{\\small\\color{primaryTheme}\\underline{${escapeLatex(cleanPUrl)}}}`
      }

      const dateRange = start && end ? `${start} -- ${end}` : (start || end || "")

      latex += `\\noindent
\\begin{tabularx}{\\textwidth}{@{}X r@{}}
  ${titleString} & {\\small \\color{gray} ${dateRange}} \\\\
\\end{tabularx}\\vspace{2pt}
`
      if (proj.highlights && proj.highlights.length > 0) {
        latex += `\\begin{itemize}[leftmargin=0.15in, topsep=1pt, itemsep=0.5pt]
`
        proj.highlights.forEach((h) => {
          if (h.trim()) {
            latex += `  \\minItem{${escapeLatex(h)}}
`
          }
        })
        latex += `\\end{itemize}\\vspace{2pt}
`
      } else {
        latex += `\\vspace{4pt}
`
      }
    })
  }

  // Skills Section
  if (skills.length > 0) {
    latex += `
\\section{Skills}
\\begin{itemize}[leftmargin=0.15in, label={}]
`
    skills.forEach((s) => {
      const cat = escapeLatex(s.category)
      const list = escapeLatex(s.skills)
      latex += `  \\item \\small \\textbf{${cat}:} ${list}
`
    })
    latex += `\\end{itemize}
`
  }

  latex += `\\end{document}
`
  return latex
}
