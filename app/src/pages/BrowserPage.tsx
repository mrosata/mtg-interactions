import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ActiveTagFilter from '../components/ActiveTagFilter';
import BrowserShell from '../components/BrowserShell';
import type { Filter } from '../lib/filter';

export default function BrowserPage() {
  const [filter, setFilter] = useState<Filter>({});
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTags = useMemo(() => searchParams.getAll('tag'), [searchParams]);

  const setUrlTags = useCallback((tags: string[]) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('tag');
      for (const t of tags) next.append('tag', t);
      return next;
    });
  }, [setSearchParams]);

  const removeUrlTag = useCallback((tagId: string) => {
    setUrlTags(urlTags.filter((t) => t !== tagId));
  }, [urlTags, setUrlTags]);

  // URL tags are the single source of truth for tag selection. The FilterPanel
  // sees them in `value.tags` so its checkboxes reflect the URL, and when it
  // emits a change we split the result: tags route through the URL, everything
  // else lives in local state.
  const filterForPanel: Filter = useMemo(
    () => ({ ...filter, tags: urlTags }),
    [filter, urlTags],
  );

  const handleFilterChange = useCallback((next: Filter) => {
    const nextTags = next.tags ?? [];
    const same =
      nextTags.length === urlTags.length &&
      nextTags.every((t, i) => t === urlTags[i]);
    if (!same) setUrlTags(nextTags);
    const { tags: _omit, ...rest } = next;
    setFilter(rest);
  }, [urlTags, setUrlTags]);

  return (
    <BrowserShell
      filter={filterForPanel}
      onFilterChange={handleFilterChange}
      showHoverPreview
      headerExtra={<ActiveTagFilter tagIds={urlTags} onRemove={removeUrlTag} />}
    />
  );
}
