import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProductCard from '@/components/ProductCard';
import ProductSearch from '@/components/ProductSearch';
import { getCatalog } from '@/lib/catalog';
import { categories } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

const PER_PAGE = 48;

type Props = { params: Promise<{ group: string }>; searchParams: Promise<{ page?: string }> };

const pageOf = (raw?: string) => Math.max(1, parseInt(raw ?? '1', 10) || 1);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { group } = await params;
  const c = categories.find((x) => x.id === group);
  if (!c) return {};
  const page = pageOf((await searchParams).page);
  const title = `${c.title} in Udaipur${page > 1 ? ` (Page ${page})` : ''}`;
  const description = `${c.intro} Browse ${c.title.toLowerCase()} and ask Rapid Corp for a price in Udaipur.`;
  const url = `${SITE_URL}/products/category/${group}${page > 1 ? `?page=${page}` : ''}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { group } = await params;
  const c = categories.find((x) => x.id === group);
  if (!c) notFound();
  const items = (await getCatalog()).filter((p) => p.group === group);
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const page = pageOf((await searchParams).page);
  if (page > pages) notFound();
  const shown = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (n: number) => `/products/category/${group}${n > 1 ? `?page=${n}` : ''}`;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Products', href: '/products' }, { label: c.title }]} />
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight">{c.title} in Udaipur</h1>
          <p className="text-base sm:text-lg text-muted max-w-3xl">
            {c.intro} {items.length} products. Ask for a price on any of them.{' '}
            <Link href={`/services/${c.service}`} className="text-primary font-semibold hover:underline">
              See our related service
            </Link>
            .
          </p>
          <ProductSearch />
        </div>
      </section>
      <section className="py-12 bg-surface-soft border-t border-surface-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {shown.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </ul>
          {pages > 1 && (
            <nav aria-label="Pages" className="flex flex-wrap items-center gap-2">
              {page > 1 && (
                <Link href={href(page - 1)} rel="prev" className="px-4 py-2 rounded-lg bg-white border border-surface-line font-semibold text-sm">
                  ← Previous
                </Link>
              )}
              <span className="text-sm text-muted px-2">
                Page {page} of {pages}
              </span>
              {page < pages && (
                <Link href={href(page + 1)} rel="next" className="px-4 py-2 rounded-lg bg-white border border-surface-line font-semibold text-sm">
                  Next →
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
