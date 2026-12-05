export function versionDestination(
  version: { id: string; firstSlug: string; slugs: readonly string[] },
  operationSlug: string,
) {
  const destination = version.slugs.includes(operationSlug) ? operationSlug : version.firstSlug;
  return `/reference/${version.id}/${destination}`;
}
