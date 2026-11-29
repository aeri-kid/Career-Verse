// Editorial content for career fields that are not stored in Supabase.
// The catalog, names, category memberships, pathways, and salaries come from Supabase.
const careerDetails = {
    "cloud-devops-engineer": [
        "Make cloud applications easier to deploy, monitor, and recover.",
        "Automate releases, maintain cloud infrastructure, and investigate outages.",
        "Linux, scripting, cloud platforms, troubleshooting",
        "Cloud infrastructure teams, with occasional on-call shifts"
    ],
    "product-manager": [
        "Guide a product from a customer problem to an improvement people can use.",
        "Interview users, prioritize roadmap items, and track the results of launches.",
        "Research, prioritization, communication, product analytics",
        "Cross-functional product teams in startups and larger organizations"
    ],
    "cybersecurity-analyst": [
        "Help an organization detect and respond to threats to its systems and data.",
        "Review alerts, investigate suspicious activity, and recommend defensive improvements.",
        "Networking, log analysis, incident response, clear documentation",
        "Security operations centers or internal IT teams, sometimes in shifts"
    ],
    "ai-machine-learning-engineer": [
        "Build and maintain software that uses machine learning to make predictions or generate outputs.",
        "Prepare training data, evaluate models, and monitor models after deployment.",
        "Python, statistics, model evaluation, software engineering",
        "Applied AI teams, research groups, and technology companies"
    ],
    "data-scientist": [
        "Use data to answer questions and explain patterns that guide decisions.",
        "Clean datasets, design experiments, and present findings with clear visuals.",
        "Statistics, SQL, Python or R, data visualization",
        "Research, product, finance, and operations teams"
    ],
    "software-engineer": [
        "Design and maintain the software people use at work and in daily life.",
        "Write and review code, test features, and fix problems in existing systems.",
        "Programming, debugging, testing, teamwork",
        "Product teams, consultancies, and internal IT departments"
    ],
    "human-resources-manager": [
        "Support fair and effective hiring, development, and workplace practices.",
        "Oversee recruiting, coach managers, and handle employee relations.",
        "Interviewing, conflict resolution, policy interpretation, discretion",
        "People operations teams across businesses and public organizations"
    ],
    "investment-banker": [
        "Help companies raise capital and navigate major financial transactions.",
        "Build valuation models, prepare presentations, and coordinate transaction work.",
        "Valuation, financial modeling, spreadsheet analysis, presentation",
        "Investment banks and advisory firms, often with deadline-driven hours"
    ],
    "lawyer-corporate-counsel": [
        "Help organizations understand their legal obligations and manage risk.",
        "Review contracts, research legal questions, and advise on business decisions.",
        "Legal research, writing, negotiation, attention to detail",
        "In-house legal departments and law firms"
    ],
    "management-consultant": [
        "Help organizations understand problems and plan practical improvements.",
        "Interview stakeholders, analyze operations, and present recommendations.",
        "Structured problem-solving, analysis, facilitation, storytelling",
        "Consulting firms and client sites, with travel varying by project"
    ],
    "accountant-cpa": [
        "Keep financial records accurate and help organizations understand what they report.",
        "Reconcile accounts, prepare financial statements, and support audits or tax filings.",
        "Accounting standards, spreadsheets, accuracy, professional judgment",
        "Accounting firms, public agencies, and internal finance teams"
    ],
    "financial-analyst": [
        "Turn financial results and market information into decision support.",
        "Build forecasts, compare performance against budgets, and explain risks.",
        "Financial modeling, spreadsheet analysis, numeracy, writing",
        "Corporate finance teams, banks, and investment firms"
    ],
    "architect": [
        "Plan buildings that meet the needs of the people who use them.",
        "Develop drawings, coordinate with engineers, and review project requirements.",
        "Spatial design, drafting, building codes, client communication",
        "Design studios and construction sites"
    ],
    "content-creator-video-producer": [
        "Shape ideas into videos and other media for a specific audience.",
        "Plan shoots, record footage, edit stories, and coordinate production schedules.",
        "Storytelling, camera work, editing, project planning",
        "Studios, on-location sets, media teams, and freelance work"
    ],
    "digital-marketing-manager": [
        "Help audiences discover a product or organization through digital channels.",
        "Plan campaigns, test creative, and analyze engagement and conversion results.",
        "Campaign planning, analytics, audience research, copywriting",
        "Agencies and in-house marketing teams"
    ],
    "graphic-brand-designer": [
        "Create visual systems that make an organization recognizable.",
        "Develop concepts, choose typography and colors, and prepare production files.",
        "Typography, layout, illustration, visual communication",
        "Design studios, in-house brand teams, and freelance work"
    ],
    "ux-ui-designer": [
        "Design digital experiences that are easy to understand and use.",
        "Map user journeys, prototype interfaces, and refine them after usability tests.",
        "Interaction design, prototyping, accessibility, visual design",
        "Product teams, design agencies, and research sessions"
    ],
    "biomedical-researcher": [
        "Study biological processes and investigate questions about disease and health.",
        "Design studies, collect and analyze data, and share findings with other researchers.",
        "Experimental design, scientific writing, statistics, documentation",
        "University labs, research institutes, and biotechnology organizations"
    ],
    "psychologist-counselor": [
        "Help people understand and manage emotional, behavioral, or mental health challenges.",
        "Assess needs, plan sessions, and coordinate support within professional guidelines.",
        "Active listening, assessment, ethical judgment, communication",
        "Clinics, schools, community services, and private practices"
    ],
    "pharmacist": [
        "Help people and clinical teams use medicines safely.",
        "Review prescriptions, check for interactions, and explain how to take medicines.",
        "Medication knowledge, accuracy, patient communication, documentation",
        "Community pharmacies, hospitals, and other clinical settings"
    ],
    "registered-nurse": [
        "Provide direct patient care and help patients and families navigate treatment.",
        "Monitor patients, administer prescribed care, and coordinate with clinical teams.",
        "Patient assessment, communication, documentation, teamwork",
        "Hospitals, clinics, and community health services, often in shifts"
    ],
    "doctor-physician": [
        "Diagnose and treat illness while helping patients make informed decisions.",
        "Review symptoms, interpret tests, and develop treatment and follow-up plans.",
        "Clinical reasoning, patient communication, teamwork, decision-making",
        "Hospitals, clinics, and community practices, with schedules varying by specialty"
    ],
    "industrial-supply-chain-engineer": [
        "Improve how people, materials, and information move through complex operations.",
        "Map processes, model capacity, and test ways to reduce delays or waste.",
        "Process analysis, optimization, statistics, systems thinking",
        "Factories, warehouses, logistics networks, and operations offices"
    ],
    "environmental-sustainability-engineer": [
        "Design practical ways to reduce environmental impact and protect shared resources.",
        "Assess sites, analyze environmental data, and develop plans for water, waste, or emissions.",
        "Systems design, data analysis, regulation, field assessment",
        "Consultancies, utilities, government teams, and project sites"
    ],
    "electrical-engineer": [
        "Design and test electrical systems that power or control devices and infrastructure.",
        "Create schematics, validate prototypes, and troubleshoot electrical performance.",
        "Circuit design, mathematics, testing, technical documentation",
        "Design offices, testing labs, factories, and utility sites"
    ],
    "civil-structural-engineer": [
        "Plan safe and reliable buildings, bridges, and public infrastructure.",
        "Calculate loads, review drawings, and inspect construction or existing structures.",
        "Structural analysis, modeling, building standards, communication",
        "Engineering offices, construction sites, and public infrastructure agencies"
    ],
    "mechanical-engineer": [
        "Design and improve machines, devices, and systems that move or transfer energy.",
        "Model parts, test prototypes, and work with manufacturing teams to solve design problems.",
        "CAD, mechanics, materials, testing",
        "Design studios, laboratories, and manufacturing plants"
    ],
    "journalist-communications-specialist": [
        "Research and explain information clearly for audiences that need to understand it.",
        "Interview sources, verify facts, and adapt stories or messages to different formats.",
        "Writing, interviewing, fact-checking, editorial judgment",
        "Newsrooms, communications teams, and reporting locations"
    ],
    "public-policy-analyst": [
        "Study public problems and evaluate options for addressing them.",
        "Review evidence, compare policy proposals, and write briefings for decision-makers.",
        "Policy research, quantitative analysis, clear writing, stakeholder engagement",
        "Government agencies, think tanks, nonprofits, and research institutes"
    ],
    "teacher-educator": [
        "Help learners build knowledge, skills, and confidence.",
        "Plan lessons, guide practice, and assess progress to adapt instruction.",
        "Teaching, lesson design, assessment, classroom communication",
        "Schools, training programs, and online classrooms"
    ]
};
