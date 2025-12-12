var categoriesData = [
  {
    name: "Web Development",
    slug: "web-development",
    description: "All about frontend, backend and fullstack.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-01T00:00:00Z")
  },
  {
    name: "Data Science",
    slug: "data-science",
    description: "Machine Learning, AI, and Big Data topics.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-02T00:00:00Z")
  },
  {
    name: "DevOps & Cloud",
    slug: "devops-cloud",
    description: "AWS, Docker, Kubernetes and CI/CD pipelines.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-03T00:00:00Z")
  },
  {
    name: "Mobile Apps",
    slug: "mobile-apps",
    description: "iOS, Android, Flutter and React Native.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-04T00:00:00Z")
  },
  {
    name: "Cyber Security",
    slug: "cyber-security",
    description: "Ethical hacking, penetration testing and safety.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-05T00:00:00Z")
  },
  {
    name: "UI/UX Design",
    slug: "ui-ux-design",
    description: "User interfaces, experience and accessibility.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-06T00:00:00Z")
  },
  {
    name: "Career Advice",
    slug: "career-advice",
    description: "Tips for interviews and soft skills.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-07T00:00:00Z")
  },
  {
    name: "Blockchain",
    slug: "blockchain",
    description: "Crypto, Web3 and smart contracts.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-08T00:00:00Z")
  },
  {
    name: "Databases",
    slug: "databases",
    description: "SQL, NoSQL, optimization and scaling.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-09T00:00:00Z")
  },
  {
    name: "Startups",
    slug: "startups",
    description: "Building products and finding investments.",
    statistic: { posts_count: 0 },
    created_at: new Date("2023-01-10T00:00:00Z")
  }
];

db.categories.insertMany(categoriesData);