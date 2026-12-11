export const COMPANY = {
  name: 'Shree Gajanan Technologies',
  legal: 'Shree Gajanan Technologies Private Limited',
  email: 'shreegajanantechnologies@gmail.com',
  phone: '+91 72768 67899',
  md: 'Radhika Mantri',
  founder: 'Radhika Mantri',
  whatsapp: '', // digits only with country code, e.g. '919876543210'. Empty = button scrolls to the contact form
  location: 'Pune, Maharashtra, India',
  adminUrl: '', // address of your admin site, e.g. 'https://admin.example.com'. Empty = shows a placeholder page
  linkedin: 'https://in.linkedin.com/company/shree-gajanan-technologies-private-limited',
}

export const ROTATING = ['websites', 'applications', 'cloud and AI', 'growth consulting', 'brand transformation', 'online reputation']

export const CATEGORIES = ['All', 'Technology', 'Transformation']

export const SERVICES = [
  /* ===== TECHNOLOGY ===== */
  {
    id: 'custom', cat: 'Technology', title: 'Custom Software Development',
    short: 'Software built around the way your business actually works.',
    points: ['Requirement analysis and planning', 'Business software and internal tools', 'Scalable, well-documented code', 'Testing, launch and handover'],
  },
  {
    id: 'webdev', cat: 'Technology', title: 'Web Development',
    short: 'Fast, responsive websites and online stores built around your needs.',
    points: ['Business and portfolio websites', 'E-commerce stores', 'Landing pages', 'Maintenance and speed tuning'],
  },
  {
    id: 'appdev', cat: 'Technology', title: 'Application Development',
    short: 'Web and mobile applications, dashboards and API integrations.',
    points: ['Web and mobile apps', 'Dashboards and admin tools', 'API and payment integrations', 'Testing and launch support'],
  },
  {
    id: 'stack', cat: 'Technology', title: 'Cloud Computing',
    short: 'Move to the cloud and run your business on secure, scalable infrastructure.',
    points: ['Cloud setup and migration', 'Cloud hosting and management', 'Security, backups and monitoring', 'Cost optimisation'],
  },
  {
    id: 'qa', cat: 'Technology', title: 'QA & Software Testing',
    short: 'Find and fix problems before your customers do.',
    points: ['Manual and functional testing', 'Test cases and clear bug reports', 'Regression and release testing', 'Browser and mobile device checks'],
  },
  {
    id: 'training', cat: 'Technology', title: 'Tech Skill Trainings & Mentorship',
    short: 'Hands-on training and one-to-one mentoring for individuals and teams.',
    points: ['Live, project-based training', 'One-to-one mentorship', 'Team upskilling programs', 'Practice tasks and feedback'],
  },
  {
    id: 'techconsult', cat: 'Technology', title: 'Technology Consulting & Implementation',
    short: 'Choose the right technology for your business and get it running.',
    points: ['Technology review and recommendations', 'Architecture and tool selection', 'Implementation and integration', 'Documentation and handover'],
  },
  /* ===== TRANSFORMATION ===== */
  {
    id: 'growth', cat: 'Transformation', title: 'Growth Consulting & Implementation',
    short: 'Plan how your business grows, then put the plan into action.',
    points: ['Growth planning and roadmaps', 'Sales and marketing funnel setup', 'Hands-on implementation support', 'Progress tracking and reviews'],
  },
  {
    id: 'branding', cat: 'Transformation', title: 'Digital Branding & Transformation',
    short: 'Move your brand and everyday processes online with a clear identity.',
    points: ['Brand positioning and identity', 'Moving manual work to digital tools', 'Website and social presence setup', 'Brand guidelines for your team'],
  },
  {
    id: 'enable', cat: 'Transformation', title: 'Digital Design & Enablement',
    short: 'Designs and digital tools your team can start using right away.',
    points: ['Interface and creative design', 'Templates and design systems', 'Tool setup and team handover', 'Simple guides for your team'],
  },
  {
    id: 'orm', cat: 'Transformation', title: 'Online Reputation Management',
    short: 'Monitor, protect and improve how your business appears online.',
    points: ['Review and mention monitoring', 'Review response support', 'Profile and listing clean-up', 'Regular reputation reports'],
  },
  {
    id: 'research', cat: 'Transformation', title: 'Analysis & Strategy based on Market Research',
    short: 'Decisions backed by research on your market, customers and competitors.',
    points: ['Competitor and market analysis', 'Customer and audience research', 'Opportunity and gap reports', 'Clear strategy recommendations'],
  },
]

