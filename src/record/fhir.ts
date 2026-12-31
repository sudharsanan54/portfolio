import { awards, certificates, jobs, live, person, planned, skills, study } from './career.ts';

export interface FhirRecord {
  resourceType: string;
  id: string;
  [field: string]: unknown;
}

const me = { reference: 'Practitioner/sudharsanan', display: person.name };

const period = ({ start, end }: { start: string; end?: string }) => ({ start, ...(end && { end }) });

const years = ({ start, end }: { start: string; end?: string }) => (end ? `${start} to ${end}` : `since ${start}`);

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// FHIR asks every record to carry a short version a person can read.
const readable = (...lines: string[]) => ({
  status: 'generated',
  div: `<div xmlns="http://www.w3.org/1999/xhtml">${lines.map((line) => `<p>${escape(line)}</p>`).join('')}</div>`,
});

export const practitioner: FhirRecord = {
  resourceType: 'Practitioner',
  id: 'sudharsanan',
  text: readable(
    `${person.name}, ${person.city}, ${person.state}, ${person.work}`,
    ...study.map((s) => `${s.title}, ${s.org}, ${s.note}, ${years(s)}`),
    `Certificates: ${certificates.join(', ')}`,
  ),
  active: true,
  name: [{ use: 'official', text: person.name }],
  telecom: [person.linkedin, person.github].map((value) => ({ system: 'url', value })),
  address: [{ city: person.city, state: person.state, country: 'IN' }],
  qualification: [
    ...study.map((s) => ({ code: { text: s.title }, period: period(s), issuer: { display: s.org } })),
    ...certificates.map((text) => ({ code: { text } })),
  ],
};

export const roles: FhirRecord[] = jobs.map((job) => ({
  resourceType: 'PractitionerRole',
  id: job.id,
  text: readable(`${job.title}, ${job.org}, ${years(job)}`),
  active: !job.end,
  period: period(job),
  practitioner: me,
  organization: { display: job.org },
  code: [{ text: job.title }],
}));

// FHIR has no field for a professional's skills, so they are plain lists.
export const skillLists: FhirRecord[] = skills.map((list) => ({
  resourceType: 'List',
  id: list.id,
  text: readable(`${list.plain}: ${list.items.join(', ')}`),
  status: 'current',
  mode: 'snapshot',
  title: list.title,
  source: me,
  entry: list.items.map((display) => ({ item: { display } })),
}));

export const sites: FhirRecord[] = live.map((site) => ({
  resourceType: 'Endpoint',
  id: site.id,
  text: readable(site.name, site.line),
  status: 'active',
  connectionType: { display: 'Website' },
  name: site.name,
  payloadType: [{ text: 'Web page' }],
  address: site.url,
}));

export const plans: FhirRecord[] = planned.map((plan) => ({
  resourceType: 'Task',
  id: plan.id,
  text: readable(`${plan.name}, being designed`, plan.line),
  status: 'draft',
  intent: 'plan',
  code: { text: plan.name },
  description: plan.line,
  owner: me,
}));

export const awardRecords: FhirRecord[] = awards.map((award) => ({
  resourceType: 'Basic',
  id: award.id,
  text: readable(award.title),
  code: { text: award.title },
  subject: me,
}));

export const records = [practitioner, ...roles, ...skillLists, ...sites, ...plans, ...awardRecords];

/** Every record in one file. `base` is the address the records are published under. */
export const bundle = (base: string) => ({
  resourceType: 'Bundle',
  type: 'collection',
  entry: records.map((resource) => ({ fullUrl: `${base}/${resource.resourceType}/${resource.id}`, resource })),
});
