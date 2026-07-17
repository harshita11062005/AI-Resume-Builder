"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import {
  Sparkles,
  User,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Wrench,
  Layout,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Download,
  Sun,
  Moon,
  Code,
  Eye,
  Copy,
  Check,
  AlertTriangle,
  MoveUp,
  MoveDown,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { generateLatex, type ResumeData, type WorkExperience, type Education, type Project, type SkillGroup } from "@/lib/templates"
import { sampleResumeData } from "@/lib/sampleData"

export default function Page() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Resume state
  const [resumeData, setResumeData] = React.useState<ResumeData>(sampleResumeData)
  const [activeStep, setActiveStep] = React.useState<number>(0)
  const [viewMode, setViewMode] = React.useState<"form" | "editor">("form")

  // LaTeX & compilation state
  const [latexCode, setLatexCode] = React.useState<string>("")
  const [pdfUrl, setPdfUrl] = React.useState<string | null>(null)
  const [isCompiling, setIsCompiling] = React.useState<boolean>(false)
  const [compileError, setCompileError] = React.useState<string | null>(null)
  const [copied, setCopied] = React.useState<boolean>(false)

  // Line numbers calculations for the LaTeX editor
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const lineCount = latexCode.split("\n").length

  React.useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(timer)
  }, [])



  // Cleanup PDF URL on unmount
  React.useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl)
      }
    }
  }, [pdfUrl])

  const steps = [
    { label: "Personal Details", icon: User },
    { label: "Experience", icon: Briefcase },
    { label: "Education", icon: GraduationCap },
    { label: "Projects", icon: FolderGit2 },
    { label: "Skills", icon: Wrench },
    { label: "Template & Theme", icon: Layout },
  ]

  // Handler for form field updates
  const updatePersonalDetails = (field: string, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      personalDetails: {
        ...prev.personalDetails,
        [field]: value,
      },
    }))
  }

  // Work Experience Handlers
  const addExperience = () => {
    const newExp: WorkExperience = {
      id: `work-${Date.now()}`,
      company: "",
      position: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      highlights: [""],
    }
    setResumeData((prev) => ({
      ...prev,
      workExperience: [...prev.workExperience, newExp],
    }))
  }

  const removeExperience = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.filter((item) => item.id !== id),
    }))
  }

  const updateExperience = (id: string, field: keyof WorkExperience, value: string | boolean | string[]) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }))
  }

  const addExperienceHighlight = (expId: string) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((item) =>
        item.id === expId ? { ...item, highlights: [...item.highlights, ""] } : item
      ),
    }))
  }

  const updateExperienceHighlight = (expId: string, index: number, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((item) =>
        item.id === expId
          ? {
              ...item,
              highlights: item.highlights.map((h, i) => (i === index ? value : h)),
            }
          : item
      ),
    }))
  }

  const removeExperienceHighlight = (expId: string, index: number) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((item) =>
        item.id === expId
          ? {
              ...item,
              highlights: item.highlights.filter((_, i) => i !== index),
            }
          : item
      ),
    }))
  }

  // Education Handlers
  const addEducation = () => {
    const newEdu: Education = {
      id: `edu-${Date.now()}`,
      institution: "",
      degree: "",
      fieldOfStudy: "",
      location: "",
      startDate: "",
      endDate: "",
      gpa: "",
      coursework: "",
    }
    setResumeData((prev) => ({
      ...prev,
      education: [...prev.education, newEdu],
    }))
  }

  const removeEducation = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }))
  }

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }))
  }

  // Projects Handlers
  const addProject = () => {
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      name: "",
      technologies: "",
      link: "",
      startDate: "",
      endDate: "",
      highlights: [""],
    }
    setResumeData((prev) => ({
      ...prev,
      projects: [...prev.projects, newProj],
    }))
  }

  const removeProject = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }))
  }

  const updateProject = (id: string, field: keyof Project, value: string | string[]) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }))
  }

  const addProjectHighlight = (projId: string) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === projId ? { ...item, highlights: [...item.highlights, ""] } : item
      ),
    }))
  }

  const updateProjectHighlight = (projId: string, index: number, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === projId
          ? {
              ...item,
              highlights: item.highlights.map((h, i) => (i === index ? value : h)),
            }
          : item
      ),
    }))
  }

  const removeProjectHighlight = (projId: string, index: number) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === projId
          ? {
              ...item,
              highlights: item.highlights.filter((_, i) => i !== index),
            }
          : item
      ),
    }))
  }

  // Skills Handlers
  const addSkill = () => {
    const newSkill: SkillGroup = {
      id: `skill-${Date.now()}`,
      category: "",
      skills: "",
    }
    setResumeData((prev) => ({
      ...prev,
      skills: [...prev.skills, newSkill],
    }))
  }

  const removeSkill = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.id !== id),
    }))
  }

  const updateSkill = (id: string, field: keyof SkillGroup, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      skills: prev.skills.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }))
  }

  // List Reordering Helpers
  const moveItem = (type: "workExperience" | "education" | "projects" | "skills", index: number, direction: "up" | "down") => {
    const list = [...resumeData[type]]
    const targetIndex = direction === "up" ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= list.length) return

    const temp = list[index]
    list[index] = list[targetIndex]
    list[targetIndex] = temp

    setResumeData((prev) => ({
      ...prev,
      [type]: list,
    }))
  }

  // Compile LaTeX API client handler
  const handleCompile = async (codeToCompile: string) => {
    setIsCompiling(true)
    setCompileError(null)

    try {
      const response = await fetch("/api/compile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ latex: codeToCompile }),
      })

      if (response.ok) {
        const blob = await response.blob()
        if (pdfUrl) {
          URL.revokeObjectURL(pdfUrl)
        }
        const blobUrl = URL.createObjectURL(blob)
        setPdfUrl(blobUrl)
      } else {
        const errorData = await response.json()
        setCompileError(errorData.log || errorData.error || "LaTeX compilation failed.")
      }
    } catch (err: unknown) {
      console.error(err)
      setCompileError(err instanceof Error ? err.message : "An unexpected error occurred.")
    } finally {
      setIsCompiling(false)
    }
  }

  // Generate button handler
  const handleGenerate = () => {
    const generatedCode = generateLatex(resumeData)
    setLatexCode(generatedCode)
    setViewMode("editor")
    handleCompile(generatedCode)
  }

  // Download compiled PDF file
  const handleDownload = () => {
    if (!pdfUrl) return
    const filename = `${resumeData.personalDetails.fullName.trim().replace(/\s+/g, "_")}_Resume.pdf`
    const a = document.createElement("a")
    a.href = pdfUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  // Copy LaTeX code to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(latexCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Reset editor text to auto-generated template
  const handleResetEditor = () => {
    const freshCode = generateLatex(resumeData)
    setLatexCode(freshCode)
    handleCompile(freshCode)
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 font-sans">
      {/* BACKGROUND DECORATIONS */}
      <div className="absolute top-0 left-0 -z-10 h-[600px] w-full bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent blur-3xl pointer-events-none dark:from-indigo-500/5" />
      <div className="absolute top-[400px] right-0 -z-10 h-[500px] w-[500px] bg-violet-500/10 rounded-full blur-3xl pointer-events-none dark:bg-violet-500/5" />

      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/50 bg-white/70 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/50 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/30">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                TeXResume AI
              </h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">
                FORM TO LATEX RESUME BUILDER
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="rounded-xl"
              title="Toggle Dark Mode"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-500" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </Button>

            {viewMode === "form" ? (
              <Button
                onClick={handleGenerate}
                className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/20 rounded-xl"
                size="sm"
              >
                <Code className="h-4 w-4 mr-1.5" />
                Generate LaTeX
              </Button>
            ) : (
              <Button
                onClick={() => setViewMode("form")}
                variant="outline"
                className="rounded-xl"
                size="sm"
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Back to Form
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="mx-auto max-w-7xl p-6">
        {viewMode === "form" ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
            {/* FORM SIDEBAR / STEPS NAVIGATION */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 rounded-2xl border border-slate-200/50 bg-white/60 p-4 shadow-sm dark:border-slate-800/50 dark:bg-slate-900/40 backdrop-blur-sm">
                <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-2">
                  Sections
                </h3>
                <nav className="flex flex-col gap-1.5">
                  {steps.map((step, idx) => {
                    const Icon = step.icon
                    const isActive = activeStep === idx
                    return (
                      <button
                        key={step.label}
                        onClick={() => setActiveStep(idx)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100"
                        }`}
                      >
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-lg border transition-all ${
                            isActive
                              ? "border-indigo-500/30 bg-indigo-500/10"
                              : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <span>{step.label}</span>
                      </button>
                    )
                  })}
                </nav>

                <div className="mt-6 border-t border-slate-200/50 pt-4 dark:border-slate-800/50">
                  <Button
                    onClick={handleGenerate}
                    className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/15 rounded-xl py-5"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Open Live Editor
                  </Button>
                </div>
              </div>
            </div>

            {/* FORM FIELDS AREA */}
            <div className="lg:col-span-3">
              <div className="rounded-2xl border border-slate-200/50 bg-white p-6 shadow-sm dark:border-slate-800/50 dark:bg-slate-900/50">
                {/* STEP 0: PERSONAL DETAILS */}
                {activeStep === 0 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Personal Information</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Enter your primary contact details and professional summary.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={resumeData.personalDetails.fullName}
                          onChange={(e) => updatePersonalDetails("fullName", e.target.value)}
                          placeholder="John Doe"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Job Title
                        </label>
                        <input
                          type="text"
                          value={resumeData.personalDetails.jobTitle}
                          onChange={(e) => updatePersonalDetails("jobTitle", e.target.value)}
                          placeholder="Software Engineer"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={resumeData.personalDetails.email}
                          onChange={(e) => updatePersonalDetails("email", e.target.value)}
                          placeholder="johndoe@example.com"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={resumeData.personalDetails.phone}
                          onChange={(e) => updatePersonalDetails("phone", e.target.value)}
                          placeholder="+1 (555) 000-0000"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Location (City, State)
                        </label>
                        <input
                          type="text"
                          value={resumeData.personalDetails.location}
                          onChange={(e) => updatePersonalDetails("location", e.target.value)}
                          placeholder="San Francisco, CA"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Personal Website
                        </label>
                        <input
                          type="url"
                          value={resumeData.personalDetails.website}
                          onChange={(e) => updatePersonalDetails("website", e.target.value)}
                          placeholder="https://johndoe.com"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          GitHub URL
                        </label>
                        <input
                          type="url"
                          value={resumeData.personalDetails.github}
                          onChange={(e) => updatePersonalDetails("github", e.target.value)}
                          placeholder="https://github.com/johndoe"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          LinkedIn URL
                        </label>
                        <input
                          type="url"
                          value={resumeData.personalDetails.linkedin}
                          onChange={(e) => updatePersonalDetails("linkedin", e.target.value)}
                          placeholder="https://linkedin.com/in/johndoe"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Professional Summary
                      </label>
                      <textarea
                        rows={4}
                        value={resumeData.personalDetails.summary}
                        onChange={(e) => updatePersonalDetails("summary", e.target.value)}
                        placeholder="Detail your highlights and core strengths..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 1: WORK EXPERIENCE */}
                {activeStep === 1 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Work Experience</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          List your past and current professional roles.
                        </p>
                      </div>
                      <Button
                        onClick={addExperience}
                        variant="outline"
                        size="sm"
                        className="rounded-xl gap-1.5"
                      >
                        <Plus className="h-4 w-4" /> Add Role
                      </Button>
                    </div>

                    <div className="space-y-6">
                      {resumeData.workExperience.map((exp, idx) => (
                        <div
                          key={exp.id}
                          className="relative rounded-2xl border border-slate-200/80 p-5 space-y-4 shadow-sm dark:border-slate-800 dark:bg-slate-950/40"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                              Position #{idx + 1}
                            </h4>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                disabled={idx === 0}
                                onClick={() => moveItem("workExperience", idx, "up")}
                                title="Move Up"
                              >
                                <MoveUp className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                disabled={idx === resumeData.workExperience.length - 1}
                                onClick={() => moveItem("workExperience", idx, "down")}
                                title="Move Down"
                              >
                                <MoveDown className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="icon-sm"
                                onClick={() => removeExperience(exp.id)}
                                className="rounded-xl ml-2"
                                title="Delete Role"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Company Name</label>
                              <input
                                type="text"
                                value={exp.company}
                                onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                                placeholder="Stripe"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Job Title / Position</label>
                              <input
                                type="text"
                                value={exp.position}
                                onChange={(e) => updateExperience(exp.id, "position", e.target.value)}
                                placeholder="Software Engineer"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Location (City, Country)</label>
                              <input
                                type="text"
                                value={exp.location}
                                onChange={(e) => updateExperience(exp.id, "location", e.target.value)}
                                placeholder="Remote / SF, CA"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs text-slate-500">Start Date</label>
                                <input
                                  type="text"
                                  value={exp.startDate}
                                  onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)}
                                  placeholder="Jun 2021"
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs text-slate-500">End Date</label>
                                <input
                                  type="text"
                                  value={exp.endDate}
                                  disabled={exp.current}
                                  onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)}
                                  placeholder="Present"
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 disabled:opacity-50"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 mt-2">
                            <input
                              type="checkbox"
                              id={`current-${exp.id}`}
                              checked={exp.current}
                              onChange={(e) => updateExperience(exp.id, "current", e.target.checked)}
                              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <label htmlFor={`current-${exp.id}`} className="text-xs font-medium text-slate-600 dark:text-slate-400 select-none">
                              I currently work here
                            </label>
                          </div>

                          {/* JOB HIGHLIGHTS / BULLET POINTS */}
                          <div className="space-y-2.5 pt-2">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Responsibilities & Achievements
                              </label>
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => addExperienceHighlight(exp.id)}
                                className="h-7 text-xs gap-1"
                              >
                                <Plus className="h-3 w-3" /> Add Bullet
                              </Button>
                            </div>

                            <div className="space-y-2">
                              {exp.highlights.map((highlight, hIdx) => (
                                <div key={hIdx} className="flex gap-2 items-center">
                                  <span className="text-xs text-slate-400 select-none">•</span>
                                  <input
                                    type="text"
                                    value={highlight}
                                    onChange={(e) => updateExperienceHighlight(exp.id, hIdx, e.target.value)}
                                    placeholder="Accomplished X, measured by Y, by doing Z..."
                                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                                  />
                                  <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={() => removeExperienceHighlight(exp.id, hIdx)}
                                    className="text-slate-400 hover:text-destructive"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 2: EDUCATION */}
                {activeStep === 2 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Education Details</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          List your degrees and academic background.
                        </p>
                      </div>
                      <Button
                        onClick={addEducation}
                        variant="outline"
                        size="sm"
                        className="rounded-xl gap-1.5"
                      >
                        <Plus className="h-4 w-4" /> Add Degree
                      </Button>
                    </div>

                    <div className="space-y-6">
                      {resumeData.education.map((edu, idx) => (
                        <div
                          key={edu.id}
                          className="relative rounded-2xl border border-slate-200/80 p-5 space-y-4 shadow-sm dark:border-slate-800 dark:bg-slate-950/40"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                              Education #{idx + 1}
                            </h4>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                disabled={idx === 0}
                                onClick={() => moveItem("education", idx, "up")}
                                title="Move Up"
                              >
                                <MoveUp className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                disabled={idx === resumeData.education.length - 1}
                                onClick={() => moveItem("education", idx, "down")}
                                title="Move Down"
                              >
                                <MoveDown className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="icon-sm"
                                onClick={() => removeEducation(edu.id)}
                                className="rounded-xl ml-2"
                                title="Delete Education"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Institution / School</label>
                              <input
                                type="text"
                                value={edu.institution}
                                onChange={(e) => updateEducation(edu.id, "institution", e.target.value)}
                                placeholder="University of California, Berkeley"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Location (City, State)</label>
                              <input
                                type="text"
                                value={edu.location}
                                onChange={(e) => updateEducation(edu.id, "location", e.target.value)}
                                placeholder="Berkeley, CA"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Degree / Diploma</label>
                              <input
                                type="text"
                                value={edu.degree}
                                onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                                placeholder="B.S. / M.S. / MBA"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Field of Study / Major</label>
                              <input
                                type="text"
                                value={edu.fieldOfStudy}
                                onChange={(e) => updateEducation(edu.id, "fieldOfStudy", e.target.value)}
                                placeholder="Computer Science"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs text-slate-500">Start Date</label>
                                <input
                                  type="text"
                                  value={edu.startDate}
                                  onChange={(e) => updateEducation(edu.id, "startDate", e.target.value)}
                                  placeholder="Aug 2017"
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs text-slate-500">Graduation Date</label>
                                <input
                                  type="text"
                                  value={edu.endDate}
                                  onChange={(e) => updateEducation(edu.id, "endDate", e.target.value)}
                                  placeholder="May 2021"
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">GPA / Grade (Optional)</label>
                              <input
                                type="text"
                                value={edu.gpa}
                                onChange={(e) => updateEducation(edu.id, "gpa", e.target.value)}
                                placeholder="3.85 / 4.0"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs text-slate-500">Relevant Coursework (Comma separated)</label>
                            <textarea
                              rows={2}
                              value={edu.coursework}
                              onChange={(e) => updateEducation(edu.id, "coursework", e.target.value)}
                              placeholder="Software Engineering, Distributed Systems, DBMS..."
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 3: PROJECTS */}
                {activeStep === 3 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Projects</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Showcase your key personal and academic projects.
                        </p>
                      </div>
                      <Button
                        onClick={addProject}
                        variant="outline"
                        size="sm"
                        className="rounded-xl gap-1.5"
                      >
                        <Plus className="h-4 w-4" /> Add Project
                      </Button>
                    </div>

                    <div className="space-y-6">
                      {resumeData.projects.map((proj, idx) => (
                        <div
                          key={proj.id}
                          className="relative rounded-2xl border border-slate-200/80 p-5 space-y-4 shadow-sm dark:border-slate-800 dark:bg-slate-950/40"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                              Project #{idx + 1}
                            </h4>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                disabled={idx === 0}
                                onClick={() => moveItem("projects", idx, "up")}
                                title="Move Up"
                              >
                                <MoveUp className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                disabled={idx === resumeData.projects.length - 1}
                                onClick={() => moveItem("projects", idx, "down")}
                                title="Move Down"
                              >
                                <MoveDown className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="icon-sm"
                                onClick={() => removeProject(proj.id)}
                                className="rounded-xl ml-2"
                                title="Delete Project"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Project Name</label>
                              <input
                                type="text"
                                value={proj.name}
                                onChange={(e) => updateProject(proj.id, "name", e.target.value)}
                                placeholder="DevFlow Dashboard"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Technologies Used</label>
                              <input
                                type="text"
                                value={proj.technologies}
                                onChange={(e) => updateProject(proj.id, "technologies", e.target.value)}
                                placeholder="Next.js, TypeScript, PostgreSQL"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs text-slate-500">Link / Repository URL</label>
                              <input
                                type="url"
                                value={proj.link}
                                onChange={(e) => updateProject(proj.id, "link", e.target.value)}
                                placeholder="https://github.com/..."
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs text-slate-500">Start Date</label>
                                <input
                                  type="text"
                                  value={proj.startDate}
                                  onChange={(e) => updateProject(proj.id, "startDate", e.target.value)}
                                  placeholder="Jan 2023"
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs text-slate-500">End Date</label>
                                <input
                                  type="text"
                                  value={proj.endDate}
                                  onChange={(e) => updateProject(proj.id, "endDate", e.target.value)}
                                  placeholder="Mar 2023"
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                                />
                              </div>
                            </div>
                          </div>

                          {/* PROJECT HIGHLIGHTS / BULLET POINTS */}
                          <div className="space-y-2.5 pt-2">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Project Achievements & Features
                              </label>
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => addProjectHighlight(proj.id)}
                                className="h-7 text-xs gap-1"
                              >
                                <Plus className="h-3 w-3" /> Add Bullet
                              </Button>
                            </div>

                            <div className="space-y-2">
                              {proj.highlights.map((highlight, hIdx) => (
                                <div key={hIdx} className="flex gap-2 items-center">
                                  <span className="text-xs text-slate-400 select-none">•</span>
                                  <input
                                    type="text"
                                    value={highlight}
                                    onChange={(e) => updateProjectHighlight(proj.id, hIdx, e.target.value)}
                                    placeholder="Describe feature built or performance boost..."
                                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                                  />
                                  <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={() => removeProjectHighlight(proj.id, hIdx)}
                                    className="text-slate-400 hover:text-destructive"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 4: SKILLS */}
                {activeStep === 4 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Technical Skills</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Group your tech stack by categories (e.g. Languages, Frameworks).
                        </p>
                      </div>
                      <Button
                        onClick={addSkill}
                        variant="outline"
                        size="sm"
                        className="rounded-xl gap-1.5"
                      >
                        <Plus className="h-4 w-4" /> Add Category
                      </Button>
                    </div>

                    <div className="space-y-4">
                      {resumeData.skills.map((skill, idx) => (
                        <div
                          key={skill.id}
                          className="flex flex-col gap-4 p-5 rounded-2xl border border-slate-200/80 shadow-sm dark:border-slate-800 dark:bg-slate-950/40 md:flex-row md:items-end md:gap-5"
                        >
                          <div className="flex-1 space-y-1.5">
                            <label className="text-xs text-slate-500">Category (e.g. Languages)</label>
                            <input
                              type="text"
                              value={skill.category}
                              onChange={(e) => updateSkill(skill.id, "category", e.target.value)}
                              placeholder="Languages"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                            />
                          </div>

                          <div className="flex-[2] space-y-1.5">
                            <label className="text-xs text-slate-500">Skills (Comma separated list)</label>
                            <input
                              type="text"
                              value={skill.skills}
                              onChange={(e) => updateSkill(skill.id, "skills", e.target.value)}
                              placeholder="TypeScript, Python, C++, Go"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                            />
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              disabled={idx === 0}
                              onClick={() => moveItem("skills", idx, "up")}
                              title="Move Up"
                            >
                              <MoveUp className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              disabled={idx === resumeData.skills.length - 1}
                              onClick={() => moveItem("skills", idx, "down")}
                              title="Move Down"
                            >
                              <MoveDown className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="icon-sm"
                              onClick={() => removeSkill(skill.id)}
                              className="rounded-xl ml-2"
                              title="Delete Category"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 5: TEMPLATE & THEME */}
                {activeStep === 5 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Choose LaTeX Template</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Select from one of our professional, ATS-friendly LaTeX templates.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                      {/* TEMPLATE JAKE */}
                      <button
                        onClick={() => setResumeData((prev) => ({ ...prev, template: "jake" }))}
                        className={`group relative flex flex-col text-left rounded-2xl border p-5 transition-all duration-300 ${
                          resumeData.template === "jake"
                            ? "border-indigo-600 bg-indigo-500/5 dark:border-indigo-400"
                            : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950"
                        }`}
                      >
                        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                          <Layout className="h-5 w-5" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                          Jake&apos;s Resume
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          The gold standard for software engineering. High density, clean lines, sans-serif font.
                        </p>
                        {resumeData.template === "jake" && (
                          <span className="absolute top-4 right-4 flex h-5.5 w-5.5 items-center justify-center rounded-full bg-indigo-600 text-white dark:bg-indigo-400 dark:text-slate-900">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>

                      {/* TEMPLATE CLASSIC */}
                      <button
                        onClick={() => setResumeData((prev) => ({ ...prev, template: "classic" }))}
                        className={`group relative flex flex-col text-left rounded-2xl border p-5 transition-all duration-300 ${
                          resumeData.template === "classic"
                            ? "border-indigo-600 bg-indigo-500/5 dark:border-indigo-400"
                            : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950"
                        }`}
                      >
                        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400">
                          <Layout className="h-5 w-5" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-violet-600 dark:group-hover:text-violet-400">
                          Classic Serif
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          Traditional, academic, or manager style. Premium Charter serif font with clean centered header.
                        </p>
                        {resumeData.template === "classic" && (
                          <span className="absolute top-4 right-4 flex h-5.5 w-5.5 items-center justify-center rounded-full bg-indigo-600 text-white dark:bg-indigo-400 dark:text-slate-900">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>

                      {/* TEMPLATE MINIMALIST */}
                      <button
                        onClick={() => setResumeData((prev) => ({ ...prev, template: "minimalist" }))}
                        className={`group relative flex flex-col text-left rounded-2xl border p-5 transition-all duration-300 ${
                          resumeData.template === "minimalist"
                            ? "border-indigo-600 bg-indigo-500/5 dark:border-indigo-400"
                            : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950"
                        }`}
                      >
                        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                          <Layout className="h-5 w-5" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                          Minimalist Indigo
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          Modern left-aligned layout. Roboto font, beautiful custom Indigo category accents.
                        </p>
                        {resumeData.template === "minimalist" && (
                          <span className="absolute top-4 right-4 flex h-5.5 w-5.5 items-center justify-center rounded-full bg-indigo-600 text-white dark:bg-indigo-400 dark:text-slate-900">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* FORM BUTTON CONTROLS */}
                <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6 dark:border-slate-800">
                  <Button
                    onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
                    disabled={activeStep === 0}
                    variant="outline"
                    className="rounded-xl gap-1"
                    size="sm"
                  >
                    <ArrowLeft className="h-4 w-4" /> Previous
                  </Button>

                  {activeStep < steps.length - 1 ? (
                    <Button
                      onClick={() => setActiveStep((prev) => Math.min(steps.length - 1, prev + 1))}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl gap-1"
                      size="sm"
                    >
                      Next <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      onClick={handleGenerate}
                      className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md rounded-xl gap-1.5"
                      size="sm"
                    >
                      <Sparkles className="h-4 w-4" /> Generate LaTeX
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* LIVE LATEX EDITOR SPLIT SCREEN VIEW */
          <div className="flex flex-col gap-6 lg:flex-row lg:h-[calc(100vh-8.5rem)]">
            {/* LEFT PANE: EDITABLE LATEX CODE */}
            <div className="flex flex-col flex-1 border border-slate-200 rounded-2xl bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/50 overflow-hidden">
              {/* EDITOR CONTROLS */}
              <div className="flex items-center justify-between bg-slate-50 border-b border-slate-200 px-4 py-3 dark:bg-slate-950/50 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono tracking-wider">
                    document.tex
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    onClick={handleCopyCode}
                    variant="outline"
                    size="xs"
                    className="h-7 text-xs rounded-lg gap-1"
                    title="Copy LaTeX Code"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={handleResetEditor}
                    variant="outline"
                    size="xs"
                    className="h-7 text-xs rounded-lg gap-1"
                    title="Reset to Form Defaults"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Reset
                  </Button>
                  <Button
                    onClick={() => handleCompile(latexCode)}
                    disabled={isCompiling}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg h-7 text-xs px-2.5 gap-1.5 shadow"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isCompiling ? "animate-spin" : ""}`} />
                    Recompile
                  </Button>
                </div>
              </div>

              {/* MONOSPACE LATEX CODE TEXTAREA WITH LINE NUMBERS */}
              <div className="flex-1 flex overflow-hidden min-h-[400px] lg:min-h-0 relative">
                {/* Line numbers side column */}
                <div className="bg-slate-50/50 text-slate-400 font-mono text-[13px] px-3.5 py-4 border-r border-slate-100 select-none text-right transition-colors duration-300 dark:bg-slate-950/20 dark:border-slate-800/30">
                  {Array.from({ length: lineCount }).map((_, i) => (
                    <div key={i} className="leading-6 h-6">
                      {i + 1}
                    </div>
                  ))}
                </div>

                {/* Input Textarea */}
                <textarea
                  ref={textareaRef}
                  value={latexCode}
                  onChange={(e) => setLatexCode(e.target.value)}
                  className="flex-1 font-mono text-[13px] leading-6 px-4 py-4 resize-none outline-none bg-transparent whitespace-pre overflow-x-auto overflow-y-auto dark:text-slate-200"
                  spellCheck="false"
                />
              </div>
            </div>

            {/* RIGHT PANE: LIVE PDF PREVIEW */}
            <div className="flex flex-col flex-1 border border-slate-200 rounded-2xl bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/50 overflow-hidden lg:max-h-[100%]">
              {/* PREVIEW CONTROLS */}
              <div className="flex items-center justify-between bg-slate-50 border-b border-slate-200 px-4 py-3 dark:bg-slate-950/50 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    PDF Live Preview
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    onClick={() => setViewMode("form")}
                    variant="outline"
                    size="xs"
                    className="h-7 text-xs rounded-lg gap-1"
                  >
                    Edit Details
                  </Button>
                  <Button
                    onClick={handleDownload}
                    disabled={!pdfUrl || isCompiling}
                    className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg h-7 text-xs px-2.5 gap-1.5 shadow"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </Button>
                </div>
              </div>

              {/* PREVIEW VIEWPORT */}
              <div className="flex-1 bg-slate-100 dark:bg-slate-950/50 relative overflow-hidden flex flex-col justify-center items-center min-h-[450px] lg:min-h-0">
                {isCompiling && (
                  <div className="absolute inset-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 transition-all duration-300">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400 animate-pulse">
                      <RefreshCw className="h-6 w-6 animate-spin" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        Compiling LaTeX Document...
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Usually takes 2-4 seconds
                      </p>
                    </div>
                  </div>
                )}

                {/* If compile succeeded, show PDF iframe */}
                {!compileError && pdfUrl ? (
                  <iframe
                    src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                    className="w-full h-full border-none"
                    title="Compiled PDF Resume"
                  />
                ) : !isCompiling && !pdfUrl && !compileError ? (
                  <div className="text-center p-6 space-y-3">
                    <Layout className="h-10 w-10 text-slate-300 mx-auto dark:text-slate-700" />
                    <p className="text-sm font-medium text-slate-500">
                      No compiled PDF available. Click compile.
                    </p>
                  </div>
                ) : null}

                {/* If compile failed, show error logs panel */}
                {compileError && (
                  <div className="absolute inset-0 bg-slate-900 text-slate-100 flex flex-col overflow-hidden">
                    <div className="flex items-center justify-between bg-red-950/40 border-b border-red-900/50 px-4 py-2 text-red-400">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <AlertTriangle className="h-4 w-4" />
                        LaTeX Compilation Failed
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setCompileError(null)}
                        className="text-red-400 hover:bg-red-900/30"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex-1 p-4 font-mono text-[12px] leading-5 overflow-auto bg-slate-950/60 text-slate-300">
                      {compileError.split("\n").map((line, idx) => {
                        const isWarning = line.includes("Warning") || line.includes("Underfull") || line.includes("Overfull")
                        const isError = line.startsWith("!") || line.includes("Error:")
                        return (
                          <div
                            key={idx}
                            className={`min-h-[1.25rem] ${
                              isError
                                ? "text-red-400 bg-red-950/20 px-1.5 rounded"
                                : isWarning
                                ? "text-amber-400/80"
                                : ""
                            }`}
                          >
                            {line}
                          </div>
                        )
                      })}
                    </div>
                    <div className="border-t border-slate-800 bg-slate-900 p-3 flex justify-end gap-2">
                      <Button
                        onClick={() => handleCompile(latexCode)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg h-7 text-xs"
                      >
                        Try Again
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
