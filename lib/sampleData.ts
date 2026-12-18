import { CVData } from "./types";

export const emptyCV: CVData = {
  personal: {
    fullName: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    linkedin: "",
    photoFrame: "circle",
    photoSize: 56,
  },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  leadership: [],
  publications: [],
  awards: [],
  memberships: [],
  template: "classic",
  accentColor: "#4f46e5",
  language: "en",
  fontFamily: "serif",
  density: "normal",
  fontSize: "md",
};

export interface ResumePreset {
  id: string;
  name: string;
  role: string;
  description: string;
  data: CVData;
}

export const sampleCV: CVData = {
  personal: {
    fullName: "John Smith",
    title: "Senior Frontend Engineer",
    email: "john.smith@email.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    website: "johnsmith.dev",
    linkedin: "linkedin.com/in/johnsmith",
  },
  summary:
    "Product-minded Senior Frontend Engineer with 5+ years of experience building high-performance web applications using React, TypeScript, and Next.js. Spearheaded frontend architecture migrations reducing bundle size by 42% and improved Core Web Vitals to 98 across 4 consumer-facing web apps.",
  experience: [
    {
      id: "exp1",
      position: "Senior Frontend Engineer",
      company: "Acme Cloud Technologies",
      location: "San Francisco, CA",
      startDate: "Jan 2022",
      endDate: "",
      current: true,
      bullets: [
        "Architected and deployed a real-time analytics dashboard used by 120,000+ monthly active enterprise users.",
        "Elevated Google Lighthouse Performance scores from 58 to 96 by implementing server-side rendering, code-splitting, and asset optimizations.",
        "Mentored 4 junior and mid-level developers, established bi-weekly engineering brownbags, and streamlined PR review cycles by 35%."
      ],
    },
    {
      id: "exp2",
      position: "Software Engineer (Frontend)",
      company: "Bright Digital Studio",
      location: "Boston, MA",
      startDate: "Jul 2019",
      endDate: "Dec 2021",
      current: false,
      bullets: [
        "Developed 20+ responsive UI components in React and Tailwind CSS, standardizing the company design system across 3 core applications.",
        "Integrated GraphQL client with optimistic updates, reducing network latency perceptions for end users by 28%.",
        "Achieved 92% unit and integration test coverage using Jest and React Testing Library, reducing production bug reports by 40%."
      ],
    },
  ],
  education: [
    {
      id: "edu1",
      school: "University of California, Berkeley",
      degree: "Bachelor of Science",
      field: "Computer Science",
      location: "Berkeley, CA",
      startDate: "2015",
      endDate: "2019",
      gpa: "3.85",
    },
  ],
  skills: [
    { id: "sk1", name: "Languages", technologies: "TypeScript, JavaScript (ES6+), Python, HTML5, CSS3/Sass" },
    { id: "sk2", name: "Frameworks & Libs", technologies: "React, Next.js, Vue.js, Tailwind CSS, Zustand, Redux Toolkit" },
    { id: "sk3", name: "Backend & Cloud", technologies: "Node.js, Express, PostgreSQL, REST APIs, GraphQL, AWS (S3, CloudFront)" },
    { id: "sk4", name: "Testing & Tools", technologies: "Jest, Cypress, Playwright, Git, Docker, Webpack, Vite, Figma" },
  ],
  projects: [
    {
      id: "proj1",
      name: "PulseUI — Accessible React Component Kit",
      link: "github.com/johnsmith/pulse-ui",
      tech: "React, TypeScript, Tailwind CSS, Radix UI",
      bullets: [
        "Authored an open-source WCAG 2.1 AA compliant UI library with 1,200+ GitHub stars and 25K+ weekly npm downloads.",
        "Automated continuous integration workflows with GitHub Actions for automated visual regression testing and release packaging."
      ],
    },
  ],
  certifications: [
    {
      id: "cert1",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      date: "2023",
    },
    {
      id: "cert2",
      name: "Meta Certified Front-End Developer Professional",
      issuer: "Coursera / Meta",
      date: "2022",
    },
  ],
  languages: [
    { id: "lang1", name: "English", level: "Native / Bilingual" },
    { id: "lang2", name: "Indonesian", level: "Conversational" },
  ],
  leadership: [],
  publications: [],
  awards: [
    "1st Place Winner — Silicon Valley Hackathon (2023)",
    "Dean's Honors List — UC Berkeley (2017 – 2019)"
  ],
  memberships: [
    "ACM Professional Member (Since 2020)"
  ],
  template: "classic",
  accentColor: "#4f46e5",
  language: "en",
  fontFamily: "serif",
  density: "normal",
  fontSize: "md",
};

