/**
 * All copy and facts on the site. Source of truth: Vishwanath's résumé.
 * scripts/make-resume.mjs builds the public PDF from this same file, so it must
 * stay plain data with erasable types only.
 */

export type Metric = {
  value: number;
  /** "percent" draws a line to that share of the width, "count" draws one tick per unit. */
  kind: "percent" | "count";
  /** Printed after the number, for example "+". Percent signs are added for you. */
  suffix?: string;
  label: string;
};

export type Step = { name: string; note: string };

export type Project = {
  slug: string;
  title: string;
  /** Short name for tight places. */
  short: string;
  discipline: string;
  summary: string;
  /** Which working demonstration to show. See components/demos. */
  demo: "intake" | "roster" | "telemetry" | "system";
  /** How the demonstration arrives on the homepage. See components/Plate.tsx. */
  reveal: "mask" | "depth" | "aperture" | "slit";
  /** What is being simulated, shown next to the demonstration. */
  disclaimer: string;
  metrics: Metric[];
  problem: string;
  contribution: string[];
  approach: string;
  /** The conceptual workflow on the case study page. */
  flow: Step[];
  stack: string[];
  /** Used on the project but not in the résumé's "Tech Used" line for it. */
  alsoUses?: string[];
};

export const site = {
  /** Production URL, no trailing slash. Used for canonical links and the sitemap. */
  url: "https://kind-tree-0d99a9200.4.azurestaticapps.net",
  name: { first: "Vishwanath", last: "A." },
  role: "Full-Stack Developer",
  focus: ["AI automation", "Cloud-native architecture", "Enterprise systems", "IoT"],
  tagline: ["Engineering intelligent systems.", "Building experiences that scale."],
  intro:
    "Full-Stack Developer with 3.5+ years of experience building secure, scalable and cloud-native applications across AI automation, enterprise platforms and IoT systems.",
  description:
    "Vishwanath A. is a Full-Stack Developer building intelligent applications, AI automation, cloud-native architecture and enterprise systems.",
  statement: ["From the screen", "someone uses to", "the pipeline", "that ships it."],
  bio: [
    "I build whole features: the React interface, the Node.js or Python service behind it, and the automated release that puts both on AWS, Azure or Google Cloud.",
    "I use AI where it removes typing and guesswork. In PO Automation, Claude reads purchase orders out of email attachments and a person confirms them. In Roster & Sales Plan, Magic Rostering drafts a week of shifts.",
    "Under that sits the work enterprise systems depend on: role-based access, rotating tokens, retries, dead-letter queues, and infrastructure written down in Terraform.",
  ],
  closing: ["Let’s build", "something", "intelligent."],
  email: "vishwanatharuchunan@gmail.com",
  resume: "/Vishwanath-A-Resume.pdf",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/vishwanath231" },
    { label: "GitHub", href: "https://github.com/vishwanath231" },
  ],
  portrait: {
    /** A cut-out with a transparent background. Replace it with `npm run portrait`. */
    src: "/media/portrait.webp",
    alt: "Vishwanath A., wearing glasses and a black overshirt over a black T-shirt, facing the camera",
  },
};

export const fullName = `${site.name.first} ${site.name.last}`;

