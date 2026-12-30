import type { APIRoute } from 'astro';
import { bundle } from '../../record/fhir.ts';

export const GET: APIRoute = ({ site }) => new Response(JSON.stringify(bundle(new URL('/fhir', site).href), null, 2));
