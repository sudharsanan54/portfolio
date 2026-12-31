import { contact, type ContactEnv } from './contact.ts';

interface Env extends ContactEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

// Only the addresses under run_worker_first in wrangler.jsonc come here. Cloudflare serves the rest by itself.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contact') return contact(request, env);

    const file = await env.ASSETS.fetch(request);
    if (file.status !== 404 || !pathname.startsWith('/fhir/')) return file;
    // Programs that read FHIR expect a FHIR answer, not a web page.
    return new Response(
      JSON.stringify({
        resourceType: 'OperationOutcome',
        issue: [{ severity: 'error', code: 'not-found', diagnostics: 'There is no record at this address.' }],
      }),
      { status: 404, headers: { 'Content-Type': 'application/fhir+json; charset=utf-8' } },
    );
  },
};