/** Project names only. Client names stay off the site; the résumé adds them in scripts/make-resume.mjs. */
export const projects: Project[] = [
  {
    slug: "po-automation",
    title: "PO Automation",
    short: "PO Automation",
    discipline: "AI document processing",
    summary: "Purchase orders arrive as email attachments. Claude reads them, a person confirms them, and NetSuite gets a sales order.",
    demo: "intake",
    reveal: "mask",
    disclaimer: "Conceptual demo. The purchase order is made up.",
    metrics: [
      { value: 800, kind: "count", suffix: "+", label: "emails processed daily" },
      { value: 85, kind: "percent", label: "less manual data entry effort" },
      { value: 70, kind: "percent", label: "less purchase order processing time" },
      { value: 60, kind: "percent", label: "less deployment time" },
    ],
    problem:
      "Purchase orders came in as attachments across more than 800 Outlook emails a day. Turning each one into a NetSuite sales order meant reading it and entering the details by hand.",
    contribution: [
      "Built the application in React and Python, including extraction of purchase order details from attachments with Claude AI.",
      "Designed the review screen where people check and correct what the AI extracted. Data accuracy improved by 95%.",
      "Integrated the backend REST APIs that turn confirmed data into NetSuite sales orders.",
      "Automated AWS deployment with CodePipeline, CodeBuild, Terraform and Docker. Release reliability improved by 40%.",
    ],
    approach:
      "The AI reads and the person decides. Extraction takes over the typing, but nothing becomes a sales order until someone has seen the values and had the chance to change them.",
    flow: [
      { name: "Outlook emails", note: "More than 800 messages are processed every day." },
      { name: "Attachment extraction", note: "Purchase order files are pulled out of each message." },
      { name: "Claude AI", note: "Order details are read from the document and returned as structured data." },
      { name: "Human validation", note: "A person reviews the extracted values and corrects them where needed." },
      { name: "NetSuite sales order", note: "Confirmed data becomes a sales order payload, sent through REST APIs." },
    ],
    stack: ["React.js", "Python", "REST APIs", "Claude AI", "Redux", "AWS CodePipeline", "AWS CodeBuild", "Terraform", "Docker"],
    alsoUses: ["AWS"],
  },
  {
    slug: "roster-sales-plan",
    title: "Roster & Sales Plan",
    short: "Roster & Sales",
    discipline: "Workforce scheduling",
    summary: "Scheduling and performance tracking for restaurant crews, with an AI-powered module that drafts the week.",
    demo: "roster",
    reveal: "depth",
    disclaimer: "Conceptual demo. A small scheduler running on made-up shifts, not the production module.",
    metrics: [
      { value: 100, kind: "count", suffix: "+", label: "restaurant employees supported" },
      { value: 40, kind: "percent", label: "fewer scheduling errors" },
      { value: 25, kind: "percent", label: "better code quality" },
    ],
    problem:
      "More than 100 restaurant employees needed a weekly schedule without conflicts, and managers needed staffing and sales performance in one place.",
    contribution: [
      "Engineered the Roster Management and Sales Plan applications with React and Node.js APIs, for real-time scheduling and performance tracking.",
      "Deployed Magic Rostering, an AI-powered module that automates weekly employee schedules.",
      "Implemented role-based access control for employee data. Unauthorized access attempts fell by 20%.",
      "Automated Azure deployment with GitHub Actions, SonarQube and Playwright, for faster release cycles.",
    ],
    approach:
      "Let the software draft the week, then let managers run it. Access follows the structure of the organization, and every release passes automated quality checks and browser tests first.",
    flow: [
      { name: "Crew and shifts", note: "Employees and the shifts to fill come together in one place." },
      { name: "Magic Rostering", note: "The AI-powered module drafts the weekly schedule." },
      { name: "Role-based access", note: "People see and change only what their role allows." },
      { name: "Live roster", note: "Staff scheduling and performance are tracked in real time." },
    ],
    stack: ["React.js", "Node.js", "REST APIs", "Redux", "Playwright", "Docker", "Azure", "SonarQube", "GitHub Actions"],
  },
  {
    slug: "iot-dashboard",
    title: "IoT Dashboard",
    short: "IoT Dashboard",
    discipline: "Real-time monitoring",
    summary: "Device monitoring and analytics in real time, with the data layer tuned so answers arrive sooner.",
    demo: "telemetry",
    reveal: "aperture",
    disclaimer: "Conceptual demo. Signals are simulated, not live production data.",
    metrics: [
      { value: 12, kind: "percent", label: "more device uptime" },
      { value: 35, kind: "percent", label: "less data retrieval time" },
    ],
    problem:
      "A device that goes quiet costs uptime until someone notices. The dashboard had to show device state in real time, and the queries behind it had to keep up.",
    contribution: [
      "Built the dashboard in React and Node.js, with real-time device monitoring and analytics.",
      "Wrote the REST APIs that fetch and process IoT data from Google BigQuery and InfluxDB.",
      "Cut data retrieval time by optimizing queries and adding caching strategies.",
      "Automated CI/CD with SonarQube checks, packaging with Docker and deploying to Google Cloud Run.",
    ],
    approach:
      "Work on the slow part first. Query optimization and caching shortened the wait for data, which is what makes a monitoring screen worth watching.",
    flow: [
      { name: "Devices", note: "Connected devices report their readings." },
      { name: "BigQuery and InfluxDB", note: "IoT data is stored where the dashboard can query it." },
      { name: "REST APIs", note: "Node.js services fetch and process the data, with tuned queries and caching." },
      { name: "Dashboard", note: "React shows device state and analytics in real time." },
    ],
    stack: ["Node.js", "React.js", "REST APIs", "Google BigQuery", "GCP Cloud Run", "Docker", "JWT", "SonarQube"],
    alsoUses: ["InfluxDB", "GCP"],
  },
  {
    slug: "temple-erp",
    title: "Temple ERP",
    short: "Temple ERP",
    discipline: "Distributed platform architecture",
    summary: "A multi-tenant platform for running temples: seven services that talk through events and recover when one of them goes down.",
    demo: "system",
    reveal: "slit",
    disclaimer: "Conceptual demo. Service names and connections are simplified, and events are simulated.",
    metrics: [
      { value: 7, kind: "count", label: "microservices" },
      { value: 15, kind: "count", suffix: "+", label: "core modules" },
      { value: 75, kind: "percent", label: "better operational efficiency" },
      { value: 90, kind: "percent", label: "better processing reliability" },
      { value: 80, kind: "percent", label: "less deployment effort" },
    ],
    problem:
      "Running a temple covers devotees, donations, subscriptions, Annadhanam scheduling, event registration, media, notifications and payments. One platform had to handle all of it, for many temples, with each one’s data protected.",
    contribution: [
      "Developed the cloud-native, multi-tenant platform: 7 microservices and more than 15 core modules.",
      "Architected authentication and authorization with ES256 JWTs, MFA, refresh token rotation and role-based access. Every request between services is secured.",
      "Built event-driven processing on Google Pub/Sub with retries and dead-letter handling. Manual intervention fell by 80%.",
      "Provisioned the infrastructure in Terraform, with Secret Manager credentials, 30-day token rotation, monitoring, logging, tracing and health checks.",
    ],
    approach:
      "Expect parts to fail. Services exchange events through Pub/Sub, so a service that is down delays work and doesn’t lose it: failed messages are retried, then set aside until they can be handled.",
    flow: [
      { name: "Load balancing", note: "Requests enter through one centralized load balancer." },
      { name: "Cloud Run services", note: "Seven containerized services, with internal-only communication between them." },
      { name: "Pub/Sub events", note: "Notifications, background jobs and integrations run as events." },
      { name: "Retry and dead-letter", note: "Failed messages are retried, then set aside for handling." },
      { name: "PostgreSQL", note: "The platform’s relational data." },
      { name: "Terraform and Secret Manager", note: "Infrastructure is code, and credentials are managed centrally." },
    ],
    stack: ["Node.js", "TypeScript", "GCP Cloud Run", "Terraform", "PostgreSQL", "Pub/Sub", "Secret Manager", "Docker"],
    alsoUses: ["JWT", "GCP"],
  },
];

