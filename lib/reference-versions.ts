import type { Document } from 'fumadocs-openapi';
import contract from '@/api-reference/openapi.json';
import catalog from './api-catalog.json';

type ReferenceVersion = {
  id: string;
  status: 'stable' | 'deprecated';
  firstSlug: string;
  migrationGuide?: string;
  contract: Document;
  catalog: typeof catalog;
};

export const referenceVersions: ReferenceVersion[] = [
  {
    id: contract['x-eqx-generated'].prefix,
    status: 'stable',
    firstSlug: 'sends/getroutes',
    contract: contract as unknown as Document,
    catalog,
  },
];

referenceVersions.sort((left, right) => right.id.localeCompare(left.id, 'en', { numeric: true }));

export const latestReferenceVersion = referenceVersions.find(version => version.status === 'stable')!;
export const legacyReferenceVersion = referenceVersions.find(version => version.id === 'v1') ?? latestReferenceVersion;

export function findReferenceVersion(id: string) {
  return referenceVersions.find(version => version.id === id);
}

export function resolveReferenceOperation(slugs: readonly string[]) {
  const hasVersion = /^v\d+$/.test(slugs[0] ?? '');
  const version = hasVersion ? findReferenceVersion(slugs[0]) : legacyReferenceVersion;
  const operationSlug = (hasVersion ? slugs.slice(1) : slugs).join('/');
  const operation = version?.catalog.find(item => item.slug === operationSlug);
  return version && operation ? { version, operation, hasVersion } : undefined;
}
