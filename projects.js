/*
 * Project facts are drawn from Maximilian Fona's resume and existing portfolio.
 * Any standalone demos shown alongside these case studies are illustrative.
 * They are not screenshots of the original applications or production services.
 */
window.PORTFOLIO_PROJECTS = [
  {
    id: 'flask',
    casePath: 'case-studies/flask/',
    demoHref: '#lab',
    category: 'systems',
    index: '01',
    title: 'Dockerized Flask microservices',
    shortTitle: 'Flask services',
    context: 'CSE 380 · Michigan State',
    summary: 'A containerized application with separate services for users, documents, full-text search, and logging.',
    tags: ['Python', 'Flask', 'Docker', 'REST APIs', 'JWT'],
    role: 'Student developer',
    bullets: [
      'Containerized Flask services and connected them through Docker networking.',
      'Implemented JWT authentication and REST communication between services.',
      'Exposed REST endpoints for user management, document handling, and full-text search.',
      'Added a dedicated logging service to keep a record of application requests.'
    ],
    takeaway: 'A look at how service boundaries, authentication, and containers fit into one application.',
    previewLabel: 'Interactive architecture study',
    accent: 'blue'
  },
  {
    id: 'manoo',
    casePath: 'case-studies/manoo/',
    category: 'web',
    index: '02',
    title: 'Manoo rental marketplace',
    shortTitle: 'Manoo',
    context: 'Technical internship · Team project',
    summary: 'A rental marketplace that connects neighbors through item listings, payments, and local pickup hubs.',
    tags: ['React', 'JavaScript', 'UI/UX', 'Gamification'],
    role: 'Technical Intern',
    bullets: [
      'Built marketplace features with the team, including listings, in-app payments, and hub pickup and dropoff.',
      'Implemented XP, levels, streaks, achievements, and leaderboards.',
      'Refined the component design system, branding, and interactive features using stakeholder feedback.',
      'Contributed to carbon footprint tracking that measures and visualizes users’ environmental impact.'
    ],
    takeaway: 'Product work that brings interface design, application logic, and team feedback together.',
    previewLabel: 'Marketplace interface study',
    accent: 'mint'
  },
  {
    "id": "fieldcast",
    "casePath": "case-studies/fieldcast/",
    "demoHref": "#fieldcast-demo",
    "category": "web",
    "index": "03",
    "title": "Fieldcast Weather Atlas",
    "shortTitle": "Fieldcast",
    "context": "Web development coursework",
    "summary": "A responsive weather dashboard with city search, five-day forecasts, and country context.",
    "tags": [
      "JavaScript",
      "REST APIs",
      "Responsive design"
    ],
    "role": "Developer",
    "bullets": [
      "Combined Open-Meteo city search and forecasts with country data from the World Bank API.",
      "Added keyboard-driven city search, labels to distinguish cities with the same name, and Celsius and Fahrenheit views."
    ],
    "takeaway": "A small interface for turning a city name into useful weather and location context.",
    "previewLabel": "Weather dashboard",
    "accent": "blue",
    "repo": "https://github.com/maxfona20/field-cast-lab11.5",
    "artLines": [
      "CITY SEARCH",
      "5-DAY FORECAST",
      "COUNTRY CONTEXT"
    ]
  },
  {
    "id": "arm64",
    "demoHref": "#arm64-demo",
    "category": "systems",
    "index": "04",
    "title": "ARM64 image processing and puzzles",
    "shortTitle": "ARM64 programs",
    "context": "CSE 320 · Michigan State",
    "summary": "Assembly routines behind image transformations and an interactive grid puzzle.",
    "tags": [
      "ARM64 assembly",
      "C",
      "Linux"
    ],
    "role": "Student developer",
    "bullets": [
      "Used ARM64 assembly and C interfaces for image allocation, pixel access, grayscale, and 8-by-8 pixelation.",
      "Built programs on Linux and checked generated PNGs.",
      "Tested an assembly-backed grid puzzle for board rendering, cell validation, and win detection."
    ],
    "takeaway": "Practice with memory layout and with calling assembly routines from C.",
    "previewLabel": "Systems coursework",
    "accent": "mint",
    "artLines": [
      "C INTERFACE",
      "ARM64 ROUTINES",
      "PIXELS & GRID STATE"
    ]
  },
  {
    "id": "portfolio",
    "category": "web",
    "index": "05",
    "title": "Maxfona.me portfolio",
    "shortTitle": "Personal portfolio",
    "context": "Independent project · Public website",
    "summary": "A framework-free portfolio with shareable case studies, browser demos, and a public JSON project catalog.",
    "tags": [
      "HTML",
      "CSS",
      "JavaScript",
      "Canvas",
      "Netlify"
    ],
    "role": "Designer and developer",
    "bullets": [
      "Built a Canvas wireframe, custom light and dark themes, and a keyboard-friendly command menu.",
      "Organized searchable project cards and shareable case studies alongside interactive, accessible technical demos.",
      "Published a standalone version with the résumé embedded and a read-only JSON catalog separate from the live weather API."
    ],
    "takeaway": "A portfolio that shows the interaction and systems work instead of only listing it.",
    "previewLabel": "Project and systems portfolio",
    "accent": "mint",
    "repo": "https://github.com/maxfona20/portfolio-site",
    "artLines": [
      "EXPLORATION / PROJECTS",
      "TECHNICAL / LIVE DEMOS",
      "PUBLIC JSON CATALOG"
    ]
  },
  {
    id: 'venmo',
    demoHref: '#wallet-demo',
    category: 'mobile',
    index: '06',
    title: 'Mock Venmo app',
    shortTitle: 'Mock Venmo',
    context: 'Independent project · iOS prototype',
    summary: 'A SwiftUI interface prototype with simulated payment flows, transaction history, and user profiles.',
    tags: ['Swift', 'SwiftUI', 'State management', 'Accessibility'],
    role: 'Designer and developer',
    bullets: [
      'Recreated payment transfer flows, transaction history, and profile screens with clear navigation.',
      'Built custom components and animations with attention to visual hierarchy and responsive layouts.',
      'Practiced state management, accessibility, and user flow design.',
      'Kept payments simulated as part of a front-end learning project.'
    ],
    takeaway: 'An interface study focused on making state changes and common actions easy to follow.',
    previewLabel: 'Payment flow interface study',
    accent: 'lilac'
  },
  {
    "id": "learning",
    "category": "web",
    "index": "07",
    "title": "Google Study learning dashboard",
    "shortTitle": "Learning dashboard",
    "context": "Web development coursework · Independent prototype",
    "summary": "A Bootstrap classroom prototype with six learning activities, responsive navigation, and topic filters.",
    "tags": [
      "Bootstrap",
      "JavaScript",
      "Local storage"
    ],
    "role": "Developer",
    "bullets": [
      "Built six learning activities and added filters to make them easier to find.",
      "Used browser local storage to retain saved sessions and completion progress between visits."
    ],
    "takeaway": "An independent classroom concept, not a Google product or affiliation.",
    "previewLabel": "Learning dashboard concept",
    "accent": "lilac",
    "repo": "https://github.com/maxfona20/framework-challenge",
    "artLines": [
      "LEARNING ACTIVITIES",
      "TOPIC FILTERS",
      "SAVED PROGRESS"
    ]
  },
  {
    id: 'ai',
    category: 'creative',
    index: '08',
    title: 'AI media, from script to screen',
    shortTitle: 'AI Media',
    context: 'Independent project · Founder and manager',
    summary: 'An Instagram account I grew to more than 40,000 followers, managing the content from the first script through publishing.',
    tags: ['Leonardo AI', 'Hedra', 'ElevenLabs', 'Kling AI', 'CapCut'],
    role: 'Founder and content producer',
    bullets: [
      'Managed content strategy, production, publishing, and audience growth.',
      'Built an AI content workflow for a recurring short video series.',
      'Developed an AI news broadcast format with scripting, generated visuals and voice, and editing.',
      'Independently maintained the content calendar and publishing schedule.'
    ],
    takeaway: 'A creative project that combines new tools with the consistency needed to build an audience.',
    previewLabel: 'Content production workflow',
    accent: 'amber'
  }
];