export const sampleDataScientistCV: CVData = {
  personal: {
    fullName: "Ahmad Rayhan",
    title: "Data Scientist & Machine Learning Engineer",
    email: "ahmad.rayhan@email.com",
    phone: "+62 812 3456 7890",
    location: "Jakarta, Indonesia",
    website: "ahmadrayhan.io",
    linkedin: "linkedin.com/in/ahmadrayhan",
  },
  summary:
    "Results-driven Data Scientist with 4+ years of expertise in predictive modeling, NLP, and scalable ML pipelines. Successfully deployed machine learning models to production handling 2M+ daily predictions, resulting in a 19% increase in user retention and $450K annual cost savings.",
  experience: [
    {
      id: "exp1",
      position: "Lead Data Scientist",
      company: "FinTech Nusantara",
      location: "Jakarta, Indonesia",
      startDate: "Feb 2022",
      endDate: "",
      current: true,
      bullets: [
        "Engineered end-to-end credit risk scoring model using XGBoost and LightGBM, reducing non-performing loans by 23%.",
        "Built automated ML inference pipeline with FastAPI and Docker on Kubernetes, handling 350 requests/second with sub-40ms latency.",
        "Spearheaded A/B testing infrastructure evaluating dynamic pricing algorithms across 500K+ monthly active borrowers."
      ],
    },
    {
      id: "exp2",
      position: "Machine Learning Specialist",
      company: "DataCorp Analytics",
      location: "Bandung, Indonesia",
      startDate: "Aug 2020",
      endDate: "Jan 2022",
      current: false,
      bullets: [
        "Trained and fine-tuned Transformer-based NLP models (BERT, RoBERTa) for automated customer support ticket triage with 91% accuracy.",
        "Designed real-time ETL pipelines in Apache Spark and BigQuery processing 15TB+ telemetry data weekly."
      ],
    },
  ],
  education: [
    {
      id: "edu1",
      school: "Institut Teknologi Bandung (ITB)",
      degree: "Bachelor of Science",
      field: "Informatics / Computer Science",
      location: "Bandung, Indonesia",
      startDate: "2016",
      endDate: "2020",
      gpa: "3.82 / 4.00",
    },
  ],
  skills: [
    { id: "sk1", name: "Machine Learning & AI", technologies: "PyTorch, TensorFlow, Scikit-Learn, XGBoost, Transformers, LangChain" },
    { id: "sk2", name: "Programming", technologies: "Python, SQL, R, Bash, C++" },
    { id: "sk3", name: "Data Engineering", technologies: "Apache Spark, Kafka, BigQuery, PostgreSQL, dbt, Airflow" },
    { id: "sk4", name: "DevOps & Cloud", technologies: "Docker, Kubernetes, AWS SageMaker, GCP Vertex AI, MLflow, Git" },
  ],
  projects: [
    {
      id: "proj1",
      name: "IndoSentiment — Indonesian Multilingual Sentiment Classifier",
      link: "github.com/ahmadrayhan/indosentiment",
      tech: "PyTorch, HuggingFace, FastAPI, Docker",
      bullets: [
        "Trained state-of-the-art sentiment model for Indonesian slang and colloquialisms with 94.2% F1-score.",
        "Served API serving 10,000+ daily open API requests with automated model monitoring via Prometheus."
      ],
    },
  ],
  certifications: [
    {
      id: "cert1",
      name: "Google Cloud Professional Data Engineer",
      issuer: "Google Cloud",
      date: "2023",
    },
    {
      id: "cert2",
      name: "Deep Learning Specialization",
      issuer: "DeepLearning.AI",
      date: "2021",
    },
  ],
  languages: [
    { id: "lang1", name: "Indonesian", level: "Native" },
    { id: "lang2", name: "English", level: "Fluent (TOEFL 630 / C1)" },
  ],
  leadership: [],
  publications: [
    {
      id: "pub1",
      title: "Optimized Transformer Architectures for Low-Resource Southeast Asian Languages",
      venue: "IEEE International Conference on Big Data",
      authors: "Rayhan, A., Pratama, B.",
      year: "2023",
      link: "doi.org/10.1109/BigData.2023.103",
    },
  ],
  awards: [
    "Best Undergraduate Thesis Award — ITB Informatics (2020)",
    "Winner — National Data Science Hackathon (2021)"
  ],
  memberships: ["IEEE Computational Intelligence Society"],
  template: "academic",
  accentColor: "#0284c7",
  language: "en",
  fontFamily: "serif",
  density: "normal",
  fontSize: "md",
};