/** Every name here comes from the résumé. Links to projects come from `stack` and `alsoUses`. */
export const capabilities: { group: string; items: string[] }[] = [
  { group: "Frontend engineering", items: ["React.js", "TypeScript", "JavaScript", "Redux", "Flutter"] },
  { group: "Backend and API development", items: ["Node.js", "Express.js", "Python", "Flask", "REST APIs", "JWT", "Swagger"] },
  { group: "AI and automation", items: ["Claude AI", "Pub/Sub"] },
  { group: "Cloud infrastructure", items: ["AWS", "Azure", "GCP", "GCP Cloud Run", "Secret Manager", "Nginx"] },
  {
    group: "Database and storage",
    items: ["PostgreSQL", "MongoDB", "MySQL", "Google BigQuery", "InfluxDB", "Azure Cosmos DB", "AWS S3", "Firebase"],
  },
  {
    group: "DevOps and testing",
    items: ["Docker", "Terraform", "GitHub Actions", "AWS CodePipeline", "AWS CodeBuild", "Ansible", "Git", "Playwright", "SonarQube"],
  },
];

export const uses = (project: Project, tech: string) =>
  project.stack.includes(tech) || (project.alsoUses?.includes(tech) ?? false);

export type Period = {
  title: string;
  place: string;
  city: string;
  /** [year, month]. Leave `end` out for the current role. */
  start: [number, number];
  end?: [number, number];
  note?: string;
  kind: "work" | "study";
};

/** Oldest first. Bars on the page are drawn to scale from these dates. */
export const history: Period[] = [
  { kind: "study", title: "Bachelor of Computer Applications", place: "National College", city: "Tiruchirappalli", start: [2018, 6], end: [2021, 4] },
  { kind: "study", title: "Master of Computer Applications", place: "Bharathiar University", city: "Coimbatore", start: [2021, 6], end: [2023, 5] },
  {
    kind: "work",
    title: "Full-Stack Developer Intern",
    place: "Mobile Tutor",
    city: "Bengaluru",
    start: [2023, 1],
    end: [2023, 5],
    note: "Turned a manual reporting process into an automated Node.js application. Errors fell by 30%.",
  },
  {
    kind: "work",
    title: "Full-Stack Developer",
    place: "GWC DATA.AI",
    city: "Bengaluru",
    start: [2023, 6],
    note: "Leads full-stack development of secure, scalable applications on Azure and Google Cloud. Streamlined DevOps workflows that cut application latency by 20%.",
  },
];

export const certifications = [
  "Microsoft Certified: Azure Developer Associate",
  "Claude Certified Associate - Foundations",
  "Claude Certified Developer - Foundations",
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const formatMonth = ([year, month]: [number, number]) => `${months[month - 1]} ${year}`;
export const formatPeriod = ({ start, end }: Period) => `${formatMonth(start)} to ${end ? formatMonth(end) : "present"}`;

export const plateNumber = (index: number) => String(index + 1).padStart(2, "0");
