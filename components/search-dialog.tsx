'use client';

import { LoaderCircle } from 'lucide-react';
import { useDocsSearch } from 'fumadocs-core/search/client';
import { fetchClient } from 'fumadocs-core/search/client/fetch';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  useSearch,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';

function SearchStatusIcon() {
  const { isLoading } = useSearch();
  if (!isLoading) return <SearchDialogIcon />;
  return <LoaderCircle className="size-5 animate-spin text-fd-primary" role="status" aria-label="Searching" />;
}

export function DocsSearchDialog(props: SharedProps) {
  const search = useDocsSearch({ client: fetchClient() });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchStatusIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList defaultItems={null} />
      </SearchDialogContent>
    </SearchDialog>
  );
}