export const sampleProductManagerCV: CVData = {
  personal: {
    fullName: "Sarah Jenkins",
    title: "Senior Product Manager",
    email: "sarah.jenkins@email.com",
    phone: "+1 (415) 890-1234",
    location: "Seattle, WA",
    website: "sarahjenkins.pm",
    linkedin: "linkedin.com/in/sarahjenkins-pm",
  },
  summary:
    "Data-driven Senior Product Manager with 6+ years leading B2B SaaS and consumer tech products from zero to scale. Track record of driving $12M+ ARR growth, reducing customer churn by 18%, and leading high-velocity cross-functional squads of 15+ designers and engineers.",
  experience: [
    {
      id: "exp1",
      position: "Senior Product Manager (Growth & Monitization)",
      company: "SaaSify Scale Inc.",
      location: "Seattle, WA",
      startDate: "Mar 2021",
      endDate: "",
      current: true,
      bullets: [
        "Spearheaded onboarding overhaul and self-serve pricing tiers, increasing user activation rate by 31% and adding $4.2M in net new ARR within 12 months.",
        "Conducted 80+ customer discovery interviews and defined product roadmaps aligned with executive OKRs across 3 engineering squads.",
        "Launched enterprise SSO and role-based permissions, unlocking 25+ Fortune 500 deals in FY2023."
      ],
    },
    {
      id: "exp2",
      position: "Product Manager (Core Experience)",
      company: "OmniFlow Technologies",
      location: "Austin, TX",
      startDate: "Jun 2018",
      endDate: "Feb 2021",
      current: false,
      bullets: [
        "Owned the mobile application experience (iOS & Android) with 4.8-star rating across 250K+ reviews.",
        "Collaborated with UX research to decrease checkout drop-off rate from 42% to 26% through iterative usability testing."
      ],
    },
  ],
  education: [
    {
      id: "edu1",
      school: "University of Washington",
      degree: "Bachelor of Arts",
      field: "Business Administration & Information Systems",
      location: "Seattle, WA",
      startDate: "2014",
      endDate: "2018",
      gpa: "3.78",
    },
  ],
  skills: [
    { id: "sk1", name: "Product Strategy", technologies: "Product Discovery, Roadmapping, OKRs, Go-To-Market (GTM), Pricing Strategy" },
    { id: "sk2", name: "Analytics & Research", technologies: "Mixpanel, Amplitude, SQL, Google Analytics 4, Hotjar, UserTesting" },
    { id: "sk3", name: "Execution & Agile", technologies: "Jira, Linear, Scrum, Kanban, PRD Writing, Wireframing, Figma" },
  ],
  projects: [
    {
      id: "proj1",
      name: "Product-Led Growth Playbook",
      link: "sarahjenkins.pm/plg-handbook",
      tech: "Product Strategy, Analytics",
      bullets: [
        "Authored comprehensive guide on viral loops and self-serve onboarding downloaded by 8,000+ PMs worldwide."
      ],
    },
  ],
  certifications: [
    {
      id: "cert1",
      name: "Reforge Product Strategy Certification",
      issuer: "Reforge",
      date: "2022",
    },
    {
      id: "cert2",
      name: "Certified Scrum Product Owner (CSPO)",
      issuer: "Scrum Alliance",
      date: "2019",
    },
  ],
  languages: [
    { id: "lang1", name: "English", level: "Native" },
    { id: "lang2", name: "French", level: "Intermediate" },
  ],
  leadership: [
    {
      id: "lead1",
      position: "Co-Organizer & Speaker",
      company: "Women in Product (Seattle Chapter)",
      location: "Seattle, WA",
      startDate: "2021",
      endDate: "",
      current: true,
      bullets: [
        "Organized quarterly mentorship workshops connecting 200+ aspiring product managers with senior tech leaders."
      ],
    }
  ],
  publications: [],
  awards: [
    "Product Excellence Award — SaaSify Scale (2022)"
  ],
  memberships: ["Product Development and Management Association (PDMA)"],
  template: "modern",
  accentColor: "#0d9488",
  language: "en",
  fontFamily: "sans",
  density: "normal",
  fontSize: "md",
};

export const RESUME_PRESETS: ResumePreset[] = [
  {
    id: "frontend",
    name: "Software & Frontend Engineer",
    role: "Senior Frontend Engineer",
    description: "Tailored for web developers with modern tech stack, performance metrics, and projects.",
    data: sampleCV,
  },
  {
    id: "datascientist",
    name: "Data Scientist / ML Engineer",
    role: "Lead Data Scientist",
    description: "Academic & industry balanced format with publications, ML pipelines, and data stacks.",
    data: sampleDataScientistCV,
  },
  {
    id: "productmanager",
    name: "Product Manager (SaaS / Tech)",
    role: "Senior Product Manager",
    description: "Metric-focused resume highlighting ARR growth, product strategy, and squad leadership.",
    data: sampleProductManagerCV,
  },
];
