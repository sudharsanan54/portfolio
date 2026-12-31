// The career, written once. Both sides of the leaflet, the CV and the search data come from this file.
// Add only facts the owner has confirmed.
export const person = {
  name: 'Sudharsanan Padmanaban',
  city: 'Chennai',
  state: 'Tamil Nadu',
  work: 'building healthcare and life sciences software for more than seven years',
  linkedin: 'https://www.linkedin.com/in/sudharsananpadmanaban',
  github: 'https://github.com/sudharsanan54',
};
interface Dated {
  title: string;
  org: string;
  start: string;
  end?: string;
}

// Newest first.
export const jobs: (Dated & { id: string })[] = [
  { id: 'technical-leader', title: 'Technical Leader', org: 'ACL Digital', start: '2025-08' },
  {
    id: 'senior-software-engineer',
    title: 'Senior Software Engineer',
    org: 'ACL Digital',
    start: '2022-04',
    end: '2025-08',
  },
  { id: 'programmer-analyst', title: 'Programmer Analyst', org: 'Cognizant', start: '2021-10', end: '2022-04' },
  { id: 'programmer', title: 'Programmer', org: 'Cognizant', start: '2019-03', end: '2021-10' },
];
export const study: (Dated & { note: string })[] = [
  {
    title: 'MSc Cyber Forensics and Information Security',
    org: 'University of Madras',
    note: 'distance education',
    start: '2019',
    end: '2021',
  },
  {
    title: 'BSc Computer Science',
    org: 'St. Joseph’s College (Autonomous)',
    note: 'Tiruchirappalli',
    start: '2015',
    end: '2018',
  },
  {
    title: 'Computer Science',
    org: 'St. Joseph’s College Higher Secondary School',
    note: 'Trichy',
    start: '2007-06',
    end: '2015-05',
  },
];
// `plain` is the name used on the CV.
export const skills = [
  {
    id: 'skills-build',
    title: 'Build',
    plain: 'Software',
    items: ['.NET Core', 'Angular', 'MS SQL Server', 'PostgreSQL', 'FHIR R4'],
  },
  { id: 'skills-break', title: 'Break', plain: 'Security testing', items: ['Burp Suite', 'OWASP ZAP', 'Nmap'] },
];
export const certificates = [
  'Microsoft Web API',
  'Angular',
  'AWS Cloud Practitioner',
  'Microsoft SSIS',
  'Website Hacking & Bug Bounty',
];
export const awards = [
  { id: 'best-debutant', title: 'Best Debutant 2023 - 2024' },
  { id: 'pat-on-back', title: 'Pat on Back Award' },
];
export const live = [
  {
    id: 'dues',
    name: 'Dues',
    line: 'Small businesses see who owes them and what to do next. First stage only.',
    url: 'https://dues-6elm.onrender.com',
  },
  {
    id: 'countersign',
    name: 'Countersign',
    line: 'Back-office software for community banks, with a second person on every decision that matters.',
    url: 'https://countersign-rho-inky.vercel.app',
  },
  {
    id: 'pulse',
    name: 'Pulse',
    line: 'Group chat with live location that stays off until you turn it on.',
    url: 'https://pulse-group-chat.vercel.app',
  },
  {
    id: 'velora',
    name: 'Velora',
    line: 'A shop for six mechanical watches.',
    url: 'https://velora-watch-shop.vercel.app',
  },
  {
    id: 'namma-trichy',
    name: 'Namma Trichy',
    line: 'Rock, river and temple towns, with a source for each fact.',
    url: 'https://namma-trichy.vercel.app',
  },
];
export const planned = [
  {
    id: 'export-passport',
    name: 'Export Passport',
    line: 'Exporters collect carbon and origin evidence once, then share one pack with buyers.',
  },
  {
    id: 'batchwatch',
    name: 'BatchWatch',
    line: 'Pharmacies find out whether a medicine batch is in an official quality alert.',
  },
  { id: 'trustdesk', name: 'TrustDesk', line: 'One place for consent records, supplier security and data breaches.' },
  {
    id: 'claimready',
    name: 'ClaimReady',
    line: 'Families and hospital desks catch missing claim papers before the insurer does.',
  },
];
