import type { CertificationItem, LevelConfig, OwnerProfile, ProjectItem, SkillItem } from "./types";

export const OWNER: OwnerProfile = {
  name: "Jayasurya",
  role: "Full-Stack Developer | AI Developer | Creative Technologist",
  tagline: "Building Intelligent Experiences Through Code, Creativity & Innovation.",
  vision:
    "To explore the intersection of Artificial Intelligence, Computer Science, Creative Technology and Theoretical Research — transforming ambitious ideas into meaningful technological innovations.",
  location: "Puducherry, India",
  email: "jayasurya28806@gmail.com",
  linkedin: "https://www.linkedin.com/in/jayasurya-m-a88401306/",
  portfolio: "https://jayasuryaa28.github.io/magicalportfolio/",
  qsilDoi: "https://doi.org/10.5281/zenodo.22996262"
};

export const LEVELS: LevelConfig[] = [
  {
    id: 0, start: 0.0, end: 0.08,
    label: "LEVEL 00 · HERO", title: "PUDUCHERRY 3D WORLD",
    mood: "(hi there!)",
    dialogue: "Welcome to JAYASURYA.EXE [MARIO x MINECRAFT 3D]! Scroll or use ← → + Space to jump!",
    skyHex: 0x38b6ff, fogHex: 0x5cc8ff, accentHex: 0x39ff88, accentCss: "#39FF88", theme: "city"
  },
  {
    id: 0.5, start: 0.08, end: 0.12,
    label: "VHS REWIND", title: "<< REWINDING MEMORY",
    mood: "(nostalgic)",
    dialogue: "Rewinding to the early foundations: precision, design & leadership...",
    skyHex: 0x241654, fogHex: 0x3c2280, accentHex: 0x00e5ff, accentCss: "#00E5FF", theme: "rewind"
  },
  {
    id: 1, start: 0.12, end: 0.22,
    label: "LEVEL 01 · ROOTS & LEADERSHIP", title: "PRECISION, DESIGN & CLUBS",
    mood: "(curious)",
    dialogue: "Typewriting Jr/Sr, HDFD Fashion Design, Science Club President & SIH Team Lead!",
    skyHex: 0x4cc9f0, fogHex: 0x72efdd, accentHex: 0xffc23d, accentCss: "#FFC23D", theme: "origin"
  },
  {
    id: 2, start: 0.22, end: 0.32,
    label: "LEVEL 02 · THE ACADEMY", title: "RGCET · B.TECH CSE",
    mood: "(studious)",
    dialogue: "B.Tech CSE at Rajiv Gandhi College of Engg & Tech + NPTEL Python for Data Science.",
    skyHex: 0x4895ef, fogHex: 0x4cc9f0, accentHex: 0xffc23d, accentCss: "#FFC23D", theme: "campus"
  },
  {
    id: 3, start: 0.32, end: 0.43,
    label: "LEVEL 03 · THE 3D LAB", title: "AI, THREE.JS & VISION",
    mood: "(inspired)",
    dialogue: "My Vision: Merging AI, Computer Science, Creative Tech & Theoretical Research.",
    skyHex: 0x3a0ca3, fogHex: 0x7209b7, accentHex: 0x00e5ff, accentCss: "#00E5FF", theme: "lab"
  },
  {
    id: 4, start: 0.43, end: 0.53,
    label: "LEVEL 04 · BOSS STAGE", title: "DEBUGGING THE IMPOSSIBLE",
    mood: "(determined)",
    dialogue: "Every bug & GPU bottleneck is just a Bowser boss fight before leveling up!",
    skyHex: 0x590d22, fogHex: 0x800f2f, accentHex: 0xff4d6d, accentCss: "#FF4D6D", theme: "gameover"
  },
  {
    id: 5, start: 0.53, end: 0.68,
    label: "LEVEL 05 · ARCADE STREET", title: "10 PROJECTS & INNOVATIONS",
    mood: "(proud)",
    dialogue: "Click any project cartridge below to inspect features, tech stack & vision!",
    skyHex: 0xf77f00, fogHex: 0xfcbf49, accentHex: 0xffc23d, accentCss: "#FFC23D", theme: "projects"
  },
  {
    id: 6, start: 0.68, end: 0.80,
    label: "LEVEL 06 · QSIL RESEARCH", title: "QUANTUM SPACETIME INTERLOCK LAW",
    mood: "(focused)",
    dialogue: "3D Spacetime Wormhole Manifold — exploring stress-energy & quantum fields.",
    skyHex: 0x10002b, fogHex: 0x3c096c, accentHex: 0xb86bff, accentCss: "#B86BFF", theme: "qsil"
  },
  {
    id: 7, start: 0.80, end: 0.90,
    label: "LEVEL 07 · TROPHY ROOM", title: "SERVICES & 7 CERTIFICATIONS",
    mood: "(ready)",
    dialogue: "Full-Stack, AI Apps, 3D Web, Mobile & 7 verified certifications + publications.",
    skyHex: 0x0077b6, fogHex: 0x00b4d8, accentHex: 0x39ff88, accentCss: "#39FF88", theme: "certs"
  },
  {
    id: 8, start: 0.90, end: 1.01,
    label: "LEVEL 08 · GOAL FLAG!", title: "YOUR TURN · PRESS START",
    mood: "(grateful)",
    dialogue: "Reached the Goal Flagpole! Select a quest and let's build the next level together.",
    skyHex: 0x4cc9f0, fogHex: 0xf72585, accentHex: 0xffc23d, accentCss: "#FFC23D", theme: "finale"
  }
];

