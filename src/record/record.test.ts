import assert from 'node:assert/strict';
import { test } from 'node:test';
import { indexStructureDefinitionBundle, validateResource } from '@medplum/core';
import { readJson } from '@medplum/definitions';
import * as career from './career.ts';
import { bundle, records, roles } from './fhir.ts';
import { message } from './message.ts';

for (const file of ['types', 'resources']) indexStructureDefinitionBundle(readJson(`fhir/r4/profiles-${file}.json`));

const base = 'https://example.org/fhir';
const validate = (resource: unknown) => validateResource(resource as Parameters<typeof validateResource>[0]);

test('every record has the structure FHIR R4 asks for', () => {
  const sent = message({ name: 'Asha', text: 'Hello', sent: '2026-12-31T10:00:00Z' });
  for (const record of [...records, bundle(base), message(), sent]) validate(record);
});

test('the structure check rejects a broken record', () => {
  assert.throws(() => validate({ ...roles[0], colour: 'red' }));
  assert.throws(() => validate({ ...roles[0], period: { start: 'Aug 2025' } }));
});

test('every fact in the career is on the data side', () => {
  const facts: string[] = [];
  const collect = (value: unknown): void => {
    if (typeof value === 'string') facts.push(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect({ ...career });
  // Compared as text a person reads, so "&" is not "&amp;".
  const data = JSON.stringify(records).replaceAll('&amp;', '&');
  assert.ok(facts.length > 60);
  assert.deepEqual(
    facts.filter((fact) => !data.includes(fact)),
    [],
  );
});

test('addresses are unique, and every reference leads to a record', () => {
  const addresses = records.map((r) => `${r.resourceType}/${r.id}`);
  assert.equal(new Set(addresses).size, addresses.length);
  for (const [, reference] of JSON.stringify(records).matchAll(/"reference":"([^"]+)"/g))
    assert.ok(addresses.includes(reference ?? ''), `${reference} does not exist`);
});

test('jobs run newest first, without gaps, and only the latest is open', () => {
  career.jobs.forEach((job, i) => {
    assert.match(job.start, /^\d{4}-\d{2}$/);
    assert.equal(job.end, career.jobs[i - 1]?.start);
  });
});

test('no patient records, email addresses or phone numbers', () => {
  assert.doesNotMatch(JSON.stringify(records), /"Patient|[\w.+-]+@[\w-]+\.[a-z]{2,}|"system":"(phone|email|sms)"/i);
});
