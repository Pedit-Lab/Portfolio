export type Discipline = 'Software' | 'Design' | 'Cloud' | 'IoT' | 'AI';

export interface Capability {
  id: string;
  category: Discipline;
  weight: number;
  title: string;
  summary: string;
  deliverables: string[];
  tools: string[];
}

export const capabilities: Capability[] = [
  {
    id: 'software', category: 'Software', weight: 30,
    title: 'Software made for your business.',
    summary: 'From a customer-facing web app to the tools your team uses every day. We turn complex requirements into clear, dependable software.',
    deliverables: ['Custom web applications & SaaS platforms', 'Customer portals & internal business tools', 'API integrations & workflow automation', 'Testing, release planning & ongoing improvements'],
    tools: ['React', 'TypeScript', 'Next.js', 'Node.js'],
  },
  {
    id: 'design', category: 'Design', weight: 10,
    title: 'User interfaces and visual identities.',
    summary: 'UI/UX and graphic design that give your product a consistent identity and make every interaction feel considered.',
    deliverables: ['User journeys & interface design', 'Interactive prototypes & design systems', 'Brand identity & graphic assets'],
    tools: ['Figma', 'UI/UX', 'Brand design'],
  },
  {
    id: 'cloud', category: 'Cloud', weight: 20,
    title: 'Cloud infrastructure that scales.',
    summary: 'Reliable infrastructure, secure backends, and sensible deployment pipelines that keep your software moving.',
    deliverables: ['Cloud architecture & application hosting', 'Managed databases & secure APIs', 'CI/CD, observability & infrastructure automation'],
    tools: ['AWS', 'GCP', 'Docker', 'MongoDB'],
  },
  {
    id: 'iot', category: 'IoT', weight: 20,
    title: 'Connect the physical world.',
    summary: 'Purpose-built devices and embedded systems that bring live data, remote control, and useful automation into your applications.',
    deliverables: ['Embedded firmware & device prototypes', 'Sensor integrations & remote monitoring', 'Device-to-cloud connectivity & control'],
    tools: ['ESP32', 'STM32', 'MQTT', 'C/C++'],
  },
  {
    id: 'ai', category: 'AI', weight: 20,
    title: 'AI for everyday workflows.',
    summary: 'AI features built around real tasks: finding answers, processing documents, discovering patterns, and reducing repetitive work.',
    deliverables: ['AI assistants & knowledge search', 'Document processing & workflow automation', 'Predictive analytics & computer vision'],
    tools: ['Python', 'LLM APIs', 'PyTorch', 'RAG'],
  },
];

// Retained portfolio data for the client-location and testimonial sections.
export const countriesList = [
  { name: 'United States', code: 'USA', flag: '🇺🇸', clients: 14, region: 'North America' },
  { name: 'Germany', code: 'DEU', flag: '🇩🇪', clients: 8, region: 'Europe' },
  { name: 'Japan', code: 'JPN', flag: '🇯🇵', clients: 6, region: 'Asia-Pacific' },
  { name: 'Sri Lanka', code: 'LKA', flag: '🇱🇰', clients: 12, region: 'South Asia (HQ)' },
  { name: 'United Kingdom', code: 'GBR', flag: '🇬🇧', clients: 5, region: 'Europe' },
  { name: 'Australia', code: 'AUS', flag: '🇦🇺', clients: 4, region: 'Oceania' },
  { name: 'Singapore', code: 'SGP', flag: '🇸🇬', clients: 7, region: 'SE Asia' },
  { name: 'United Arab Emirates', code: 'ARE', flag: '🇦🇪', clients: 5, region: 'Middle East' },
];

export const testimonials = [
  {
    quote:
      'PEDIT Lab turned our automation hardware into a reliable real-time cloud dashboard.',
    author: 'Marcus Vance',
    role: 'CTO, OmniScale Systems (USA)',
    rating: 5,
  },
  {
    quote:
      'The application was fast, responsive, and better than we expected. Outstanding engineering.',
    author: 'Elena Rostova',
    role: 'Head of Product, CyberVantage Tech (Germany)',
    rating: 5,
  },
  {
    quote:
      'A rare team that understands both connected hardware and scalable cloud systems.',
    author: 'Kavinda Perera',
    role: 'Director of Innovation, SmartGrid IoT (Sri Lanka)',
    rating: 5,
  },
  {
    quote:
      'Their cloud deployment and API architecture reduced our data latency by over 60%.',
    author: 'David Miller',
    role: 'VP of Engineering, CloudCore Labs (Australia)',
    rating: 5,
  },
  {
    quote:
      'Intuitive UI and clean modular code. They delivered ahead of schedule with zero friction.',
    author: 'Sarah Jenkins',
    role: 'Chief Digital Officer, Nexus Retail (UK)',
    rating: 5,
  },
  {
    quote:
      'Impressive IoT sensor integration and AI capabilities. Reliable long-term technology partner.',
    author: 'Kenji Sato',
    role: 'Head of IoT Solutions, Mirai Robotics (Japan)',
    rating: 5,
  },
];