export const WHY = [
  { title: 'Time-zone flexible', text: 'Based in Pune, with working hours that can overlap with India, Europe and US business days.' },
  { title: 'Clear communication', text: 'Fluent English, written updates and regular check-ins.' },
  { title: 'Confidential', text: 'NDAs and written agreements available on request.' },
  { title: 'Simple billing', text: 'Transparent pricing with invoices in INR, USD or EUR.' },
]

export const INDUSTRIES = ['Startups', 'E-commerce', 'SaaS', 'Agencies', 'Healthcare', 'Real Estate', 'Education', 'Finance', 'Local Businesses']

export const FAQS = [
  { q: 'How do we get started?', a: 'Send us a message using the contact form or email. Tell us briefly what you need and we will reply within one business day with questions or a proposal.' },
  { q: 'Which countries do you work with?', a: 'We work with businesses in India, the US, Europe and anywhere else. All work is done remotely.' },
  { q: 'Which time zones can you work in?', a: 'Our standard hours are Monday to Friday, 9:00 to 18:00 IST. We can adjust for overlap with European and US business hours when a project needs it.' },
  { q: 'How does pricing and payment work?', a: 'Every project starts with a written quote that fixes scope, timeline and cost. We can invoice in INR, USD or EUR.' },
  { q: 'Can you sign an NDA?', a: 'Yes. NDAs and written agreements are available on request before you share project details.' },
  { q: 'Do you offer support after delivery?', a: 'Yes. You can choose ongoing maintenance or a long-term retainer, or simply contact us again when you need changes.' },
]

/* ================= CAREERS =================
   HOW TO EDIT: add, change or delete jobs in the JOBS list below.
   - The website updates by itself: filters, search, "New" badge, "posted X days ago".
   - posted : date the job was published, format 'YYYY-MM-DD'
   - closes : (optional) last date to apply. After this date the job is hidden automatically.
   - To hide a job without deleting it, set  open: false
   NOTE: the jobs below are SAMPLE jobs. Replace them with your real openings.
*/
export const JOB_DEPARTMENTS = ['All', 'Engineering', 'Design', 'Marketing', 'Operations']
export const JOB_TYPES = ['All types', 'Full-time', 'Part-time', 'Internship', 'Contract']
export const JOB_MODES = ['Any location', 'On-site', 'Hybrid', 'Remote']

