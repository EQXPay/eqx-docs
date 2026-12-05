import { source, reference } from '@/lib/source';
import { createSearchAPI } from 'fumadocs-core/search/server';
export const search = createSearchAPI('advanced', {
  indexes: [...source.getPages(), ...reference.getPages()].map(page => ({
    id: page.url, url: page.url, title: page.data.title ?? page.url, description: page.data.description,
    structuredData: page.data.structuredData,
  })),
});
export const GET = search.GET;
