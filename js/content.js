// ---------------------------------------------------------------
//  All site copy lives here. Replace the [placeholders] with your
//  own words, links and projects — nothing else needs to change.
// ---------------------------------------------------------------
export const CONTENT = {
  person: {
    firstName: "Tumelo",
    lastName: "Mawayi",
    title: "Software Developer & Founder",
    role: "first-year student at WeThinkCode_",
    intro:
      "a software developer, and the founder of NexLink SolutionsZA, a tech start-up building websites, apps and cybersecurity solutions. New public projects are on the way, so follow my GitHub to see what ships next.",
    location: "Johannesburg, South Africa · WeThinkCode_ Student",
    email: "tumelomawayi@icloud.com",
    // Formspree form ID (the part after /f/ in your form's endpoint,
    // e.g. "xyzabcde"). Leave empty to fall back to opening an email.
    formspreeId: "",
    github: "https://github.com/MawayiTumelo",
    linkedin: "https://www.linkedin.com/in/tumelo-veli-mawayi-026383210",
    cvUrl: "cv.html",
  },

  // The thought bubble cycles through these lines.
  thoughts: [
    { label: "Long-term goal", value: "Growing NexLink SolutionsZA." },
    { label: "Currently", value: "Studying at WeThinkCode_." },
    { label: "Building", value: "Class Bridge." },
    { label: "Open to", value: "Internships & junior roles." },
    { label: "Ask me about", value: "Building websites." },
  ],

  // The 3D avatar. Colours are easy to tune to match you.
  avatar: {
    skin: "#7a4a32",
    hair: "#0a0a0a",
    eyebrow: "#141414",
    iris: "#4a3470",
    shirt: "#161618",
    screenGlow: "#ff8aa0",
  },

  toolkit: [
    { name: "HTML", short: "HTML", area: "The structure behind every page I build: clean, semantic markup that keeps content accessible and well organised." },
    { name: "CSS", short: "CSS", area: "Layouts, responsive design and transitions that make an interface feel polished on any screen size." },
    { name: "JavaScript", short: "JS", area: "Brings my web apps to life, from handling user input and application logic to working with data from APIs." },
    { name: "Python", short: "Py", area: "My core language at WeThinkCode_, where I use it to build problem-solving skills and strong programming fundamentals." },
    { name: "APIs", short: "API", area: "Connecting applications to data and services: sending and processing data, and building simple APIs on the back end." },
    { name: "GitHub", short: "GH", area: "Version control and collaboration. Where I track changes, manage my projects and share my work." },
    { name: "VS Code", short: "VS", area: "My everyday editor for writing, debugging and organising code across all of my projects." },
  ],

  // Projects. "status" shows as a badge. Leave live / repo / caseStudy
  // empty ("") until a link exists: the card shows "Coming soon" instead.
  projects: [
    {
      kicker: "School community platform",
      year: "2026",
      status: "In development",
      title: "Class Bridge",
      summary: "A platform that brings learners, parents, school transport drivers and the school together in one place, so everyone stays informed and connected around each learner's day.",
      context: "A NexLink SolutionsZA product",
      tags: ["HTML", "CSS", "JavaScript"],
      category: "fullstack",
      live: "",
      repo: "",
      caseStudy: "",
      hue: 230,
    },
    {
      kicker: "Coffee shop website",
      year: "2026",
      status: "In development",
      title: "Nescafé Shop",
      summary: "A website for a coffee shop that introduces the shop and what it offers, and helps customers find it with its address and location details.",
      context: "Practice project · Not affiliated with Nestlé or Nescafé",
      tags: ["HTML", "CSS", "JavaScript"],
      category: "interfaces",
      live: "",
      repo: "",
      caseStudy: "",
      hue: 18,
    },
  ],
  archiveCount: 0,

  journey: [
    {
      when: "2023 — Foundations",
      title: "Electrical Engineering · Vaal University of Technology",
      text: "Completed Electrical Engineering (NQF Level 4) through FSASEC at the Vaal University of Technology, gaining hands-on experience in domestic and industrial installations and a practical, systems-minded approach to solving problems.",
      tags: ["Electrical Systems", "Installation", "Problem Solving"],
    },
    {
      when: "January 2025 — Into tech",
      title: "IT Management · UCT (GetSmarter)",
      text: "Began my tech journey with the University of Cape Town's IT Management short course, building a foundation in how technology supports business strategy, operations and decision-making.",
      tags: ["IT Strategy", "Project Management", "Business Systems"],
    },
    {
      when: "June 2025 — Hands on code",
      title: "Full-Stack Development · FNB App Academy",
      text: "Moved from managing technology to building it. Earned a Certificate in Full Stack Development (32 credits) covering the full app lifecycle, from UX design and front-end builds to APIs, back-end development and taking an app to market.",
      tags: ["HTML & the SDLC", "UX Design", "APIs", "Back End", "GitHub"],
    },
    {
      when: "Now — Building",
      title: "Software Development · WeThinkCode_",
      text: "First-year student at WeThinkCode_, sharpening my problem-solving and engineering fundamentals through project-based, peer-led learning, while working as a junior software developer.",
      tags: ["Problem Solving", "Software Engineering", "Peer Learning"],
    },
    {
      when: "Next — Founding",
      title: "NexLink SolutionsZA",
      text: "Growing NexLink SolutionsZA, my tech start-up focused on websites, apps and cybersecurity, and shipping its first product, Class Bridge, to turn what I learn into software people rely on.",
      tags: ["Entrepreneurship", "Web & Apps", "Cybersecurity"],
    },
  ],

  workbench: {
    title: "Class Bridge: one place for learners, parents, drivers and schools.",
    text: "I'm currently building Class Bridge under NexLink SolutionsZA, a platform that keeps everyone involved in a learner's school day informed and connected. Follow along on GitHub as it takes shape.",
    updated: "December 2026",
  },

  // Credentials. "image" (optional) = a picture of the document, e.g.
  // "images/getsmarter-results.jpg". "link" (optional) = a verify/view URL.
  // Remove ID numbers, student numbers and other private details first.
  certifications: [
    {
      issuer: "FSASEC · Vaal University of Technology",
      badge: "VUT",
      name: "Electrical Engineering (NQF Level 4)",
      date: "2023",
      status: "Completed",
      state: "done",
      image: "",
      link: "",
    },
    {
      issuer: "University of Cape Town · GetSmarter",
      badge: "UCT",
      name: "IT Management Short Course",
      date: "January 2025",
      status: "Completed · Letter of completion",
      state: "done",
      image: "images/uct-it-management-letter.png",
      link: "",
    },
    {
      issuer: "FNB App Academy · IT Varsity",
      badge: "FNB",
      name: "Certificate in Full Stack Development",
      date: "July 2025",
      status: "Certified · 32 credits",
      state: "done",
      image: "images/fnb-full-stack-certificate.png",
      link: "",
    },
    {
      issuer: "WeThinkCode_",
      badge: "WTC",
      name: "Software Development Programme",
      date: "2026 — present",
      status: "In progress · First year",
      state: "progress",
      image: "",
      link: "",
    },
  ],

  traits: [
    { icon: "team", title: "Team Player", text: "Peer-led learning at WeThinkCode_ means I collaborate, give and receive code reviews, and solve problems alongside others every day." },
    { icon: "briefcase", title: "Open to Opportunities", text: "Looking for internships and junior developer roles. Open to hybrid work in Johannesburg or Cape Town." },
    { icon: "brain", title: "Always Learning", text: "From IT management to full-stack development to WeThinkCode_ in under two years. I learn fast and I keep building." },
    { icon: "chat", title: "Speaks Your Language", text: "Fluent in English, Setswana, Xitsonga and Sesotho, so I can connect with users and teams across South Africa." },
  ],
};
