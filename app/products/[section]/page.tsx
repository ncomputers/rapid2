import type { Metadata } from 'next';
import Link from 'next/link';
import Img from '@/components/Img';
import { notFound, permanentRedirect } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProductListing, { pageOf, type ListingParams } from '@/components/ProductListing';
import ProductSearch from '@/components/ProductSearch';
import { getCatalog, productPath } from '@/lib/catalog';
import oldProducts from '@/lib/old-products.json';
import { categoryTitle, sectionById } from '@/lib/sections';
import { SITE_URL } from '@/lib/site';

type Props = { params: Promise<{ section: string }>; searchParams: Promise<ListingParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const s = sectionById((await params).section);
  if (!s) return {};
  const page = pageOf((await searchParams).page);
  const title = `${s.title} in Udaipur${page > 1 ? ` – Page ${page}` : ''}`;
  const description = `${s.blurb} Check prices and get a quote from Rapid Corp in Udaipur.`;
  const url = `${SITE_URL}/products/${s.id}${page > 1 ? `?page=${page}` : ''}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images: ['/og-image.png'] } };
}

export default async function SectionPage({ params, searchParams }: Props) {
  const { section } = await params;
  const s = sectionById(section);
  const catalog = await getCatalog();
  if (!s) {
    // Old single-segment product URLs: /products/<slug>
    const item = catalog.find((p) => p.slug === section);
    if (item) permanentRedirect(productPath(item));
    const old = (oldProducts as Record<string, string>)[section];
    if (old) permanentRedirect(old);
    notFound();
  }
  const items = catalog.filter((p) => p.section === s.id);
  const cats = s.cats
    .map(([id]) => ({ id, items: items.filter((p) => p.category === id) }))
    .filter((c) => c.items.length);
  for (const id of new Set(items.map((p) => p.category))) {
    if (!cats.some((c) => c.id === id)) cats.push({ id, items: items.filter((p) => p.category === id) });
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Products', href: '/products' }, { label: s.title }]} />
      <section className="bg-gradient-to-b from-primary-soft to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-5">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight">{s.title} in Udaipur</h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl">
            {s.blurb} Check the price online, then ask for our best quote.
          </p>
          <ProductSearch />
        </div>
      </section>
      <section className="py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:overflow-visible">
            {cats.map((c) => {
              const img = c.items.find((p) => p.image)?.image;
              return (
                <li key={c.id} className="shrink-0 w-32 sm:w-auto">
                  <Link
                    href={`/products/${s.id}/${c.id}`}
                    className="block h-full rounded-xl border border-surface-line p-3 text-center hover:border-primary hover:shadow-md transition-all"
                  >
                    <div className="aspect-square mb-2">
                      {img && (
                        <Img src={img} alt="" loading="lazy" className="w-full h-full object-contain" />
                      )}
                    </div>
                    <span className="block text-xs sm:text-sm font-semibold text-ink leading-tight">{categoryTitle(c.id)}</span>
                    <span className="block text-[11px] text-muted mt-0.5">{c.items.length}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="py-10 bg-surface-soft border-t border-surface-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProductListing items={items} basePath={`/products/${s.id}`} sp={await searchParams} />
        </div>
      </section>
    </>
  );
}
