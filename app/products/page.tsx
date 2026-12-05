import type { Metadata } from 'next';
import Link from 'next/link';
import Img from '@/components/Img';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProductSearch from '@/components/ProductSearch';
import { getCatalog } from '@/lib/catalog';
import { SECTIONS, categoryTitle } from '@/lib/sections';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

const title = 'Computer, CCTV, Networking & IT Products in Udaipur';
const description =
  'Shop laptops, CCTV cameras, firewalls, switches, printers, ink, computer parts, UPS and accessories in Udaipur. See prices and ask Rapid Corp for the best quote.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/products` },
  openGraph: { title, description, url: `${SITE_URL}/products`, images: ['/og-image.png'] },
};

export default async function ProductsPage() {
  const catalog = await getCatalog();

  return (
    <>
      <Breadcrumbs items={[{ label: 'Products' }]} />
      <section className="bg-gradient-to-b from-primary-soft to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight max-w-3xl">
            IT, CCTV &amp; Networking Products in Udaipur
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl">
            {catalog.length.toLocaleString('en-IN')} products in stock or on order. Check the price online, then get our
            best quote with delivery and installation in Udaipur.
          </p>
          <ProductSearch />
        </div>
      </section>
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mb-8">Shop by category</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {SECTIONS.map((s) => {
              const items = catalog.filter((p) => p.section === s.id);
              if (!items.length) return null;
              const imgs = s.cats
                .map(([id]) => items.find((p) => p.category === id && p.image)?.image)
                .filter(Boolean)
                .slice(0, 4) as string[];
              const cats = s.cats.filter(([id]) => items.some((p) => p.category === id)).slice(0, 4);
              return (
                <li key={s.id} className="group rounded-2xl border border-surface-line bg-white overflow-hidden hover:shadow-lg hover:border-primary/40 transition-all">
                  <Link href={`/products/${s.id}`} className="block">
                    <div className="grid grid-cols-2 gap-px bg-surface-line">
                      {Array.from({ length: 4 }, (_, i) => (
                        <div key={i} className="aspect-square bg-white p-3">
                          {imgs[i] && (
                            <Img src={imgs[i]} alt="" loading="lazy" className="w-full h-full object-contain" />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="p-5 border-t border-surface-line">
                      <h3 className="text-lg font-bold text-ink group-hover:text-primary">{s.title}</h3>
                      <p className="text-sm text-muted mt-1">{s.blurb}</p>
                      <p className="text-sm font-semibold text-primary mt-3">{items.length.toLocaleString('en-IN')} products →</p>
                    </div>
                  </Link>
                  <div className="px-5 pb-5 flex flex-wrap gap-1.5">
                    {cats.map(([id]) => (
                      <Link
                        key={id}
                        href={`/products/${s.id}/${id}`}
                        className="px-2.5 py-1 rounded-full bg-surface-soft text-xs font-medium text-ink/80 hover:bg-primary hover:text-white transition-colors"
                      >
                        {categoryTitle(id)}
                      </Link>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}
