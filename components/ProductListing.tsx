import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import ProductCard from '@/components/ProductCard';
import type { Item } from '@/lib/catalog';

const PER_PAGE = 48;

export type ListingParams = { brand?: string; cond?: string; sort?: string; page?: string };

const brandKey = (b: string) => b.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function filterItems(items: Item[], sp: ListingParams) {
  let list = items;
  if (sp.brand) list = list.filter((p) => brandKey(p.brand) === sp.brand);
  if (sp.cond === 'new') list = list.filter((p) => !p.refurbished);
  if (sp.cond === 'refurbished') list = list.filter((p) => p.refurbished);
  const byPrice = (dir: number) => (a: Item, b: Item) =>
    (a.price == null ? 1 : 0) - (b.price == null ? 1 : 0) || dir * ((a.price ?? 0) - (b.price ?? 0));
  if (sp.sort === 'price-asc') list = [...list].sort(byPrice(1));
  if (sp.sort === 'price-desc') list = [...list].sort(byPrice(-1));
  if (sp.sort === 'new') list = [...list].sort((a, b) => b.created.localeCompare(a.created));
  if (sp.sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  return list;
}

export const pageOf = (raw?: string) => Math.max(1, parseInt(raw ?? '1', 10) || 1);

export default function ProductListing({ items, basePath, sp }: { items: Item[]; basePath: string; sp: ListingParams }) {
  const counts = new Map<string, [string, number]>();
  for (const p of items) {
    if (!p.brand) continue;
    const k = brandKey(p.brand);
    counts.set(k, [p.brand, (counts.get(k)?.[1] ?? 0) + 1]);
  }
  const brands = [...counts]
    .sort((a, b) => b[1][1] - a[1][1])
    .map(([k, [name, n]]) => [k, `${name} (${n})`] as [string, string]);
  const list = filterItems(items, sp);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(pageOf(sp.page), pages);
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (n: number) => {
    const q = new URLSearchParams(
      Object.entries({ ...sp, page: n > 1 ? String(n) : '' }).filter(([, v]) => v) as [string, string][],
    );
    return `${basePath}${q.size ? `?${q}` : ''}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-sm text-muted" role="status">
          {list.length.toLocaleString('en-IN')} products
          {pages > 1 && ` · page ${page} of ${pages}`}
        </p>
        <FilterBar
          action={basePath}
          brand={sp.brand ?? ''}
          cond={sp.cond ?? ''}
          sort={sp.sort ?? ''}
          brands={brands}
          showCond={items.some((p) => p.refurbished)}
        />
      </div>
      {shown.length ? (
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {shown.map((p) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-muted">
          No products match.{' '}
          <Link href={basePath} className="text-primary font-semibold">
            Clear filters
          </Link>
        </p>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-2 pt-4">
          {page > 1 && (
            <Link href={href(page - 1)} rel="prev" className="px-4 py-2 rounded-lg bg-white border border-surface-line font-semibold text-sm hover:border-primary">
              ← Previous
            </Link>
          )}
          <span className="text-sm text-muted px-3">
            {page} / {pages}
          </span>
          {page < pages && (
            <Link href={href(page + 1)} rel="next" className="px-4 py-2 rounded-lg bg-white border border-surface-line font-semibold text-sm hover:border-primary">
              Next →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
