import { index, textResponse } from '@/lib/markdown';
export const dynamic = 'force-static';
export async function GET() { return textResponse(await index()); }