export const JOBS = [
  {
    id: 'fullstack-dev', open: true, title: 'Full-Stack Developer', dept: 'Engineering',
    type: 'Full-time', mode: 'Hybrid', location: 'Pune', experience: '2 to 4 years',
    posted: '2026-12-01', closes: '2027-01-31',
    summary: 'Build websites, web apps and API integrations for clients in India, the US and Europe.',
    about: 'You will work with our team on client projects from first sketch to launch. You will write clean code, review work with teammates and talk to clients directly when needed.',
    does: ['Build responsive websites and web apps with React and Node.js', 'Connect payment, CRM and messaging APIs', 'Fix bugs and keep client sites fast and secure', 'Write short written updates for clients'],
    needs: ['2+ years of experience with JavaScript and React', 'Basic Node.js, REST APIs and SQL or NoSQL databases', 'Comfortable with Git and VS Code', 'Clear written English'],
    nice: ['Next.js or TypeScript', 'Experience with e-commerce or booking systems', 'Basic cloud hosting knowledge'],
  },
  {
    id: 'ui-designer', open: true, title: 'UI/UX and Graphic Designer', dept: 'Design',
    type: 'Full-time', mode: 'Hybrid', location: 'Pune', experience: '1 to 3 years',
    posted: '2026-11-24', closes: '2027-01-15',
    summary: 'Design brand identities, website interfaces and marketing creatives.',
    about: 'You will design for many kinds of businesses, from logos and social posts to full website screens. A clear portfolio matters more to us than a long CV.',
    does: ['Design website and app screens in Figma', 'Create logos, brand kits, brochures and presentations', 'Make social media and ad creatives', 'Work with developers so designs are built correctly'],
    needs: ['Portfolio with at least 3 projects', 'Good skills in Figma and one graphic tool (Photoshop, Illustrator or Canva)', 'Good eye for layout, colour and type'],
    nice: ['Basic motion or video editing', 'Understanding of HTML and CSS'],
  },
  {
    id: 'seo-content', open: true, title: 'SEO and Content Specialist', dept: 'Marketing',
    type: 'Full-time', mode: 'Remote', location: 'India', experience: '1 to 3 years',
    posted: '2026-11-15', closes: '',
    summary: 'Grow client traffic with search optimization, blog content and email campaigns.',
    about: 'You will plan and write content that ranks, and track what works. This role is fully remote within India, with a short call with the team each morning.',
    does: ['Do keyword research and on-page SEO', 'Write blog posts, website copy and newsletters', 'Report monthly on traffic and rankings', 'Help run email and social campaigns'],
    needs: ['Strong written English', 'Hands-on experience with SEO tools (Search Console, Analytics)', 'Samples of published writing'],
    nice: ['Paid ads experience (Google or Meta)', 'Basic knowledge of WordPress'],
  },
  {
    id: 'ops-assistant', open: true, title: 'Virtual Assistant and Operations Executive', dept: 'Operations',
    type: 'Full-time', mode: 'On-site', location: 'Pune', experience: '0 to 2 years',
    posted: '2026-11-30', closes: '2027-01-20',
    summary: 'Support clients with admin work, research, customer service and data entry.',
    about: 'You will be the reliable person clients depend on every day: managing inboxes, calendars, lead research and records with care and accuracy.',
    does: ['Manage client inboxes and calendars', 'Research leads and markets', 'Handle customer support messages', 'Keep spreadsheets and records accurate'],
    needs: ['Very good English, spoken and written', 'Good skills in Excel or Google Sheets', 'Well organized and careful with details'],
    nice: ['Experience with a CRM or project tool', 'Willingness to work some US or Europe overlap hours'],
  },
  {
    id: 'dev-intern', open: true, title: 'Web Development Intern', dept: 'Engineering',
    type: 'Internship', mode: 'Hybrid', location: 'Pune', experience: 'Student or fresher',
    posted: '2026-12-04', closes: '2027-02-15',
    summary: 'Learn on real client projects with a mentor. A 3 to 6 month internship.',
    about: 'This is for students and freshers who want real project experience. You will be paired with a senior developer and work on live tasks, not practice exercises.',
    does: ['Build pages and components with guidance', 'Test websites and report bugs', 'Learn Git, code review and client workflows'],
    needs: ['Basic HTML, CSS and JavaScript', 'A small project or GitHub profile to show', 'Eager to learn and take feedback'],
    nice: ['Some React experience'],
  },
]

export const PERKS = [
  { title: 'Real client work', text: 'Work on live projects for businesses in India, the US and Europe from your first month.' },
  { title: 'Learn with mentors', text: 'Work next to experienced people who review your work and help you grow.' },
  { title: 'Flexible setup', text: 'Remote, hybrid and on-site roles, with hours that suit the work.' },
  { title: 'Clear communication', text: 'Honest feedback, written plans and no guessing what is expected of you.' },
]

export const HIRING_STEPS = [
  { title: 'Apply online', text: 'Fill in the short form below. It takes about 5 minutes.' },
  { title: 'We review', text: 'We read every application and reply within 5 working days.' },
  { title: 'Short interview', text: 'A friendly call about your work and what you want to do.' },
  { title: 'Practical task', text: 'A small, paid or time-boxed task related to the role.' },
  { title: 'Offer', text: 'We share a written offer with role, pay and start date.' },
]

// How a project is delivered. Edit the wording to match how your team really works.
export const STEPS = [
  { title: 'Understand', text: 'We listen, ask questions and write down your requirements.' },
  { title: 'Plan', text: 'Scope, timeline and cost are agreed before any work starts.' },
  { title: 'Design', text: 'Screens and structure are shared with you for feedback.' },
  { title: 'Build', text: 'Clean, documented work with regular progress updates.' },
  { title: 'Test', text: 'We find and fix problems before your customers do.' },
  { title: 'Launch and support', text: 'Go live, hand over, and stay available after launch.' },
]

