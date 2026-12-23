import { Search } from 'lucide-react';
import { inputStyle, Select } from '../../components/ui/fields';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { type ListCriteria, sortOrders, trackingFilters } from '../../domain/subscription/list';
import { categories, statuses } from '../../domain/subscription/schema';
import { useI18n } from '../../i18n/I18nProvider';

type SubscriptionFiltersProps = {
  criteria: ListCriteria;
  onChange: (changes: Partial<ListCriteria>) => void;
};

export function SubscriptionFilters({ criteria, onChange }: SubscriptionFiltersProps) {
  const texts = useI18n().messages.subscriptions;
  // La valeur vient toujours d'une des options affichées.
  const choose =
    <Key extends keyof ListCriteria>(key: Key) =>
    (event: { target: { value: string } }) =>
      onChange({ [key]: event.target.value as ListCriteria[Key] });

  return (
    <search className="mb-4 flex flex-wrap gap-3">
      <div className="relative min-w-full flex-1 md:min-w-56">
        <Search
          aria-hidden="true"
          size={20}
          className="pointer-events-none absolute top-3 left-3 text-text-subtle"
        />
        <input
          type="search"
          aria-label={texts.search}
          placeholder={texts.search}
          value={criteria.query}
          onChange={choose('query')}
          className={`${inputStyle} pl-10.5 placeholder:text-text-subtle`}
        />
      </div>
      <div className="w-full md:w-auto">
        <SegmentedControl
          fullWidth
          label={texts.tracking.label}
          options={trackingFilters.map((value) => ({ value, label: texts.tracking[value] }))}
          value={criteria.tracking}
          onChange={(tracking) => onChange({ tracking })}
        />
      </div>
      {/* Recherche et suivi sur une ligne, listes sur la suivante, tant que tout ne tient pas sur une seule. */}
      <div aria-hidden="true" className="-mt-3 hidden basis-full md:max-[1343px]:block" />
      <Select
        aria-label={texts.statusFilter.label}
        value={criteria.status}
        onChange={choose('status')}
        className="min-w-0 flex-[1_1_40%] md:flex-none"
      >
        <option value="">{texts.statusFilter.all}</option>
        {statuses.map((status) => (
          <option key={status} value={status}>
            {texts.statusFilter[status]}
          </option>
        ))}
      </Select>
      <Select
        aria-label={texts.categoryFilter.label}
        value={criteria.category}
        onChange={choose('category')}
        className="min-w-0 flex-[1_1_40%] md:flex-none"
      >
        <option value="">{texts.categoryFilter.all}</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {texts.categories[category]}
          </option>
        ))}
      </Select>
      <Select
        aria-label={texts.sort.label}
        value={criteria.sort}
        onChange={choose('sort')}
        className="min-w-0 flex-[1_1_40%] md:flex-none"
      >
        {sortOrders.map((sort) => (
          <option key={sort} value={sort}>
            {texts.sort[sort]}
          </option>
        ))}
      </Select>
    </search>
  );
}
