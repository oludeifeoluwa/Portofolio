import { Project } from '../types';

export const FEATURED_PROJECTS: Project[] = [
  {
    title: 'WorkNest',
    slug: 'worknest',
    tagline: 'A team workspace where a task is only done once there is proof attached and someone has reviewed it.',
    category: 'Product Design · Full Stack · AI · Firebase',
    year: '2026',
    role: 'Lead Product Designer & Full-Stack Engineer',
    technologies: ['React', 'TypeScript', 'Vite', 'Firebase', '@google/genai', 'Express', 'Tailwind CSS', 'Electron'],
    featured: true,
    status: 'LIVE',
    heroImage: '/assets/worknest-screen.png',
    liveUrl: 'https://work-nest-nu.vercel.app/',
    githubUrl: 'https://github.com/oludeifeoluwa/worknest',
    overview: `WorkNest is a project-centric digital workspace built around an outcome-based productivity philosophy. Unlike generic chat apps or flat kanban boards, WorkNest organizes collaboration around verified deliverables: Goal → Deliverable → Task → Assignment → Execution → Evidence → Review → Completion.`,
    problem: `Distributed teams often suffer from context switching and unclear task ownership. Fragmented tools make it difficult to verify whether a task was actually executed correctly or just marked as complete without evidence.`,
    context: `Designed and engineered as a full-stack digital workspace with WebRTC real-time audio/video calls, contextual sidebars, custom plugin ecosystem, and Google Gemini AI assistance.`,
    myRoleDetails: `Architected the full system from user flow design and frontend state management down to Firebase Firestore security rules, WebRTC streaming hooks, Express backend API server, and Gemini AI integration.`,
    approach: [
      'Deconstructed organizational productivity into explicit accountability stages.',
      'Designed a contextual navigation rail and dynamic sidebars that adapt to active project view.',
      'Implemented real-time data sync using Firebase Firestore and Auth.',
      'Integrated Gemini API for project summarization, automated task breakdown, and workspace search.',
      'Built a desktop wrapper using Electron for cross-platform offline capability.',
    ],
    workflowSteps: [
      { step: '01', label: 'GOAL', description: 'Define top-level organizational milestone and vision.' },
      { step: '02', label: 'DELIVERABLE', description: 'Break down goals into concrete sub-deliverables with clear metrics.' },
      { step: '03', label: 'TASKS', description: 'Generate atomic tasks required to complete each deliverable.' },
      { step: '04', label: 'ASSIGNMENTS', description: 'Assign tasks to team members with explicit ownership.' },
      { step: '05', label: 'EXECUTION', description: 'Execute work with integrated workspace tools and real-time chat.' },
      { step: '06', label: 'EVIDENCE', description: 'Attach output files, code links, or media proof of completion.' },
      { step: '07', label: 'REVIEW', description: 'Peer or manager verification step to approve or request revision.' },
      { step: '08', label: 'COMPLETION', description: 'Mark deliverable done with full audit trail and progress charting.' },
    ],
    designDecisions: [
      'Dark-mode native contextual UI to reduce fatigue during extended work sessions.',
      'Integrated progress ring visualizations (DeliverablesProgressChart) to display status at a glance.',
      'Plugin marketplace interface allowing dynamic feature extensions without core code bloat.',
    ],
    engineeringDetails: [
      'State management built with custom React hooks synchronized to Firestore listeners.',
      'Express backend server handling API endpoints and proxying Gemini AI Studio requests securely.',
      'WebRTC peer connections for audio calls, with a live voice waveform.',
    ],
    architectureDiagram: `USER / ELECTRON APP
   ↓
REACT CLIENT (TypeScript + Tailwind)
   ↓
EXPRESS NODE SERVER (Vite SSR / API)
 ↙            ↓             ↘
FIREBASE DB   GEMINI AI API   WEBRTC CALLS`,
    challenges: [
      {
        problem: 'Maintaining smooth real-time data synchronization across multi-user project spaces without excessive re-renders.',
        resolution: 'Structured Firestore document listeners with fine-grained subscription hooks and optimized React state selectors.',
      },
      {
        problem: 'Ensuring desktop builds (Electron) share identical UI logic with web builds without code duplication.',
        resolution: 'Configured Vite and Electron builder scripts sharing the same React core codebase.',
      },
    ],
    solutionSummary: `WorkNest delivers a unified platform where teams manage goals, execute tasks with proof of work, communicate via audio/video, and leverage AI—all within a single responsive workspace.`,
    lessonsLearned: [
      'Productivity tools succeed when they reduce friction rather than imposing overhead.',
      'Decoupling AI requests through a dedicated backend proxy prevents credential exposure and enables fine-grained rate limiting.',
    ],
  },
  {
    title: 'CampusPay',
    slug: 'campuspay',
    tagline: 'A campus wallet for paying fees, merchants and friends, with QR codes for paying at the counter.',
    category: 'Product Design · Full Stack · API Architecture · Wallet',
    year: '2026',
    role: 'Frontend & API Integration Engineer',
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Three.js', 'QRCode'],
    featured: true,
    status: 'LIVE',
    heroImage: '/assets/campuspay-screen.png',
    liveUrl: 'https://campuspay-roan.vercel.app/',
    githubUrl: 'https://github.com/oludeifeoluwa/wallet_frontend',
    overview: `CampusPay is a digital wallet platform engineered specifically for university ecosystems. It addresses the payment friction experienced by students paying tuition, library fees, cafeteria merchants, and peer-to-peer transfers on campus.`,
    problem: `Existing payment channels in educational institutions are slow, fragmented, and often lack real-time verification for daily campus purchases and school fee receipts.`,
    context: `Built with a microservices-aligned architecture including explicit API mapping for Student Wallets, Campus Merchants, School Admins, and Super Administrators.`,
    myRoleDetails: `Designed and built the responsive frontend wallet interfaces, QR payment modal systems, transaction history views, export utility (CSV statement generator), and administrative dashboard routes.`,
    approach: [
      'Mapped real API requirements across admin, school, wallet, and transaction domains (documented in API_MAP.md).',
      'Created an intuitive wallet dashboard displaying balance toggle, quick actions, and transaction feed.',
      'Integrated dynamic QR Code generation for instant student-to-merchant scan-and-pay workflows.',
      'Built multi-role interface components for Students, School Admins, and System Administrators.',
    ],
    designDecisions: [
      'High contrast card interfaces displaying balance visibility toggles and transaction tags.',
      'Mobile-first QR modal layout allowing fast scanning at campus checkout counters.',
      'Clear transaction state indicators (Pending, Approved, Refunded, Failed) for user transparency.',
    ],
    engineeringDetails: [
      'Modular API layer (`adminApi.ts`, `schoolApi.ts`, `transactionApi.ts`, `walletApi.ts`) abstraction.',
      'Interactive 3D wallet card visuals powered by Three.js & Framer Motion.',
      'Client-side CSV exporter enabling students to download verified financial statements.',
    ],
    architectureDiagram: `STUDENT MOBILE / WEB
   ↓
REACT ROUTER SPA (Vite + TS)
   ↓
API CLIENT (adminApi / walletApi / transactionApi)
   ↓
CAMPUSPAY BACKEND GATEWAY
 ↙        ↓         ↘
AUTH    WALLET DB    PAYMENT LOGS`,
    challenges: [
      {
        problem: 'Handling multiple user roles (Student, Merchant, School Admin, Super Admin) clean routing within a single application codebase.',
        resolution: 'Created isolated dashboard routes with explicit role guards and modular layouts for each persona.',
      },
    ],
    solutionSummary: `CampusPay provides students and institutional administrators with a reliable digital wallet interface for fast, verified campus payments.`,
    lessonsLearned: [
      'Financial UI demands clear confirmation modals, immediate error feedback, and accessible transaction trails.',
      'Designing clean API mapping contracts beforehand makes frontend integration smooth and predictable.',
    ],
  },
  {
    title: 'Dwell & Decor',
    slug: 'dwell-and-decor',
    tagline: 'A room decor shop for students, with an AI advisor that recommends pieces from the catalogue.',
    category: 'Product Design · Full Stack · AI Integration · E-Commerce',
    year: '2026',
    role: 'Full-Stack Developer & UX Designer',
    technologies: ['React', 'TypeScript', 'Vite', 'Firebase', '@google/genai', 'Express', 'jsPDF', 'Tailwind CSS'],
    featured: true,
    status: 'LIVE',
    heroImage: '/assets/dwell-decor-screen.png',
    liveUrl: 'https://dwellanddecor.vercel.app/',
    githubUrl: 'https://github.com/oludeifeoluwa/Dwellanddecor-',
    overview: `Dwell & Decor is a student-oriented e-commerce and room aesthetic planning platform. It combines product catalog browsing, filtering, wishlist/cart management, campus pickup options, and an AI-powered Room Decor Advisor.`,
    problem: `Students moving into hostels or apartments struggle to visualize furniture and lighting combinations that fit small spaces and limited budgets.`,
    context: `Developed with Firebase real-time data storage, Gemini AI API integration for space decoration recommendations, automated jsPDF receipt generation, and a simulated Paystack checkout pipeline.`,
    myRoleDetails: `Designed the visual interface, catalog search, room aesthetic categorizations, integrated the Gemini AI prompt advisor, and programmed client-side PDF receipt generation.`,
    approach: [
      'Curated product categories tailored for university room sizes (wall decor, lighting, organizer trolleys, aesthetic accessories).',
      'Engineered an AI Room Decor Advisor interface powered by Google Gemini API to analyze room style inputs and recommend matching products.',
      'Implemented cart management, campus delivery/pickup toggle, and simulated checkout flow.',
      'Built automated PDF receipt generation using jsPDF upon order submission.',
    ],
    designDecisions: [
      'Minimalist editorial layout emphasizing high-quality product photography and clear spatial metadata.',
      'Conversational AI advice panel integrated right into the shopping experience.',
    ],
    engineeringDetails: [
      'Integrated @google/genai SDK for processing student space dimensions and stylistic preferences.',
      'Firebase Firestore storage powering persistent cart states and wishlist collections.',
      'Simulated Paystack checkout trigger clearly labeled for development/testing environments.',
    ],
    architectureDiagram: `CLIENT APP (React + Vite)
   ↓
FIREBASE FIRESTORE & AUTH
   ↓
GEMINI AI (Decor Advisor) + jsPDF (Receipt Generation)`,
    challenges: [
      {
        problem: 'Ensuring AI decor recommendations correctly suggest available items in the product database.',
        resolution: 'Fed structured product catalogs into Gemini API prompt context to ground recommendations in real inventory.',
      },
    ],
    solutionSummary: `Dwell & Decor connects product discovery with AI-assisted interior planning, helping students furnish their living spaces with confidence.`,
    lessonsLearned: [
      'E-commerce experiences are vastly improved when AI acts as a contextual advisor rather than a generic chatbot.',
    ],
  },
  {
    title: 'ClearFlow',
    slug: 'clearflow',
    tagline: 'Graduation clearance without the paper form: offices approve online, and anyone can verify the certificate.',
    category: 'Full Stack · Workflow Systems · Security · Python',
    year: '2026',
    role: 'Full-Stack Engineer',
    technologies: ['Python', 'Flask', 'SQLAlchemy', 'PostgreSQL', 'JavaScript', 'HTML/CSS', 'QR Code', 'Pytest', 'Render'],
    featured: true,
    status: 'IN DEVELOPMENT',
    heroImage: '/assets/clearflow-screen.png',
    githubUrl: 'https://github.com/oludeifeoluwa/clearflow-student-clearance',
    overview: `ClearFlow (MTU e-Clearance) moves graduation clearance at Mountain Top University online. Students apply once and upload their documents. The Library, Bursary, Head of Department and every other office approve or reject in stages, and a QR-sealed certificate is issued once every mandatory office has signed off.`,
    problem: `Final-year students had to carry a paper clearance form from office to office, queueing for each signature. Nobody could see where an application was stuck, rejected documents meant starting the walk again, and a printed certificate was easy to forge.`,
    context: `Built as a Flask + SQLAlchemy web application that runs on SQLite locally and on PostgreSQL or MySQL in production through a single environment variable. It ships with a Render Blueprint (gunicorn web service plus a Postgres database) and a 20-test pytest suite.`,
    myRoleDetails: `Designed and built the whole system: the data model, student application wizard, staged routing engine, officer and admin consoles, notification service, certificate sealing and public verification, security hardening, and the deployment setup.`,
    approach: [
      'Verified self-registration against institutional records, with sign-in by matric number or email.',
      'Built a multi-step application wizard: form, document upload, review, declaration, then a tracked reference number.',
      'Routed each request through offices in stages, scoped to the right department or faculty.',
      'Gave officers a split-view workspace to approve, reject with a reason, or request a document re-upload.',
      'Built an admin console for users, offices, clearance periods, required documents, workflow rules, reports and CSV export.',
    ],
    workflowSteps: [
      { step: '01', label: 'REGISTER', description: 'Student activates an account verified against registry records.' },
      { step: '02', label: 'APPLY', description: 'Fill the clearance form and upload receipts and slips.' },
      { step: '03', label: 'ROUTE', description: 'Request moves through offices in configured stages.' },
      { step: '04', label: 'DECIDE', description: 'Each office approves, rejects with a reason, or asks for a re-upload.' },
      { step: '05', label: 'RESUBMIT', description: 'Student fixes rejected items without restarting the whole process.' },
      { step: '06', label: 'CERTIFY', description: 'Certificate issued with a unique number, verification code and QR seal.' },
      { step: '07', label: 'VERIFY', description: 'Anyone can check a certificate publicly by seal hash or number and code.' },
    ],
    designDecisions: [
      'Student dashboard built around a progress ring and an office-by-office checklist, so status is clear at a glance.',
      'Split-view officer workspace keeps the request details and the uploaded documents side by side.',
      'Officers see items past the turnaround SLA, which the admin sets per academic session.',
    ],
    engineeringDetails: [
      'Certificates carry an HMAC-SHA256 seal and QR code, with admin revoke and reinstate.',
      'Passwords hashed with scrypt; accounts lock for 15 minutes after 5 failed sign-ins; CSRF tokens on every POST.',
      'Uploads checked by extension and file signature, given random names, and served only after an authorisation check.',
      'Role-based and record-based access control, so officers only see their own office, department or faculty.',
      'Recorded decisions are immutable, and every approval, upload, login and admin change goes to an audit log.',
    ],
    architectureDiagram: `STUDENT / OFFICER / ADMIN (Browser)
   ↓
FLASK APP (Blueprints: auth · student · officer · admin)
   ↓
SERVICES (routing · decisions · notifications · certificates)
 ↙             ↓              ↘
SQLALCHEMY DB  EMAIL (SMTP)   QR + HMAC SEAL
(SQLite / Postgres / MySQL)`,
    challenges: [
      {
        problem: 'Making sure officers can only act on requests that belong to their office, department or faculty.',
        resolution: 'Combined role-based checks with record-based scoping on every query and route, and covered access control in the test suite.',
      },
      {
        problem: 'Stopping forged or altered clearance certificates.',
        resolution: 'Sealed each certificate with an HMAC-SHA256 signature and QR code, verifiable on a public page and revocable by an admin.',
      },
      {
        problem: 'Keeping uploaded documents after redeploys on a free host.',
        resolution: 'Stored uploads in the database rather than on the ephemeral filesystem.',
      },
    ],
    solutionSummary: `ClearFlow turns the walk from office to office into one online application that every office processes in order, with a full audit trail and a certificate anyone can verify.`,
    lessonsLearned: [
      'In approval workflows, clear rejection reasons and easy resubmission matter as much as the happy path.',
      'Security for a records system is many small layers: hashing, CSRF, upload checks, scoped access and audit logs together.',
    ],
  },
];
