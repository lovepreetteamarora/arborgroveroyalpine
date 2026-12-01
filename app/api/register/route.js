import { register } from '../../../lib/register';
import { project } from '../../../lib/project';

export const runtime = 'nodejs';

export async function POST(request) {
  const { status, ...result } = await register(request, process.env);
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
    return Response.json(result, { status, headers });
  }
  const title = result.leadAccepted ? 'Your request was received' : 'Your request needs attention';
  const message = result.leadAccepted ? 'Team Arora will follow up about Arbor Grove.' : result.error;
  return new Response(
    '<!doctype html><html lang="en-CA"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    title + '</title><main><h1>' + title + '</h1><p>' + message + '</p><p><a href="/#register">Return to Arbor Grove</a> · ' +
    '<a href="' + project.phoneHref + '">Call Team Arora</a></p></main></html>',
    { status, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } },
  );
}