export const SKILLS: SkillItem[] = [
  { name: "HTML/CSS", at: 0.13, worldX: 16 },
  { name: "PYTHON", at: 0.23, worldX: 28 },
  { name: "JAVASCRIPT", at: 0.28, worldX: 34 },
  { name: "TYPESCRIPT", at: 0.34, worldX: 41 },
  { name: "REACT.JS", at: 0.38, worldX: 46 },
  { name: "NODE.JS", at: 0.45, worldX: 54 },
  { name: "FASTAPI", at: 0.54, worldX: 65 },
  { name: "AI & ML", at: 0.58, worldX: 70 },
  { name: "THREE.JS", at: 0.62, worldX: 75 },
  { name: "REACT NATIVE", at: 0.66, worldX: 80 },
  { name: "CLOUD GPU", at: 0.72, worldX: 87 },
  { name: "UI/UX", at: 0.82, worldX: 99 }
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "curly-call", num: "01", name: "CURLY CALL AI", group: "AI",
    category: "Artificial Intelligence | Voice AI | Mobile Development",
    desc: "A personal AI voice assistant designed to intelligently handle incoming phone calls, communicate naturally with callers, understand conversations, and provide call summaries.",
    features: ["Natural caller conversation", "Real-time speech understanding", "Automated call summaries"],
    tech: ["JavaScript", "TypeScript", "React Native", "AI", "Speech Processing"],
    vision: "Bringing intelligent personal communication to smartphones."
  },
  {
    id: "cinegen-ai", num: "02", name: "CINEGEN AI", group: "AI",
    category: "Artificial Intelligence | Video & Audio Processing",
    desc: "An AI-powered video and audio restoration platform designed to improve degraded video quality and audio clarity using advanced AI processing.",
    features: ["Video restoration & audio enhancement", "Audio-video synchronization", "720p, 1080p, 1440p & 4K targets", "Cloud GPU processing architecture"],
    tech: ["JavaScript", "TypeScript", "AI", "Python", "Cloud GPU"]
  },
  {
    id: "curly-cuisine", num: "03", name: "CURLY CUISINE", group: "WEB",
    category: "Full-Stack Development | Smart Restaurant Technology",
    desc: "A modern multi-cuisine restaurant platform featuring QR-based table menus, restaurant administration, multilingual support and an AI food assistant.",
    features: ["QR-based digital menu", "Table and dish management", "AI food assistant", "Tamil, English & French support"],
    tech: ["Full-Stack", "AI Assistant", "QR Menu", "Multilingual"]
  },
  {
    id: "payanam", num: "04", name: "PAYANAM", group: "MOBILE",
    category: "Travel Technology | Android Application",
    desc: "A travel-focused application concept designed to simplify bus and train journey planning with a modern mobile experience.",
    features: ["Bus & train journey planning", "Clean mobile UX"],
    tech: ["Android", "FastAPI", "Python"]
  },
  {
    id: "worigen", num: "05", name: "WORIGEN", group: "3D",
    category: "Creative Technology | 3D Web Development",
    desc: "An immersive, interactive web experience exploring advanced 3D environments and modern web technologies.",
    features: ["Interactive 3D environments", "Real-time WebGL rendering"],
    tech: ["Three.js", "JavaScript", "WebGL"]
  },
  {
    id: "yal-isai", num: "06", name: "YĀL ISAI", group: "WEB",
    category: "Music Technology | Application Development",
    desc: "A music application project focused on creating a modern digital music experience.",
    features: ["Digital music playback", "Modern audio experience"],
    tech: ["Node.js", "JavaScript"]
  },
  {
    id: "flynet", num: "07", name: "FLYNET", group: "EXP",
    category: "Networking | Experimental Technology",
    desc: "An experimental local mesh networking project exploring device-to-device communication and decentralized connectivity.",
    features: ["Device-to-device mesh", "Decentralized local connectivity"],
    tech: ["Mesh Networking", "P2P", "Experimental"]
  },
  {
    id: "devdoctor-ai", num: "08", name: "DEVDOCTOR AI", group: "AI",
    category: "Artificial Intelligence | Developer Tools",
    desc: "An AI-powered developer assistant designed to help developers analyze code, identify programming issues and improve development workflows.",
    features: ["Automated code analysis", "Bug & issue detection", "Workflow optimization"],
    tech: ["React", "Vite", "FastAPI", "Gemini API"]
  },
  {
    id: "magical-portfolio", num: "09", name: "MAGICAL PORTFOLIO", group: "3D",
    category: "Creative Web Development | Personal Branding",
    desc: "An interactive personal portfolio exploring unique visual storytelling, creative web design and modern development techniques.",
    features: ["Visual storytelling", "Interactive creative web design"],
    tech: ["Creative Web", "JavaScript", "Interactive UI"],
    link: "https://jayasuryaa28.github.io/magicalportfolio/"
  },
  {
    id: "the-last-tree", num: "10", name: "THE LAST TREE", group: "AI",
    category: "AI Storytelling | Creative Media",
    desc: "An AI-assisted storytelling project focused on original characters, emotional narratives and episodic visual content.",
    features: ["Original characters", "Emotional episodic narratives", "AI-assisted visual media"],
    tech: ["AI Storytelling", "Creative Media"]
  }
];

export const CERTIFICATIONS: CertificationItem[] = [
  { num: "01", title: "English Typewriting – Junior", desc: "Foundational English typing skills and accuracy." },
  { num: "02", title: "English Typewriting – Senior", desc: "Advanced English typing proficiency and speed." },
  { num: "03", title: "HDFD Course", desc: "Higher Diploma in Fashion Designing — creative & design fundamentals." },
  { num: "04", title: "NPTEL – Python for Data Science", desc: "Python programming and data science fundamentals." },
  { num: "05", title: "Hackathon – Team Leader", desc: "Led Quantum Coders team in Smart India Hackathon (SIH)." },
  { num: "06", title: "College Science Club – President", desc: "Student leadership, scientific activities & initiatives." },
  { num: "07", title: "Research Publication – QSIL", desc: "Published 'Quantum Spacetime Interlock Law' (Zenodo DOI)." }
];

export const SERVICES: string[] = [
  "Full-Stack Web Development",
  "AI-Powered Application Development",
  "Creative Website Design",
  "Interactive 3D Experiences",
  "Mobile Application Development"
];
