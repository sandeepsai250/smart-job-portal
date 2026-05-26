import { Job, CandidateProfile } from "./types";

export const DEFAULT_JOBS: Job[] = [
  {
    id: "job-1",
    title: "Lead Web Developer",
    company: "Arch & Pixel",
    location: "New York, NY (Hybrid)",
    salary: "$140,000 - $175,000",
    jobType: "Full-time",
    category: "Engineering",
    description: "We are seeking a Lead Web Developer to architect and construct our next-generation digital portfolio platforms. In this role, you will lead a small team of engineers focused on high-performance interactive layout engines, content delivery networks, and minimalist user interfaces.",
    requirements: [
      "5+ years of production experience in React, TypeScript, and TailwindCSS",
      "Proven architecture experience in Next.js or Vite-based single-page environments",
      "Extensive knowledge of state management, client performance tuning, and layout layout fidelity",
      "Strong understanding of Node.js backend integration and basic GraphQL APIs",
      "Excellent mentorship, communication, and visual taste"
    ],
    niceToHave: [
      "Familiarity with motion design libraries (like Framer Motion/motion)",
      "Open-source contributions or active technical developer writing",
      "Experience with WebGL or Canvas rendering logic"
    ],
    aboutCompany: "Arch & Pixel is a modern Swiss-design-inspired digital product house. We value simplicity, pristine typography, code craftsmanship, and speed.",
    postedDate: "2026-05-20",
    applicantsCount: 14
  },
  {
    id: "job-2",
    title: "Senior Product Designer",
    company: "Mono Studio",
    location: "Remote (Global)",
    salary: "$120,000 - $145,000",
    jobType: "Full-time",
    category: "Design",
    description: "Mono Studio is looking for a Senior Product Designer with an extreme focus on simplicity, space, and functionality. You will take ownership of the design language for our developer tooling ecosystem, drafting high-fidelity layouts, core typography scales, and motion prototypes.",
    requirements: [
      "4+ years designing high-grade Web, Desktop, or SaaS products",
      "Masters-level layout capability using Figma, typography spacing, and wireframing grids",
      "Understanding of HTML/CSS standards, and the ability to read React code to consult with engineers",
      "Strong portfolio demonstrating grid systems, high-contrast layouts, and typographic hierarchies"
    ],
    niceToHave: [
      "Basic coding experience in TailwindCSS or React",
      "Experience executing design research or qualitative user validation on complex tools",
      "Familiarity with automated handoff files and Design System tokens"
    ],
    aboutCompany: "Mono Studio crafts developer workflows, documentation platforms, and visual tools. We build the infrastructure of simplicity.",
    postedDate: "2026-05-24",
    applicantsCount: 8
  },
  {
    id: "job-3",
    title: "Technical Product Manager",
    company: "Kinetix AI",
    location: "San Francisco, CA (On-site)",
    salary: "$150,000 - $185,000",
    jobType: "Full-time",
    category: "Product",
    description: "Kinetix is seeking a technical PM to drive the development of our automated API proxy systems and smart agentic layers. In this function, you will serve as the bridge between model-ops engineers, enterprise customers, and core interface teams.",
    requirements: [
      "3+ years managing deep-tech software products, APIs, or SaaS integrations",
      "Background as an engineering individual contributor or extreme comfort with technical API documentation",
      "Knowledge of LLM architectures, prompt fine-tuning, vector databases, and REST standards",
      "Exceptional data-backed prioritization, feature scoping, and writing skills"
    ],
    niceToHave: [
      "Degree in Computer Science or equivalent technical training",
      "Previous experience at an early-to-mid-scale startup",
      "Familiarity with Google Cloud Platform, Firebase, or AWS infrastructure"
    ],
    aboutCompany: "Kinetix builds agentic enterprise tooling and API infrastructures with minimal cognitive overhead.",
    postedDate: "2026-05-22",
    applicantsCount: 19
  },
  {
    id: "job-4",
    title: "Systems Engineer (Node / Rust)",
    company: "Zero Core Labs",
    location: "Austin, TX (Hybrid)",
    salary: "$135,000 - $160,000",
    jobType: "Contract / Remote",
    category: "Engineering",
    description: "Zero Core Labs is constructing a fast, lightweight real-time synchronizer. We want an intermediate or senior engineer skilled in Node.js server pipelines and Rust modules to optimize message passing structures, memory barriers, and network I/O buffers.",
    requirements: [
      "3+ years building high-concurrency server software",
      "Proficient in Node.js (TypeScript) or native Rust",
      "Familiar with asynchronous programming paradigms, socket connections, and database scaling",
      "Solid knowledge of Linux systems, Docker configurations, and Git pipelines"
    ],
    niceToHave: [
      "Experience with WebSockets or SSE streaming architectures",
      "Knowledge of database indexing and SQL query tuning in PostgreSQL",
      "Familiarity with WebAssembly compilation of native modules"
    ],
    aboutCompany: "Zero Core Labs is a research group and engineering lab building protocol specs and low-latency synchronizers.",
    postedDate: "2026-05-21",
    applicantsCount: 6
  }
];

