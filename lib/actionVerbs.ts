export interface VerbCategory {
  category: string;
  categoryIndo: string;
  verbs: string[];
}

export const ACTION_VERB_CATEGORIES: VerbCategory[] = [
  {
    category: "Leadership & Management",
    categoryIndo: "Kepemimpinan & Manajemen",
    verbs: [
      "Led", "Spearheaded", "Directed", "Coordinated", "Orchestrated", "Mentored",
      "Supervised", "Championed", "Facilitated", "Empowered", "Delegated", "Aligned",
      "Memimpin", "Mengarahkan", "Mengkoordinasikan", "Membimbing", "Mengelola", "Memfasilitasi"
    ]
  },
  {
    category: "Development & Engineering",
    categoryIndo: "Pengembangan & Rekayasa",
    verbs: [
      "Architected", "Built", "Developed", "Engineered", "Implemented", "Designed",
      "Constructed", "Deployed", "Refactored", "Integrated", "Automated", "Migrated",
      "Membangun", "Mengembangkan", "Merancang", "Mengimplementasikan", "Mengintegrasikan", "Mengotomasi"
    ]
  },
  {
    category: "Growth & Optimization",
    categoryIndo: "Pertumbuhan & Optimasi",
    verbs: [
      "Optimized", "Accelerated", "Increased", "Boosted", "Maximized", "Reduced",
      "Minimized", "Enhanced", "Streamlined", "Elevated", "Upgraded", "Strengthened",
      "Meningkatkan", "Mengoptimalkan", "Mempercepat", "Mengurangi", "Mengefisiensikan", "Menyederhanakan"
    ]
  },
  {
    category: "Research, Data & Analysis",
    categoryIndo: "Riset, Data & Analisis",
    verbs: [
      "Analyzed", "Evaluated", "Investigated", "Diagnosed", "Modeled", "Synthesized",
      "Forecasted", "Surveyed", "Discovered", "Identified", "Mapped", "Audited",
      "Menganalisis", "Mengevaluasi", "Meneliti", "Mengidentifikasi", "Memetakan", "Menguji"
    ]
  },
  {
    category: "Communication & Collaboration",
    categoryIndo: "Komunikasi & Kolaborasi",
    verbs: [
      "Collaborated", "Negotiated", "Presented", "Authored", "Partnered", "Trained",
      "Advocated", "Published", "Consulted", "Liaised", "Briefed", "Clarified",
      "Berkolaborasi", "Mempresentasikan", "Menulis", "Melatih", "Bernegosiasi", "Menerbitkan"
    ]
  }
];

export const BULLET_FORMULAS = [
  {
    name: "Google XYZ Formula",
    formula: "Accomplished [X], as measured by [Y], by doing [Z]",
    example: "Increased mobile conversion by 34% (Y) by redesigning checkout flow and adding 1-tap checkout (Z)."
  },
  {
    name: "CAR Method (Context-Action-Result)",
    formula: "[Action Verb] [Task/Problem] resulting in [Quantifiable Impact]",
    example: "Automated test suite using Cypress and GitHub Actions, reducing deployment cycle time from 45 min to 8 min."
  },
  {
    name: "Leadership & Scope",
    formula: "Led [Team/Project] of [N members] to deliver [Outcome] on time/budget",
    example: "Led cross-functional team of 6 engineers to launch real-time analytics engine, scaling to 150K DAU."
  }
];
