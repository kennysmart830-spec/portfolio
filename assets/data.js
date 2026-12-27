/* =========================================================
   SITE DATA — edit this file to change what the site says.
   Every page reads from here, so one change updates the home page,
   the Works page and the project pages together.
   Everything here is public on the live site.
   ========================================================= */
window.SITE = {
  /* Switches. Set one to false to turn that feature off everywhere. */
  flags: {
    mascot: true, // "Dev", the little film-canister mascot that pops up now and then
  },

  person: {
    name: "Oghenekeno Amratefa",
    short: "Keno",
    role: "Full-stack Developer & AI Automation Specialist",
    location: "Nigeria",
    timezone: "Africa/Lagos", // drives the live clock next to the location
    availability: "Open to remote work across all time zones",
    // Hero intro (short on purpose). Keep it true: ML and cloud are self-study, not expertise.
    intro: "I build full-stack web apps, AI tools and automations, from fintech like CashDey to AI studios like Kinora. Before I suggest anything, I learn how a business really runs, then build what it actually needs.",
    researching: "Currently researching machine learning and cloud engineering on my own.",
    approach: "I don't rush to build what a client first asks for. I study the business, then suggest what will truly help: sometimes a website, sometimes just an automation and a dashboard that shows them everything. I treat every project as if it were my own.",
    traits: ["Team player", "Good with people", "Willing to learn"],
    email: "kennysmart830@gmail.com",
    phone: "+2348104996669",
    resume: "/resume.pdf", // the résumé buttons appear once this file exists
    // Social icons: an empty link hides that icon.
    socials: {
      github: "https://github.com/kennysmart830-spec",
      linkedin: "https://www.linkedin.com/in/oghenekeno-amratefa-214006459",
      x: "",        // EDIT: https://x.com/yourhandle
      youtube: "",  // EDIT: https://youtube.com/@yourchannel
      telegram: "https://t.me/kenoreeves",
      facebook: "", // EDIT: https://facebook.com/yourpage
      discord: "",  // EDIT: invite or profile link
      whatsapp: "https://wa.me/2348104996669",
      email: "mailto:kennysmart830@gmail.com",
    },
    githubUser: "kennysmart830-spec",
    githubSince: "2026-07-01", // activity chart starts here and grows until it covers a full year
  },

  /* brand: each project's real look, read from its own repo (globals.css, fonts, logo).
     Demo clips, screenshots, cards and project pages must use these, not the portfolio's theme. */
  /* Only these six go on the site (owner's rule, 22 Dec). Order matters: Melissa Branded and
     OC Creatives are near-identical sites, so they must never sit side by side.
     kind: "Personal project" or "Client project". team: "Solo" or "Team project".
     repo: the GitHub repository link. No live-site links (owner's rule: projects are pre-launch).
     mobileFirst: built for phones first, light on data, then desktop. */
  projects: [
    {
      slug: "cashdey", name: "CashDey", featured: true, kind: "Personal project", accent: "#2ee59d",
      brand: { logo: "/assets/brands/cashdey/logo.png", fonts: ["Manrope", "Plus Jakarta Sans"], bg: "#050e24", surface: "#0b1d45", fg: "#f5f7ff", primary: "linear-gradient(135deg, #0b1d45 0%, #1e4fd8 100%)", accent: "#1e4fd8", gold: "#ffc23d", success: "#4be3a0", note: "Royal blue and gold on deep navy; light mode bg #f5f7fc, text #0a1a3f" },
      tagline: "Find a POS agent with cash, pay by QR, report failed transfers safely.",
      what: "A full-stack fintech web app for POS agents and their customers. See which agents near you have cash right now, pay with a one-time QR code instead of sharing account numbers, and report a failed transfer with a reference number.",
      problem: "People walk to POS stands that have run out of cash, and failed transfers turn into disputes.",
      status: "Pre-launch · capstone project", team: "Solo", year: "2026", mobileFirst: true,
      tools: ["Next.js", "TypeScript", "Postgres + maps", "Payments (test mode)", "AI assistant"],
      repo: "https://github.com/kennysmart830-spec/cashdey",
      repoPublic: false, // private: linked, with a "Private repository" note beside it
      clip: "/assets/clips/pos-cash-app.mp4", poster: "/assets/clips/pos-cash-app.jpg",
      // screenshots made by demos/record.js from the demo screens
      shots: [
        { kind: "desktop", src: "/assets/shots/cashdey/desktop-1.jpg", caption: "Agents with cash near you, on a live map" },
        { kind: "desktop", src: "/assets/shots/cashdey/desktop-2.jpg", caption: "Reporting a failed transfer, with a dispute trail" },
        { kind: "mobile", src: "/assets/shots/cashdey/mobile-1.jpg", caption: "Find cash nearby" },
        { kind: "mobile", src: "/assets/shots/cashdey/mobile-2.jpg", caption: "Pay with a one-time QR code" },
        { kind: "mobile", src: "/assets/shots/cashdey/mobile-3.jpg", caption: "Report a failed transfer" },
      ],
    },
    {
      slug: "oc-creatives", name: "OC Creatives", featured: false, kind: "Client project", accent: "#ffb38a",
      brand: { logo: "/assets/brands/oc-creatives/logo.png", wordmark: "/assets/brands/oc-creatives/wordmark.png", fonts: ["Fraunces", "Plus Jakarta Sans", "Unbounded", "Geist Mono"], bg: "#f2eee6", surface: "#fcfbf7", fg: "#0a1a3f", accent: "#0b3f86", clay: "#b4532f", pink: "#f6e3cf", note: "Warm paper, navy ink, deep blue and clay; rounded cards (20px) and pill buttons" },
      tagline: "Custom gifts, branding and souvenirs, one piece or a thousand.",
      what: "A gift studio website with packages for each service, single items with bulk prices, an AI gift advisor, order tracking and a dashboard the owner runs without a developer.",
      problem: "Customers needed clear options for single and bulk orders, and the owner needed every order in one place.",
      status: "Pre-launch", team: "Solo", year: "2026", mobileFirst: true,
      tools: ["Next.js", "TypeScript", "Postgres", "AI advisor", "Telegram bot"],
      repo: "https://github.com/kennysmart830-spec/oc-creatives",
      repoPublic: false, // private: linked, with a "Private repository" note beside it
      clip: "/assets/clips/gift-studio.mp4", poster: "/assets/clips/gift-studio.jpg",
      // screenshots made by demos/record.js from the demo screens
      shots: [
        { kind: "desktop", src: "/assets/shots/oc-creatives/desktop-1.jpg", caption: "Packages for each service, prices up front" },
        { kind: "desktop", src: "/assets/shots/oc-creatives/desktop-2.jpg", caption: "The owner's dashboard: every order in one place" },
        { kind: "mobile", src: "/assets/shots/oc-creatives/mobile-1.jpg", caption: "Packages for each service" },
        { kind: "mobile", src: "/assets/shots/oc-creatives/mobile-2.jpg", caption: "Bulk prices next to single prices" },
        { kind: "mobile", src: "/assets/shots/oc-creatives/mobile-3.jpg", caption: "AI gift advisor" },
      ],
    },
    {
      slug: "kinora", name: "Kinora", featured: true, kind: "Personal project", accent: "#ff5a3c",
      brand: { logo: "/assets/brands/kinora/logo.png", fonts: ["Cormorant Garamond", "Geist", "Geist Mono"], bg: "#070708", surface: "#0e0e10", fg: "#e8e8e6", accent: "#ff453a", amber: "#e2b48a", sage: "#5e8c84", note: "Near-black cinema UI, serif display, tally-light red, amber" },
      tagline: "Decode the style of any video, then make your own in that style.",
      what: "An AI video studio. Paste a video you love; Kinora reads its colour, camera moves, pacing and story shape, then writes an original story and shot-by-shot prompts for your own AI video tool.",
      problem: "Creators admire a video's look but can't describe it in words an AI video tool understands.",
      status: "Pre-launch", team: "Solo", year: "2026", mobileFirst: true,
      tools: ["Next.js", "TypeScript", "Postgres", "AI", "Data analytics"],
      repo: "https://github.com/kennysmart830-spec/kinora",
      repoPublic: false, // private: linked, with a "Private repository" note beside it
      clip: "/assets/clips/kinora.mp4", poster: "/assets/clips/kinora.jpg",
      // screenshots made by demos/record.js from the demo screens
      shots: [
        { kind: "desktop", src: "/assets/shots/kinora/desktop-1.jpg", caption: "Paste a video you love to decode its style" },
        { kind: "desktop", src: "/assets/shots/kinora/desktop-2.jpg", caption: "Colour, camera, pacing and story shape, decoded" },
        { kind: "mobile", src: "/assets/shots/kinora/mobile-1.jpg", caption: "Paste a video" },
        { kind: "mobile", src: "/assets/shots/kinora/mobile-2.jpg", caption: "Its style, decoded" },
        { kind: "mobile", src: "/assets/shots/kinora/mobile-3.jpg", caption: "Shot-by-shot prompts" },
      ],
    },
    {
      slug: "maketide", name: "Maketide", featured: false, kind: "Personal project", accent: "#4cc9f0",
      brand: { logo: "", fonts: ["Georgia (serif)", "Arial (sans)"], bg: "#fbfaf6", surface: "#f0f3ea", fg: "#20241f", accent: "#ef7656", sage: "#d9e2d4", forest: "#2e4b3f", note: "Off-white paper, coral accent, sage and forest green; wordmark in Georgia" },
      tagline: "A marketplace for print, packaging and gift businesses.",
      what: "Customers find a print or packaging business that delivers to them, send an order with reference images, accept a quote and follow it to the door. Businesses manage orders from their own workspace.",
      problem: "Finding a printer who delivers to you is guesswork, and order details get lost in chats.",
      status: "Pre-launch", team: "Solo", year: "2026", mobileFirst: true,
      tools: ["Next.js", "TypeScript", "Postgres", "AI assistant"],
      repo: "https://github.com/kennysmart830-spec/MakeTide",
      repoPublic: true,  // public: the page links to the repo
      clip: "/assets/clips/print-marketplace.mp4", poster: "/assets/clips/print-marketplace.jpg",
      // screenshots made by demos/record.js from the demo screens
      shots: [
        { kind: "desktop", src: "/assets/shots/maketide/desktop-1.jpg", caption: "Businesses that deliver to you, side by side" },
        { kind: "desktop", src: "/assets/shots/maketide/desktop-2.jpg", caption: "A clear quote, ready to accept" },
        { kind: "mobile", src: "/assets/shots/maketide/mobile-1.jpg", caption: "Find a printer that delivers" },
        { kind: "mobile", src: "/assets/shots/maketide/mobile-2.jpg", caption: "Send an order with reference images" },
        { kind: "mobile", src: "/assets/shots/maketide/mobile-3.jpg", caption: "Track it to the door" },
      ],
    },
    {
      slug: "melissa-branded", name: "Melissa Branded", featured: false, kind: "Client project", accent: "#ff7ac6",
      brand: { logo: "/assets/brands/melissa-branded/logo.png", wordmark: "/assets/brands/melissa-branded/wordmark.png", fonts: ["Source Serif 4", "Host Grotesk", "Unbounded", "Geist Mono"], bg: "#f2eee6", surface: "#fcfbf7", fg: "#1f1d1b", accent: "#0c4a5e", clay: "#a0522a", pink: "#f6a6d6", forest: "#0f2a1f", note: "Warm paper, dark teal, clay and pink; rounded cards and pill buttons" },
      tagline: "A branding studio website that shows prices before clients ask.",
      what: "Packages with starting prices, an AI advisor that recommends a fit and is honest about low budgets, an enquiry form with a budget check, Telegram alerts and an owner dashboard.",
      problem: "Clients kept naming budgets far below the branding they wanted.",
      status: "Pre-launch", team: "Team project", year: "2026", mobileFirst: true,
      tools: ["Next.js", "TypeScript", "Postgres", "AI advisor", "Telegram bot"],
      repo: "https://github.com/jonathandestinec/melissa-branded", // team repo (public, owned by a teammate)
      repoPublic: true,  // public: the page links to the repo
      clip: "/assets/clips/branding-studio.mp4", poster: "/assets/clips/branding-studio.jpg",
      // screenshots made by demos/record.js from the demo screens
      shots: [
        { kind: "desktop", src: "/assets/shots/melissa-branded/desktop-1.jpg", caption: "Packages with starting prices" },
        { kind: "desktop", src: "/assets/shots/melissa-branded/desktop-2.jpg", caption: "Owner dashboard with Telegram alerts" },
        { kind: "mobile", src: "/assets/shots/melissa-branded/mobile-1.jpg", caption: "Prices before clients ask" },
        { kind: "mobile", src: "/assets/shots/melissa-branded/mobile-2.jpg", caption: "An honest AI advisor" },
        { kind: "mobile", src: "/assets/shots/melissa-branded/mobile-3.jpg", caption: "Enquiry with a budget check" },
      ],
    },
    {
      slug: "aidra", name: "Aidra", featured: false, kind: "Personal project", accent: "#d4a85a",
      brand: { logo: "/assets/brands/aidra/logo.png", fonts: ["Fraunces", "Inter"], bg: "#f6f4ef", surface: "#ffffff", fg: "#15171c", accent: "#1e5b4a", amber: "#8a5a00", note: "Calm paper and ink, evergreen accent, amber for items that need you" },
      tagline: "An AI executive assistant for your phone and desktop.",
      what: "Talk to it by voice or text and it handles your calendar, inbox, reminders and travel the way a top executive assistant would, and asks before anything important. Web app plus iPhone and Android apps on one account.",
      problem: "Busy people juggle their day across too many apps with no one to run it for them.",
      status: "In development", team: "Solo", year: "2026", mobileFirst: true,
      tools: ["Next.js", "React Native", "TypeScript", "Postgres", "Claude API"],
      repo: "https://github.com/kennysmart830-spec/aidra",
      repoPublic: true,  // public: the page links to the repo
      clip: "/assets/clips/aidra.mp4", poster: "/assets/clips/aidra.jpg",
      // screenshots made by demos/record.js from the demo screens
      shots: [
        { kind: "desktop", src: "/assets/shots/aidra/desktop-1.jpg", caption: "Meetings moved for you, guests told" },
        { kind: "desktop", src: "/assets/shots/aidra/desktop-2.jpg", caption: "Asks before anything important goes out" },
        { kind: "mobile", src: "/assets/shots/aidra/mobile-1.jpg", caption: "Talk to it by voice or text" },
        { kind: "mobile", src: "/assets/shots/aidra/mobile-2.jpg", caption: "An inbox sorted for you" },
        { kind: "mobile", src: "/assets/shots/aidra/mobile-3.jpg", caption: "You approve what goes out" },
      ],
    },
  ],

  /* Writing: 1 to 2 minute reads, in the style of a short case study. Drafts for the owner to check. */
  writing: [
    {
      slug: "cashdey-why-cash", project: "cashdey", minutes: 2,
      title: "CashDey: building for the walk to an empty POS stand",
      body: [
        "In Benin City, getting cash often means walking from one POS stand to the next, only to hear \"no cash\" at each one. When a transfer fails, the customer and the agent argue over whether money moved at all. CashDey started from that walk.",
        "The idea is simple: before you leave home, you can see which agents near you have cash right now. You pay with a one-time QR code, so nobody reads out or copies an account number. If a transfer fails, you file a report with a reference number instead of an argument.",
        "The hardest part was trust. A map of agents is only useful if \"has cash\" is true when you arrive, and a QR payment is only safe if a code can't be reused. So availability is kept current by the agents themselves, and every payment code works once and then expires.",
        "I built it for phones first and for slow connections, because that is how most people here use the internet. It installs like an app from the browser, so there's no big download.",
        "Two extras make it better: an AI assistant that explains each step in plain words, and a dispute trail that both sides can see. CashDey was my capstone project for the Tech for Youth Edo AI programme, and it is now in pre-launch.",
      ],
    },
    {
      slug: "oc-creatives-one-or-thousand", project: "oc-creatives", minutes: 2,
      title: "OC Creatives: one gift or a thousand, on one site",
      body: [
        "OC Creatives makes custom gifts, branding and souvenirs. Some customers want one mug with a name on it; others want five hundred branded items for an event. Before the site, all of that happened in chats, and orders were easy to lose.",
        "Before building, I looked at how the business actually takes orders. What it needed was not just a nice website but clear choices for buyers and one place for the owner to see every order.",
        "So the site shows packages for each service, single items with bulk prices, and order tracking. Behind it is a dashboard the owner runs without a developer.",
        "The hardest part was pricing that works for both a single piece and a large order without confusing anyone. Bulk prices sit right next to the single price, so buyers see the saving before they ask.",
        "Two extras: an AI gift advisor that suggests options for an occasion and a budget, and instant alerts so the owner sees new orders on their phone. The site is built mobile first and is in pre-launch.",
      ],
    },
  ],

  capabilities: [
    "AI automation", "Artificial intelligence", "Software development", "UI/UX design", "Data analytics", "Cybersecurity basics",
  ],

  experience: [
    {
      mark: "AI",
      role: "AI Automation Expert & Software Developer",
      org: "Freelance and own products",
      dates: "Now",
      type: "Nigeria · remote",
      summary: "I build full-stack web apps, AI tools and automations end to end: the idea, the interface, the data and the launch.",
      bullets: [
        "Built Kinora, an AI video studio, including an owner console with detailed data analytics.",
        "Built CashDey, a full-stack fintech app for POS cash and payments, as my capstone project.",
        "Built websites with AI advisors and owner dashboards for businesses.",
      ],
    },
    {
      mark: "PS",
      role: "Public Speaker",
      org: "Talk shows and events",
      dates: "Now",
      type: "",
      summary: "I speak at events and on talk shows.",
      bullets: [],
    },
    {
      mark: "VA",
      role: "Executive Virtual Assistant",
      org: "Freelance",
      dates: "Two engagements",
      type: "Remote",
      summary: "I kept executives' schedules, inboxes and work organised.",
      bullets: [],
    },
    {
      mark: "Ac",
      role: "Accountant",
      org: "Sports consulting firm, head office",
      dates: "5 years",
      type: "",
      summary: "I handled the firm's accounts at its head office.",
      bullets: [],
    },
    {
      mark: "CS",
      role: "Customer Service",
      org: "Telecommunications shop",
      dates: "2 years",
      type: "",
      summary: "I served customers face to face and solved their problems on the spot.",
      bullets: [],
    },
    {
      mark: "T",
      role: "Teacher",
      org: "",
      dates: "1 year",
      type: "",
      summary: "I taught, explaining ideas clearly to a room.",
      bullets: [],
    },
  ],

  achievements: [
    {
      mark: "GIZ",
      title: "Artificial Intelligence certificate",
      org: "GIZ Digital Transformation Center Nigeria · Tech4Youth",
      date: "Dec 2026",
      type: "Certificate",
      summary: "Completed the three-month AI specialist programme, 21 Sep to 18 Dec 2026.",
      capstone: "cashdey", // shown as "Capstone project: CashDey" on one line, linking to /work/cashdey
      bullets: [],
      certificate: "/assets/docs/certificate-giz-ai.pdf", // Certificate ID DTC/NG/ISY/00336, issued Edo State, 11 Dec 2026
      link: "",
      linkLabel: "",
    },
  ],

  education: [
    {
      mark: "U",
      title: "B.Sc. Physiology",
      org: "University of Benin",
      dates: "Four-year degree · completed 2026",
      place: "Benin City",
      summary: "Final results are not yet released.",
      bullets: [],
    },
    {
      mark: "T4Y",
      title: "AI Specialist programme",
      org: "Tech for Youth Edo × GIZ",
      dates: "21 Sep to 18 Dec 2026",
      place: "Edo State",
      summary: "Three months of hands-on AI training. Graduated 11 December 2026.",
      bullets: [],
    },
  ],

  stack: [
    { name: "Next.js", group: "build" }, { name: "React", group: "build" }, { name: "React Native", group: "build" },
    { name: "TypeScript", group: "build" }, { name: "JavaScript", group: "build" }, { name: "Tailwind CSS", group: "build" },
    { name: "HTML & CSS", group: "build" }, { name: "Installable web apps", group: "build" },
    { name: "UI/UX design", group: "design" }, { name: "Design systems", group: "design" }, { name: "Motion design", group: "design" },
    { name: "Postgres", group: "data" }, { name: "Neon", group: "data" }, { name: "Drizzle", group: "data" },
    { name: "Analytics dashboards", group: "data" }, { name: "Maps & location data", group: "data" },
    { name: "Claude Code", group: "ai" }, { name: "Claude API", group: "ai" }, { name: "Gemini", group: "ai" },
    { name: "AI assistants", group: "ai" }, { name: "Prompt engineering", group: "ai" }, { name: "Workflow automation", group: "ai" },
    { name: "Telegram bots", group: "ai" },
    { name: "Sign-in & roles", group: "security" }, { name: "AI guardrails", group: "security" }, { name: "Secure payments flow", group: "security" },
    { name: "Astro", group: "build" }, { name: "Supabase", group: "data" },
    { name: "n8n", group: "ai" }, { name: "Make", group: "ai" },
    { name: "Auth0", group: "security" }, { name: "Figma (basics)", group: "design" },
    { name: "GitHub", group: "tools" }, { name: "Vercel", group: "tools" }, { name: "Paystack", group: "tools" }, { name: "Resend", group: "tools" },
    { name: "Docker", group: "tools" }, { name: "Slack", group: "tools" }, { name: "Playwright", group: "tools" },
  ],

};
