import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProductListing, { pageOf, type ListingParams } from '@/components/ProductListing';
import { getCatalog } from '@/lib/catalog';
import { categoryTitle, sectionById, sectionFor } from '@/lib/sections';
import { SITE_URL } from '@/lib/site';

type Props = { params: Promise<{ section: string; category: string }>; searchParams: Promise<ListingParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { section, category } = await params;
  if (sectionFor(category) !== section) return {};
  const page = pageOf((await searchParams).page);
  const name = categoryTitle(category);
  const title = `${name} Price in Udaipur${page > 1 ? ` – Page ${page}` : ''}`;
  const description = `Buy ${name.toLowerCase()} in Udaipur. Compare models and prices, then get the best quote from Rapid Corp with delivery and installation.`;
  const url = `${SITE_URL}/products/${section}/${category}${page > 1 ? `?page=${page}` : ''}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images: ['/og-image.png'] } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { section, category } = await params;
  const catalog = await getCatalog();
  const items = catalog.filter((p) => p.category === category);
  if (!items.length) notFound();
  if (items[0].section !== section) permanentRedirect(`/products/${items[0].section}/${category}`);
  const s = sectionById(section)!;
  const siblings = s.cats.filter(([id]) => catalog.some((p) => p.category === id));
  const name = categoryTitle(category);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Products', href: '/products' }, { label: s.title, href: `/products/${s.id}` }, { label: name }]} />
      <section className="bg-gradient-to-b from-primary-soft to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-5">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight">{name} in Udaipur</h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl">
            {items.length} {name.toLowerCase()}{items.some((p) => p.price) ? ' with prices' : ''}. Ask for our best quote, with delivery and installation in
            Udaipur.{' '}
            <Link href={`/services/${s.service}`} className="text-primary font-semibold hover:underline">
              Our related service
            </Link>
          </p>
          <nav aria-label={`${s.title} categories`} className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            {siblings.map(([id, t]) => (
              <Link
                key={id}
                href={`/products/${s.id}/${id}`}
                aria-current={id === category ? 'page' : undefined}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  id === category
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-ink/80 border-surface-line hover:border-primary hover:text-primary'
                }`}
              >
                {t}
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <section className="py-10 bg-surface-soft border-t border-surface-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProductListing items={items} basePath={`/products/${section}/${category}`} sp={await searchParams} />
        </div>
      </section>
    </>
  );
}
