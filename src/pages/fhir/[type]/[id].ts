import type { APIRoute, GetStaticPaths } from 'astro';
import { records } from '../../../record/fhir.ts';

export const getStaticPaths = (() =>
  records.map((record) => ({
    params: { type: record.resourceType, id: record.id },
    props: { record },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => new Response(JSON.stringify(props['record'], null, 2));
