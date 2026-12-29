// The career, written once. Both sides of the leaflet come from this file.
export const person = {
  name: 'Sudharsanan Padmanaban', role: 'Technical Leader',
  linkedin: 'https://www.linkedin.com/in/sudharsananpadmanaban', github: 'https://github.com/sudharsanan54',
};
export const jobs = [
  { id: 'technical-leader', title: 'Technical Leader', org: 'ACL Digital', start: '2025-08' },
  { id: 'senior-software-engineer', title: 'Senior Software Engineer', org: 'ACL Digital', start: '2022-04', end: '2025-08' },
  { id: 'programmer-analyst', title: 'Programmer Analyst', org: 'Cognizant', start: '2021-10', end: '2022-04' },
  { id: 'programmer', title: 'Programmer', org: 'Cognizant', start: '2019-03', end: '2021-10' },
];
export const study = [
  { title: 'MSc Cyber Forensics and Information Security', org: 'University of Madras', note: 'distance education', start: '2019', end: '2021' },
  { title: 'BSc Computer Science', org: 'St. Joseph’s College (Autonomous)', note: 'Tiruchirappalli', start: '2015', end: '2018' },
  { title: 'Computer Science', org: 'St. Joseph’s College Higher Secondary School', note: 'Trichy', start: '2007-06', end: '2015-05' },
];
export const skills = [
  { id: 'skills-build', title: 'Build', items: ['.NET Core', 'Angular', 'MS SQL Server', 'PostgreSQL', 'FHIR R4'] },
  { id: 'skills-break', title: 'Break', items: ['Burp Suite', 'OWASP ZAP', 'Nmap'] },
];
export const certificates = ['Microsoft Web API', 'Angular', 'AWS Cloud Practitioner', 'Microsoft SSIS', 'Website Hacking & Bug Bounty'];
export const awards = [{ id: 'best-debutant', title: 'Best Debutant 2023 - 2024' }, { id: 'pat-on-back', title: 'Pat on Back Award' }];
export const live = [
  { id: 'dues', name: 'Dues', line: 'Small businesses see who owes them and what to do next. First stage only.', url: 'https://dues-6elm.onrender.com' },
  { id: 'countersign', name: 'Countersign', line: 'Back-office software for community banks, with a second person on every decision that matters.', url: 'https://countersign-rho-inky.vercel.app' },
  { id: 'pulse', name: 'Pulse', line: 'Group chat with live location that stays off until you turn it on.', url: 'https://pulse-group-chat.vercel.app' },
  { id: 'velora', name: 'Velora', line: 'A shop for six mechanical watches.', url: 'https://velora-watch-shop.vercel.app' },
  { id: 'namma-trichy', name: 'Namma Trichy', line: 'Rock, river and temple towns, with a source for each fact.', url: 'https://namma-trichy.vercel.app' },
];
export const planned = [
  { id: 'export-passport', name: 'Export Passport', line: 'Exporters collect carbon and origin evidence once, then share one pack with buyers.' },
  { id: 'batchwatch', name: 'BatchWatch', line: 'Pharmacies find out whether a medicine batch is in an official quality alert.' },
  { id: 'trustdesk', name: 'TrustDesk', line: 'One place for consent records, supplier security and data breaches.' },
  { id: 'claimready', name: 'ClaimReady', line: 'Families and hospital desks catch missing claim papers before the insurer does.' },
];

// ---- the other side: FHIR R4
const me = { reference: 'Practitioner/sudharsanan', display: person.name };
const period = (x) => ({ start: x.start, ...(x.end && { end: x.end }) });
export const practitioner = {
  resourceType: 'Practitioner', id: 'sudharsanan', active: true,
  name: [{ use: 'official', text: person.name }],
  telecom: [{ system: 'url', value: person.linkedin }, { system: 'url', value: person.github }],
  address: [{ city: 'Chennai', state: 'Tamil Nadu', country: 'IN' }],
  qualification: [
    ...study.map((s) => ({ code: { text: s.title }, period: period(s), issuer: { display: s.org } })),
    ...certificates.map((c) => ({ code: { text: c } })),
  ],
};
export const roles = jobs.map((j) => ({
  resourceType: 'PractitionerRole', id: j.id, active: !j.end, period: period(j), practitioner: me,
  organization: { display: j.org }, code: [{ text: j.title }],
}));
export const lists = skills.map((s) => ({
  resourceType: 'List', id: s.id, status: 'current', mode: 'snapshot', title: s.title, source: me,
  entry: s.items.map((i) => ({ item: { display: i } })),
}));
export const basics = awards.map((a) => ({ resourceType: 'Basic', id: a.id, code: { text: a.title }, subject: me }));
export const endpoints = live.map((p) => ({
  resourceType: 'Endpoint', id: p.id, status: 'active', connectionType: { display: 'Website' }, name: p.name,
  payloadType: [{ text: 'Web page' }], address: p.url,
}));
export const tasks = planned.map((p) => ({
  resourceType: 'Task', id: p.id, status: 'draft', intent: 'plan', code: { text: p.name }, description: p.line, owner: me,
}));
export const message = (name, text, sent) => ({
  resourceType: 'Communication', status: sent ? 'completed' : 'preparation', ...(sent && { sent }), recipient: [me],
  ...(name && { sender: { display: name } }), ...(text && { payload: [{ contentString: text }] }),
});
export const all = [practitioner, ...roles, ...lists, ...endpoints, ...tasks, ...basics];
export const bundle = (base) => ({ resourceType: 'Bundle', type: 'collection', entry: all.map((r) => ({ fullUrl: `${base}/${r.resourceType}/${r.id}`, resource: r })) });
