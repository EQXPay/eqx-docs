import { markdown, textResponse } from '@/lib/markdown';
export async function GET(_: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const page = await markdown('/' + (await params).slug.join('/'));
  return page ? textResponse(page, 'text/markdown') : new Response('Page not found', { status: 404 });
}