/* ================= GALLERY =================
   To use real photos: put the image files in src/assets/gallery/ and set
   src to e.g. new URL('./assets/gallery/office.jpg', import.meta.url).href
   Items with an empty src show a coloured placeholder tile. */
export const GALLERY_CATS = ['All', 'Projects', 'Team', 'Events', 'Office']
export const GALLERY = [
  { title: 'E-commerce storefront', cat: 'Projects', caption: 'Online store built and launched for a retail client.', src: '' },
  { title: 'Team brainstorming', cat: 'Team', caption: 'Planning the next sprint together.', src: '' },
  { title: 'Client workshop', cat: 'Events', caption: 'Requirements workshop with a client team.', src: '' },
  { title: 'Our Pune office', cat: 'Office', caption: 'Where the work gets done.', src: '' },
  { title: 'Booking platform', cat: 'Projects', caption: 'Appointment and payment system for a service business.', src: '' },
  { title: 'Annual celebration', cat: 'Events', caption: 'Celebrating the year with the whole team.', src: '' },
  { title: 'Design review', cat: 'Team', caption: 'Reviewing screens before development starts.', src: '' },
  { title: 'Dashboard project', cat: 'Projects', caption: 'Analytics dashboard for a SaaS product.', src: '' },
]

/* ================= TECH STACK =================
   Add or remove a technology: edit this list and put a logo file named after it
   in src/assets/tech/ (for example 'Rust' -> rust.svg). Logos without a file are skipped. */