export const SAMPLE_RESUMES: Record<string, { label: string; profile: CandidateProfile }> = {
  developer: {
    label: "Software Developer Custom",
    profile: {
      name: "Alex Mercer",
      email: "alex.mercer@dev.io",
      phone: "+1 (512) 555-0142",
      website: "https://mercer.codes",
      skills: ["React", "TypeScript", "TailwindCSS", "Next.js", "Node.js", "Express", "Vite", "Git", "REST APIs", "PostgreSQL"],
      resumeText: `ALEX MERCER
Web Developer & Interface Engineer
Austin, TX | alex.mercer@dev.io | https://mercer.codes

PROFESSIONAL SUMMARY:
Diligent Front-End and Full-Stack Software Engineer with 4+ years of experience crafting high-performance, accessible, and typographically rich React applications. Passionate about minimalism in code and interface design. Proven track record leading UI projects, speeding up bundle weights, and scaling Node.js servers.

KEY SKILLS:
- Languages: JavaScript (ES6+), TypeScript, SQL, HTML5, CSS3/Tailwind
- Frameworks/Libraries: React 18/19, Next.js, Express, Vite, Redux Toolkit, Framer Motion
- Tools & Databases: Git, GitHub, Docker, PostgreSQL, Redis, Postman, Jest

EXPERIENCE:
Front-End Engineer, Shift Tech | 2024 – Present
- Re-architected company client onboarding dashboard into modular React + Tailwind, improving Web Vitals scores by 35% and reducing bundle sizes by 40kb.
- Collaborated with product designers to implement an elegant, strict typography scale and fluid layout structures.
- Integrated multiple third-party API proxies securely behind an Express middleware gateway.
- Mentored 2 junior front-end interns in clean TypeScript types, static checking, and CSS modules.

Software Engineer, PixelCraft | 2022 – 2024
- Supported development of an interactive visual design dashboard using canvas libraries.
- Implemented and polished responsive layouts for high-traffic public landing screens, securing complete mobile accessibility.
- Wrote unit and integration tests using Jest and React Testing Library, boosting coverage to 82%.

EDUCATION:
Bachelor of Science in Computer Science, University of Texas at Austin | Graduated 2022`,
      updatedAt: "2026-05-25"
    }
  },
  pm: {
    label: "Product Manager Custom",
    profile: {
      name: "Elena Rostova",
      email: "elena.r@productlabs.com",
      phone: "+1 (415) 555-1090",
      skills: ["Product Strategy", "API Design", "Agile Roadmap", "Feature Prioritization", "Market Research", "SQL", "Technical Writing"],
      resumeText: `ELENA ROSTOVA
Technical Product Manager
San Francisco, CA | elena.r@productlabs.com | linkedin/in/elena-rostova

SUMMARY:
Results-driven, technical Product Manager with over 3 years of experience leading cross-functional teams to launch Developer Platforms, public API endpoints, and smart orchestration software. Former software engineer who thrives in deeply technical product development, stakeholder coordination, and high-fidelity roadmap articulation.

AREAS OF COMPETENCE:
- Product Definition, PRD Writing, Scoping
- Analytics & Tracking architectures
- API contracts, JSON standards, REST, webhooks
- Agile team leadership, JIRA, sprint structures, release tags

WORK EXPERIENCE:
Product Owner, CloudGrid Inc. | 2023 – Present
- Devised and launched a developer-facing webhook alerts platform, attracting 4,000+ developer accounts within the first quarter.
- Coordinated a team of 6 engineers and 1 UX designer to build developer documentation and sandbox consoles.
- Analyzed enterprise usage metrics to prioritize a high-demand integrations list, decreasing user integration drop-offs by 22%.

Associate Product Manager, DataCore | 2022 – 2023
- Gathered requirements and drafted detailed technical PRDs for database migration assistants.
- Formulated KPI metrics dashboards in SQL, capturing database throughput, transaction metrics, and client adoption.

EDUCATION:
B.S. in Management Information Systems, San Jose State University | 2021`,
      updatedAt: "2026-05-25"
    }
  },
  designer: {
    label: "Product Designer Custom",
    profile: {
      name: "Marcus Vance",
      email: "marcus@vancedesign.co",
      phone: "+1 (212) 555-8833",
      skills: ["Figma", "Design Systems", "Typography", "Layout Design", "Responsive Web", "Wireframing", "CSS/HTML", "Prototyping"],
      resumeText: `MARCUS VANCE
Senior Visual & Product Designer
New York, NY | marcus@vancedesign.co | https://vancedesign.co

PROFESSIONAL EXPERIENCE OVERVIEW:
Typographic designer and product UI Specialist with 6+ years of expertise. Specializes in building highly structured design layouts, digital brand frameworks, bento grids, and responsive desktop layout architectures. Believes that visually beautiful interfaces are born from constraint, negative space, and typographic grid fidelity.

TECHNICAL MATURITY:
- Interfaces: Figma expert, Adobe CC (Illustrator, Photoshop, InDesign)
- Design Frameworks: Mobile-first grids, Swiss typography scales, variable font systems
- Handoff Specs: High-fidelity layout code coordinates, Tailwind styles matching

CAREER ACCOMPLISHMENTS:
Lead Designer, Kraft Brand Systems | 2023 – Present
- Architected the comprehensive design system applied to 4 distinct business micro-sites, cutting down designer-to-developer draft iteration times by 50%.
- Styled high-contrast minimalism dashboards for asset management systems.
- Created micro-interaction transitions and prototype state paths in Figma, establishing flawless communication coordinates with engineering.

Product Designer, Loom Agency | 2021 – 2023
- Drafted elegant visual identities and responsive websites for high-growth tech startups.
- Refined typography structures for user content, enhancing average reading times by 18%.

ACADEMIC WORK:
B.F.A. in Graphic Design & Communication, Rhode Island School of Design (RISD) | 2020`,
      updatedAt: "2026-05-25"
    }
  }
};
