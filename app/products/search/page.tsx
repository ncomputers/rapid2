import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProductCard from '@/components/ProductCard';
import ProductSearch from '@/components/ProductSearch';
import { getCatalog } from '@/lib/catalog';
import { categoryTitle } from '@/lib/sections';

export const metadata: Metadata = { title: 'Search Products', robots: { index: false, follow: true } };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const LIMIT = 96;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').slice(0, 100);
  const words = q.split(/\s+/).map(norm).filter(Boolean);
  const matches = words.length
    ? (await getCatalog()).filter((p) => {
        const text = norm(`${p.brand} ${p.title} ${p.specs ?? ''} ${categoryTitle(p.category)}`);
        return words.every((w) => text.includes(w));
      })
    : [];

  return (
    <>
      <Breadcrumbs items={[{ label: 'Products', href: '/products' }, { label: 'Search' }]} />
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">Search products</h1>
          <ProductSearch q={q} />
          <p role="status" className="text-sm text-muted">
            {!words.length ? (
              'Type a brand or model.'
            ) : matches.length ? (
              `${matches.length} products${matches.length > LIMIT ? `, showing the first ${LIMIT}` : ''}`
            ) : (
              <>
                Not listed here.{' '}
                <Link href="/contact" className="text-primary font-semibold">
                  Contact us
                </Link>{' '}
                and we will check it for you.
              </>
            )}
          </p>
        </div>
      </section>
      {matches.length > 0 && (
        <section className="py-12 bg-surface-soft border-t border-surface-line">
          <ul className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {matches.slice(0, LIMIT).map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
