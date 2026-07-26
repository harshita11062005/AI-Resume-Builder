import { ResumeData } from "./templates"

// Blank starting point: fields render only their placeholder hints, and list
// sections start empty so users add items via the "Add" buttons.
export const emptyResumeData: ResumeData = {
  personalDetails: {
    fullName: "",
    jobTitle: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    github: "",
    linkedin: "",
    summary: "",
  },
  education: [],
  workExperience: [],
  projects: [],
  skills: [],
  customSections: [],
  template: "jake",
}

export const sampleResumeData: ResumeData = {
  personalDetails: {
    fullName: "Alex Rivera",
    jobTitle: "Senior Software Engineer",
    email: "alex.rivera@email.com",
    phone: "+1 (555) 019-2834",
    location: "San Francisco, CA",
    website: "https://alexrivera.dev",
    github: "https://github.com/alexrivera",
    linkedin: "https://linkedin.com/in/alex-rivera-dev",
    summary:
      "Dynamic and results-driven Senior Software Engineer with over 5 years of experience designing and implementing scalable web applications and distributed systems. Expert in TypeScript, React, Node.js, and cloud-native architectures. Proven track record of improving system performance and leading cross-functional teams to deliver premium web products.",
  },
  education: [
    {
      id: "edu-1",
      institution: "University of California, Berkeley",
      degree: "Bachelor of Science",
      fieldOfStudy: "Computer Science",
      location: "Berkeley, CA",
      startDate: "Aug 2017",
      endDate: "May 2021",
      gpa: "3.85",
      coursework:
        "Software Engineering, Distributed Systems, Database Management Systems, Data Structures & Algorithms",
    },
  ],
  workExperience: [
    {
      id: "work-1",
      company: "Stripe",
      position: "Senior Software Engineer",
      location: "San Francisco, CA",
      startDate: "Jun 2023",
      endDate: "",
      current: true,
      highlights: [
        "Led a team of 4 engineers to redesign the billing onboarding flow, improving conversion rate by 18% and decreasing latency by 120ms.",
        "Architected a scalable microservice using Node.js and TypeScript, handling over 10M API requests daily with a 99.99% success rate.",
        "Optimized database query performance in PostgreSQL, reducing average query response times by 35% across critical dashboard paths.",
      ],
    },
    {
      id: "work-2",
      company: "Vercel",
      position: "Software Engineer II",
      location: "Remote",
      startDate: "Jun 2021",
      endDate: "May 2023",
      current: false,
      highlights: [
        "Collaborated on core Next.js router features, improving initial page load performance by 15% and optimizing client-side hydration.",
        "Created reusable component libraries using React and TailwindCSS, reducing front-end development cycle time by 25%.",
        "Developed and maintained CI/CD automated test suites, reducing regression bug incidents in production by 40%.",
      ],
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "DevFlow Developer Dashboard",
      technologies: "Next.js, TypeScript, PostgreSQL, TailwindCSS",
      link: "https://github.com/alexrivera/devflow",
      startDate: "Jan 2023",
      endDate: "Mar 2023",
      highlights: [
        "Built an open-source interactive developer analytics platform with real-time Git integration, receiving over 1,500 GitHub stars.",
        "Implemented secure JWT authentication and OAuth logins for multiple Git providers using NextAuth.",
      ],
    },
    {
      id: "proj-2",
      name: "Tectonic PDF Generator",
      technologies: "React, Node.js, WebAssembly, Docker",
      link: "https://github.com/alexrivera/tectonic-pdf",
      startDate: "Sep 2022",
      endDate: "Dec 2022",
      highlights: [
        "Created a web-based, real-time Markdown-to-PDF generation tool running entirely in the browser using WebAssembly.",
        "Engineered a serverless fallback compiler using AWS Lambda, decreasing cold start times by 20% through bundle minification.",
      ],
    },
  ],
  skills: [
    {
      id: "skills-1",
      category: "Languages",
      skills: "TypeScript, JavaScript, Python, Go, SQL, HTML/CSS",
    },
    {
      id: "skills-2",
      category: "Frameworks/Libraries",
      skills: "React, Next.js, Node.js, Express, TailwindCSS, KaTeX",
    },
    {
      id: "skills-3",
      category: "Tools/Databases",
      skills: "Git, Docker, Kubernetes, AWS, PostgreSQL, MongoDB, Redis",
    },
  ],
  customSections: [
    {
      id: "custom-1",
      title: "Positions of Responsibility",
      entries: [
        {
          id: "custom-1-e1",
          heading: "Placement Coordination Committee",
          subheading: "Core Team Member",
          date: "2024 -- Present",
          bullets: [
            "Coordinated campus recruitment drives and placement activities for 300+ students.",
            "Managed scheduling, communication, and logistics for visiting companies.",
          ],
        },
      ],
    },
  ],
  template: "jake",
}
