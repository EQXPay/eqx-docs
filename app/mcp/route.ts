import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { search } from '@/app/api/search/route';
import { index, markdown } from '@/lib/markdown';

export async function POST(request: Request) {
  const server = new McpServer({ name: 'EQX Pay documentation', version: '1.0.0' });
  const readOnly = { readOnlyHint: true, openWorldHint: false };
  const result = (text: string) => ({ content: [{ type: 'text' as const, text }] });
  server.registerTool('search', {
    description: 'Search EQX guides and API reference by integration task or endpoint.',
    inputSchema: { query: z.string().trim().min(1).max(240) }, annotations: readOnly,
  }, async ({ query }) => result(JSON.stringify(await search.search(query))));
  server.registerTool('list_pages', {
    description: 'List developer guides and API reference pages.', annotations: readOnly,
  }, async () => result(await index()));
  server.registerTool('get_page', {
    description: 'Read a guide or endpoint as Markdown. Supply a path beginning with /docs or /reference.',
    inputSchema: { path: z.string().max(512) }, annotations: readOnly,
  }, async ({ path }) => {
    const page = await markdown(path);
    return page ? result(page) : { ...result('Page not found'), isError: true };
  });
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}
export function GET() {
  return new Response('Use MCP Streamable HTTP POST to search or read EQX documentation.', { status: 405, headers: { Allow: 'POST' } });
}
