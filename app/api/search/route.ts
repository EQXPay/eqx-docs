import { source, referenceSources } from '@/lib/source';
import { createSearchAPI } from 'fumadocs-core/search/server';
const referencePages = [...referenceSources.values()].flatMap(reference => reference.getPages());
export const search = createSearchAPI('advanced', {
  indexes: [...source.getPages(), ...referencePages].map(page => ({
    id: page.url, url: page.url, title: page.data.title ?? page.url, description: page.data.description,
    structuredData: page.data.structuredData,
  })),
});
export const GET = search.GET;