export const TECH_GROUPS = [
 {
  "name": "Languages",
  "color": "#e11d2a",
  "items": [
   [
    "Java",
    "Enterprise back ends"
   ],
   [
    "JavaScript",
    "Interactive web apps"
   ],
   [
    "TypeScript",
    "Safer, scalable code"
   ],
   [
    "Python",
    "Automation and data"
   ],
   [
    "SQL",
    "Queries and reports"
   ],
   [
    "C#",
    "Windows and .NET apps"
   ],
   [
    "Go",
    "Fast cloud services"
   ],
   [
    "Kotlin",
    "Android and back ends"
   ],
   [
    "PHP",
    "Websites and CMS"
   ],
   [
    "Bash",
    "Scripts and automation"
   ],
   [
    "HTML5",
    "Page structure"
   ],
   [
    "CSS3",
    "Styling and layout"
   ]
  ]
 },
 {
  "name": "Frontend",
  "color": "#e08a00",
  "items": [
   [
    "React",
    "Modern user interfaces"
   ],
   [
    "Next.js",
    "Fast, SEO-ready sites"
   ],
   [
    "Angular",
    "Large enterprise UIs"
   ],
   [
    "Vue.js",
    "Light, flexible UIs"
   ],
   [
    "Redux",
    "App state handling"
   ],
   [
    "Tailwind CSS",
    "Quick custom styling"
   ],
   [
    "Vite",
    "Fast front-end builds"
   ],
   [
    "Webpack",
    "Bundling assets"
   ],
   [
    "Storybook",
    "UI component library"
   ],
   [
    "Figma",
    "Design to code"
   ]
  ]
 },
 {
  "name": "Backend",
  "color": "#6b46d8",
  "items": [
   [
    "Spring Boot",
    "Java microservices"
   ],
   [
    "Node.js",
    "Real-time servers"
   ],
   [
    "Express",
    "Lightweight APIs"
   ],
   [
    "NestJS",
    "Structured Node apps"
   ],
   [
    "Django",
    "Python web apps"
   ],
   [
    "FastAPI",
    "High-speed Python APIs"
   ],
   [
    ".NET",
    "Business applications"
   ],
   [
    "REST APIs",
    "System integration"
   ],
   [
    "GraphQL",
    "Flexible data APIs"
   ],
   [
    "Microservices",
    "Scalable architecture"
   ],
   [
    "WebSockets",
    "Live updates and chat"
   ],
   [
    "OAuth 2.0",
    "Secure login"
   ]
  ]
 },
 {
  "name": "Databases",
  "color": "#0e9aa7",
  "items": [
   [
    "PostgreSQL",
    "Reliable relational data"
   ],
   [
    "MySQL",
    "Popular web database"
   ],
   [
    "MongoDB",
    "Flexible documents"
   ],
   [
    "Redis",
    "Caching and speed"
   ],
   [
    "Oracle",
    "Enterprise databases"
   ],
   [
    "SQL Server",
    "Microsoft data platform"
   ],
   [
    "Elasticsearch",
    "Search and analytics"
   ],
   [
    "DynamoDB",
    "Serverless NoSQL"
   ],
   [
    "Firebase",
    "Realtime app backend"
   ],
   [
    "Kafka",
    "Event streaming"
   ]
  ]
 },
 {
  "name": "Testing and QA",
  "color": "#22a55a",
  "items": [
   [
    "Playwright",
    "Browser test automation"
   ],
   [
    "Selenium",
    "Web UI testing"
   ],
   [
    "Cypress",
    "Front-end testing"
   ],
   [
    "Jest",
    "JavaScript unit tests"
   ],
   [
    "JUnit",
    "Java unit tests"
   ],
   [
    "TestNG",
    "Java test suites"
   ],
   [
    "Postman",
    "API testing"
   ],
   [
    "Appium",
    "Mobile app testing"
   ],
   [
    "k6",
    "Load testing"
   ],
   [
    "SonarQube",
    "Code quality checks"
   ],
   [
    "Cucumber",
    "Behaviour-driven tests"
   ],
   [
    "Mocha",
    "Node test runner"
   ]
  ]
 },
 {
  "name": "DevOps",
  "color": "#2f6fed",
  "items": [
   [
    "Docker",
    "Containers anywhere"
   ],
   [
    "Kubernetes",
    "Container orchestration"
   ],
   [
    "Jenkins",
    "CI/CD pipelines"
   ],
   [
    "GitHub Actions",
    "Automated workflows"
   ],
   [
    "GitLab CI",
    "Build and deploy"
   ],
   [
    "Terraform",
    "Infrastructure as code"
   ],
   [
    "Ansible",
    "Server automation"
   ],
   [
    "Helm",
    "Kubernetes packaging"
   ],
   [
    "ArgoCD",
    "GitOps delivery"
   ],
   [
    "Prometheus",
    "Metrics monitoring"
   ],
   [
    "Grafana",
    "Dashboards and alerts"
   ],
   [
    "ELK Stack",
    "Log analysis"
   ],
   [
    "Nginx",
    "Web server and proxy"
   ],
   [
    "Linux",
    "Servers and hosting"
   ],
   [
    "Git",
    "Version control"
   ],
   [
    "Maven",
    "Java builds"
   ]
  ]
 },
 {
  "name": "Cloud",
  "color": "#d6336c",
  "items": [
   [
    "AWS",
    "Cloud hosting"
   ],
   [
    "Azure",
    "Microsoft cloud"
   ],
   [
    "Google Cloud",
    "Google cloud platform"
   ],
   [
    "Lambda",
    "Serverless functions"
   ],
   [
    "S3",
    "Cloud file storage"
   ],
   [
    "EC2",
    "Cloud servers"
   ],
   [
    "Cloudflare",
    "CDN and security"
   ],
   [
    "Vercel",
    "Front-end hosting"
   ],
   [
    "Heroku",
    "Simple app hosting"
   ],
   [
    "CloudFormation",
    "AWS infrastructure code"
   ],
   [
    "IAM",
    "Access control"
   ],
   [
    "Serverless",
    "Pay-per-use apps"
   ]
  ]
 }
]
export const TECH_PRESETS = [["Full-stack web", ["TypeScript", "React", "Node.js", "PostgreSQL", "Docker", "AWS"]], ["QA automation", ["Java", "Playwright", "Selenium", "Postman", "Jenkins", "SonarQube"]], ["Cloud and DevOps", ["Docker", "Kubernetes", "Terraform", "GitHub Actions", "Prometheus", "AWS"]], ["Data and APIs", ["SQL", "Python", "PostgreSQL", "Kafka", "Elasticsearch", "Redis"]]]
