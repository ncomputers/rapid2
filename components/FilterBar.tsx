'use client';

import { useRouter } from 'next/navigation';

type Opt = [value: string, label: string];

// Server-rendered GET form; selects submit on change so it also works without JavaScript via the button.
export default function FilterBar({
  action,
  brand,
  cond,
  sort,
  brands,
  showCond,
}: {
  action: string;
  brand: string;
  cond: string;
  sort: string;
  brands: Opt[];
  showCond: boolean;
}) {
  const router = useRouter();
  const submit = (form: HTMLFormElement) => {
    const q = new URLSearchParams();
    new FormData(form).forEach((v, k) => v && q.set(k, String(v)));
    router.push(`${action}${q.size ? `?${q}` : ''}`, { scroll: false });
  };
  const cls =
    'w-full sm:w-auto min-w-0 px-3 py-2.5 rounded-lg border border-surface-line bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/20';

  return (
    <form
      action={action}
      method="get"
      onChange={(e) => submit(e.currentTarget)}
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
      className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2"
    >
      <label className="sr-only" htmlFor="f-brand">Brand</label>
      <select id="f-brand" name="brand" defaultValue={brand} className={cls}>
        <option value="">All brands</option>
        {brands.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {showCond && (
        <>
          <label className="sr-only" htmlFor="f-cond">Condition</label>
          <select id="f-cond" name="cond" defaultValue={cond} className={cls}>
            <option value="">New &amp; refurbished</option>
            <option value="new">New</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </>
      )}
      <label className="sr-only" htmlFor="f-sort">Sort</label>
      <select id="f-sort" name="sort" defaultValue={sort} className={cls}>
        <option value="">Popular</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="new">Newest</option>
        <option value="az">Name: A to Z</option>
      </select>
      <noscript>
        <button type="submit" className="px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold">
          Apply
        </button>
      </noscript>
    </form>
  );
}
